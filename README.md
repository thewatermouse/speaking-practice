# BEAT: Before Every Awful Talk (prototype)
Static site, no build step: index.html, style.css, app.js (flow, headset mode), people.js (audience), rooms.js (scenes), sound.js (sound, microphone level). three.js 0.160 and the Figtree font are in vendor/; nothing loads from other sites.
Headset mode needs the folder served over https at its own address and opened in the headset's browser; it cannot start inside a claude.ai page. Tested only with an emulated Quest 3.

Hosting: GitHub Pages from the main branch root. CNAME holds the address; the DNS record is CNAME practice -> thewatermouse.github.io. index.html asks search engines not to list it (noindex): remove that line at launch.

The product name is a working name (no trademark check yet). It appears only in index.html (title and first heading) and in this file.

People in the video call: clips/ holds 15 clips from Mixkit, used under the Mixkit Stock Video Free License (https://mixkit.co/license/), which allows commercial use. The file name is Mixkit's clip number. They are muted, resized and mirrored in time so the loop has no jump. The names on the tiles are invented. When adding clips, check each clip's own page: many on Mixkit carry the Restricted License, which is personal use only.

Call behaviour (app.js, "small signs of life"): people join one by one, react after you speak or on a timer without a microphone, and raise a hand you can answer or ignore. Questions use the device's own voices, matched to each person where the voice's name allows (v in clips.js).
