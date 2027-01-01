//go:build windows

// Naseej for Windows: opens the site in its own window with Chrome or Edge.
// Build: go-winres make --arch amd64 && GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-H windowsgui -s -w" -o Naseej.exe .
// It stores nothing and sends nothing itself; sign-in and data stay in the browser.
package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"
)

const site = "https://naseej-x.github.io/naseej/"

func regString(root syscall.Handle, path, name string) string {
	p, err := syscall.UTF16PtrFromString(path)
	if err != nil {
		return ""
	}
	var k syscall.Handle
	if syscall.RegOpenKeyEx(root, p, 0, syscall.KEY_READ, &k) != nil {
		return ""
	}
	defer syscall.RegCloseKey(k)
	n, err := syscall.UTF16PtrFromString(name)
	if err != nil {
		return ""
	}
	var typ uint32
	buf := make([]uint16, 1024)
	size := uint32(len(buf) * 2)
	if syscall.RegQueryValueEx(k, n, nil, &typ, (*byte)(unsafe.Pointer(&buf[0])), &size) != nil || typ != syscall.REG_SZ {
		return ""
	}
	return syscall.UTF16ToString(buf)
}

func find(exe, folder string) string {
	const app = `SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\`
	paths := []string{
		regString(syscall.HKEY_CURRENT_USER, app+exe, ""),
		regString(syscall.HKEY_LOCAL_MACHINE, app+exe, ""),
	}
	for _, v := range []string{"ProgramFiles", "ProgramFiles(x86)", "LocalAppData"} {
		if d := os.Getenv(v); d != "" {
			paths = append(paths, filepath.Join(d, folder, exe))
		}
	}
	for _, p := range paths {
		p = strings.Trim(p, `"`)
		if s, err := os.Stat(p); filepath.IsAbs(p) && err == nil && !s.IsDir() {
			return p
		}
	}
	return ""
}

func main() {
	chrome := func() string { return find("chrome.exe", `Google\Chrome\Application`) }
	edge := func() string { return find("msedge.exe", `Microsoft\Edge\Application`) }
	// the person's default browser first, so they are usually signed in already
	order := []func() string{edge, chrome}
	def := regString(syscall.HKEY_CURRENT_USER, `SOFTWARE\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice`, "ProgId")
	if strings.HasPrefix(def, "ChromeHTML") {
		order = []func() string{chrome, edge}
	}
	for _, f := range order {
		if p := f(); p != "" && exec.Command(p, "--app="+site).Start() == nil {
			return
		}
	}
	// neither was found: an ordinary tab in whatever browser there is
	u, _ := syscall.UTF16PtrFromString(site)
	open, _ := syscall.UTF16PtrFromString("open")
	r, _, _ := syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW").Call(0, uintptr(unsafe.Pointer(open)), uintptr(unsafe.Pointer(u)), 0, 0, 1)
	if r <= 32 {
		t, _ := syscall.UTF16PtrFromString("ما لقينا متصفحاً على جهازك. ثبّت Edge أو Chrome ثم افتح نسيج مرة ثانية.")
		c, _ := syscall.UTF16PtrFromString("نسيج")
		syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x180040)
	}
}
