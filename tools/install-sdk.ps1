$ErrorActionPreference='Stop'
$env:JAVA_HOME='C:\Users\Fernando\AppData\Local\GuardioesTools\jdk21\jdk-21.0.13.1+2'
$env:PATH="$env:JAVA_HOME\bin;" + $env:PATH
$sdkRoot='C:\Tools'
$sdkmanager='C:\Tools\cmdline-tools\bin\sdkmanager.bat'
Write-Host 'Aceitando licenças...'
echo y | & $sdkmanager --sdk_root=$sdkRoot --licenses | Out-Null
Write-Host 'Instalando platform-tools, platforms;android-36, build-tools;36.0.0...'
& $sdkmanager --sdk_root=$sdkRoot "platform-tools" "platforms;android-36" "build-tools;36.0.0"
Write-Host 'Android SDK instalado em '"$sdkRoot"
