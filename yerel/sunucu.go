package main

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"mime"
	"net"
	"net/http"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"time"
	"unicode"
)

type Sunucu struct {
	site  *Site
	kapi  int
	k     sync.Mutex
	ogr   map[string]*Ogrenci
	ders  *Ders
	surum int64                // kalem ve kuranın son sürümü
	dinle map[chan string]bool // true: öğretmen
	kapat chan struct{}
	bir   sync.Once
}

func yeniSunucu(site *Site, kapi int) *Sunucu {
	// Windows'ta türler kayıt defterinden okunur ve .js bazen text/plain çıkar; betik çalışmaz. Elle yazılır.
	for u, t := range map[string]string{".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
		".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".mp4": "video/mp4", ".mp3": "audio/mpeg",
		".wav": "audio/wav", ".wasm": "application/wasm", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".pdf": "application/pdf", ".vtt": "text/vtt; charset=utf-8", ".sb3": "application/x-scratch", ".cur": "image/x-icon", ".ico": "image/x-icon"} {
		mime.AddExtensionType(u, t)
	}
	return &Sunucu{site: site, kapi: kapi, ogr: map[string]*Ogrenci{}, dinle: map[chan string]bool{}, kapat: make(chan struct{})}
}

func rasgele() string { b := make([]byte, 16); rand.Read(b); return hex.EncodeToString(b) }

// Öğretmen: programın çalıştığı bilgisayarda localhost adresini açan kişi. Host da bakılır:
// kötü bir site kendi adını 127.0.0.1'e çevirip (DNS rebinding) buraya ulaşamasın.
func ogretmenMi(r *http.Request) bool {
	h, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil || !net.ParseIP(h).IsLoopback() {
		return false
	}
	ad := r.Host
	if a, _, err := net.SplitHostPort(ad); err == nil {
		ad = a
	}
	return ad == "localhost" || ad == "127.0.0.1"
}

func jsonYaz(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	json.NewEncoder(w).Encode(v)
}

func adTemizle(s string) string {
	s = strings.Map(func(r rune) rune {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || r == ' ' || r == '.' || r == '-' || r == '\'' {
			return r
		}
		return -1
	}, s)
	r := []rune(strings.Join(strings.Fields(s), " "))
	if len(r) > 40 {
		r = r[:40]
	}
	return strings.TrimSpace(string(r))
}

var kimlikBicim = regexp.MustCompile(`^[0-9a-f]{32}$`)

// Çerez "kimlik|ad" taşır; program yeniden açılınca öğrenci adını bir daha yazmaz.
func (s *Sunucu) ogrenci(r *http.Request) *Ogrenci {
	c, err := r.Cookie("da_yerel")
	if err != nil {
		return nil
	}
	id, ad, _ := strings.Cut(c.Value, "|")
	ad, _ = url.QueryUnescape(ad)
	ad = adTemizle(ad)
	if !kimlikBicim.MatchString(id) || ad == "" {
		return nil
	}
	s.k.Lock()
	defer s.k.Unlock()
	o := s.ogr[id]
	if o == nil {
		if len(s.ogr) >= enCokOgrenci {
			return nil
		}
		o = &Ogrenci{ID: id}
		s.ogr[id] = o
	}
	o.Ad = ad
	return o
}

func (s *Sunucu) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("X-Content-Type-Options", "nosniff")
	ogt := ogretmenMi(r)
	if y, var_ := strings.CutPrefix(r.URL.Path, "/yerel/"); var_ || r.URL.Path == "/yerel" {
		s.yerel(w, r, y, ogt)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "Olmaz", http.StatusMethodNotAllowed)
		return
	}
	y := path.Clean("/" + r.URL.Path)
	if y == "/" {
		if ogt {
			http.Redirect(w, r, "/yerel/", http.StatusFound)
			return
		}
		y = "/index.html"
	}
	s.dosya(w, r, y, ogt)
}

func (s *Sunucu) dosya(w http.ResponseWriter, r *http.Request, y string, ogt bool) {
	for _, p := range strings.Split(y, "/") {
		if strings.HasPrefix(p, ".") || strings.ContainsAny(p, `\:`) {
			http.NotFound(w, r)
			return
		}
	}
	html := strings.HasSuffix(y, ".html") && !strings.HasPrefix(y, "/scratch3/")
	var o *Ogrenci
	if html && !ogt {
		if o = s.ogrenci(r); o == nil {
			http.Redirect(w, r, "/yerel/gir?git="+url.QueryEscape(strings.TrimPrefix(y, "/")), http.StatusFound)
			return
		}
	}
	s.site.k.RLock() // güncelleme dosyaları değiştirirken yarım dosya okunmasın
	b, err := os.ReadFile(filepath.Join(s.site.Klasor, filepath.FromSlash(y)))
	s.site.k.RUnlock()
	if err != nil {
		if !s.site.hazirMi() {
			http.Redirect(w, r, "/yerel/", http.StatusFound)
			return
		}
		http.NotFound(w, r)
		return
	}
	if html {
		kim := map[string]string{"rol": "ogretmen", "ad": "Öğretmen"}
		if !ogt {
			kim = map[string]string{"rol": "ogrenci", "ad": o.Ad}
		}
		j, _ := json.Marshal(kim) // < > & kaçırılır
		b = bytes.Replace(b, []byte("<head>"), []byte("<head><script>window.DA_YEREL="+string(j)+"</script>"), 1)
		w.Header().Set("Cache-Control", "no-store")
	} else if r.URL.Query().Has("v") || strings.HasPrefix(y, "/scratch3/") {
		w.Header().Set("Cache-Control", "max-age=3600")
	} else {
		w.Header().Set("Cache-Control", "no-cache")
	}
	http.ServeContent(w, r, path.Base(y), time.Time{}, bytes.NewReader(b))
}

func (s *Sunucu) sayfa(w http.ResponseWriter, ad string) {
	b, _ := web.ReadFile("web/" + ad)
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Write(b)
}

func (s *Sunucu) yerel(w http.ResponseWriter, r *http.Request, y string, ogt bool) {
	yaz := r.Method == http.MethodPost
	// Öğretmen işi özel başlık ister: başka bir site tarayıcı üzerinden bu isteği gönderemez.
	yetkili := ogt && yaz && r.Header.Get("X-Yerel") == "1"
	sinir := int64(4096)
	if yetkili && y == "rpc/ogt_canli_cizim" {
		sinir = 2 << 20
	}
	r.Body = http.MaxBytesReader(w, r.Body, sinir)
	switch {
	case y == "ben":
		w.Header().Set("X-Ders-Atolyesi", programSurumu)
		w.Write([]byte("ders-atolyesi"))
	case y == "":
		if ogt {
			s.sayfa(w, "panel.html")
		} else if !s.site.hazirMi() {
			s.sayfa(w, "bekle.html")
		} else {
			http.Redirect(w, r, "/index.html", http.StatusFound)
		}
	case y == "gir" && !yaz:
		s.sayfa(w, "gir.html")
	case y == "gir" && yaz:
		var g struct{ Ad string }
		json.NewDecoder(r.Body).Decode(&g)
		ad := adTemizle(g.Ad)
		if len([]rune(ad)) < 2 {
			jsonYaz(w, map[string]any{"error": "Adını yaz."})
			return
		}
		id := rasgele()
		if c, err := r.Cookie("da_yerel"); err == nil {
			if e, _, _ := strings.Cut(c.Value, "|"); kimlikBicim.MatchString(e) {
				id = e
			}
		}
		http.SetCookie(w, &http.Cookie{Name: "da_yerel", Value: id + "|" + url.QueryEscape(ad), Path: "/", HttpOnly: true, SameSite: http.SameSiteLaxMode, MaxAge: 6 * 3600})
		jsonYaz(w, map[string]any{"data": true})
	case y == "cik" && yaz:
		if o := s.ogrenci(r); o != nil {
			s.k.Lock()
			delete(s.ogr, o.ID)
			s.haber("d")
			s.k.Unlock()
		}
		http.SetCookie(w, &http.Cookie{Name: "da_yerel", Path: "/", MaxAge: -1})
		jsonYaz(w, map[string]any{"data": true})
	case y == "olay":
		s.olay(w, r, ogt)
	case y == "rpc/ogr_canli" && yaz:
		var i istek
		if r.Header.Get("Content-Type") == "application/json" {
			json.NewDecoder(r.Body).Decode(&i)
		} else { // sendBeacon: sayfa kapanıyor
			b, _ := io.ReadAll(r.Body)
			q, _ := url.ParseQuery(string(b))
			i.Durum = q.Get("p_durum")
		}
		if o := s.ogrenci(r); o != nil && !ogt {
			jsonYaz(w, map[string]any{"data": s.ogrenciIsi(o, i.Durum)})
		} else {
			jsonYaz(w, map[string]any{"data": nil})
		}
	case y == "rpc/ogr_canli_tahta" && yaz:
		var i istek
		json.NewDecoder(r.Body).Decode(&i)
		if o := s.ogrenci(r); o != nil && !ogt {
			jsonYaz(w, map[string]any{"data": s.ogrenciTahta(o, i.Bilinen)})
		} else {
			jsonYaz(w, map[string]any{"data": nil})
		}
	case strings.HasPrefix(y, "rpc/ogt_") && yetkili:
		var i istek
		if err := json.NewDecoder(r.Body).Decode(&i); err != nil {
			jsonYaz(w, map[string]any{"error": "İstek okunamadı."})
			return
		}
		v, err := s.ogretmenIsi(strings.TrimPrefix(y, "rpc/"), i)
		if err != nil {
			jsonYaz(w, map[string]any{"error": err.Error()})
			return
		}
		jsonYaz(w, map[string]any{"data": v})
	case y == "hal" && ogt:
		s.k.Lock()
		d, l := dersJSON(s.suren()), s.liste()
		s.k.Unlock()
		ad, _ := os.Hostname()
		jsonYaz(w, map[string]any{"kapi": s.kapi, "adresler": adresler(), "bilgisayar": ad, "site": s.site.hal(), "ders": d, "ogrenciler": l, "program": programSurumu})
	case y == "guncelle" && yetkili:
		go s.site.Guncelle(s.dersVarMi)
		jsonYaz(w, map[string]any{"data": true})
	case y == "kapat" && yetkili:
		jsonYaz(w, map[string]any{"data": true})
		s.bir.Do(func() { close(s.kapat) })
	default:
		http.NotFound(w, r)
	}
}

/* ---------- anlık haber (SSE): "h" (sayfa, video) ve "c" (kalem, kura) öğrencilere, "d" öğretmene ---------- */
func (s *Sunucu) haber(ad string) { // s.k kilidi tutulurken
	for c, ogt := range s.dinle {
		// "h" alan sayfa kalemin sürümüne de bakar; bekleyen haber varken "c" gerekmez, "h"nin yerini de tutmasın
		if ogt == (ad == "d") && (ad != "c" || len(c) == 0) {
			select {
			case c <- ad:
			default: // zaten bekleyen haberi var
			}
		}
	}
}
func (s *Sunucu) olay(w http.ResponseWriter, r *http.Request, ogt bool) {
	if !ogt && s.ogrenci(r) == nil {
		http.Error(w, "Giriş yok", http.StatusForbidden)
		return
	}
	c := make(chan string, 2)
	s.k.Lock()
	if len(s.dinle) > 2*enCokOgrenci {
		s.k.Unlock()
		http.Error(w, "Dolu", http.StatusServiceUnavailable)
		return
	}
	s.dinle[c] = ogt
	s.k.Unlock()
	defer func() { s.k.Lock(); delete(s.dinle, c); s.k.Unlock() }()
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-store")
	f := http.NewResponseController(w)
	fmt.Fprint(w, "retry: 1500\n\n: merhaba\n\n")
	f.Flush()
	t := time.NewTicker(20 * time.Second)
	defer t.Stop()
	for {
		m := ": ses\n\n"
		select {
		case <-r.Context().Done():
			return
		case <-s.kapat:
			return
		case ad := <-c:
			m = "event: " + ad + "\ndata: 1\n\n"
		case <-t.C:
		}
		f.SetWriteDeadline(time.Now().Add(10 * time.Second))
		if _, err := io.WriteString(w, m); err != nil || f.Flush() != nil {
			return
		}
	}
}

// Öğrencilerin yazacağı adresler; çıkış ağının adresi başta.
func adresler() []string {
	var ilk string
	if c, err := net.Dial("udp4", "192.0.2.1:9"); err == nil { // paket gitmez, yalnız çıkış arayüzünü öğretir
		ilk = c.LocalAddr().(*net.UDPAddr).IP.String()
		c.Close()
	}
	l := []string{}
	if ilk != "" {
		l = append(l, ilk)
	}
	a, _ := net.InterfaceAddrs()
	for _, x := range a {
		if n, ok := x.(*net.IPNet); ok && n.IP.To4() != nil && !n.IP.IsLoopback() && !n.IP.IsLinkLocalUnicast() && n.IP.String() != ilk {
			l = append(l, n.IP.String())
		}
	}
	return l
}
