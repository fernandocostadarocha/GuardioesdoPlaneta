Unicode true
!include "MUI2.nsh"
!ifndef APP_DIR
  !error "Informe APP_DIR."
!endif
!ifndef OUTPUT
  !error "Informe OUTPUT."
!endif
Name "Guardiões do Planeta"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\GuardioesDoPlaneta"
RequestExecutionLevel user
SetCompressor /SOLID zlib
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"

Section "Jogo" SEC_GAME
  SectionIn RO
  SetShellVarContext current
  SetOutPath "$INSTDIR\app"
  File /r "${APP_DIR}\*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateDirectory "$SMPROGRAMS\Guardiões do Planeta"
  CreateShortcut "$SMPROGRAMS\Guardiões do Planeta\Guardiões do Planeta.lnk" "$INSTDIR\app\Guardiões do Planeta.exe"
  CreateShortcut "$SMPROGRAMS\Guardiões do Planeta\Desinstalar.lnk" "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\GuardioesDoPlaneta" "DisplayName" "Guardiões do Planeta"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\GuardioesDoPlaneta" "UninstallString" '$\"$INSTDIR\Desinstalar.exe$\"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\GuardioesDoPlaneta" "DisplayVersion" "0.2.0"
SectionEnd

Section /o "Criar atalho na Área de Trabalho" SEC_DESKTOP
  CreateShortcut "$DESKTOP\Guardiões do Planeta.lnk" "$INSTDIR\app\Guardiões do Planeta.exe"
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  Delete "$DESKTOP\Guardiões do Planeta.lnk"
  Delete "$SMPROGRAMS\Guardiões do Planeta\Guardiões do Planeta.lnk"
  Delete "$SMPROGRAMS\Guardiões do Planeta\Desinstalar.lnk"
  RMDir "$SMPROGRAMS\Guardiões do Planeta"
  RMDir /r "$INSTDIR\app"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\GuardioesDoPlaneta"
SectionEnd
