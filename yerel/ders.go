package main

import (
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
	m := map[string]any{"id": d.ID, "sube_id": "sinif", "sube": "Bu sınıf", "kod": d.Kod, "baslik": d.Baslik, "slayt": d.Slayt, "video": nil}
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
