// Ders Atölyesi yerel sunucu: siteyi öğretmenin bilgisayarından, internetsiz dağıtır (docs/MIMARI.md 6.51).
// Öğretmen aynı bilgisayardan (localhost), öğrenciler aynı ağdan tarayıcıyla bağlanır.
package main

import (
	"embed"
	"flag"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"time"
)

var programSurumu = "1.0.0"

//go:embed web
var web embed.FS

func main() {
	klasor := flag.String("klasor", "", "verilerin duracağı klasör (boşsa kullanıcı klasörü)")
	kapi := flag.Int("kapi", 0, "ağ kapısı (boşsa 8080, doluysa 8090)")
	sessiz := flag.Bool("sessiz", false, "kurulum yapma, tarayıcı açma")
	guncelleme := flag.Bool("guncelleme", true, "internet varken siteyi güncelle")
	flag.Parse()

	kok := *klasor
	if kok == "" {
		k, err := os.UserCacheDir() // Windows: %LocalAppData%
		if err != nil {
			hataGoster("Kullanıcı klasörü bulunamadı: " + err.Error())
			return
		}
		kok = filepath.Join(k, "DersAtolyesi")
	}
	if err := os.MkdirAll(kok, 0o755); err != nil {
		hataGoster("Klasör açılamadı: " + err.Error())
		return
	}
	bu, _ := os.Executable()
	paket := filepath.Join(filepath.Dir(bu), "site.zip")
	if !*sessiz && kurVeDevret(kok, bu) {
		return
	}
	kapilar := []int{8080, 8090}
	if *kapi != 0 {
		kapilar = []int{*kapi}
	}
	var dinle net.Listener
	var no int
	for _, k := range kapilar {
		if bizdenMi(k) { // zaten çalışıyor: yalnız paneli aç
			if !*sessiz {
				tarayiciAc(fmt.Sprintf("http://localhost:%d/yerel/", k))
			}
			return
		}
		l, err := net.Listen("tcp", fmt.Sprintf(":%d", k))
		if err == nil {
			dinle, no = l, k
			break
		}
	}
	if dinle == nil {
		hataGoster("Program açılamadı: 8080 ve 8090 numaralı ağ kapılarını başka bir program kullanıyor.")
		return
	}
	if f, err := os.Create(filepath.Join(kok, "gunluk.txt")); err == nil {
		log.SetOutput(f)
	}
	site := &Site{Kok: kok, Klasor: filepath.Join(kok, "site")}
	s := yeniSunucu(site, no)
	go func() {
		site.Hazirla(paket)
		for *guncelleme {
			site.Guncelle(s.dersVarMi)
			time.Sleep(time.Hour)
		}
	}()
	if !*sessiz {
		tarayiciAc(fmt.Sprintf("http://localhost:%d/yerel/", no))
	}
	sunucu := &http.Server{Handler: s, ReadHeaderTimeout: 10 * time.Second}
	go func() { <-s.kapat; time.Sleep(300 * time.Millisecond); sunucu.Close() }()
	log.Print("çalışıyor: ", no)
	if err := sunucu.Serve(dinle); err != nil && err != http.ErrServerClosed {
		hataGoster("Sunucu durdu: " + err.Error())
	}
}

// Bu kapıda bizim program mı çalışıyor?
func bizdenMi(kapi int) bool {
	c := http.Client{Timeout: 700 * time.Millisecond}
	r, err := c.Get(fmt.Sprintf("http://localhost:%d/yerel/ben", kapi))
	if err != nil {
		return false
	}
	defer r.Body.Close()
	return r.Header.Get("X-Ders-Atolyesi") != ""
}
