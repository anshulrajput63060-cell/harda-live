@echo off
title Harda Live - start
cd /d "%~dp0"

echo Starting Harda Live API...
start "Harda Live API" /min "%~dp0tools\jdk\bin\java.exe" -jar "%~dp0backend\target\harda-live-api-1.0.0.jar" --spring.profiles.active=dev

echo Waiting for API...
timeout /t 15 >nul

echo Starting website...
start "Harda Live Web" /min cmd /c "cd /d "%~dp0frontend" && bun run dev"

timeout /t 6 >nul
start "" http://localhost:5173
exit
