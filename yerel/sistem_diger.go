//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/exec"
	"runtime"
)

func hataGoster(m string)             { fmt.Fprintln(os.Stderr, m) }
func kurVeDevret(kok, bu string) bool { return false }
func tarayiciAc(a string) {
	ad := "xdg-open"
	if runtime.GOOS == "darwin" {
		ad = "open"
	}
	exec.Command(ad, a).Start()
}
