# How this arcade is put together

Every game is one file in the main folder. The front page is `index.html`, the party room for playing online is `online.html`.

After changing anything, run this, then commit and push everything:

    python3 tools/release.py

- The party room is written from the files in `tools/room/`. Change those, never `online.html` itself.
- `sw.js` is written from `tools/sw.js`. It holds the list of all files with their check sums, so a phone only downloads what changed.
- A new game: add its file, give it a card in `index.html` (and its name in the list `GAMES` there), then run the tool.
- A new online game also needs an entry in `tools/room/games.js`, and `<script src="sns-online.js"></script>` in its page.
- `online/hub.js`, `games.js`, `avatar.js`, `party.js`, `score.js` and `hub.css` are only there for phones that still have a room from before 2 January 2027 saved. They lead to the newest room and can be removed later in 2027.
