#!/usr/bin/env bash
# Crée la clé de signature de l'application (une seule fois). Mac / Linux.
set -e
echo "ATTENTION : gardez cahier-malin.jks en lieu sûr et ne le mettez jamais sur GitHub."
keytool -genkeypair -v -keystore cahier-malin.jks -alias cahiermalin -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 cahier-malin.jks > cle-base64.txt 2>/dev/null || base64 -i cahier-malin.jks | tr -d '\n' > cle-base64.txt
echo "OK : cahier-malin.jks (la clé) et cle-base64.txt (à coller dans le secret ANDROID_KEYSTORE_BASE64). Alias : cahiermalin"
