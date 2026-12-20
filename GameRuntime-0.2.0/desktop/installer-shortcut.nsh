!include nsDialogs.nsh
!include LogicLib.nsh

Var desktopChoice
Var desktopCheck

!macro customInit
  ClearErrors
  ReadRegDWORD $desktopChoice HKCU "Software\GuardioesDoPlaneta" "DesktopShortcut"
  ${If} ${Errors}
    StrCpy $desktopChoice 0
  ${EndIf}
!macroend

!macro customPageAfterChangeDir
  Page custom ShortcutPageCreate ShortcutPageLeave
!macroend

Function ShortcutPageCreate
  ${If} ${isUpdated}
    Abort
  ${EndIf}
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}
  ${NSD_CreateLabel} 0 0 100% 24u "Escolha os atalhos antes de instalar o jogo."
  Pop $0
  ${NSD_CreateCheckbox} 0 32u 100% 16u "Criar atalho do jogo na Área de Trabalho"
  Pop $desktopCheck
  ${NSD_SetState} $desktopCheck $desktopChoice
  nsDialogs::Show
FunctionEnd

Function ShortcutPageLeave
  ${NSD_GetState} $desktopCheck $desktopChoice
FunctionEnd

!macro customInstall
  WriteRegDWORD HKCU "Software\GuardioesDoPlaneta" "DesktopShortcut" $desktopChoice
  ${If} $desktopChoice == ${BST_CHECKED}
    CreateShortcut "$DESKTOP\${PRODUCT_NAME}.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  ${EndIf}
!macroend

!macro customUnInstall
  ReadRegDWORD $0 HKCU "Software\GuardioesDoPlaneta" "DesktopShortcut"
  ${If} $0 == ${BST_CHECKED}
    Delete "$DESKTOP\${PRODUCT_NAME}.lnk"
  ${EndIf}
!macroend
