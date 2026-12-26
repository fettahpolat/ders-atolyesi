package main

import (
	"bytes"
	_ "embed"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"
	"unsafe"
)

//go:embed web/simge.ico
var simge []byte

func hataGoster(m string) {
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, w16(m), w16("Ders Atölyesi"), 0x30)
}
func w16(s string) uintptr { p, _ := syscall.UTF16PtrFromString(s); return uintptr(unsafe.Pointer(p)) }
func tarayiciAc(a string) {
	syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW").Call(0, w16("open"), w16(a), 0, 0, 1)
}

// Masaüstü kısayolu Windows'un kendi arayüzüyle (IShellLink) yapılır; gizli PowerShell virüs programlarını kuşkulandırır.
func kisayol(hedef, klasor, ico string) error {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	ole, son := syscall.NewLazyDLL("ole32.dll"), [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}
	ole.NewProc("CoInitializeEx").Call(0, 2)
	defer ole.NewProc("CoUninitialize").Call()
	sinif := syscall.GUID{Data1: 0x00021401, Data4: son}
	link := syscall.GUID{Data1: 0x000214F9, Data4: son}
	dosya := syscall.GUID{Data1: 0x0000010B, Data4: son}
	type nesne struct{ v *[21]uintptr }
	var l, f *nesne
	cagir := func(o *nesne, sira int, a ...uintptr) error {
		if r, _, _ := syscall.SyscallN(o.v[sira], append([]uintptr{uintptr(unsafe.Pointer(o))}, a...)...); int32(r) < 0 {
			return fmt.Errorf("kısayol %d: %x", sira, uint32(r))
		}
		return nil
	}
	if r, _, _ := ole.NewProc("CoCreateInstance").Call(uintptr(unsafe.Pointer(&sinif)), 0, 1, uintptr(unsafe.Pointer(&link)), uintptr(unsafe.Pointer(&l))); int32(r) < 0 || l == nil {
		return fmt.Errorf("kısayol: %x", uint32(r))
	}
	defer cagir(l, 2)
	masa := make([]uint16, 300)
	if r, _, _ := syscall.NewLazyDLL("shell32.dll").NewProc("SHGetFolderPathW").Call(0, 0x10, 0, 0, uintptr(unsafe.Pointer(&masa[0]))); int32(r) < 0 {
		return fmt.Errorf("masaüstü: %x", uint32(r))
	}
	for _, x := range []error{cagir(l, 20, w16(hedef)), cagir(l, 9, w16(klasor)), cagir(l, 17, w16(ico), 0), cagir(l, 0, uintptr(unsafe.Pointer(&dosya)), uintptr(unsafe.Pointer(&f)))} {
		if x != nil {
			return x
		}
	}
	defer cagir(f, 2)
	return cagir(f, 6, w16(filepath.Join(syscall.UTF16ToString(masa), "Ders Atölyesi.lnk")), 1)
}

// İlk açılış: programı ve site paketini kullanıcı klasörüne koyar, masaüstüne kısayol yapar, oradan yeniden başlatır.
// Yönetici izni gerekmez. Güvenlik duvarı izni dosya yerine bağlı olduğu için program hep aynı yerden çalışır.
func kurVeDevret(kok, bu string) bool {
	hedef := filepath.Join(kok, "DersAtolyesi.exe")
	if strings.EqualFold(filepath.Clean(bu), filepath.Clean(hedef)) {
		return false
	}
	if a, err := os.ReadFile(bu); err == nil {
		if b, err := os.ReadFile(hedef); err != nil || !bytes.Equal(a, b) {
			calisaniKapat()
			for i := 0; ; i++ {
				if err = os.WriteFile(hedef, a, 0o755); err == nil {
					break
				}
				if i == 10 {
					hataGoster("Program kurulamadı: " + err.Error())
					return false
				}
				time.Sleep(300 * time.Millisecond)
			}
		}
	}
	if k, err := os.Open(filepath.Join(filepath.Dir(bu), "site.zip")); err == nil {
		if h, err := os.Create(filepath.Join(kok, "site.zip")); err == nil {
			io.Copy(h, k)
			h.Close()
		}
		k.Close()
	}
	ico := filepath.Join(kok, "simge.ico")
	os.WriteFile(ico, simge, 0o644)
	if err := kisayol(hedef, kok, ico); err != nil {
		hataGoster("Masaüstü kısayolu yapılamadı. Programı şuradan açabilirsin: " + hedef)
	}
	if err := exec.Command(hedef).Start(); err != nil {
		hataGoster("Program başlatılamadı: " + err.Error())
	}
	return true
}
func calisaniKapat() {
	for _, k := range []int{8080, 8090} {
		if bizdenMi(k) {
			q, _ := http.NewRequest("POST", fmt.Sprintf("http://localhost:%d/yerel/kapat", k), nil)
			q.Header.Set("X-Yerel", "1")
			if r, err := http.DefaultClient.Do(q); err == nil {
				r.Body.Close()
			}
			time.Sleep(800 * time.Millisecond)
		}
	}
}
