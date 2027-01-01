#!/bin/sh
# Run before each publish: stamps the scripts and styles so browsers load one matching set.
v=$(cat app.js style.css sound.js rooms.js people.js clips.js | sha1sum | cut -c1-8)
sed -i -E "s/(src|href)=\"(app|sound|rooms|people|clips|style)\.(js|css)(\?v=[0-9a-f]*)?\"/\1=\"\2.\3?v=$v\"/g" index.html
