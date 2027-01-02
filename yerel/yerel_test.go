package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
)

type depoT struct {
	surum    string
	dosya    map[string]string
	boz      string
	istekler []string
	k        sync.Mutex
}

func (d *depoT) zip() []byte {
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	z.SetComment(d.surum)
	for y, v := range d.dosya {
		w, _ := z.CreateHeader(&zip.FileHeader{Name: "depo-x/" + y, Modified: time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)})
		w.Write([]byte(v))
	}
	z.Close()
	return b.Bytes()
}
func kur(t *testing.T) (*depoT, *Site) {
	d := &depoT{surum: strings.Repeat("a", 40), dosya: map[string]string{"index.html": "<head></head>A", "js/site.js": "1", "js/canli.js": "1", "css/site.css": "1", "eski.html": "x",
		"tahta-robotik-1.html": `<head></head><span class="btitle">Oturum 1 · Ali &amp; Veli</span>`, "supabase/01.sql": "gizli", ".github/x.yml": "x"}}
	var h *httptest.Server
	h = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		d.k.Lock()
		defer d.k.Unlock()
		d.istekler = append(d.istekler, r.URL.Path)
		switch p := r.URL.Path; {
		case p == "/api/commits/main":
			json.NewEncoder(w).Encode(map[string]any{"sha": d.surum, "commit": map[string]any{"committer": map[string]any{"date": "2026-12-26T00:00:00Z"}}})
		case strings.HasPrefix(p, "/api/git/trees/"):
			l := []any{}
			for y, v := range d.dosya {
				l = append(l, map[string]any{"path": y, "type": "blob", "sha": ozet([]byte(v)), "size": len(v)})
			}
			json.NewEncoder(w).Encode(map[string]any{"tree": l})
		case strings.HasPrefix(p, "/ham/"):
			y := strings.TrimPrefix(p, "/ham/"+d.surum+"/")
			if y == d.boz {
				w.Write([]byte("?"))
				return
			}
			w.Write([]byte(d.dosya[y]))
		case strings.HasPrefix(p, "/zip/"):
			w.Write(d.zip())
		}
	}))
	t.Cleanup(h.Close)
	apiAdres, hamAdres, zipAdres = h.URL+"/api", h.URL+"/ham", h.URL+"/zip"
	k := t.TempDir()
	return d, &Site{Kok: k, Klasor: filepath.Join(k, "site")}
}
func oku(s *Site, y string) string { b, _ := os.ReadFile(filepath.Join(s.Klasor, y)); return string(b) }
func hayir() bool                  { return false }

func TestGuncelleme(t *testing.T) {
	d, s := kur(t)
	p := filepath.Join(s.Kok, "p.zip")
	os.WriteFile(p, d.zip(), 0o644)
	s.Hazirla(p)
	if !s.hazirMi() || oku(s, "index.html") == "" || oku(s, "supabase/01.sql") != "" || oku(s, ".github/x.yml") != "" {
		t.Fatal("paketten kurulmadı ya da gizli klasör geldi")
	}
	s.Guncelle(hayir)
	if s.durum != "guncel" || len(d.istekler) != 1 {
		t.Fatal("aynı sürümde yalnız bir istek olmalı", s.durum, d.istekler)
	}
	// değişen dosya bozuk iner: eski site aynen kalır
	d.surum, d.dosya["index.html"], d.dosya["yeni.html"], d.boz = strings.Repeat("b", 40), "<head></head>B", "Y", "yeni.html"
	delete(d.dosya, "eski.html")
	s.Guncelle(hayir)
	if s.durum != "hata" || !strings.HasSuffix(oku(s, "index.html"), "A") || oku(s, "eski.html") != "x" || s.kayit.Surum[0] != 'a' {
		t.Fatal("bozuk güncelleme siteyi değiştirdi", s.durum, s.not)
	}
	// ders sürerken bekler, sonra kurar; yalnız değişenler iner
	d.boz, d.istekler = "", nil
	ders := make(chan bool, 1)
	ders <- true
	s.Guncelle(func() bool {
		select {
		case <-ders:
			if !strings.HasSuffix(oku(s, "index.html"), "A") {
				t.Error("ders sürerken değişti")
			}
			return true
		default:
			return false
		}
	})
	if s.durum != "guncel" || !strings.HasSuffix(oku(s, "index.html"), "B") || oku(s, "yeni.html") != "Y" || oku(s, "eski.html") != "" || len(d.istekler) != 4 {
		t.Fatal("güncellenmedi", s.durum, s.not, d.istekler)
	}
	// yarıda kesilmiş: bozulan dosya yeniden iner
	os.WriteFile(s.yarimYolu(), nil, 0o644)
	os.WriteFile(filepath.Join(s.Klasor, "js/site.js"), []byte("yarım"), 0o644)
	s2 := &Site{Kok: s.Kok, Klasor: s.Klasor}
	s2.Hazirla(p)
	s2.Guncelle(hayir)
	if oku(s2, "js/site.js") != "1" || s2.durum != "guncel" {
		t.Fatal("yarım kalan onarılmadı", s2.durum, s2.not)
	}
	// internet yok
	apiAdres = "http://127.0.0.1:1"
	s2.Guncelle(hayir)
	if s2.durum != "internetyok" || !s2.hazirMi() {
		t.Fatal(s2.durum)
	}
}
func TestIlkKurulumZip(t *testing.T) {
	d, s := kur(t)
	for i := 0; i < cokDosya+5; i++ {
		d.dosya["a/"+rasgele()+".html"] = "z"
	}
	s.Guncelle(hayir)
	if s.durum != "guncel" || d.istekler[len(d.istekler)-1] != "/zip/"+d.surum || oku(s, "index.html") == "" {
		t.Fatal(s.durum, s.not)
	}
}
func TestYollar(t *testing.T) {
	for _, y := range []string{"../a", "a/../../b", "/a", `a\b`, "C:/a", ".git/a", "a/.b", "supabase/x", ""} {
		if gerekli(y) {
			t.Error("kabul edildi:", y)
		}
	}
}

func TestSunucu(t *testing.T) {
	d, s := kur(t)
	s.Guncelle(hayir)
	os.WriteFile(filepath.Join(s.Kok, "gizli.txt"), []byte("gizli"), 0o644)
	_ = d
	w := yeniSunucu(s, 8080)
	git := func(kim, host, yontem, yol, govde, cerez string, bas ...string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(yontem, "http://"+host+yol, strings.NewReader(govde))
		r.RemoteAddr, r.Host = kim+":5000", host
		if cerez != "" {
			r.Header.Set("Cookie", "da_yerel="+cerez)
		}
		for i := 0; i+1 < len(bas); i += 2 {
			r.Header.Set(bas[i], bas[i+1])
		}
		c := httptest.NewRecorder()
		w.ServeHTTP(c, r)
		return c
	}
	J, X := []string{"Content-Type", "application/json", "X-Yerel", "1"}, `{"p_kod":"robotik-1","p_slayt":3}`
	// öğretmen yetkisi: yalnız yerel bilgisayar + doğru ad + özel başlık
	if c := git("192.168.1.7", "192.168.1.5:8080", "POST", "/yerel/rpc/ogt_canli_baslat", X, "", J...); c.Code != 404 {
		t.Error("öğrenci dersi başlattı", c.Body)
	}
	if c := git("127.0.0.1", "kotu.site:8080", "POST", "/yerel/rpc/ogt_canli_baslat", X, "", J...); c.Code != 404 {
		t.Error("başka adla yetki aldı")
	}
	if c := git("127.0.0.1", "localhost:8080", "POST", "/yerel/kapat", "", ""); c.Code != 404 {
		t.Error("başlıksız kapattı")
	}
	if c := git("192.168.1.7", "x:8080", "GET", "/yerel/hal", "", ""); c.Code != 404 {
		t.Error("öğrenci listeyi gördü")
	}
	// öğrenci girişi, ad temizliği, sayfaya güvenli yazım
	c := git("192.168.1.7", "x:8080", "GET", "/index.html", "", "")
	if c.Code != 302 || !strings.HasPrefix(c.Header().Get("Location"), "/yerel/gir") {
		t.Error("girişsiz sayfa açıldı", c.Code)
	}
	c = git("192.168.1.7", "x:8080", "POST", "/yerel/gir", `{"Ad":"  Işık </script><b>  Öz "}`, "")
	cz := strings.TrimPrefix(strings.Split(c.Header().Get("Set-Cookie"), ";")[0], "da_yerel=")
	c = git("192.168.1.7", "x:8080", "GET", "/index.html", "", cz)
	if !strings.Contains(c.Body.String(), `<head><script>window.DA_YEREL={"ad":"Işık scriptb Öz","rol":"ogrenci"}</script>`) {
		t.Error("sayfa:", c.Body)
	}
	// klasör dışı ve gizli dosyalar
	for _, y := range []string{"/../gizli.txt", "/..%2fgizli.txt", "/js/..%5c..%5cgizli.txt", "/.git/config", "/js"} {
		if c := git("192.168.1.7", "x:8080", "GET", y, "", cz); c.Code == 200 {
			t.Error("açıldı:", y, c.Body)
		}
	}
	if c := git("192.168.1.7", "x:8080", "GET", "/js/site.js", "", ""); !strings.HasPrefix(c.Header().Get("Content-Type"), "text/javascript") {
		t.Error("js türü", c.Header())
	}
	// ders akışı
	c = git("127.0.0.1", "localhost:8080", "POST", "/yerel/rpc/ogt_canli_baslat", X, "", J...)
	var r struct{ Data struct{ ID, Baslik string } }
	json.Unmarshal(c.Body.Bytes(), &r)
	if r.Data.Baslik != "Ali & Veli" {
		t.Error("başlık", c.Body)
	}
	c = git("192.168.1.7", "x:8080", "POST", "/yerel/rpc/ogr_canli", `{"p_durum":"katildi"}`, cz, J...)
	if !strings.Contains(c.Body.String(), `"slayt":3`) {
		t.Error("öğrenci görmedi", c.Body)
	}
	git("192.168.1.7", "x:8080", "POST", "/yerel/rpc/ogr_canli", `p_token=yerel&p_durum=kapatti`, cz, "Content-Type", "application/x-www-form-urlencoded;charset=UTF-8")
	c = git("127.0.0.1", "localhost:8080", "POST", "/yerel/rpc/ogt_canli_durum", `{"p_ders":"`+r.Data.ID+`"}`, "", J...)
	if !strings.Contains(c.Body.String(), `"durum":"kapatti"`) {
		t.Error("kapattı görünmedi", c.Body)
	}
	// tahtadaki kalem ve kura (6.47)
	ogt := func(ad, g string) string {
		return git("127.0.0.1", "localhost:8080", "POST", "/yerel/rpc/"+ad, strings.Replace(g, "DERS", r.Data.ID, 1), "", J...).Body.String()
	}
	ogr := func(g string) string {
		return git("192.168.1.7", "x:8080", "POST", "/yerel/rpc/ogr_canli_tahta", g, cz, J...).Body.String()
	}
	const EK = `"p_ekran":{"g":1920,"h":1080,"sy":49,"sg":1920,"sh":1031,"g0":1920,"h0":1031}`
	uzun := `"n":[` + strings.Repeat("[1,2],", 2000) + `[3,4]]`
	for _, x := range [][3]string{
		{"çizer", ogt("ogt_canli_cizim", `{"p_ders":"DERS","p_slayt":3,`+EK+`,"p_sira":[11,12],"p_yeni":[{"no":11,"t":"ciz",`+uzun+`},{"no":12,"t":"elips"}]}`), `"tamam"`},
		{"öğrenci görür", ogr(`{}`), `"sira":[11,12]`}, {"öğrenci görür", ogr(`{}`), `"no":11`}, {"kura kapalı", ogr(`{}`), `"kura":null`},
		{"eldeki yeniden gelmez", ogr(`{"p_bilinen":11}`), `"yeni":[{"no":12,"t":"elips"}]`},
		{"eksik", ogt("ogt_canli_cizim", `{"p_ders":"DERS","p_slayt":3,`+EK+`,"p_sira":[11,99],"p_yeni":[]}`), `"eksik"`},
		{"ölçüsüz", ogt("ogt_canli_cizim", `{"p_ders":"DERS","p_slayt":3,"p_sira":[11],"p_yeni":[]}`), `ölçüsü`},
		{"başka ders", ogt("ogt_canli_cizim", `{"p_ders":"yok","p_slayt":3,`+EK+`,"p_sira":[11],"p_yeni":[]}`), `"data":null`},
		{"kura", ogt("ogt_canli_kura", `{"p_ders":"DERS","p_kura":{"n":3,"cekilen":[2],"goster":2,"cek":7,"gecen":400}}`), `true`},
		{"kurayı görür", ogr(`{}`), `"havuz":[1,2,3]`}, {"kurayı görür", ogr(`{}`), `"goster":2`},
		{"kura kapanır", ogt("ogt_canli_kura", `{"p_ders":"DERS","p_kura":null}`), `true`}, {"kura kapanır", ogr(`{}`), `"kura":null`},
		{"sayfa değişir", ogt("ogt_canli_slayt", `{"p_ders":"DERS","p_slayt":4}`), `true`}, {"eski çizim gelmez", ogr(`{}`), `"sira":[]`},
	} {
		if !strings.Contains(x[1], x[2]) {
			t.Error(x[0], x[1][:min(300, len(x[1]))])
		}
	}
	if c := git("192.168.1.7", "x:8080", "POST", "/yerel/rpc/ogt_canli_cizim", `{}`, cz, J...); c.Code != 404 {
		t.Error("öğrenci çizebildi", c.Code, c.Body)
	}
	w.ders.Son = time.Now().Add(-4 * time.Minute)
	c = git("192.168.1.7", "x:8080", "POST", "/yerel/rpc/ogr_canli", `{}`, cz, J...)
	if !strings.Contains(c.Body.String(), `"ders":null`) {
		t.Error("öğretmen kaybolunca ders bitmedi", c.Body)
	}
	if c := git("127.0.0.1", "localhost:8080", "POST", "/yerel/rpc/ogt_canli_baslat", `{"p_kod":"../../x-1"}`, "", J...); !strings.Contains(c.Body.String(), "bulunamadı") {
		t.Error("kötü kod", c.Body)
	}
}
