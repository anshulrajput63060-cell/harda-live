@echo off
title Harda Live - public link
cd /d "%~dp0"
echo.
echo Website must be running first (start-site.cmd).
echo A public link will appear below. Keep this window open.
echo.
"%~dp0tools\cloudflared.exe" tunnel --url http://127.0.0.1:5173 --no-autoupdate
