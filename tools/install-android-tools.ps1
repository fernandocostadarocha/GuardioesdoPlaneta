$ErrorActionPreference='Stop'
$dest='C:\Tools'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
# JDK 17 (Temurin)
$jdkUrl='https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse'
$jdkFile="$dest\jdk17.tar.gz"
if(-not(Test-Path $jdkFile)){
  Write-Host 'Baixando JDK 17...'
  Invoke-WebRequest -Uri $jdkUrl -OutFile $jdkFile -UseBasicParsing
}
# Android cmdline tools
$sdkUrl='https://dl.google.com/android/repository/commandlinetools-windows-11076708_latest.zip'
$sdkFile="$dest\cmdtools.zip"
if(-not(Test-Path $sdkFile)){
  Write-Host 'Baixando cmdline tools...'
  Invoke-WebRequest -Uri $sdkUrl -OutFile $sdkFile -UseBasicParsing
}
# Extrair
tar -xf $jdkFile -C $dest
Expand-Archive -Path $sdkFile -DestinationPath $dest -Force
$jdkDir=(Get-ChildItem $dest -Directory | Where-Object {$_.Name -like 'jdk-17*'} | Select-Object -First 1).FullName
$sdkRoot=(Get-ChildItem $dest -Directory | Where-Object {$_.Name -like 'cmdline-tools'} | Select-Object -First 1).FullName
if(-not $jdkDir){throw 'JDK não encontrado'}
if(-not $sdkRoot){throw 'cmdline-tools não encontrado'}
Write-Host "JDK: $jdkDir"
Write-Host "SDK root: $sdkRoot"
# sdkmanager
$sdkmanager="$sdkRoot\bin\sdkmanager.bat"
& $sdkmanager --sdk_root $sdkRoot --list_installed
# Aceitar licenças
echo y | & $sdkmanager --sdk_root $sdkRoot --licenses | Out-Null
& $sdkmanager --sdk_root $sdkRoot "platform-tools" "platforms;android-36" "build-tools;36.0.0"
Write-Host 'Instalação do Android SDK concluída.'
