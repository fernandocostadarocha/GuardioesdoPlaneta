@echo off
setlocal
set "SOURCE=%~dp0"
set "WORK=%LOCALAPPDATA%\GuardioesDoPlaneta\GameBuild"

where node.exe >nul 2>&1
if errorlevel 1 goto nodeerror
where npm.cmd >nul 2>&1
if errorlevel 1 goto nodeerror

echo Preparando a versao 0.2.0 em armazenamento local...
if not exist "%WORK%" mkdir "%WORK%"
robocopy "%SOURCE%." "%WORK%" /E /R:1 /W:1 /XD node_modules build dist release .git .gradle DerivedData Pods /XF *.log local.properties /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 goto copyerror
cd /d "%WORK%"
if errorlevel 1 goto copyerror

if not exist "node_modules\.bin\vite.cmd" goto dependencies
if not exist "node_modules\.guardioes-package-lock.json" goto validate
fc /b "package-lock.json" "node_modules\.guardioes-package-lock.json" >nul 2>&1
if errorlevel 1 goto dependencies
goto ready

:validate
call npm.cmd ls --depth=0 >nul 2>&1
if errorlevel 1 goto dependencies
copy /y "package-lock.json" "node_modules\.guardioes-package-lock.json" >nul
goto ready

:dependencies
echo Instalando dependencias locais...
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto installerror
if not exist "node_modules\.bin\vite.cmd" goto installerror
copy /y "package-lock.json" "node_modules\.guardioes-package-lock.json" >nul
if errorlevel 1 goto installerror

:ready
if /i "%~1"=="--test" goto tests
if /i "%~1"=="--build" goto build
echo Abrindo o jogo com recursos, trilhas e efeitos atualizados...
echo Para testes use iniciar-jogo.cmd --test
echo Para compilar use iniciar-jogo.cmd --build
call npm.cmd run dev -- --open
if errorlevel 1 goto failed
exit /b 0

:tests
call npm.cmd test
if errorlevel 1 goto failed
exit /b 0

:build
call npm.cmd run site
if errorlevel 1 goto failed
echo Compilacao web disponivel em %WORK%\build\pages
exit /b 0

:nodeerror
echo Node.js e npm sao necessarios para iniciar o jogo.
goto failed
:copyerror
echo Falha ao copiar as fontes para a pasta local.
goto failed
:installerror
echo Falha ao instalar as dependencias locais.
:failed
echo A operacao nao foi concluida.
pause
exit /b 1
