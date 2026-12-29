!include "MUI2.nsh"

Name "CampusInk Desktop Station"
OutFile "CampusInk-Setup.exe"
InstallDir "$LOCALAPPDATA\CampusInk"
RequestExecutionLevel user
SetCompressor /SOLID lzma

!define MUI_ICON "campusink.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\CampusInk.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Launch CampusInk Desktop Station"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

Section "CampusInk Desktop Station" SecMain
  SetOutPath "$INSTDIR"
  File /r "dist_rel\CampusInk\*.*"
  File "campusink.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateDirectory "$SMPROGRAMS\CampusInk"
  CreateShortcut "$SMPROGRAMS\CampusInk\CampusInk.lnk" "$INSTDIR\CampusInk.exe" "" "$INSTDIR\campusink.ico"
  CreateShortcut "$SMPROGRAMS\CampusInk\Uninstall.lnk" "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\CampusInk.lnk" "$INSTDIR\CampusInk.exe" "" "$INSTDIR\campusink.ico"
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\CampusInk.lnk"
  RMDir /r "$SMPROGRAMS\CampusInk"
  RMDir /r "$INSTDIR"
SectionEnd
