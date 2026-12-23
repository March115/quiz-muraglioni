#!/bin/sh
# Avvio rapido: ./avvia.sh   (poi apri http://localhost:3000/host)
[ -d node_modules ] || npm install
node server.js
