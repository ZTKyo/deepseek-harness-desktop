@echo off
rem DSH Harness (PowerShell 原生感客户端) - double-click me.
rem SAC-safe: builds a WPF + WebView2 window at runtime under the Microsoft-signed
rem powershell.exe, so Smart App Control has nothing unsigned to block.
rem The script immediately re-launches itself with CREATE_NO_WINDOW (no console at
rem all), so only a brief console flash occurs and nothing lingers.
rem Starts the dsh web server if needed, then opens the GUI in a standalone window.
setlocal
powershell -NoProfile -STA -File "%~dp0DSH-Harness-PS.ps1" %*
endlocal
