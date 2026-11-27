@echo off
chcp 65001 >nul
title 고르다 - 개발 서버
cd /d "%~dp0"

rem 이미 켜져 있으면 브라우저만 연다
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 http://localhost:3000 | Out-Null; exit 0 } catch { exit 1 }"
if %errorlevel%==0 (
  echo 서버가 이미 켜져 있습니다. 브라우저를 엽니다.
  start "" http://localhost:3000
  timeout /t 3 >nul
  exit /b
)

if not exist node_modules (
  echo 처음 실행이라 필요한 파일을 설치합니다. 몇 분 걸릴 수 있어요.
  call npm install
)

echo.
echo  사이트를 켜는 중입니다. 준비되면 브라우저가 저절로 열립니다.
echo  이 창을 닫으면 사이트와 쿠팡 자동 갱신이 함께 꺼집니다.
echo.

rem 서버가 준비되면 브라우저를 연다 (최대 2분 기다림)
start "" /min powershell -NoProfile -WindowStyle Hidden -Command "for($i=0;$i -lt 120;$i++){ try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://localhost:3000 | Out-Null; Start-Process 'http://localhost:3000'; break } catch { Start-Sleep 1 } }"

call npm run dev
pause
