package main

import (
	"encoding/json"
	"errors"
	"html"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
)

// Canlı ders. Adlar ve yanıtlar supabase/60_canli_ders.sql ile aynıdır; js/canli.js ikisine de aynı biçimde sorar.
// Her şey bellektedir: program kapanınca öğrenci adları silinir.
type Ogrenci struct {
	ID, Ad string
	Son    time.Time
	Durum  string // katildi, pencere, arka, kapatti; boş: bu derse katılmadı
	DSon   time.Time
}
type Ders struct {
	ID, Kod, Baslik string
	Slayt           int
	Oynar           *bool
	Sn              float64
	An, Son         time.Time
	Tahta           Tahta
}

// Tahtadaki kalem ve kura (supabase/77_canli_kalem_kura.sql). Ders bitince ya da konu değişince silinir.
type Tahta struct {
	Surum  int64 // 0: kalem de kura da yok
	Slayt  int   // çizimin yapıldığı sayfa
	Ekran  map[string]float64
	Sira   []int64
	Cizim  map[int64]json.RawMessage
	Kura   *Kura
	KuraAn time.Time
}

// Yerel sınıfta öğrenci listesi olmadığı için kura numarayla çekilir.
type Kura struct {
	N       int     `json:"n"`
	Cekilen []int   `json:"cekilen"`
	Goster  *int    `json:"goster"`
	Cek     int64   `json:"cek"`
	Gecen   float64 `json:"gecen"`
}

const sessizlik = 3 * time.Minute // öğretmenden bu kadar ses gelmezse ders biter
const enCokOgrenci = 300

var kodBicim = regexp.MustCompile(`^[a-z]{2,20}-\d{1,3}$`)
var baslikBicim = regexp.MustCompile(`<span class="btitle">([^<]*)</span>`)

func (s *Sunucu) suren() *Ders { // s.k kilidi tutulurken
	if s.ders != nil && time.Since(s.ders.Son) > sessizlik {
		s.ders = nil
	}
	return s.ders
}
func (s *Sunucu) dersVarMi() bool { s.k.Lock(); defer s.k.Unlock(); return s.suren() != nil }

func (d *Ders) json() map[string]any {
	m := map[string]any{"id": d.ID, "sube_id": "sinif", "sube": "Bu sınıf", "kod": d.Kod, "baslik": d.Baslik, "slayt": d.Slayt, "video": nil, "tahta": d.Tahta.Surum}
	if d.Oynar != nil {
		sn := d.Sn
		if *d.Oynar {
			sn += time.Since(d.An).Seconds()
		}
		m["video"] = map[string]any{"oynar": *d.Oynar, "sn": sn}
	}
	return m
}
func dersJSON(d *Ders) any {
	if d == nil {
		return nil
	}
	return d.json()
}

// Öğrenci sitede mi? Sayfalar en geç 20 saniyede bir sorar; gizli sekmede tarayıcı bunu dakikada bire düşürür.
func (o *Ogrenci) sitede() bool { return time.Since(o.Son) < 75*time.Second }

func (o *Ogrenci) hal() string {
	sinir := 30 * time.Second
	if o.Durum == "arka" {
		sinir = 100 * time.Second
	}
	switch {
	case o.Durum == "" && o.sitede():
		return "bekliyor"
	case o.Durum == "":
		return "yok"
	case time.Since(o.DSon) > sinir:
		return "kapatti"
	}
	return o.Durum
}

func (s *Sunucu) liste() []map[string]any {
	l := []map[string]any{}
	for id, o := range s.ogr {
		if o.Durum == "" && time.Since(o.Son) > 15*time.Minute {
			delete(s.ogr, id)
			continue
		}
		l = append(l, map[string]any{"id": o.ID[:8], "ad": o.Ad, "durum": o.hal()})
	}
	sort.Slice(l, func(a, b int) bool {
		return l[a]["ad"].(string)+l[a]["id"].(string) < l[b]["ad"].(string)+l[b]["id"].(string)
	})
	return l
}

func sinirla(n int) int { return max(0, min(500, n)) }

type istek struct {
	Kod   *string `json:"p_kod"`
	Ders  string  `json:"p_ders"`
	Slayt int     `json:"p_slayt"`
	Oynar *bool   `json:"p_oynar"`
	Sn    float64 `json:"p_sn"`
	Durum string  `json:"p_durum"`

	Ekran   map[string]float64 `json:"p_ekran"`
	Sira    []int64            `json:"p_sira"`
	Yeni    []json.RawMessage  `json:"p_yeni"`
	Kura    *Kura              `json:"p_kura"`
	Bilinen int64              `json:"p_bilinen"`
}

func (s *Sunucu) dersBasligi(kod string) (string, error) {
	if !kodBicim.MatchString(kod) {
		return "", errors.New("Bu konu bulunamadı.")
	}
	b, err := os.ReadFile(filepath.Join(s.site.Klasor, "tahta-"+kod+".html"))
	if err != nil {
		return "", errors.New("Bu konunun tahta sayfası yok.")
	}
	if m := baslikBicim.FindSubmatch(b); m != nil {
		t := html.UnescapeString(string(m[1]))
		if _, son, var_ := strings.Cut(t, " · "); var_ {
			t = son
		}
		return t, nil
	}
	return kod, nil
}

func (s *Sunucu) ogretmenIsi(ad string, i istek) (any, error) {
	s.k.Lock()
	defer s.k.Unlock()
	d := s.suren()
	bu := d != nil && d.ID == i.Ders
	switch ad {
	case "ogt_canli_subeler":
		subeler := []any{}
		if i.Kod != nil {
			n := 0
			for _, o := range s.ogr {
				if o.sitede() {
					n++
				}
			}
			subeler = append(subeler, map[string]any{"id": "sinif", "ad": "Bu sınıf", "kurum": "Yerel ağ", "ogrenci": n, "acik": n})
		}
		return map[string]any{"subeler": subeler, "ders": dersJSON(d)}, nil
	case "ogt_canli_baslat":
		if i.Kod == nil {
			return nil, errors.New("Konu seçilmedi.")
		}
		baslik, err := s.dersBasligi(*i.Kod)
		if err != nil {
			return nil, err
		}
		if d == nil {
			d = &Ders{ID: rasgele()}
			for _, o := range s.ogr {
				o.Durum = ""
			}
		}
		if d.Kod != *i.Kod {
			d.Tahta = Tahta{}
		}
		d.Kod, d.Baslik, d.Slayt, d.Oynar, d.Son = *i.Kod, baslik, sinirla(i.Slayt), nil, time.Now()
		s.ders = d
		s.haber("h")
		return d.json(), nil
	case "ogt_canli_slayt":
		if !bu {
			return false, nil
		}
		d.Slayt, d.Oynar, d.Sn, d.An, d.Son = sinirla(i.Slayt), i.Oynar, max(0, i.Sn), time.Now(), time.Now()
		s.haber("h")
		return true, nil
	case "ogt_canli_cizim":
		if !bu {
			return nil, nil
		}
		return s.cizimYaz(&d.Tahta, i)
	case "ogt_canli_kura":
		if !bu {
			return false, nil
		}
		if i.Kura != nil && (len(i.Kura.Cekilen) > 60 || i.Kura.N > 60) {
			return nil, errors.New("Kura çok büyük.")
		}
		d.Tahta.Kura = i.Kura
		if i.Kura != nil {
			d.Tahta.KuraAn = time.Now().Add(-time.Duration(min(86400e3, max(0, i.Kura.Gecen))) * time.Millisecond)
		}
		s.tahtaYeni(&d.Tahta)
		return true, nil
	case "ogt_canli_durum":
		if !bu {
			return nil, nil
		}
		d.Son = time.Now()
		m := d.json()
		m["ogrenciler"] = s.liste()
		return m, nil
	case "ogt_canli_bitir":
		if !bu {
			return false, nil
		}
		s.ders = nil
		s.haber("h")
		return true, nil
	}
	return nil, errors.New("does not exist")
}

func (s *Sunucu) ogrenciIsi(o *Ogrenci, durum string) any {
	s.k.Lock()
	defer s.k.Unlock()
	o.Son = time.Now()
	d := s.suren()
	if d != nil && (durum == "katildi" || durum == "pencere" || durum == "arka" || durum == "kapatti") {
		degisti := o.Durum != durum
		o.Durum, o.DSon = durum, time.Now()
		if degisti {
			s.haber("d")
		}
	}
	return map[string]any{"kanal": "yerel", "ders": dersJSON(d)}
}

func (s *Sunucu) tahtaYeni(t *Tahta) { // sürüm hiç geri gitmez, iki derste aynı olmaz
	s.surum = max(s.surum+1, time.Now().UnixMilli())
	t.Surum = s.surum
	s.haber("c")
}

// "tamam" ya da "eksik" (sırada olup burada olmayan çizgi var, öğretmenin sayfası hepsini yeniden yollar)
func (s *Sunucu) cizimYaz(t *Tahta, i istek) (any, error) {
	if len(i.Sira) > 3000 {
		return nil, errors.New("Çizim çok büyük.")
	}
	if len(i.Sira) > 0 {
		for _, k := range []string{"g", "h", "sg", "sh", "g0", "h0"} {
			if i.Ekran[k] < 1 || i.Ekran[k] > 10000 {
				return nil, errors.New("Ekran ölçüsü eksik.")
			}
		}
	}
	yeni := map[int64]json.RawMessage{}
	for _, n := range i.Yeni {
		var x struct{ No int64 }
		if json.Unmarshal(n, &x) == nil {
			yeni[x.No] = n
		}
	}
	hepsi, sonuc := map[int64]json.RawMessage{}, "tamam"
	for _, no := range i.Sira {
		if n, ok := t.Cizim[no]; ok {
			hepsi[no] = n
		} else if n, ok := yeni[no]; ok {
			hepsi[no] = n
		} else {
			sonuc = "eksik"
		}
	}
	t.Slayt, t.Ekran, t.Sira, t.Cizim = sinirla(i.Slayt), i.Ekran, i.Sira, hepsi
	s.tahtaYeni(t)
	return sonuc, nil
}

func (s *Sunucu) ogrenciTahta(o *Ogrenci, bilinen int64) any {
	s.k.Lock()
	defer s.k.Unlock()
	o.Son = time.Now()
	d := s.suren()
	if d == nil {
		return nil
	}
	t, sira, yeni := &d.Tahta, []int64{}, []json.RawMessage{}
	if t.Slayt == d.Slayt {
		for _, no := range t.Sira {
			sira = append(sira, no)
			if n, ok := t.Cizim[no]; ok && no > bilinen {
				yeni = append(yeni, n)
			}
		}
	}
	var kura any
	if k := t.Kura; k != nil {
		havuz := []int{}
		for n := 1; n <= max(2, k.N); n++ {
			havuz = append(havuz, n)
		}
		kura = map[string]any{"isim": false, "goster": k.Goster, "cekilen": append([]int{}, k.Cekilen...), "havuz": havuz, "cek": k.Cek, "gecen": time.Since(t.KuraAn).Milliseconds()}
	}
	return map[string]any{"surum": t.Surum, "slayt": d.Slayt, "ekran": t.Ekran, "sira": sira, "yeni": yeni, "kura": kura}
}
