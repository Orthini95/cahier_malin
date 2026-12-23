@echo off
chcp 65001 >nul
echo ============================================================
echo   Cahier Malin - creation de la CLE DE SIGNATURE (une seule fois)
echo ============================================================
echo.
echo ATTENTION : cette cle est l'identite de votre application.
echo  - Gardez le fichier cahier-malin.jks dans un endroit SUR (cle USB, mail a vous-meme).
echo  - Ne le mettez JAMAIS sur GitHub.
echo  - Si vous la perdez, vous ne pourrez plus mettre a jour l'application.
echo.
set KT=keytool
where keytool >nul 2>nul
if errorlevel 1 (
  if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\keytool.exe" (set KT="%ProgramFiles%\Android\Android Studio\jbr\bin\keytool.exe") else (
    echo keytool est introuvable. Installez Java 21 (Temurin) ou Android Studio, puis relancez.
    pause & exit /b 1))
%KT% -genkeypair -v -keystore cahier-malin.jks -alias cahiermalin -keyalg RSA -keysize 2048 -validity 10000
if errorlevel 1 (echo Echec. & pause & exit /b 1)
powershell -NoProfile -Command "[Convert]::ToBase64String([IO.File]::ReadAllBytes('cahier-malin.jks')) | Set-Content -NoNewline cle-base64.txt"
echo.
echo OK ! Deux fichiers ont ete crees dans ce dossier :
echo   cahier-malin.jks   (la cle - a garder precieusement)
echo   cle-base64.txt     (le texte a coller dans le secret GitHub ANDROID_KEYSTORE_BASE64)
echo Alias de la cle : cahiermalin
echo Supprimez cle-base64.txt apres l'avoir colle dans GitHub.
pause
