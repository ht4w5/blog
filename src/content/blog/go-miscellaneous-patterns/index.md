---
title: "Go Miscellaneous Patterns"
date: 2026-12-11
description: "Some go pattern snippets for quick lookup."
tags: [ "Go" ]
draft: false
---

## Graceful Shutdown

### Notify Context

For cli programs on Linux / Windows.

```go
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()
```

On Linux, `os.Interrupt` = `SIGINT`; `syscall.SIGTERM` = `SIGTERM`.

On Windows, `os.Interrupt` = `CTRL_C_EVENT` / `CTRL_BREAK_EVENT`; `syscall.SIGTERM` = `CTRL_CLOSE_EVENT` / `CTRL_LOGOFF_EVENT` / `CTRL_SHUTDOWN_EVENT`.

Note that on Linux `syscall.SIGTERM` is usually non-enforcing leaving unlimited clean-up time while on Windows there's a ~5 second timeout after which the process is killed.

#### References
- https://pkg.go.dev/os/signal#NotifyContext
- https://pkg.go.dev/os#Interrupt
- https://pkg.go.dev/syscall#SIGTERM
- https://pkg.go.dev/os/signal#hdr-Windows
- https://learn.microsoft.com/en-us/windows/console/handlerroutine

## Build

### Application Identity

Universal boilerplate package for application identity. Most values are injected via linker flags.


`internal/identity.go`:
```go
package identity

import "runtime"

var (
	name      = "app"
	version   = "unknown"
	commit    = "unknown"
	buildDate = "unknown"
	dirtyFlag = "unknown" // "true", "false" or "unknown"
)

var (
	goVersion = runtime.Version()
	platform  = runtime.GOOS + "/" + runtime.GOARCH
	dirty     = dirtyFlag == "true"
	summary   = name + " " + version + " " + commit + " " + buildDate + " (" + goVersion + " " + platform + ")"
	userAgent = name + "/" + version + " (" + runtime.GOOS + "; " + runtime.GOARCH + ") " + goVersion + " commit/" + commit
)

func Name() string { return name }

func Version() string { return version }

func Commit() string { return commit }

func BuildDate() string { return buildDate }

func Dirty() string { return dirtyFlag }

func IsDirty() bool { return dirty }

func GoVersion() string { return goVersion }

func Platform() string { return platform }

func Summary() string { return summary }

func UserAgent() string { return userAgent }
```

Makefile snippet:

```make
BINARY := bin/main
MODULE := example.com/module
IDENT  := $(MODULE)/internal/identity

VERSION ?= $(shell git describe --tags --always 2>/dev/null || echo unknown)
COMMIT  ?= $(shell git describe --always --dirty --match="" 2>/dev/null || echo unknown)
DATE    ?= $(shell date -u +%Y-%m-%dT%H:%M:%SZ)
DIRTY   ?= $(shell if ! git rev-parse --git-dir >/dev/null 2>&1; then echo unknown; \
	elif git diff-index --quiet HEAD -- 2>/dev/null; then echo false; else echo true; fi)

LDFLAGS := -X '$(IDENT).version=$(VERSION)' -X '$(IDENT).commit=$(COMMIT)' \
	-X '$(IDENT).buildDate=$(DATE)' -X '$(IDENT).dirtyFlag=$(DIRTY)'

.PHONY: build

build:
	go build -trimpath -ldflags "$(LDFLAGS)" -o $(BINARY) .
```

Example values:

```text
app
0.1.1
e85c8c4-dirty
2026-12-10T19:44:53Z
true
true
go1.27.4
linux/amd64
app 0.1.1 e85c8c4-dirty 2026-12-10T19:44:53Z (go1.27.4 linux/amd64)
app/0.1.1 (linux; amd64) go1.27.4 commit/e85c8c4-dirty
```
