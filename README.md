# Somewhere in 2027

An interactive, illustrated pink-solarpunk world exploring my vision for 2027.

**[▶ Step inside](https://zoebaumrind.github.io/somewhere-in-2027/)**

![The opening scene: a pink solarpunk city through a round window, with a telescope and a Step inside button](assets/preview.jpg)

## Explore
A point-and-click walk through the life I'm building. It opens on an open window and a horizon. Step inside the living room, then wander six rooms:

- **The Studio** (purpose): a laptop mid-edit, storyboards, a screening room down the hall
- **The Terrace** (connection & adventure): a dinner under string lights, friends at the railing
- **The Movement Studio** (vitality): the mat, the weights and a dance barre
- **The Sanctuary** (peace & self-trust): the bed, the lamp, the journal and a window to write on
- **The Curiosity Cinema** (discovery): the bookshelf, the record player, a projector film, and a screen whose marquee shows my five-star films and everything queued up for 2027 (films, books, shows and games), built from my Letterboxd and Goodreads
- **The Workshop** (play & creation): LEGO, the sketchbook scrapbook, watercolors, a corkboard of unfinished projects

Click anything and I'll tell you what I think about it, adventure-game style, with choices. Each room hides one keepsake. Collect all six, then look through the telescope for the ending. Hints lights up everything clickable. Every room has its own ambient sound, made live in the browser. The scene fits any window, and on phones you can swipe to look around.

## Rewrite the words
Every line of dialogue lives in `story.js`. Edit anything in quotes.

## Run locally
Open `index.html` in a browser, or serve the repository with a local static web server. No dependencies, API keys, or backend are required.

## Project structure
- `index.html` — scene and interface
- `story.js` — every word in the game: rooms, objects, dialogue, keepsakes, ending, film captions, and the marquee lists (`NOW_SHOWING`)
- `app.js` — camera, dialogue engine, keepsakes, hints, ending, room sounds and the journal
- `objects.js` — close-ups: bookshelf, scrapbook, mirror, projector and the marquee
- `styles.css` — visual design, lighting and animation
- `assets/home.png` — the living room illustration
- `assets/rooms/` — paintings for all six rooms
- `assets/montage.png` — the original four illustrated frames the room paintings come from
- `assets/fonts/` — self-hosted Jost and Caveat fonts; SIL Open Font License copies included
- `assets/sunset-piano.mp3` — original piano arrangement, rendered with a General MIDI piano soundfont

Journal entries, scrapbook photos/drawings, mirror affirmations and punched marquee tickets stay in your browser’s local storage. No personal journal or image data is committed to GitHub.

## About
My vision board for the year after graduation, built as a point-and-click game instead of a collage. Made for the Handshake "Create Your 2027 Vision Board" challenge. Plain HTML, CSS and JavaScript, no dependencies.
