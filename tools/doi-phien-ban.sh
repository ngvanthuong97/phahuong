#!/bin/sh
# Tăng số ?v= của mọi file CSS/JS trong index.html. scene.js tự dùng cùng số với app.js.
cd "$(dirname "$0")/.." || exit 1
cur=$(grep -o 'app\.js?v=[0-9]*' index.html | grep -o '[0-9]*$')
new=$((cur + 1))
sed -E "s/\.(css|js)\?v=[0-9]+/.\1?v=$new/g" index.html > index.html.tmp && mv index.html.tmp index.html
echo "Phiên bản mới: $new"
