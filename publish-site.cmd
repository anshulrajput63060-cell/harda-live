@echo off
title Harda Live - publish to GitHub
cd /d "%~dp0"
echo Local API (port 8080) must be running. Start it with start-site.cmd
echo.
bun scripts/build-static-data.mjs || goto fail
call bash scripts/build-static-site.sh || goto fail
set "TMP=%TEMP%\harda-pages-%RANDOM%"
mkdir "%TMP%"
xcopy /E /I /Y /Q "frontend\dist" "%TMP%" >nul
cd /d "%TMP%"
git init -q -b main
git config user.name "anshulrajput63060-cell"
git config user.email "anshulrajput63060-cell@users.noreply.github.com"
git add -A
git commit -q -m "Update site content"
set GIT_TERMINAL_PROMPT=0
git push -q --force "https://github.com/anshulrajput63060-cell/anshulrajput63060-cell.github.io.git" main || goto fail
echo.
echo Done: https://anshulrajput63060-cell.github.io/
pause
exit

:fail
echo.
echo Publish failed. Check that the API is running and git login works.
pause
