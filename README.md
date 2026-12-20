# Somewhere in 2027

An interactive, illustrated pink-solarpunk world exploring my vision for 2027.

## Explore
A point-and-click walk through the life I'm building. It opens on an open window and a horizon, then you step inside and wander six rooms:

- **The Studio** (purpose): the city where the career happens, and a telescope with a secret
- **The Curiosity Cinema** (discovery): the bookshelf, the record player and a projector
- **The Movement Studio** (vitality)
- **The Terrace** (connection & adventure)
- **The Sanctuary** (peace & self-trust): the bed, the lamp and the mirror
- **The Workshop** (play & creation): the sketchbook scrapbook

Click anything and I'll tell you what I think about it, adventure-game style, with choices. Each room hides one keepsake. Collect all six and look through the telescope. The scene fits any window size, and on phones you can swipe to look around.

## Run locally
Open `index.html` in a browser, or serve the repository with a local static web server. No dependencies, API keys, or backend are required.

## Project structure
- `index.html` — scene and interface
- `styles.css` — visual design, lighting and animation
- `app.js` — rooms, camera, dialogue, keepsakes, audio and the memory journal
- `objects.js` — interactive books, editable scrapbook, personal mirror, and projector
- `assets/home.png` — original generated illustration
- `assets/montage.png` — four original illustrated film frames
- `assets/fonts/` — self-hosted Jost and Caveat fonts; SIL Open Font License copies included
- `assets/sunset-piano.mp3` — original piano arrangement, rendered with a General MIDI piano soundfont

Journal entries, scrapbook photos/drawings, and mirror affirmations stay in your browser’s local storage. No personal journal or image data is committed to GitHub.

## In progress
This version expands the opening room with camera transitions, interactive object activities, an exploration guide, and a piano soundtrack. The illustrated scene also includes softly swaying foliage, flowing water highlights, warm lamp glows, drifting petals, and nighttime fireflies and city lights, with a pause control and reduced-motion support. Future releases can add individual explorable rooms, new illustrations, transitions, and more hidden discoveries.

### Explore the objects
Pull a book from the shelf and turn pages, arrange your own photos/notes/drawings on the scrapbook, write affirmations on the bedroom mirror, or play a short illustrated film via the film album or the record player. Drag to look around the room.
