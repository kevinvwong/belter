# Belter

An original karaoke game with live pitch scoring.

**Play it: https://kevinvwong.github.io/belter/** (use a desktop browser with a microphone)

To run it on your own computer, start a small web server, because YouTube and the microphone don't work if you open index.html directly:

    cd belter
    python3 -m http.server 8000

Then open http://localhost:8000 in a desktop browser. On Windows use `py -m http.server 8000`.

- **Add from YouTube:** paste a karaoke video's link. It plays in YouTube's own player. Some owners block that; try another version.
- **With an UltraStar .txt chart** you are scored note by note. "Words earlier" and "Words later" line it up with the video.
- **Without a chart** you are scored on staying in tune and holding steady notes, not on singing the right melody.
