#!/bin/sh
cd "$(dirname "$0")"
{ cat src/head.html; echo '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'; echo '<script>'; cat src/data.js src/audio.js src/world.js src/ai.js src/director.js src/game.js; echo '</script>'; echo '</body></html>'; } > index.html
cat src/data.js src/audio.js src/world.js src/ai.js src/director.js src/game.js > /tmp/all.js && node --check /tmp/all.js && wc -c index.html
