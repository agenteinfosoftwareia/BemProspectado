@echo off
title Bem Prospectado (Angular)
cd /d "%~dp0"
if exist ".node\node.exe" set "PATH=%~dp0.node;%PATH%"
set "NG_CLI_ANALYTICS=false"
echo Para parar o site, feche esta janela.
call npx ng serve --open
pause
