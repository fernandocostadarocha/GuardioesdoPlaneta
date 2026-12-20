$ErrorActionPreference='Stop'
$root='C:\Users\Fernando\AppData\Local\GuardioesDoPlaneta\GameRuntime-0.2.2'
$log='C:\Users\Fernando\AppData\Local\GuardioesDoPlaneta\tools\build-all.log'
function Log($m){ Add-Content -Path $log -Value $m; Write-Host $m }
Remove-Item $log -Force -ErrorAction SilentlyContinue
$env:JAVA_HOME='C:\Users\Fernando\AppData\Local\GuardioesTools\jdk21\jdk-21.0.13.1+2'
$env:PATH="$env:JAVA_HOME\bin;" + $env:PATH
$env:ANDROID_HOME='C:\Tools'

Push-Location $root
Log 'npm run build (web)...'
npm.cmd run build
Log 'stage:web...'
node scripts/stage-web.mjs
Log 'stage:native (web para nativo/capacitor)...'
node scripts/stage-web.mjs --native
Log 'cap sync android...'
npx cap sync android
Log 'cap sync ios...'
npx cap sync ios

Push-Location (Join-Path $root 'android')
Log 'Compilando APK Android 16 (modernAndroid=true)...'
& .\gradlew.bat assembleDebug -PmodernAndroid=true
Pop-Location
$apkDir = Join-Path $root 'android\app\build\outputs\apk\debug'
$apk = Get-ChildItem $apkDir -Filter '*.apk' | Select-Object -First 1
if(-not $apk){ throw "APK não encontrado em $apkDir" }
Copy-Item $apk.FullName (Join-Path $root 'release\guideoes-do-planeta-0.2.2-android16.apk')
Log "APK Android 16 copiado: $root\release\guideoes-do-planeta-0.2.2-android16.apk"

Push-Location $root
Log 'desktop:browser (Linux deb + macOS zip)...'
npm.cmd run desktop:browser
Log 'itch (zip HTML5)...'
npm.cmd run itch

Log 'site (build + stage:web + stage-site)...'
npm.cmd run site

Log 'Criando zip do projeto iOS...'
tar -a -cf (Join-Path $root 'release\guideoes-ios-projeto.zip') 'ios'
Log 'Concluído.'
