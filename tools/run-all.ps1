$ErrorActionPreference='Stop'
$root='C:\Users\Fernando\AppData\Local\GuardioesDoPlaneta\GameRuntime-0.2.2'
$dest='C:\Tools'
$log='C:\Users\Fernando\AppData\Local\GuardioesDoPlaneta\tools\run-all.log'
function Log($m){ Add-Content -Path $log -Value $m; Write-Host $m }
Remove-Item $log -Force -ErrorAction SilentlyContinue

# ---------- Fase 0: JDK 17 + Android SDK ----------
if(-not(Test-Path "$dest\jdk17.tar.gz")){ Log 'Baixando JDK 17...'; Invoke-WebRequest -Uri 'https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse' -OutFile "$dest\jdk17.tar.gz" -UseBasicParsing }
if(-not(Test-Path "$dest\cmdtools.zip")){ Log 'Baixando cmdline tools...'; Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip' -OutFile "$dest\cmdtools.zip" -UseBasicParsing }
Log 'Extraindo JDK...'; tar -xf "$dest\jdk17.tar.gz" -C $dest
Log 'Extraindo cmdline tools...'; tar -xf "$dest\cmdtools.zip" -C $dest
$jdkDir = Get-ChildItem $dest -Directory | Where-Object {$_.Name -like 'jdk-17*'} | Select-Object -First 1
$sdkRoot = Get-ChildItem $dest -Directory | Where-Object {$_.Name -like 'cmdline-tools*'} | Select-Object -First 1
if(-not $jdkDir){ throw 'JDK não encontrado' }
if(-not $sdkRoot){ throw 'cmdline-tools não encontrado' }
$env:JAVA_HOME=$jdkDir.FullName
$env:PATH="$jdkDir\bin;" + $env:PATH
$env:ANDROID_HOME=$sdkRoot.FullName
Log "JAVA_HOME=$env:JAVA_HOME"
Log "ANDROID_HOME=$env:ANDROID_HOME"
$sdkmanager = Get-ChildItem $dest -Recurse -Filter 'sdkmanager.bat' | Select-Object -First 1
if(-not $sdkmanager){ throw 'sdkmanager não encontrado' }
Log 'Aceitando licenças do Android SDK...'
echo y | & $sdkmanager.FullName --sdk_root $env:ANDROID_HOME --licenses | Out-Null
Log 'Instalando pacotes do Android SDK (platform-tools, platforms;android-36, build-tools;36.0.0)...'
& $sdkmanager.FullName --sdk_root $env:ANDROID_HOME "platform-tools" "platforms;android-36" "build-tools;36.0.0"
Log 'Android SDK instalado.'

# ---------- Fase 1: build web ----------
Push-Location $root
Log 'Rodando npm run build (web)...'
npm.cmd run build
Log 'stage:web...'
node scripts/stage-web.mjs
Log 'stage:native (web para nativo/capacitor)...'
node scripts/stage-web.mjs --native
Log 'cap sync android...'
npx cap sync android
Log 'cap sync ios...'
npx cap sync ios

# ---------- Fase 2: APK Android 16 (variante modernAndroid) ----------
Push-Location (Join-Path $root 'android')
Log 'Compilando APK Android 16 (modernAndroid=true)...'
& .\gradlew.bat assembleDebug -PmodernAndroid=true
Pop-Location
$apkDir = Join-Path $root 'android\app\build\outputs\apk\debug'
$apk = Get-ChildItem $apkDir -Filter '*.apk' | Select-Object -First 1
if(-not $apk){ throw "APK não encontrado em $apkDir" }
Copy-Item $apk.FullName (Join-Path $root 'release\guideoes-do-planeta-0.2.2-android16.apk')
Log "APK Android 16 copiado: $root\release\guideoes-do-planeta-0.2.2-android16.apk"

# ---------- Fase 3: Linux (deb), macOS (zip) e itch ----------
Push-Location $root
Log 'Rodando desktop:browser (Linux deb + macOS zip)...'
npm.cmd run desktop:browser
Log 'Rodando itch (zip HTML5)...'
npm.cmd run itch

# ---------- Fase 4: website completo ----------
Log 'Rodando site (build + stage:web + stage-site)...'
npm.cmd run site

# ---------- Fase 5: zip do projeto iOS ----------
Push-Location $root
Log 'Criando zip do projeto iOS...'
tar -a -cf (Join-Path $root 'release\guideoes-ios-projeto.zip') 'ios'
Log 'Concluído.'
