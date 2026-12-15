SiNLESS7 Arcade - installable web app (PWA)
Built for SiNLESS7 by Jai with Claude.

Upload every file in this folder, as they are, to the root of any free static web host
(GitHub Pages, Netlify or Cloudflare Pages). The site must be served over https.

Then:
- On Android, open the site in Chrome and choose "Install app" or "Add to Home screen".
- To make a Play Store app, give the site address to https://www.pwabuilder.com and choose Android.

Files:
index.html              the whole game
words.json, clues.json  word lists and crossword clues
chess.js                chess rules (chess.js by Jeff Hlywa, BSD licence: credits-chessjs.txt)
chess-puzzles.json      301 checked chess puzzles
manifest.webmanifest    app name, colours and icons
sw.js                   lets the app work offline
icon-*.png              app icons
credits-*.txt           licences for the word list (SCOWL, Kevin Atkinson) and chess.js
