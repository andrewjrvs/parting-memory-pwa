Port Titan: how the game is put together
========================================

The game is plain JavaScript and three.js r128. There is nothing to compile: serve this folder and open index.html.
HISTORY.txt tells how each feature came about and how to tune it. Search it for the name of a function, a file or a feature.

    python3 -m http.server 8000                 the game at http://localhost:8000/
    python3 tools/pwa.py OUT_FOLDER             the installable version, for any https site


Where things are
----------------
index.html          the page: the layout, the styles, and the list of scripts
game/               the game itself, in the order it loads
  core.js             small helpers, sound effects, and the tables: origins, weapons, armor, enemies
  turntable.js        what every screen with a person or a ship to look at shares: lights, deck, camera, dragging, zooming, switches
  body.js             weight, follow-through, breathing and leg muscles of a player's own model
  models.js           people, weapons and objects as 3D models; animations, hair and cloth, stances
  world.js            what a floor looks like: walls, furniture, people, the view outside, the overhead map
  things.js           windows with the world behind them, and plain things such as doors, stairs, lockers and lamps
  crew.js             the crew, their gear and their skills
  story.js            terminals, walking about, and the story engine (acts, floors, events, steps)
  fights.js           fights on the grid, and the Holo program
  space.js            open space, ship fights, and starting the blockade, arcade, poker and a story's mini-games
  firstperson.js      defenses, duels and whole floors in first person
  create.js           making a crew
  viewer.js           the model viewer
  join.js             joining in with a story's animations, with a camera that goes round (the step "join")
  sit.js              sitting down on a free seat, and the view from there
  saves.js            storage, the title screen, stories, saved games, settings
  frame.js            what happens in every frame, how much is drawn, the Back button, and the start of the game
shared.js           what the game, the editor and the arcade games share: storage, sound, pinching, skeleton maths,
                    and what every small game needs: clock, picture size, finger, mouse, keys and sound button (smallGame)
data.js             places, enemies, arcade machines and ships, for the game and the editor
skills.js, outfit.js, moves.js, waypoints.js, update.js
                    skills; hair and clothes colors; story animations; where to go next; moving a save to a newer story
llm.js              a small language model on the player's device, to try out: the list of models, the download, the settings. The game does not use it.
                    llm/ holds the library it runs on
stories.js          the layout of a story, described at the top, and reading, checking and writing its zip
ask.html            a page to ask the model anything: the system, user and assistant messages, and the reply as it comes
editor.html, floors.js     the story editor and its floor editor
blockade.js, arcade.js, poker.js, minigames.js, beachball.js     the games within the game
packs/              models: one folder for each origin, and foes, props, ships, weapons, anims (the shared animations)
stories/            the story library. Add or remove one with tools/library.py
pwa/                what the installable version adds: service worker, icons, three.js and fonts
tools/              makes models, stories and the installable version, and checks the game. Each says at its top how to use it.
                    glb.py reads and writes models for the others, and serve.js opens the game in a browser for them


Rules that are easy to break
----------------------------
- The files in game/ share their names, as if they were one file. A name can be used once in all of them. While the page loads, a file can only use what an
  earlier file made; once the game runs, any of them can use any other.
- A new script goes in the list in index.html. pwa.py finds it there. The files in game/ stay together in that list.
- pwa.py changes a few exact lines of the game (look for swap) and stops with a message when one of them has changed.
- The game also runs as a Claude artifact, which does not serve .glb or .zip files. That is why models are .gltf.json.
- A look, a place or an enemy has a number or a name that saves and stories hold. New ones go at the end, and old ones keep theirs. The looks are in LOOKS
  in data.js, for the game, the editor and the check of a story alike.
- When a model's file changes, raise the revision in its pack.json (WEAPON_REV or ANIM_REV in game/ for objects and animations) and run tools/far.mjs and
  tools/dyes.mjs for it. dyes.mjs is also needed after a change to how outfit.js finds hair and clothes (LOOKS, SLIME, study()).
- Furniture that is the same on every tile belongs in BAKE, or in JOIN if it is several copies of one model, so that it is drawn in one go.


Speed
-----
- People more than 12 units away use their .far.json triangles and move at half the rate; hair and cloth stop there (FAR, movePeople()).
  In a fight the zoom decides (FAR.fight), and people keep the full rate.
- People on a floor that is not on screen do not move at all.
- What stands still on a floor is settled: its place is worked out once (settle() in game/world.js). Furniture whose parts move has to add to turners, or set
  userData.moves, and something that is moved later on needs matrixAutoUpdate = true first. test_floors.mjs finds what was forgotten.
- Pictures go to the graphics chip while the screen is dark, or one in each frame (AHEAD in game/frame.js).
- Which parts of a model take the colors of an outfit is read from its .dye.json (tools/dyes.mjs). Without a fitting file the phone works it out, which is slow.
- What a person can do is worked out when they first do it (laterClip() in game/models.js).
- The picture is drawn 30 times a second behind menus, on the title screen and when the game is left alone, and gets less sharp on a phone that cannot keep up
  (PACE in game/frame.js).
- Models leave the memory when neither this floor nor the one before used them (freeModels(), freeProps()), and parts of a floor empty when the crew is far off.


Checks
------
Run these after a change. The ones that open the game need playwright.
    node tools/test_floors.mjs                  opens every floor and starts one fight of each kind. About 3 minutes; --only WORD runs a part
    node tools/dyes.mjs --check                 whether the .dye.json files still fit. Half a minute
    node tools/playthrough.mjs STORY            plays a story by itself and says where it gets stuck. Its first lines explain the rest, such as --from act3 --fights
    node tools/test_poker.mjs                   the rules of poker
    node tools/test_saves.mjs                   moving a save to a newer story
    node tools/test_history.mjs                 the saves of one playthrough stay together, and none is lost
    node tools/test_llm.mjs [FOLDER]            the language model in the settings, and that the game leaves it alone. The download needs the model's files in FOLDER
    node tools/test_ask.mjs [FOLDER]            the page to ask the model, and with FOLDER also real replies
    node tools/test_taps.mjs                    walking into a shop on a touch screen buys nothing
    node tools/test_back.mjs URL                the Back button, on the installable version
    node tools/test_update.mjs OUT_FOLDER       looking for updates, on the installable version


The QA agent and the storyteller agent
--------------------------------------
Two agents for Claude Code that go through a story and report what is wrong. They change nothing. They are in .claude/agents, in the folder above this one: qa.md looks for what is
broken, storyteller.md for what makes no sense, is hard to follow, or has changed by itself between two acts. Ask for one by name: "run the qa agent on long-way-up, act3".
Where a session does not list them, have a helper read the file and do what it says. What they use can be run by hand too:
    node tools/qa_check.mjs STORY               loose doors and stairs, controls facing a wall, what nobody can reach, rules that never come true. A second
    node tools/qa_games.mjs STORY               pretend players go through every mini-game of a story: can it be won, and does it say how it ended? Under a minute
    node tools/qa_photos.mjs STORY --act ACT    a picture of everything on the floors of an act, from where a player stands, with its name below
    node tools/story_read.mjs STORY --act ACT   an act as a script to read. With --words: long sentences and British words. Gives the story away
    node tools/story_changes.mjs STORY          what turns up, vanishes or jumps about in the same place from act to act. With --was origin/main: since that version
qa_check.mjs and qa_games.mjs end with code 1 when something is surely wrong, so they can be used before a pull request. A new mini-game needs a player in READERS (qa_games.mjs).
