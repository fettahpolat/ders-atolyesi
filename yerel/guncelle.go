package main

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/sha1"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"time"
)

// Site dosyaları. Kaynak: GitHub'daki main dalı. Her dosya git'in kendi özetiyle (blob sha1) doğrulanır;
// inenlerin hepsi doğrulanmadan site klasörüne dokunulmaz, yarım kalan güncelleme eskisini bozmaz.
const depo = "fettahpolat/ders-atolyesi"

var (
	apiAdres = "https://api.github.com/repos/" + depo
	hamAdres = "https://raw.githubusercontent.com/" + depo
	zipAdres = "https://codeload.github.com/" + depo + "/zip"
)

const cokDosya = 600 // bundan çok dosya değiştiyse tek zip iner

type Site struct {
	Kok, Klasor string
	k           sync.RWMutex // dosyalar
	d           sync.Mutex   // durum
	is          sync.Mutex   // aynı anda tek güncelleme
	kayit       Kayit
	durum, not  string
	yuzde       int
}
type Kayit struct {
	Surum    string            `json:"surum"`
	Tarih    string            `json:"tarih"`
	Dosyalar map[string]string `json:"dosyalar"` // yol -> blob sha1
}

var surumBicim = regexp.MustCompile(`^[0-9a-f]{40}$`)

// Öğrenciye gitmeyen klasörler (kaynak kod, veritabanı, belge) indirilmez
func gerekli(y string) bool {
	if y == "" || !filepath.IsLocal(filepath.FromSlash(y)) || strings.ContainsAny(y, `\:`) {
		return false
	}
	for _, p := range strings.Split(y, "/") {
		if strings.HasPrefix(p, ".") {
			return false
		}
	}
	for _, p := range []string{"kaynak/", "supabase/", "docs/", "durum/", "yerel/", "CLAUDE.md", "README.md"} {
		if strings.HasPrefix(y, p) {
			return false
		}
	}
	return true
}
func ozet(b []byte) string {
	h := sha1.New()
	fmt.Fprintf(h, "blob %d\x00", len(b))
	h.Write(b)
	return hex.EncodeToString(h.Sum(nil))
}

func (s *Site) yaz(durum, not string, yuzde int) {
	s.d.Lock()
	s.durum, s.not, s.yuzde = durum, not, yuzde
	s.d.Unlock()
}
func (s *Site) hazirMi() bool { s.d.Lock(); defer s.d.Unlock(); return s.kayit.Surum != "" }
func (s *Site) hal() map[string]any {
	s.d.Lock()
	defer s.d.Unlock()
	return map[string]any{"hazir": s.kayit.Surum != "", "surum": s.kayit.Surum, "tarih": s.kayit.Tarih, "durum": s.durum, "not": s.not, "yuzde": s.yuzde}
}
func (s *Site) kayitYolu() string { return filepath.Join(s.Kok, "site.json") }
func (s *Site) yarimYolu() string { return filepath.Join(s.Kok, "yarim") }
func (s *Site) kaydet(k Kayit) error {
	b, _ := json.Marshal(k)
	if err := os.WriteFile(s.kayitYolu()+".yeni", b, 0o644); err != nil {
		return err
	}
	if err := os.Rename(s.kayitYolu()+".yeni", s.kayitYolu()); err != nil {
		return err
	}
	s.d.Lock()
	s.kayit = k
	s.d.Unlock()
	return nil
}

// Açılışta: kayıtlı site; yoksa ya da paketteki daha yeniyse programın yanındaki site.zip.
func (s *Site) Hazirla(paket string) {
	s.is.Lock()
	defer s.is.Unlock()
	var k Kayit
	if b, err := os.ReadFile(s.kayitYolu()); err == nil {
		json.Unmarshal(b, &k)
	}
	if _, err := os.Stat(s.yarimYolu()); err == nil && k.Surum != "" {
		k.Dosyalar = s.say() // güncelleme yarıda kesilmiş: ne var ne yok yeniden say, eksik ve farklı olan bir sonrakinde iner
	}
	if k.Surum != "" {
		s.d.Lock()
		s.kayit = k
		s.d.Unlock()
	}
	b, err := os.ReadFile(paket)
	if err != nil {
		return
	}
	if err := s.paketten(b, k); err != nil {
		log.Print("paket: ", err)
		if k.Surum == "" {
			s.yaz("hata", "Yanındaki site paketi açılamadı.", 0)
		}
	}
}
func (s *Site) say() map[string]string {
	m := map[string]string{}
	filepath.WalkDir(s.Klasor, func(y string, d fs.DirEntry, err error) error {
		if err == nil && !d.IsDir() {
			if b, err := os.ReadFile(y); err == nil {
				g, _ := filepath.Rel(s.Klasor, y)
				m[filepath.ToSlash(g)] = ozet(b)
			}
		}
		return nil
	})
	return m
}

// Paket: git archive / codeload zip'i. Yorumunda sürüm (commit) yazar, dosya tarihleri commit tarihidir.
func zipOku(b []byte) (map[string][]byte, string, time.Time, error) {
	z, err := zip.NewReader(bytes.NewReader(b), int64(len(b)))
	if err != nil {
		return nil, "", time.Time{}, err
	}
	if !surumBicim.MatchString(z.Comment) {
		return nil, "", time.Time{}, errors.New("pakette sürüm yok")
	}
	m, toplam, tarih := map[string][]byte{}, int64(0), time.Time{}
	for _, f := range z.File {
		_, y, _ := strings.Cut(f.Name, "/") // ilk klasör paketin adıdır
		if f.FileInfo().IsDir() || !gerekli(y) {
			continue
		}
		r, err := f.Open()
		if err != nil {
			return nil, "", tarih, err
		}
		v, err := io.ReadAll(io.LimitReader(r, 200<<20))
		r.Close()
		if err != nil {
			return nil, "", tarih, err
		}
		if toplam += int64(len(v)); toplam > 1<<30 {
			return nil, "", tarih, errors.New("paket çok büyük")
		}
		m[y] = v
		tarih = f.Modified
	}
	return m, z.Comment, tarih, nil
}
func (s *Site) paketten(b []byte, k Kayit) error {
	z, surum, tarih, err := zipOku(b)
	if err != nil {
		return err
	}
	if k.Surum == surum || (k.Surum != "" && k.Tarih >= tarih.UTC().Format(time.RFC3339)) {
		return nil
	}
	s.yaz("kuruluyor", "", 0)
	defer s.yaz("", "", 0)
	d := map[string]string{}
	for y, v := range z {
		d[y] = ozet(v)
	}
	return s.degistir(Kayit{surum, tarih.UTC().Format(time.RFC3339), d}, z, nil)
}

var gereken = []string{"index.html", "js/site.js", "js/canli.js", "css/site.css"}

// yeni: indirilen dosyalar (içerik). Eskide olup yenide olmayan silinir.
func (s *Site) degistir(k Kayit, yeni map[string][]byte, bekle func() bool) error {
	for _, y := range gereken {
		if k.Dosyalar[y] == "" {
			return errors.New("eksik dosya: " + y)
		}
	}
	gecici := filepath.Join(s.Kok, "yeni")
	os.RemoveAll(gecici)
	defer os.RemoveAll(gecici)
	for y, v := range yeni {
		h := filepath.Join(gecici, filepath.FromSlash(y))
		if err := os.MkdirAll(filepath.Dir(h), 0o755); err != nil {
			return err
		}
		if err := os.WriteFile(h, v, 0o644); err != nil {
			return err
		}
	}
	for bekle != nil && bekle() { // ders sürerken sayfalar değişmesin
		s.yaz("bekliyor", "Yeni sürüm indi, ders bitince kurulacak.", 100)
		time.Sleep(5 * time.Second)
	}
	s.d.Lock()
	eski := s.kayit.Dosyalar
	s.d.Unlock()
	if err := os.WriteFile(s.yarimYolu(), nil, 0o644); err != nil {
		return err
	}
	s.k.Lock()
	defer s.k.Unlock()
	for y := range yeni {
		h := filepath.Join(s.Klasor, filepath.FromSlash(y))
		if err := os.MkdirAll(filepath.Dir(h), 0o755); err != nil {
			return err
		}
		if err := os.Rename(filepath.Join(gecici, filepath.FromSlash(y)), h); err != nil {
			return err
		}
	}
	for y := range eski {
		if k.Dosyalar[y] == "" && gerekli(y) {
			os.Remove(filepath.Join(s.Klasor, filepath.FromSlash(y)))
		}
	}
	if err := s.kaydet(k); err != nil {
		return err
	}
	return os.Remove(s.yarimYolu())
}

/* ---------- internetten ---------- */
var istemci = &http.Client{Timeout: 15 * time.Minute}

func indir(adres string, sinir int64, sure time.Duration, ilerle func(int64)) ([]byte, error) {
	c, birak := context.WithTimeout(context.Background(), sure)
	defer birak()
	q, err := http.NewRequestWithContext(c, "GET", adres, nil)
	if err != nil {
		return nil, err
	}
	q.Header.Set("User-Agent", "yerel-sunucu")
	r, err := istemci.Do(q)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, durumHatasi(r.StatusCode)
	}
	var b bytes.Buffer
	t := make([]byte, 64<<10)
	for {
		n, err := r.Body.Read(t)
		b.Write(t[:n])
		if int64(b.Len()) > sinir {
			return nil, errors.New("dosya beklenenden büyük")
		}
		if ilerle != nil {
			ilerle(int64(b.Len()))
		}
		if err == io.EOF {
			return b.Bytes(), nil
		}
		if err != nil {
			return nil, err
		}
	}
}

type durumHatasi int

func (d durumHatasi) Error() string { return fmt.Sprintf("sunucu %d döndü", int(d)) }

func (s *Site) Guncelle(dersVar func() bool) {
	if !s.is.TryLock() {
		return
	}
	defer s.is.Unlock()
	s.yaz("bakiliyor", "", 0)
	err := s.guncelle(dersVar)
	var dh durumHatasi
	switch {
	case err == nil:
		s.yaz("guncel", "", 100)
	case errors.As(err, &dh):
		s.yaz("hata", "GitHub şu an yanıt vermiyor, sonra yeniden denenecek.", 0)
	case agHatasi(err):
		s.yaz("internetyok", "", 0)
	default:
		s.yaz("hata", "Güncellenemedi: "+err.Error(), 0)
	}
	if err != nil {
		log.Print("güncelleme: ", err)
	}
}
func agHatasi(err error) bool {
	var u *url.Error
	return errors.As(err, &u) || errors.Is(err, context.DeadlineExceeded) || errors.Is(err, io.ErrUnexpectedEOF)
}

func (s *Site) guncelle(dersVar func() bool) error {
	b, err := indir(apiAdres+"/commits/main", 20<<20, 30*time.Second, nil)
	if err != nil {
		return err
	}
	var c struct {
		Sha    string
		Commit struct{ Committer struct{ Date string } }
	}
	if err := json.Unmarshal(b, &c); err != nil || !surumBicim.MatchString(c.Sha) {
		return errors.New("sürüm bilgisi okunamadı")
	}
	s.d.Lock()
	k := s.kayit
	s.d.Unlock()
	_, yarim := os.Stat(s.yarimYolu())
	if k.Surum == c.Sha && yarim != nil {
		return nil
	}
	if b, err = indir(apiAdres+"/git/trees/"+c.Sha+"?recursive=1", 40<<20, 2*time.Minute, nil); err != nil {
		return err
	}
	var a struct {
		Truncated bool
		Tree      []struct {
			Path, Type, Sha string
			Size            int64
		}
	}
	if err := json.Unmarshal(b, &a); err != nil || a.Truncated {
		return errors.New("dosya listesi okunamadı")
	}
	y := Kayit{c.Sha, c.Commit.Committer.Date, map[string]string{}}
	var fark []string
	boy, toplam := map[string]int64{}, int64(0)
	for _, x := range a.Tree {
		if x.Type != "blob" || !gerekli(x.Path) {
			continue
		}
		y.Dosyalar[x.Path] = x.Sha
		if k.Dosyalar[x.Path] != x.Sha {
			fark = append(fark, x.Path)
			boy[x.Path] = x.Size
			toplam += x.Size
		}
	}
	var yeni map[string][]byte
	if len(fark) > cokDosya {
		s.yaz("indiriliyor", "", 0)
		b, err := indir(zipAdres+"/"+c.Sha, 600<<20, 15*time.Minute, func(n int64) { s.yaz("indiriliyor", fmt.Sprintf("%d MB indi", n>>20), 0) })
		if err != nil {
			return err
		}
		z, _, _, err := zipOku(b)
		if err != nil {
			return err
		}
		yeni = map[string][]byte{}
		for _, d := range fark {
			yeni[d] = z[d]
		}
	} else if yeni, err = s.teker(c.Sha, fark, boy, toplam); err != nil {
		return err
	}
	for _, d := range fark {
		if ozet(yeni[d]) != y.Dosyalar[d] {
			return errors.New("dosya bozuk indi: " + d)
		}
	}
	return s.degistir(y, yeni, dersVar)
}

func (s *Site) teker(surum string, fark []string, boy map[string]int64, toplam int64) (map[string][]byte, error) {
	yeni := map[string][]byte{}
	var m sync.Mutex
	var g sync.WaitGroup
	var hata error
	var inen int64
	sira := make(chan string)
	for i := 0; i < 6; i++ {
		g.Add(1)
		go func() {
			defer g.Done()
			for d := range sira {
				m.Lock()
				dur := hata != nil
				m.Unlock()
				if dur {
					continue
				}
				p := strings.Split(d, "/")
				for i := range p {
					p[i] = url.PathEscape(p[i])
				}
				b, err := indir(hamAdres+"/"+surum+"/"+strings.Join(p, "/"), boy[d]+1, 5*time.Minute, nil)
				m.Lock()
				if err != nil {
					hata = err
				} else {
					yeni[d] = b
					inen += int64(len(b))
					s.yaz("indiriliyor", fmt.Sprintf("%d dosya değişti", len(fark)), int(inen*100/max(1, toplam)))
				}
				m.Unlock()
			}
		}()
	}
	for _, d := range fark {
		sira <- d
	}
	close(sira)
	g.Wait()
	return yeni, hata
}
