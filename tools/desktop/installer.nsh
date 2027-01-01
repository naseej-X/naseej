; the speech model goes with the program when it is removed, and stays when it is only updated
!macro customUnInstall
  ${ifNot} ${isUpdated}
    RMDir /r "$LOCALAPPDATA\naseej-speech"
  ${endIf}
!macroend
