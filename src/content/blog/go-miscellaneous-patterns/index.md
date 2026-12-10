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
