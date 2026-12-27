Port Titan source snapshot, 2026-12-21.

index.html, data.js, editor.html   the game, its data, and the story editor
floors.js                             the floor editor, used by editor.html
packs/martians, saturnians, holos, venusians, terrans, mercurians  pack.json plus all 48 converted character models (.gltf.json); look order 1 generic (colonist files), 2 engineer, 3 scientist, 4 soldier
tools/                             model converters, inspectors, a model viewer, and test scripts

packs/weapons, packs/ships          every hand weapon and the grenade, Wren, corvette, gunboat and raider models

Change on 2026-12-21: rigged hands now grip their weapon.
- handRig() finds the palm from the finger bones, seats the weapon in it (barrel along the
  fingers, top toward the index finger), and curls the fingers round the grip every frame
  after the animation mixer runs. The model maker's clips leave the fingers almost straight.
- The free (left) hand closes halfway while aiming or swinging (ready_gun, attack_shoot,
  ready_swing, attack_swing).
- Tune with GRIP (curl angles per joint) and GUN_RAKE in index.html.
- tools/test_hands.py + test_hands.js render close-ups of any character and action
  (serve the game folder on port 8767 first).

Change on 2026-12-22: characters share one set of animations.
- The 24 models held 240 clips that were 18 motions, each refitted to a skeleton. packs/anims/shared.json now
  holds each motion once, and a model keeps only the small data that fits them to its own bones
  (extras.portTitanAnim). fitAnims() in index.html rebuilds the clips when a model loads.
- tools/animshare.py does the conversion. To add a character, put its converted model (with its clips) in
  the pack and run it again on this folder: python3 tools/animshare.py .
- A .gltf.json from packs/ opened in another 3D program shows the model without animations.

Fix on 2026-12-22: running characters were drawn about 1 m ahead of their tile. The hips are now held over the
model's resting spot while walking and running (modelInfo() in index.html).

Change on 2026-12-22: brighter characters on the crew selection screen.
- crewL is a light in front of the crew, on only on that screen. brighten() also lifts the dark tones of the rigged
  models there. Tune with crewL.intensity, CREW_LIFT and HOLO_LIFT in index.html. Battles use brighten() too, without the extra light.

Change on 2026-12-22: see-through holograms.
- seeThrough() in index.html draws the Holo models partly transparent on every screen, with a more solid outline.
  Tune with HOLO_CLEAR (face, edge, glow). A Holo mesh has two materials: a depth-only one and the visible one.

Change on 2026-12-22: battle zoom slider and turning.
- The Whole map button is now a zoom slider (#zoom) with a turn button on each side (#rotL, #rotR, 45 degrees a tap).
  Pinch zooms and a two-finger twist turns. With a mouse: wheel and right-drag. Keys: + and -, Q and E.
- placeCam() in index.html sets the camera from camD, camYaw and zoomV. CAM_MIN is the closest zoom. The battle's
  directional light turns with the camera, so characters are lit the same from every side.

Change on 2026-12-22: battle camera angles.
- The angle button (#angBtn) steps through Normal, Overhead and Low (ANGLES in index.html, radians above the floor). Two fingers
  slid up or down together, a mouse right-drag, or R and F pick any height between PITCH_MIN and PITCH_MAX.
- targetAt() lets a tap on a target's body count as a tap on its tile, which matters from low angles.

Change on 2026-12-22: upload your own character model.
- Crew creation, "Your own model": any crew member of any origin can use an uploaded .glb instead of a look. OWN in index.html keeps the
  files in the browser (packs store: own-models is the list, own-file-<id> each file). A crew member holds only the id (h.custom), so
  a save copied to another browser falls back to the origin's look until the same file is uploaded there.
- lendAnims() gives a model without clips the game's motions, if it has the usual humanoid (Mixamo) bone names. It reads
  packs/anims/lend.json, made by tools/animlend.py. Run that again after animshare.py whenever shared.json changes.

Change on 2026-12-22: Venusian models, and coats that hang free.
- packs/venusians holds eight models that came without animations. A bundled model with none borrows the clips its pack.json lists
  under anims (action: [clip names]), through lendAnims(). To change how a character waits, walks or celebrates, edit those names
  and raise the pack's revision. Clip names are the keys of clips in packs/anims/lend.json. Run glbpack.py on an upload to add it.
- The two scientists' coats hang from the hips on their own bones and move as cloth: clothRig() in index.html, tuned with CLOTH.Coat. Made with tools/unarm.py in.glb a.glb .055 .085, then tools/coat.py a.glb b.glb, then tools/glbpack.py (needs scipy).
- Long hair on the generic pair, the female engineer and the female soldier hangs the same way from bones named Hair_*, tuned with
  CLOTH.Hair. Made with tools/hair.py in.glb out.glb, then tools/glbpack.py.

Change on 2026-12-22: skills and luck.
- skills.js holds the core skills, origins' gifts, point and luck rules, and what every effect (KINDS) and mastery (PERKS) means. It is
  loaded by index.html and editor.html. Tune with RULES, ORIGINS, PICKS and WEAR.
- The core skills are always there. A story adds trees in story.skillTrees; build() puts them after the core list, and their skill ids become
  "tree.skill", so a story cannot replace or remove a core skill.
- A crew member has sk (skill values), pts (unspent) and mx (health before skills). derive() adds the skills up. Old saves had bonus instead: hydrate() converts it.
- Story data: rating on a door or terminal is the hacking it takes; skill and rating on a choice answer is what it takes to pick it.

Change on 2026-12-22: Terran and Mercurian models.
- packs/terrans and packs/mercurians hold eight models each. All borrow the shared clips named in their pack.json, as the Venusians do. Four Mercurian
  uploads had clips of their own; they were the same motions, so they were left out to save space. The built-in Terran figure is gone from index.html.
- A person in a story with no race set is now drawn as the Terran scientist, female.
- Terran scientists: tools/coat.py in.glb out.glb -fit jacket. The bones are named Jacket_*, tuned with CLOTH.Jacket.
- Terran generic, female: tools/coat.py in.glb a.glb -fit skirt for the skirt (Coat_* bones), then tools/dangle.py a.glb out.glb Head
  "-.004,.95,-.058;-.006,.905,-.066;-.006,.86,-.066;-.007,.82,-.064;-.007,.78,-.062;-.006,.74,-.062;-.004,.71,-.063" .036 .945 for the ponytail.
- Mercurian engineer, female: tools/hair.py in.glb out.glb -clear. Run tools/glbpack.py last on each.

Change on 2026-12-22: chests covered on nine women.
- Martian, Saturnian and Terran engineers; Saturnian, Terran and Venusian generics; Terran, Venusian and Holo scientists. The bare skin is
  repainted as an undershirt in each model's own picture, and the mesh there is drawn flat like stretched cloth. Bones and animations are untouched.
- tools/cover.py does it (needs scipy, opencv; uses cov.py): python3 tools/cover.py out/ martians/engineer-f. Set ROOT in cov.py to the packs folder
  holding the ORIGINAL models: running it on a covered model does nothing useful. Outline, neckline and cloth colour are in CFG.

Change on 2026-12-22: Jovian models.
- packs/jovians holds eight models generated in Tripo from text and rigged there with its mixamo skeleton. They borrow the shared clips, as the
  Venusians do. height in a pack.json entry (1.55 here) sets how tall a character stands; without it a model is fitted to 1.8.
- To add a model straight from Tripo's connector: export the rigged model as glb, then node tools/tripo_unpack.mjs in.glb a.glb (needs
  @gltf-transform/core, @gltf-transform/extensions and meshoptimizer), python3 tools/turn.py a.glb b.glb (Tripo faces +X, the game +Z),
  then tools/glbpack.py. The two scientists also went through tools/coat.py b.glb c.glb -fit jacket before glbpack.py.

Change on 2026-12-22: Uranian models, and two Jovian women redone.
- packs/uranians holds eight models made the same way as the Jovians, with height 1.95. The Jovian engineer and soldier, female, were made again
  with the same broad build as the others (packs/jovians revision 2).
- Uranian scientist, female: tools/coat.py b.glb c.glb -fit jacket. Uranian scientist, male, has a longer coat: tools/unarm.py b.glb u.glb .055 .085,
  then tools/coat.py u.glb c.glb -dark, which keeps dark trousers and boots from being taken for part of the pale coat.

Change on 2026-12-22: drones and mechs have models of their own.
- packs/foes holds six models generated in Tripo: drone, sentry, shock (no skeleton) and loader, breaker, welder (mixamo skeleton, shared clips).
  Its pack.json sets height, and lift for the drones that hover. char in FOES (index.html) names the model; without it, or until it has
  downloaded, the built-in shape is shown. An act's foeLooks still wins.
- New types: Sentry drone, Shock drone, Breaker mech (pierce ignores 2 armor), Welder mech. data.js lists their names for the story editor.
- isDrone and isMachine replace the checks by name, so skills that work on drones or machines cover the new ones.
- To prepare a Tripo export: node tools/foe_prep.mjs in.glb out.glb 24000 (14000 for a drone), then for a mech tools/turn.py, then tools/glbpack.py.
  foe_prep.mjs needs @gltf-transform/core, extensions, functions and meshoptimizer from npm.

Change on 2026-12-22: new gun and saber stances, saber strike and shot.
- ready_gun, ready_swing, attack_swing and attack_shoot are no longer taken from the recorded clips. fightClips() in index.html builds them on each model's own
  skeleton when it loads, so both hands hold the weapon and it points at the target. Any model that borrows the shared clips gets them; an upload
  whose own attacks have other names keeps its own. The recorded clips stay in packs/anims as the fallback for skeletons it cannot use.
- Tune the poses in FIGHT (keys in time; the units are explained above it). hit is when the blow or shot lands, and attack() waits for it.
- A saber now lies across the palm (SABER_RAKE, GRIP.saber), has a handle for two fists, and its glow follows the blade.
- POSTURE and RECOIL now only affect uploads that bring their own shooting clip.

Change on 2026-12-22: Neptunian models. All nine origins now have eight models each.
- packs/neptunians holds eight models made the same way as the Jovians and Uranians, with height 1.85.
- tools/navy.py ran after tools/turn.py on each one to set the skin to navy: brightness .75, but .58 and .6 for the engineers (woman, man),
  .62 for the generic woman, 1.5 for the generic man and 1.3 for the scientist man.
  -teal recoloured the scientist man's suit and -pink removed a mark on the engineer man's forearm.
- Both scientists: tools/unarm.py n.glb u.glb .055 .085, then tools/coat.py u.glb c.glb -tidy (add -dark for the man), then tools/glbpack.py.

Change on 2026-12-22: the hip-out stance is for women only.
- The shared clip called wait rests on one hip. fightClips() swaps it for STAND, a square stance, on every model whose pack.json entry has no
  gender "f": men, mechs, and uploads (which have no gender). To give a woman another stance, name fold_arms, warm_up or scratch under wait in her entry.

Change on 2026-12-22: the drones hover .45 higher. That is lift in packs/foes/pack.json, h in FOES (the health bar), the thruster glow in buildFoe(),
and the built-in drone shape.

Change on 2026-12-22: the magnifiers beside the battle zoom slider are buttons (#zoomOut, #zoomIn). A tap moves the zoom 10 of 100, holding
keeps going. nudgeZoom() sets the goal and glideZoom() moves the camera there.

Change on 2026-12-22: a captain for each origin, in place of Captain Dray.
- packs/foes holds captain-<origin>.gltf.json, nine models generated in Tripo with its mixamo skeleton. FOES has captain (the Saturnian, who leads the
  Army in act one) and captain-<origin> for the other eight. captain in a FOES entry marks it as one, and gender in pack.json decides its stance.
- siteCaptain() picks the deck commander on a landing site: the origin of that world or of the planet its moon circles, or any captain elsewhere.
- OLD_WORDS turns Captain Dray into the Saturnian captain in games saved before this.
- Same steps as the mechs, at 26000 triangles. The Holo then went through tools/onehue.py, because its face came out in skin tones.

Change on 2026-12-22: stories can bring their own character models, and can be added from a .zip.
- stories.js reads, checks and writes story zips, and is loaded by index.html and editor.html. A zip holds story.json (the same data as "Copy story
  as text") and the .glb files it names. The comment at the top of stories.js shows the layout. Limits are in LIMITS.
- story.models lists the files; story.characters lists people, each with a model to start with and an origin and look to fall back on. A person in a
  floor legend (who) or an enemy type in foeLooks (who) is drawn as that character. The step "look" changes a character's model from then on;
  run.looks holds the changes and is saved with the game.
- Model files are records named story-file-<hash> in the packs store. Stories and saves hold only the hash. PTF.tidy() removes files that no story or
  save uses, after a delete or a replace. PACKS.tale holds the current story's models, apart from the bundled packs, so a story cannot replace one.
- Pick a story: Add a story. Every model is opened before the story is saved. A story that is already there can be replaced or kept beside the new one.
- faceFront() turns a model without animations that faces sideways, as Tripo exports do. It applies to crew uploads too.
- The editor has Characters, Custom models and Save story as a .zip, which uses the artifact's downloads capability.

Change on 2026-12-22: raider ships and the Army gunboat.
Ship fights now have ten enemies, listed in ENEMIES in index.html: the Army gunboat and corvette, and one raider for each world.
Each has its own model in packs/ships, made in Tripo and converted with tools/glbship.py. The game fetches a model the first time that
ship attacks, waits up to 8 seconds for it, and shows the simple ship if it does not come. pickEnemy() chooses who attacks: about half
Army and half raiders, with corvettes from crew level 4, and most raiders come from the nearest planet.
dodge, handy, ram and reach in ENEMIES are the raiders' special traits; the comment above the list explains them.

Change on 2026-12-22: stories can keep global values.
- story.values lists numbers such as a reputation, with levels (low, medium, high unless the story names its own). The comment at the top of stories.js
  shows the layout; readValues() fills in what is left out. The player never sees the numbers.
- The step "value" and an answer's "add" change them, inside min to max. ifValue on an event, a step or an answer waits for a level. An answer that does
  not fit is left out; if none fits, the first is shown so the crew is not stuck.
- run.values holds the values that have changed. It lasts for the whole story and is saved with the game. Older saves and stories have none and play as before.

Change on 2026-12-22: punches, a roundhouse kick and fist fights.
- Anyone in the crew can punch or kick an enemy in the next tile, whatever they carry. MOVES in index.html holds the damage; brawl() does the blow and
  knock() pushes the target of a kick back a tile (not mechs). A kick cannot be used two turns running. Damage grows with Might, a Jovian's melee
  bonus, 1 for every 2 crew levels (fistLevel(), at most 5) and the skill effect dmg:fists, which Athletics has (1 for every 20 points) and a story's skill can have.
- ready_fists, attack_punch and attack_kick are in FIGHT, built on each skeleton by fightClips() like the saber poses. FISTS lists them; the comment
  there explains the units. The weapon in the hand is hidden while one of them plays. handRig() folds the thumb over the fingers for a fist.
- fists: true on a fight step, a spawn step or a foes letter makes that fight a fist fight: people on both sides leave weapons and grenades alone.
  Foes who carry a gun or saber do three quarters of their usual damage in one. Drones and mechs fight as usual.
- New enemy type: brawler, who always fights with fists. bare in FOES marks it, look is who it is drawn as. Loader and breaker mechs punch too,
  in place of the saber swing they did with empty hands. Random fights do not use brawlers.
- Holo programs can ask for weapon: 'punch' or 'kick', and state.kickReady says if a kick is ready.

Change on 2026-12-22: an installable version (PWA) for an ordinary website.
- python3 tools/pwa.py OUT_FOLDER builds it. Upload what is in OUT_FOLDER to any https site, at its root or in a subfolder. Run it again after every change
  to the game. The Claude artifact does not use pwa/ and stays as it is.
- pwa/ holds the manifest, icons, service worker (sw.js), the title screen's install, download and update buttons (app.js), and copies of three.js r128 and the fonts.
- 2.8 MB is kept at the first visit. Models are kept when first used, or all at once with the Download button. In this version modelStore is switched off,
  because the service worker does its job.
- pwa.py stops with a message if a line it changes in index.html is no longer there, or if a page would still load something from another site.

Change on 2026-12-23: story characters can fight beside the crew.
- allies on a fight step, a spawn step or a foes letter lists who joins that fight; on an act, who joins every fight in it that has no list of its own
  (an empty list means nobody). An entry can have ifFlag, ifNot, ifGoal and ifValue. combat on a character sets weapon, health, armor, move and damage.
  The comment at the top of stories.js shows the layout; readAllies() and readCombat() read it, and at most LIMITS.allies join.
- alliesFor(), allyUnit() and besideCrew() in index.html build them for a battle. They take their turns with aiTurn(), as enemies do. A knocked-out ally sits
  out the rest of the fight and is well again in the next. The fight is lost when the whole crew is down, even if an ally still stands (ally: true).
- worldArena() treats the tile of a person who has joined as open floor. The editor has these fields too (fAllies, castCombat).

Change on 2026-12-23: a story library.
- stories/library.json lists stories that come with the game. The Pick a story screen reads only that list. A story and its models download when the player
  chooses Add, and are then kept in the browser like a story from a zip. The layout is described in stories.js, above readLibrary().
- Put a story in, or swap in a newer version: python3 tools/library.py add STORY.zip      Take one out: python3 tools/library.py remove ID
  Then upload the stories folder with the game. Models are stored as .glb.json files, because claude.ai does not serve .glb or .zip.
- A story's version is worked out from its story.json and models. A player who has an older one sees Update, which fetches only what changed. A copy that
  was changed in the editor, or uploaded before versions were kept, is replaced only if the player agrees. Saves hold the story they were started with.
- The Port Titan story is no longer built in. It is in the library as "Demo world: Port Titan", under its old id, builtin-port-titan. Its old saves still
  load without it, because a save holds its own story.

Change on 2026-12-23: cloth that hangs in a bow.
- A model can ask for its cloth to hang straight down when the body leans well over: cloth: {hang: [first row, last row]}, each 0 to 1, in the extras of
  its first cloth joint (see clothRig in index.html). None of the models that come with the game ask for it, and they move exactly as before.

Change on 2026-12-23: pictures in stories, and places for people to be at.
- story.pictures lists JPEG, PNG or WebP files. The steps say and choice show one above their text with picture: id. They are read, versioned, kept and put
  in the library the same way as models (named and checkPicture() in stories.js; picture() and showPicture() in index.html). One that is missing is left out.
- A person in a floor legend can have a place (PLACES in data.js: stall, shop, cafe, desk, bench, cones, queue, crates, press, talk and so on), dir for the
  way it faces, sign for the words on it, doing (DOING in data.js) and with, up to three others beside them. look: "scenery" with a place is the furniture alone.
- placeSet() in index.html draws the furniture inside one tile, SPOTS says where each person stands or sits, and holdPose() sets their arms and legs on top of
  the resting animation. To add a place: a line in PLACES, a branch in placeSet() and a list in SPOTS.
- People at a place who are far away or behind the crew are not drawn or animated.

Change on 2026-12-23: what Act 2 of Brotherhood needed.
- Conditions on where the crew is from (ifCrew, ifNoCrew), and on what was drawn (ifDrawn). See cond() in index.html. Answers to a choice take every condition.
- The step draw turns on one flag of a list at random that is still off. It is saved with the game (run.drawn).
- An act with "begin" can be picked under "Start at" on the Pick a crew screen (showTeams() and startStory()).
- Every world has its own sky, light and ground, on floors, in landings and in battles there: VIEWS and setView() in index.html, names in data.js.
  A floor without a world can name one with "view". The sky pictures are drawn in viewSky() the first time they are needed.

Change on 2026-12-23: ports that look different, markets, and other ships.
- viewPlates() in index.html draws the walls and the ground of each world. setView() puts them on, and VIEWS has the colours of the lamps.
- Two new characters in a floor's grid: a comma is floor with a roof, a tilde has neither floor nor wall and shows the view past a railing (openEdges()).
  A letter gets a roof if the floor beside it has one, unless its place is in TALL in data.js. WALLED lists the places that need a wall behind them.
- New places: racks, shelves, stands, rail, dance, fountain, tree, statue, elevator, engine, tank and pool. The moving ones use turners. A rail stands behind its place, so its dir points away from the view. Next to an open edge (~) the edge's own railing takes its place.
- The shop step opens the shop with its own title and stock. Prices are the game's own.
- A goto step can say at: a letter on the new floor. The crew arrives beside it (standBy()).
- shipTraffic() moors two ships outside the walls and flies others past, on every floor of a story unless it has "traffic": false. A ship in a legend
  with a model from SHIPS in data.js is another crew's ship, and only stands there.
- A door with "stay": true never swings open. It is for doors whose bump event moves the crew to another floor.
- holdPose() puts everybody's hips on the seat, whatever their size. Short legs hang, and long legs reach forward.

Change on 2026-12-23: animals as enemies.
- Three new types in FOES, for any fight in any story: dog (Wild dog), mole (Giant mole) and rabbit (Horned rabbit). They have model 'beast' (isBeast()):
  they bite, claw and gore up close, cannot be talked into leaving, are not machines, and fight as usual in a fist fight. Random fights do not use them.
- packs/foes holds their models, generated in Tripo and rigged there as quadrupeds. They have no person's skeleton, so they bring their own clips
  (wait, ready_swing, walk, run, attack_swing, hit, down), written by tools/beast.py from poses in that file: where the body is and where each paw stands.
- To prepare one: node tools/foe_prep.mjs in.glb p.glb 14000 0, then tools/beast.py p.glb b.glb dog -35 (the mole needs no angle; the rabbit took 12000 triangles and
  rabbit -30 bone_9:60:-8, which straightens its head and horn), then tools/turn.py, then tools/glbpack.py.

Change on 2026-12-23: office clerks, for people in a story.
- Every origin's pack has four more models: clerk-m and clerk-f (figure 5, waistcoat) and clerk2-m and clerk2-f (figure 6, cardigan or jacket).
  A story names them by race, gender and figure, like any other look. The editor lists them as "5 Clerk" and "6 Clerk, second".
- The crew screen offers only the looks in CREW_LOOKS. LAST_LOOK in index.html is the highest look a story can use. To add another: a name in
  MARS_LOOKS, the models and pack.json lines in every pack, the limit in readCast() in stories.js, and FIGURES in editor.html.
- They came from Tripo as rigged .glb files without animations and went through tools/tripo_unpack.mjs, turn.py and glbpack.py. The four Neptunians
  also went through navy.py with .6, and the lime Holo through onehue.py. They borrow the shared clips named in pack.json.
- The model needs a gap between its legs. Where the trousers touch, they stay joined and stretch when the clerk sits down.

Change on 2026-12-23: every world of Act 2 of Brotherhood reworked.
- Surprise fights: a floor's "wild" lists groups that find the crew as they walk (wildHere() in index.html). How many have been met is saved in run.wild.
- Views for inner floors: mine, archive and garden. A view's "home" says whose ships fly past, "roof" is the colour of the ceiling, and "dark" leaves out the ceiling lights.
- "height" on a floor raises its walls and ceiling. 7 is a ballroom.
- New places: banquet, piano, cart, crystals, rocks, burrow, roses, window, spar, ropes, corner and barrier. Those in OVER in data.js (chandelier, carpet, ringmat, flood) go on a
  "mark" in the legend: they are overhead or underfoot, so nobody bumps into them. A mark with "roof": true has a ceiling.
- Windows side by side make one counter. dance takes one or two couples. In spar two people fight without end.
- bake() draws a place made of many boxes as one shape for each colour. Only places that stand still, and have no moving part, may be in BAKE.
- The step stay leaves the last one in the crew of an origin behind (leaveBehind()), and rejoin brings them back, as does flying off or a new act. They wait in run.away.
- The step lock also shuts a door that has been opened.

Change on 2026-12-23: a model viewer on the wall terminals.
- A story with "modelViewer": true has "Model viewer" in the menu of every wall terminal (openTerminal()). The demo world has it. In the editor it is a
  checkbox under Story. Saved games hold their own copy of the story, so it only shows in games started after the story was updated.
- It shows every character, enemy, ship and weapon, the current story's own models and the player's uploads, one at a time, and plays each animation.
- viewList() makes the list from MARS_LOOKS, the pack.json files, FOES, SHIPS and WEAPONS, so new models appear in it without any change.
- Models download when they are shown. VIEW_KEEP is how many stay in memory, not counting those the game had already loaded.
- demo() in buildModel() plays one certain clip. The viewer runs its own figure's animation in viewFrame(), and the world stands still behind it.

Change on 2026-12-23: nobles, for people in a story.
- Every origin's pack has four more models: noble-m and noble-f (figure 7, court jacket and trousers), noble2-m (figure 8, dress uniform) and noble2-f
  (figure 8, a ball gown). In Brotherhood, the guests at the Vane gala in Act Two wear them.
  The Venusian ball gown is Madam Vane's own there, so no other guest has it. The clerks' notes above say how to add another look.
- They were made like the clerks. The gowns also went through tools/gown.py, which hangs the skirt on Coat_<column>_<row> bones all the way round, and,
  except the Holo's, tools/hair.py with -clear -back -split (the Terran's also with -low .6). Two Holos went through onehue.py.
- "cloth": {"closed": true} in the extras of a skirt's first bone tells clothRig() in index.html to join the last column to the first and to hang the
  skirt straight down from the waist however the hips lean.
- "legs": true beside it is for a skirt over two whole legs on the leg bones (Mia's gown and judge's robe): the cloth between the bones is then kept
  outside the legs as well, standing, lying and sitting, or a knee would come through it. Without real legs under the skirt, leave it out.
- A gown hides the legs, so its wearer glides more than walks. The skirt collapses when she falls.
- clear() in clothRig() turns the arms of someone in a gown out from the shoulders, in every animation, just enough to miss the skirt.
- Seated, the hem of a gown goes through the floor.
- The Mercurian nobles are ordinary smooth models that tools/cubes.py rebuilt out of small cubes, in the sizes and colours of the first Mercurians. Asking
  Tripo for voxels gives big square heads that do not match them. The gowned one then went through gown.py -top .62 and hair.py -clear -back -split -mid.
- The four Mercurian clerks were redone the same way, from the Terran clerk-m, clerk-f and clerk2-m and the Martian clerk2-f, with -legs for the trousers and
  -dab for the glasses, eyes, ties and badges.

Change on 2026-12-23: soldiers of a common army, for any story.
- Every origin's pack has two more models: trooper-m and trooper-f (figure 9), all in one uniform: crimson beret, pale gray suit, charcoal breastplate with
  a crimson stripe. It carries no emblem, so any story can use it. An act dresses its enemies in it with
  "foeLooks": {"trooper": {"race": "terran", "gender": "m", "figure": 9}}. The clerks' notes above say how to add another look.
- They were made like the clerks. tools/evengray.py then took the tint out of the gray cloth, so that it is the same gray on everyone. The Neptunians also
  went through navy.py with .42, and the Holos only through onehue.py 172 186 212.
- The Mercurians are the two Terrans, rebuilt out of small cubes and painted by tools/cubetrooper.py. It knows only this uniform; cubes.py is the general tool.
- The Jovian man was made again after a first one that looked like a cartoon gnome (jovians revision 6). Asking Tripo for a dwarf gives gnomes; asking for a
  stocky man with a normal sized head matches the other Jovians. tools/graylevels.py 0,30,56,98,152,190,222,255 set his armor off from his suit.
- tools/ring.py with -up .04 gave the two Saturnians their head ring, just under the beret, as the last step.

Change on 2026-12-23: every Saturnian has a ring round the head.
- The two scientists were made with one. tools/ring.py put the same ring on the other fourteen in packs/saturnians and on the Saturnian captain in packs/foes.
- A new Saturnian needs it too: python3 tools/ring.py packs/saturnians/NAME.gltf.json as the last step, then raise the pack's revision. It makes room
  for hair and hats by itself. -up moves the ring up or down.

Change on 2026-12-23: Act 3 of Brotherhood.
- Three views: uranus, umbriel (outside on a dark moon) and camp (rooms on it). Eleven places for a camp, in PLACES in data.js: light, bunks, bars, banner,
  fire, fuel, target, stove, board, globe and drill.
- run.beat counts the crew's steps. A light with "beat": [4, 0, 1] is on when beat % 4 is 0 or 1 (isLit()), and its step event runs only then.
- "quake" on a floor makes the ground jump every few seconds while its conditions hold.
- Act 2 ends with a chapter step to act3. The Brotherhood's soldiers in all three acts wear figure 9.

Change on 2026-12-23: Act 4 of Brotherhood.
- A shipfight step starts a ship battle from a floor (shipFight(i, tale)). Getting away counts as getting through; afterwards the crew is
  back where they stood. Only losing the Wren stops the steps after it.
- One more view: council (wood, brass and marble, indoors).
- The value "belief" decides the vote in the Council, and "saved" counts the groups of people the crew has sent to the Wren.
- The six ports of Act 4 are built by world() in act4.py. The player picks one of the worlds visited in Act 2. The three jobs work alike on all of them.
- Flags kept for Act 5: allyMercury to allyNeptune, runBlockade, evacuate, holdPort, freedDelegate, and those of the earlier acts.
- Act 3 ends with a chapter step to act4.

Change on 2026-12-23: Act 5 of Brotherhood, the finale.
- Four more views: wren (inside the ship), comet (blue ice), sea (a platform in a storm) and deep (iron over magma). One more place: borer.
  Crystals are blue on a comet, and orange elsewhere.
- An end step can say "lost": true, for an ending in which the crew loses.
- The value "strengths" (0 to 3) decides the ending: one each for high reputation, high information and the scientist. Two or more save Earth.
  It is counted when the crew lands on the platform, and again at the bottom of the hole.
- The flags comeMercury to comeNeptune say which friends turn up: worlds treated well in Act 2, or stood beside in Act 4.
- The first floor of an act gets no "enter" event when the act begins. Use a "start" event there. Act 4 had this wrong: two groups in the
  Council house showed up whatever the crew had done before.
- Act 4 ends with a chapter step to act5.

Change on 2026-12-23: names for saves, and a refresh carries on.
- Save game in the menu asks for a name, and Saved games has Rename. A save made or renamed by hand has "about": where the story stood. The autosave
  has no name of its own, because it is written over all the time.
- keepLive() keeps the running game in this tab's sessionStorage at every step, and just before a conversation, a fight or a landing. resumeLive() reads
  it when the page opens. A refresh in a conversation or a fight goes back to just before it, so a half-told event never leaves its mark. In the opening
  of an act, "redo" has the opening told again. dropLive() forgets the game: on the title screen, after a defeat and at the end of a story.
- The story itself is kept once, under a key of its own. If it does not fit, resumeLive() takes it from the autosave.
- Wrecks and ruins that the game makes up (site) are not kept. A refresh there goes back aboard the ship, as a save would.

Change on 2026-12-23: dancers keep apart.
- Two couples on one "dance" tile share one round, wide enough for two ball gowns. They reach 2.9 units from the middle of the tile, so leave a free
  tile between two dance tiles, and do not put a table right beside one.

Change on 2026-12-23: Holo programs are sealed off, and saves and crews are no longer copied or pasted as text.
- runHolo() runs a program in a worker inside a sandboxed frame (HOLO_FRAME). The frame has its own origin and allows no connections, so a program can
  only answer with a move. Never run one in the page itself: a program can come with a crew or a save.
- The menu's Copy save as text and Copy crew as text are gone, and so are the boxes to paste them. The story editor still copies and pastes stories.

Change on 2026-12-23: a look around the ship.
- In open space "Look around the ship" (shipBtn) puts the crew inside the Wren: goAboard(). The floor is WREN in data.js, the game's own and in no
  story, so aboard() keeps its letters from setting off a story's events. The controls (or "To the controls") lead back to open space.
- run.loc stays on open space meanwhile, so a save or a refresh made on board goes back to the controls, at the same spot among the planets.
- The computer is an ordinary wall terminal: messages and the bank, with the state of the hull on its first line.
- Three new places, for any story: helm (window, desk and two seats), bow (the same without seats, to stand beside it) and drive (a ship's engine
  that fits under a normal ceiling). helm and bow look out over open edges (~) behind them.

Change on 2026-12-24: a floor editor.
- floors.js holds it, and editor.html gives it the forms and saves the story. "Floor editor" on the title screen opens editor.html#floors, a list of
  every floor of every story. The same map is on a floor's page in the story editor, where a grid of letters used to be.
- Tools: select (tap to change something, drag to move it), paint, fill a box, room, pour, and copy area (turn, mirror, cut). Undo goes back 100 changes.
  Two fingers zoom and move the map. With a keyboard, the arrows and Enter work on it, and Ctrl+Z undoes.
- Letters are picked by the editor. A letter whose last tile is painted over is forgotten, unless an event still uses it (usesOf() and tidy()).
- To add something that can be placed: a line in THINGS, a colour in INK and a shape in thing(). New fields in a legend go in legendForm() in editor.html.
- "Walk this floor" sends a copy of the story to the game around the editor (tryFloor() in index.html). It starts on that floor with a new crew, without the
  act's opening, and saves nothing. Everything that would end at the title screen goes back to the editor instead (trying, endTry()).
- The check under the map walks from the start, and from where goto steps bring the crew, and lists what it cannot reach.
- The words on a sign (sign), the people beside somebody (with) and the roof over a marked tile (roof) can now be set in the editor.

Change on 2026-12-24: a first person defense.
- The step "defend" turns a floor into a shooter: the player picks one of the crew, and holds the object on the tiles lettered "guard" against "waves"
  (lists of enemy types) who come in on the tiles lettered "from". "health" is the strength of what they protect, "lend" is a weapon, or a list of weapons, lent to whoever
  goes, and "flag" is turned on if they hold. The editor has all of it, under "Defend something in first person".
- It is the part of index.html from GUNS to fpKey(). fpStep() is one moment of the fight, on its own clock, and fpFrame() draws it. Health, armor, weapons, skills
  and gear are the crew member's own, and the enemies are the ones in FOES. Tune with GUNS (each weapon) and FPS (all enemies). fpSolids() makes a box of every wall and
  object, so any floor works: give it a start tile, open ways from every "from" tile to the guarded object, and room to move.
- Whoever falls is replaced by another of the crew. If the guarded object is lost, the player can try again, with the health, potions and grenades they came with.
  A defense is not saved: a refresh goes back to just before it.
- There are three views, switched with V or the View button and remembered in the browser: first person, over the shoulder and third person. FPVIEWS places the camera.
  fpEye() is where the line of the crosshair starts, so shots land under the crosshair in all of them.
- The arms and the figure come from the crew member's own model, an uploaded one included. fpSleeves() keeps only the triangles of the arms for first person, and
  fpBodyMake() and fpBodyStep() are the whole figure. fpReach() bends an arm to a hand's place. A model without arm bones gets simple sleeves instead.
- strideOf() measures how much ground a walk or run clip covers, so feet keep up with the ground at any speed.
- In the demo world it is the act "Side job: Shaft Nine". It can be picked under "Start at", and in Act two by landing on Ceres.

Change on 2026-12-24: a model for every weapon, and four new weapons.
- New in WEAPONS: sword, pistols, knives and machinegun. The pulse rifle, the grenade launcher, the arc saber's handle and the thrown grenade have models now.
- Fields in WEAPONS: hits is the blows in one attack, each rolled on its own. pair names the model that is held in both hands. blade is anything held by
  a handle across the palm. kin is the weapon whose skills it shares. moves are its own ready and attack clips. FINDS lists what turns up in crates.
- PAIRS and LONG place the hands for two weapons and for long guns. The clips are built for each skeleton like the others in FIGHT.
- The grenade is in the hand during a throw and leaves it at THROW.at, a share of the clip.
- To add a weapon model: make plain floats of the .glb, turn it with tools/weaponalign.py, then run tools/glbweapon.py with its length and grip,
  and name the file in WEAPON_FILES. The grip is at the origin, the barrel or blade along -Y and the top or edge along +Z.
- In a first person defense only the weapons in GUNS can be used. Someone who carries none of them gets a pistol.

Change on 2026-12-24: new touch controls and more weapons in the first person defense.
- On a touch screen the right thumb is a stick that turns the view, and letting go of it attacks. FPTOUCH has its numbers and fpLookStep() turns the view.
  fpTrigger() decides when the weapon goes off: a tap waits up to .4 seconds for the aim to settle on the enemy it is meant for.
- Three switches under the drill's strength are remembered in the browser (fpOpt): Auto lock follows one enemy and a push of the stick picks the next, Auto fire
  attacks by itself, and Zone, on from the start, pulls the aim onto an enemy near the crosshair. They do nothing for a mouse.
- GUNS has the sword, twin knives, twin pistols and machine gun too. heavy is the harder blow after a longer hold, or with the right mouse button. auto keeps firing
  while the thumb is down. A pair is drawn once in each hand, and fpRest() says how each weapon is held.
- A grenade has its own button: holding it draws the path and where it lands (fpArcStep), and letting go throws it.
- "lend" can list several weapons, which are picked on the weapon wheel (fpRing).

Change on 2026-12-24: running a blockade, an arcade shooter.
- The step "blockade" opens blockade.js over the page: seven short parts, drawn on a 2D canvas, the last against a warship called "title". runBlockade() in
  index.html starts it and pays the crew. blockade.js needs nothing else from the game, so it can be tried on a page of its own (PT_BLOCKADE.play()).
- "mercury", "venus", "earth", "mars", "jupiter" and "neptune" each name a flag. If it is on, that world helps once, with a button (PALS and call()).
- A part that is lost can be tried again, each time a little kinder, or slipped past. "flag" is turned on only if the crew slipped past nothing. The Wren starts
  with a whole hull and keeps what is left of it. Gunnery makes her fire faster, and Piloting gives a longer moment of safety after a hit.
- Tune with KIND (enemies), BOSS and SHOT, and WAVES and BUILD (what comes when). To add a part: a line in WAVES and a function in BUILD, before the last ones.
- The pictures in packs/blockade are the models in packs/ships drawn once from above. They were not made by a tool in this folder.
- It is not saved: a refresh goes back to just before it. In Brotherhood it is in Act 5, at the chart table, between the call for help and the comet.

Change on 2026-12-24: fists, kicks, duels and distress calls.
- In first person everyone has fists as their last choice of weapon ("fists" in GUNS). A tap punches, left and right in turn, and a longer hold kicks. The Kick button
  and F kick with any weapon in hand and push the enemy back (FPBOOT, fpKick()). Damage comes from MOVES, as in fist fights on the grid. fpFootMake() keeps the leg of
  the crew member's own model for the kick.
- The step "duel" is one of the crew against one opponent in first person, on the floor they are on, round the marked tile lettered "at". "who" draws the opponent as
  one of the story's characters, "health" sets their health and "fists" puts all weapons away. It is fpDuel(). If the crew loses, the player can go again or stop, and
  then the steps after it do not run. The three rounds in the Dust Ring in Brotherhood use it.
- "defend" has a "reward": credits for holding, with no experience. Without it both come from the enemies, as before.
- The trigger "fly" runs when the ship has flown out into open space. In Act 2 of Brotherhood it brings three calls for help: from Juno, a new asteroid in SOL, from Mars
  after the first clue, and from Europa. They are optional, and pay a little money and reputation. Their floors are redwell, junodeep and underice.
- New events go at the end of an act's list: a save remembers by position which events have run.

Change on 2026-12-24: harder missiles and clearer friends in the blockade.
- A red missile takes 25 from the hull (SHOT in blockade.js) and the warship's beam 35. A new try at a part takes 15% off for each try before it, down to 40%.
- Each friend flies in with a blue ring and a name, and the button shows how long they stay (STAY). Mercury mends the whole hull, Jupiter's shield stops
  everything within SHIELD of the Wren, Earth's jamming crackles on every enemy, and Neptune's blast goes off when the ship is halfway up.
- Help that runs when a part ends goes on into the next one. A call that would be wasted (a whole hull, or nothing in sight) is not used up.

Change on 2026-12-24: Mia, one Terran woman in five outfits, for any story.
- packs/terrans has mia-gown-f, mia-brotherhood-f, mia-yoga-f, mia-jumpsuit-f and mia-judge-f, figures 10 to 14. In Brotherhood she sits alone at a table at the Vane gala.
  She is in no other pack: ensurePack() draws the Terran model whatever origin and gender a character with these figures has.
- A story changes her clothes by giving her several characters, one for each figure. She is 28, with brown eyes and dirty blonde hair, down with the gown and in a bun
  otherwise.
- Made in Tripo. Her head is a model of its own, one with the hair up and one with it down, set on the neck of each outfit, so every outfit has three pictures: the
  clothes, the head, and the front of the face, which is kept in one piece so that it stays clean from a distance. The Brotherhood uniform is trooper-f's own body and beret.
- The gown went through tools/gown.py with -legs 0 -still -one -lining, then hair.py -clear -back -split, before it got the head. The judge's robe is a skirt too,
  with -legs .055 -still.
- tools/glbpack.py now sizes the pictures of every material, and -size 2048 keeps a larger colour picture.

Change on 2026-12-24: a shotgun.
- "shotgun" in WEAPONS: near is extra damage to someone on the next tile, and pellets is how many balls of light one shot is drawn with. It is one hit, rolled once.
- Its clip, attack_pump, kicks hard and then pumps: fore in a pose slides the left hand along the barrel.
- In GUNS, pellets, push and rack are new. Every pellet has its own spread, so it is strong up close and weak far away, and what lands on one enemy is added up.

Change on 2026-12-25: small phones.
- The last styles in index.html, under "Small phones", are for screens narrower than 420, 375 and 341 pixels. Keep them after the other styles.
- A grid column of 1fr grows to fit its widest word and pushes the box off the screen. Use minmax(0,1fr) in forms and lists.
- .screen.mid is centred "safe", so the top of a page that is taller than the screen can still be reached.

Change on 2026-12-24: Mia's secret mission, and a second ship for the crew.
- The Kestrel is part of the game, for any story, as Mia is. The step "ship" gives her to the crew. CRAFT in data.js holds the ships the crew can fly and what each is good for:
  hull, guns, armor, aim, handy and mend. myShip in index.html is the one they fly, setCraft() changes it, and saves keep it. A new game starts with the Wren.
- Stories go on saying "the Wren": named() puts the name of the crew's ship in its place wherever text is shown. If a line only fits one ship, give it a condition.
- tools/kestrel.py builds her model from curves and paints her, with no model file to start from. Her five pictures in packs/blockade are drawn from above, like the Wren's.
  In the blockade shooter she has her own hull, and her shots are worth CRAFT's guns.
- To add another ship: a line in CRAFT, <id>.gltf.json in packs/ships, and <id>0 to <id>4.webp in packs/blockade, named in load() there too.
- "danger" on a floor, 1 to 12, makes its enemies tougher: each step is a fifth more health and a point more damage, for more experience. Every fight won on such a floor saves the game.
- "tasks" on a floor, a list of {text, and any conditions}, stand in for the act's goal while the crew is there. A side mission needs no goal of its own.
- New place: gems. A colour in the object's name (violet, green, blue, red) colours the stones.
- In Brotherhood, Act 2, Mia sends the crew to Loki Deep on Io, three floors: loki1, loki2 and loki3. The flags are miaJob, gemA to gemC and hasKestrel.
  In 25 trial runs without potions or grenades, a well armed crew of level 8 or 9 won the last fight 16 times.
- People at a dressed table (banquet) sit back in their chairs with their hands on the cloth: "dine" in DO, index.html. In a gown whose skirt goes all the way round (cloth: closed),
  the skirt bones carry the legs and shoes too, so a seated woman's skirt goes with her thighs and shins (sit and settle in clothRig) instead of being worked out as cloth.

Change on 2026-12-25: a crew starts with its captain, and people are made step by step.
- A new crew is one person, the captain, and more can join up to the story's limit. The limit is 4 with the captain, or "maxCrew" in the story, from 1 to
  LIMITS.crew (6): crewMax() in stories.js, "Largest crew" in the editor. For a saved crew that is too big for a story, pickTeam() asks who goes along.
- The captain is the crew member with cap: true, and has 5 more Leadership. PTS.val() adds it (LEAD in skills.js), and h.sk holds only the points that were
  spent, which is what PTS.own() reads. oneCaptain() makes the first of an older crew the captain.
- CREATE in index.html is the whole screen: five steps for each person (PAGES), the crew on deck (deckPage()) and the figures (VIEW). The page is drawn again
  from C after every tap, and ACT holds what each button does. "View in 3D" plays the actions in POSES. __game.CREATE is there for tests.
- The small pictures of the looks are packs/people/<origin>-<f or m><look>.webp, made by tools/portraits.js. Run it for a look whose model changes.
- Hair, shirt, pants and shoe colors are h.hair, h.shirt, h.pants and h.shoes (#rrggbb). Hair and shoes came on 2026-12-26, see the end. outfit.js tells the parts of a model apart by the bones that move them, by the colors of its picture,
  and for long hair and bare arms by following the surface from the head and the hands. buildModel() uses it, so the colors show wherever the crew member is
  drawn. dressUp() names the looks with a coat or overalls. A model without the usual bone names keeps its own colors.
- Battles, the crew strip and the mine defense take a crew of 1 to 6. Fights are still tuned for four, so a small crew has it harder.
- The skills screen (openSkills()) is only for a crew in play now.

Change on 2026-12-25: stories that fit a crew of one.
- Text in a story can hold two wordings: {We'll|I'll} find him. The first is for a crew of two or more, the second for a captain alone. {count} is the size of
  the crew as a word. forCrew() in index.html picks one as the words are shown, for everything that goes through named(): text, titles, buttons, answers and goals.
  The names of things on a floor do not go through it.
- Brotherhood has both wordings wherever it speaks of the crew as several people. Lines where somebody else says "we" stay as they are.
- On Neptune a Holo captain alone is let into the bell instead of being kept in the warden's chair, and gets a scene of their own on the way back.
- With nobody to choose between, a defense or a duel shows only the captain, without "Who goes?".
- After changing a stories/<id>/story.json by hand: python3 tools/library.py stamp <id>, so that players are offered the update.

Change on 2026-12-25: a saved game can be downloaded and added again.
- Saved games has a Download button on each save and "Add a saved game" under the list. The zip holds save.json, the story with its models and pictures, and the
  models the player uploaded for the crew. The game's own models are not in it. writeSave() and readSave() in stories.js describe the format and check what comes in.
- An added save gets an id of its own, so it never replaces one that is there. A downloaded autosave comes back as an ordinary save.
- A file that is missing is left out and named in the message, and the character goes back to its origin and look.
- PTF.saveFile() hands a file to the player, for the game and the editor.

Change on 2026-12-25: hands close properly in first person and in battle.
- THUMB in index.html says which way each joint of the thumb points in a fist, on a gun, and round a saber, sword or knife. The other fingers curl by GRIP.
- A skeleton whose fingers end at the third joint, with no bone at the tip, now bends that joint too.
- In first person an arm too short to reach the weapon is brought up to it whole (near in fpSleeves).
- A gun sits further ahead in the hand (at in gripAt), so that the web of the thumb is behind its grip.

Change on 2026-12-25: a settings page, and a sign for story updates.
- Settings on the title screen has everything a player adds: stories (from the library or a .zip) and their own character models (OWN). Starting a story and
  crew creation still offer the same uploads. #storyBox is the one block of stories: showStories() and showSettings() move it to their own screen.
- signUpdates() reads the library list each time the title screen opens, and shows a button (#tUpd) if a story the player has is newer there. It opens Settings,
  where the update is at the top. A story changed in the editor is not counted. In the installable version a new library comes with the app's own update.
- Replace on a model puts a newer file in its place in the saved crews and saved games too (replaceModel()), because a model's id is worked out from its file.

Change on 2026-12-25: objects can have models, starting with the supply crate, the med station and the terminal.
- The models are in packs/props and load with the game, about 1.5 MB together. PROP_FILES in index.html lists them by the type of the object. An object keeps
  its simple shape until its model has loaded, or for good if there is none, so propMesh() still draws both.
- modelOr() puts a model in place of a simple shape, and can be used inside placeSet() too, as the stacked crates do.
- propFacing() turns these objects away from the wall behind them and towards open floor.
- To add one: node tools/foe_prep.mjs in.glb p.glb 5000 0, then python3 tools/glbprop.py p.glb packs/props/<type>.gltf.json width height depth yaw.
  Made in Tripo, whose fronts were along +X, so the yaw is -90. The crate has 3452 triangles, since a floor can hold sixty of them, and the others 5000.

Change on 2026-12-25: a gala chair, a banquet table and a grand piano.
- These three are fetched the first time a floor has them, not with the game. In placeSet(), simple(draw) turns the shapes a place was drawn with into the stand-in
  for its model, and galaChair() is one chair, at the tables and at the piano.
- People sit where they always did, so a new chair needs its seat .66 above the ground and the front of its back about .2 behind the middle, and a new table a
  cloth 1.03 high and 2.04 across. PROP_AT holds the offset of a model that does not stand in the middle, so that the piano's keys reach the player.
- The chair came out of Tripo turned, so its yaw is -143.5. glbprop.py can now make a table taller without stretching what stands on it (from:to).

Change on 2026-12-25: models that are no longer needed leave the memory.
- When neither this place nor the one before it used the model of a person, an enemy, a ship or an upload, buildWorld() lets it go: freeModels(), by the same rule as
  freeProps() for furniture. The crew, their ship, allies, the enemies waiting on this floor and anything still in a scene stay.
- A model comes back from the browser's own store in about a tenth of a second, without a download. One that the browser could not store (modelStore.has) is never let go.
- placeNo counts the places. A model loaded or drawn some new way must go through needChar(), buildModel() or wantShip(), which note when it was last used.
- dropFloor() also stops the animations of the people on the old floor, which used to run on unseen, and clears their figures out of the visited map.

Change on 2026-12-25: a pilot seat, a control desk and a ship's engine, and unused furniture models are freed.
- "helm", "bow" and "drive" in placeSet() use them, on Wren and in Europa's heat plant. The window, the yokes and the moving lights are still drawn by the game.
- PROP_LIT draws what shines on a model: the text on the desk's screens, and the candle flames of the banquet table.
- bake() leaves alone whatever modelOr() added, so a place in BAKE can also use models.
- The seat came out of Tripo facing another way, so its yaw is 0. The desk was made lower and less deep than its original, to stay under the window.
- freeProps() lets go of a furniture model that is neither on this floor nor on the one before. Crates, med stations and terminals always stay.

Change on 2026-12-25: nested skills in character creation.
- nestSkills() in index.html puts every skill below the one it builds on. The skills step of CREATE and the crew's own skills screen both use it. The skills step
  moves each level 12 pixels in, for three levels at most.
- "Full description" on a skill opens its whole text, what it gives at 100 and what opened it. The list itself shows two lines.

Change on 2026-12-25: the inside of the Kestrel, with a warp core.
- "Look around the ship" shows the deck of the ship the crew flies: deck in CRAFT (data.js) names it, WREN or KESTREL. deck() and aboard() in index.html use it.
- "ships" on a floor of a story holds what is different aboard another ship: {"kestrel": {"grid", "legend", "name", "view", "tall"}}. The floor keeps its id, and letters that
  are not in that legend come from the floor's own, so the same events work on both. forShip() puts them together. Act 5 of Brotherhood begins on such a floor (wren5).
  The floor editor shows and changes only the floor's own map, not those under "ships".
- "tall" on a floor lists parts with a higher ceiling: {x, z, w, d, top, walk}. walk lists the sides (0 to 3) with a walkway halfway up, which is only for show. topAt() gives the
  height over a tile. The engine hall is one, 7 high.
- New places: warpcore, station, pods and glass, and a view, kestrel. The warp core reaches the ceiling, and its two conduits reach the walls on its left and right, up to 12 tiles
  away. Under a ceiling lower than 7 it is drawn smaller and without conduits. Put nothing tall where a conduit meets the wall.
- The chamber in the middle is a model, packs/props/warpchamber: node tools/foe_prep.mjs in.glb p.glb 9000 0, then tools/glbprop.py p.glb out 0 2.6 0 -90 1024. Everything that
  glows or moves is drawn by the game, on one beat of 1.7 seconds (beat() in placeSet).

Change on 2026-12-25: detailed models for the twelfth drill, plants, mine objects, market stalls and café tables.
- New in packs/props: drillframe, drillbit, tree, plant, rosebush, rockpile, crystals, minecart, stall, cafetable, cafechair. All are fetched the first time a floor has them.
- The drill's frame has two legs. modelOr() shows it twice, crossed, for the four legs of "borer". The bit turns by itself, and also lies on the stands of "drill".
- The crystals are white in their picture. tint() gives a model a colour, now or once it has loaded: "crystals" are orange, or pale blue on the comet, and "gems" take
  the colour in the object's name, or else are three small clusters in three colours.
- A rose bed has four places, and at one of them the bush has been eaten down to its stems.
- The pots, bowls, sign and light of a stall are still drawn by the game, so its counter must stay 1.0 above the ground. A café chair's seat is at .66.
- Leaves cannot be thinned out by foe_prep.mjs. The tree and the rose bush went through Tripo's own low-poly tool first.
- glbprop.py can make a model's colours weaker (strength of colour).

Change on 2026-12-25: the ninja, and a swimsuit and a yoga outfit for every look.
- The crew can be ninjas: ninja-m and ninja-f in every origin's pack, figure 15 in a story. CREW_LOOKS in index.html is what the crew screen offers, in its order.
  Saves and stories hold the number of a look, so a new look goes at the end of MARS_LOOKS and never in between.
- Figures 16 to 20 are the swimsuits of the generic, engineer, scientist, ninja and soldier, and 21 to 25 their yoga outfits. The files are swim-<look> and yoga-<look>.
  Nothing uses them yet: a story can name them and the model viewer lists them, but the crew screen does not offer them.
- There is one body for each origin, gender and outfit, made in Tripo, and tools/outfits.py puts the head of each look on it. Its tables hold where every chin is, the skin
  of the heads, and what to do about long hair. headswap.py does the work: it cuts the head off below the jaw, closes the body's own neck under it, and gives the body the
  skin of the face. simplify.mjs takes out triangles. Run outfits.py for all of them or for a few: python3 tools/outfits.py <bodies> <scratch> martian-swim
- The soldiers' helmets do not come off, except that Terrans and Mercurians have a head of their own that fits. The other soldiers have the head their swim body came with, and
  the ninjas, without the mask, the one their yoga body came with. The Neptunian engineer and scientist and the Venusian generic, all women, have the noble's or clerk's
  head in these outfits (OTHER in outfits.py), because theirs look too young for them. Keep it so: everyone in these outfits has to look like an adult.
- The Mercurians are the Terran bodies out of cubes.py, which has a new -grow for the head. The Holos are in one colour, and the ninja's is orange.
- skintone.py gives a model's skin another colour and leaves its clothes alone. Four ninjas needed it.
- The revisions of the packs did not go up: no model from before changed, so nobody has to download those again.

Change on 2026-12-25: stories bring their own animations, and a yoga class.
- moves.js is new. A story lists "poses" and "animations" in story.json as plain numbers, with no files of their own. They are fitted to the skeleton of every
  character that does them, so one pose works on all origins. The start of moves.js explains every field. Clips are made the first time somebody needs them.
- A Person in a floor's legend, or in "with", takes "anim": an animation, a pose to hold, or a list to do in turn, and "raise" for something they lie on. The step
  "anim" changes what people with certain letters do, all together, and without an animation sends them back to their own. A save keeps that (run.anims).
- For code in index.html: b.move(id, {once, then, speed, at, fade}) on a figure from buildHero, and b.moving().
- The model viewer lists the animations of the story it is opened in. The editor has an Animations section on the story page, and a pick for people and for the step.
- New place: mat, a yoga mat, in six colours. New view: studio, a warm room with a wooden floor and tall windows. Its ceiling is plain.
- tools/yoga.mjs writes the yoga class as a story: node tools/yoga.mjs yoga-class.zip. Its 77 poses are in tools/yoga-poses.mjs, and it stops if the game would find a
  problem in the story. Every yoga outfit (figures 21 to 25) of every origin is in it once. The story is not in the library.

Change on 2026-12-25: a beach, and mini-games that a story brings with it.
- The view "beach" (VIEWS in data.js) has the sea along the south side of the floor, dunes on the others and no walls or lamps. coastline() and coast() in index.html draw it.
  Its places are towel, parasol, beachvolley, courtside, palm, surfboards, lifeguard and arch. In all of them +z is toward the sea. A courtside tile is sand that nobody walks on.
- A person on a towel stands unless the story gives them an animation: "anim" lays them down, and "raise": 0.05 puts them on top of the cloth.
- beachvolley is a court of three tiles by five or so with a person and three more in "with", who play an endless rally (beachball.js). They use the story's animations
  volley-ready, volley-bump, volley-set and volley-spike, or the game's usual clips.
- story.minigames lists scripts: [{"id": "volleyball", "name": "Beach volleyball", "file": "minigames/volleyball.js"}]. They are read, versioned, kept and put in the library the
  same way as pictures (checkMinigame() in stories.js). The step minigame plays one: game, title, text, at (a letter on the floor), settings ("points=7, level=2"), reward, flag.
  runMinigame() in index.html asks who plays, offers another game, turns on the flag and pays the reward once for each floor. Losing costs nothing.
- minigames.js is the wall around them, since a story can come from anyone. The script runs in a sandboxed iframe with an origin of its own and a policy without connections, inside
  a second copy of this page that has no menus (window.PT_KIT). It gets files only through minigameFile(): the game's packs, the kept downloads and the story's own models. It is told
  about the one crew member who plays and how far this story is, and it answers with won, title and text, shown as plain text. The policy at the top of index.html
  (frame-src 'self') keeps the frame from going to another site with what it knows, so do not widen it. Never give the frame allow-same-origin.
  What this does not stop is a script that never ends: it can freeze the tab, and then the player has to close it. The game goes on from before the mini-game.
- The script calls PT_MINIGAME(kit => ({start, frame, key, load, close, paused})). start() begins a game, again after "Play again". frame(dt) runs for every picture and calls
  kit.render(dt, hands). The rest is optional: key(e) for a key that goes down, load() may return a promise to wait for, close() clears up before another start, and people hold still while
  paused is true. kit.end({won, title, text}) ends it. Leave the top left corner free: the button to leave is there.
- The kit: me (who plays: name, race, gender, look, stats), people (those at the letter, in order), settings, ui (an empty element over the picture), root (a group on the floor at the
  letter, turned the way it faces; without a letter it is where the crew stands, and -z is ahead of them), scene, camera and renderer, and THREE. Then what index.html itself uses under the same
  names: clamp, R, ease, G, add, lam, bas, pm, canvasTex, buildHero, brighten, burst, tone, noise, sfx, toast, say, named, initAudio, mixers, fpHands, fpProp, fpCut and fpOwn, with handScene and
  handCamera for the hands. ready(list) loads the models of these people, playStory and loopStory play the story's animations. A floor is four units to a tile, and eyes are at 1.75.
- tools/beach.py writes the story "A Day at Halcyon Beach", five coves with all 90 swimsuit figures. Its poses are in tools/beach_moves.py, and its mini-game is tools/beach/volleyball.js:
  two against two in first person. LEVEL there is how good the others are. The player wears the swimsuit of their look, runs by Agility, hits by Might and is more exact by Aim.
- Fixed: the crowd of a floor that is built right after the page opens stayed without its models if their pack had not been read yet. Uranians and Neptunians are read last.
- Fixed: people who lie down in a story animation floated when they had long hair, a bun or a ring around the head, because those counted as what the body rests on. solid() in
  rigOf() (moves.js) now lets the head count as far as a skull reaches, and an arm as far as an arm is thick.

Change on 2026-12-25: the overhead map circles where to go next.
- waypoints.js is new. A story says its goal only in words, so find() works the place out from the act's events: which one moves the story past this goal, and what has to
  happen before it can run (a flag, a value, an unlocked door, another floor, a flight). It circles the first thing on that way. Stories need nothing extra, and old saves work.
- The circle shows even where the crew has not been yet. If the place is on another floor, it is round the way there; in open space, round the worlds to land on.
  Several circles mean that any of them will do. A floor's "tasks" come before the goal: the place is then where the flag in "ifNot" gets turned on.
- An event with "goal", "chapter" or "end" is what counts as moving on. A goal that no event leads away from gets no circle.
- spots() in index.html says what is on the floor now, and circle() draws. The test for a new story: play it by going only where the circles are.

Change on 2026-12-25: floors no longer turn black, and a space suit has a price.
- A phone can restart its graphics process, for example while the game is in the background. The browser restores the 3D picture, but every 2D canvas comes back empty.
  Walls, floors, glows and skies are painted on canvases, so they turned black. canvasTex() now makes a texture from a copy of the pixels. Never make one from a canvas.
- A canvas that is shown or drawn itself is painted again on its "contextrestored" event: the small map, and painted() in blockade.js.
- To test it: start Chromium with --enable-accelerated-2d-canvas --enable-gpu-rasterization --ignore-gpu-blocklist, and send Browser.crashGpuProcess over the DevTools protocol.
- PRICE had no entry for "suit", so selling one gave NaN credits. Everything in WEAPONS and ARMORS needs a price.

Change on 2026-12-25: Act Four's signal room answers a crew that started at Act Three.
- An act's "begin" has to list every flag that later acts ask about, not only the ones its own act uses. Act Three's now says which four worlds the crew went to in Act Two
  (Mercury, Mars, Jupiter and Neptune) and how each went. Without that none of the six lines in the signal room led anywhere.
- mendWorlds() in index.html gives saves from before the same flags when they are loaded, since a save holds its own story.
  It and mendPoker() ask isTale(), because a story that was added from the library has an id of its own, with the old one in from.

Change on 2026-12-25: a medkit.
- "medkit" in WEAPONS: heals marks a weapon that is used on a hurt friend on the next tile (a diagonal counts) instead of an enemy. dmg is then the health it gives back, 8 to 12.
  derive() adds what a potion gets too: Wits, the Saturnian gift and Medicine (3 for every 20 points). A lucky roll adds more. It is never used up, but it takes the turn.
- mend() heals, and patients() says who can be: not the one who holds it, nobody who is down, no drones or mechs. It works in battles only, and a fist fight leaves it out.
- Nobody attacks with it. In a fight that plays itself, someone who carries nothing else uses fists. A story's allies cannot have one (ALLYARMS in data.js).
- Holo programs can return {do: 'heal', target: ally}, and the default program does when an ally close by is under half health. Holos made before keep their old program.
- swapReach() keeps a turn open after a move when the other weapon has somebody to use it on. This goes for every weapon.
- The case is built in weaponMesh(), without a model file. Its clips, ready_medkit and use_medkit, are in FIGHT.

Change on 2026-12-25: prison doors.
- A door in a floor's legend can have "look": "cell": bars, a lock with a lamp (red while it is locked), and it slides sideways into the wall instead of going up.
  Any door of any story can use it, and the story editor has it under "Looks like". Brotherhood uses it for the two cell doors of Act Three.
- The model is packs/props/celldoor.gltf.json, fetched the first time a floor has one. Made in Tripo, where only one side had a lock and hinges, so
  tools/bothsides.py puts the front on both: node tools/foe_prep.mjs in.glb p.glb 9000 0, then tools/glbprop.py p.glb one.json 3.85 3.16 .45 -90 1024 1.7, then
  tools/bothsides.py one.json packs/props/celldoor.gltf.json .015 3.7.
- The frame that doorFrames() draws is 3.6 wide inside, and the hinges go into its posts. CELL_LAMP is where the lamp sits on the lock.

Change on 2026-12-25: Old Marrow and Grandmother Brandt have models of their own in Brotherhood.
- Both were made in Tripo from text and rigged there with its mixamo skeleton. They borrow the shared clips. "models" in story.json sets how tall they stand:
  1.85 for Old Marrow and 1.45 for Grandmother Brandt, who is small for a Jovian. The other Martians and Jovians are as they were.
- Steps: tools/tripo_unpack.mjs, tools/turn.py, tools/simplify.mjs with 26000, tools/glbpack.py -size 2048, then tools/story_model.mjs.
- tools/library.py stamp now also reads the story's models, pictures and mini-games again, so a new one only has to be in its folder and named in story.json.

Change on 2026-12-25: floors in first person, and the story Nine Decks.
- "fps": true on a floor makes it a level that is walked and fought through in first person, with the enemies already there. It is the part of index.html from ROAM to roamPause().
- state stays "explore" there, so triggers, steps, saves and the circles on the map work as on any floor. fp.roam tells it apart from "defend" and "duel", which use state "fps".
  roamTick() starts and ends it. fp.paused is worked out: time stops while the story talks, a menu is open or models load. Test crews on autopilot (autoPlay) still walk in steps.
- The groups in map.enc are the enemies. roamFoes() makes the figures match them, and roamDown() takes the fallen out, so a save keeps who is left.
- roamFoeStep() is what they do besides fighting: stand, walk a round ("path" on the letter), notice, hear shots, and hide once when badly hurt. Tune with ROAM.
- A "fight" step sends its group in on the tiles lettered "at" instead of opening the grid. Allies do not join in first person yet.
- "weapons": "found" on a story starts the crew with fists. run.guns is what they have found, run.drops what lies on the floors, and run.lead who leads.
- buildWorld() runs again when a door changes. roamHang() takes the figures off the old floor and puts them on the new one.
- If everybody falls, the game goes back to fp.check, a snapshot from the last moment when nobody was after the crew.
- "use" on an object words its button. The new story is stories/nine-decks. So far it is one test level.

Change on 2026-12-25: the browser's Back button closes popups.
- Back closes whatever is open on top, by the same way as its own Close, Done or Back button. BACK in index.html keeps one entry in the browser's history for each open layer.
- With nothing open during play, Back opens the menu (or the pause menu in first person). In a battle it does nothing. A second Back, with no tap in between, may leave the page:
  browsers skip history entries that are added without a tap. From the title screen Back leaves as usual.
- A new popup needs a line in BACK's layers() and its id in WATCH. say() takes out: {at, deep} when Back may pick one of its choices; without it the scene stays up.
- The editor tells the game how many pages in it is (pt-editor-deep), and goes back one page when asked (pt-editor-back).
- node tools/test_back.mjs http://localhost:8000/ checks it on a built and served copy.

Change on 2026-12-25: a story that needs a newer version of the game says so.
- The installed app keeps its own copy of stories/library.json until "Update and restart", but story files it has not kept come from the site as it is now. After a
  release the two could differ, and an update of the story then failed with "The story needs models/..., which is not in the zip."
- fetchStory() in stories.js now compares story.json with the version in the list before it downloads anything else, and asks the player to update the game.
  The game also looks for its own update right away, so that the button is on the title screen.

Change on 2026-12-25: a machine gun no longer fires while the player only looks round.
- On a touch screen the thumb that aims also fired the rifle and the machine gun for as long as it was down. fpTrigger() now lets it fire on an enemy in the
  crosshair, or at nobody if the thumb has stayed put (fp.turned, FPTOUCH.still and drag) or a second finger is down. Letting go after a look does not fire them either.

Change on 2026-12-25: Nine Decks is for one person.
- "maxCrew": 1 in its story.json. A saved crew with more people than a story takes is asked about on its card (pickTeam() in index.html): who goes, or which
  ones when the story takes several. The saved crew is not changed.

Change on 2026-12-25: a weapon wheel in first person.
- Holding Weapons opens fpRing round the thumb: slide towards a weapon and let go. A tap leaves it open to tap one, and with two weapons takes the other.
  With a mouse, holding Q opens it in the middle of the screen. The fight goes on meanwhile.
- It is about as big as the movement stick, whatever the number of weapons, and shows the outline of each. FPSHAPE holds the outlines, made from the weapon
  models: node tools/silhouettes.js FOLDER, then python3 tools/silhouettes.py FOLDER. A new weapon needs one, or it is shown as a pistol. fpIcon() draws them.

Change on 2026-12-25: what can be used glows yellow on first person floors.
- The object that the button is for glows brightly. What the goal needs glows faintly from wherever it can be seen, and so does the first closed door on the
  way to it (roamNeeds(), from the same spots that the map circles). People never glow: they only get the button.
- roamShine() adds two copies of each mesh of the object, light and rim, because objects share their materials. SHINE holds the materials, and roamStep() pulses them.
- The top of the "desk" place is a darker gray. It was so pale that it had no shading under a warm light.

Change on 2026-12-25: a layout of its own for first person on a phone on its side.
- It is the media query for landscape with a height of up to 560 in the style of #fp, for touch only. The groups (#fpKit, #fpBtns) are display: contents there,
  so each button has its own place. What is .lie shows only in it, and what is .up only elsewhere. Upright phones and a mouse keep the layout they had.
- The aiming switches fold away (#fpTogB), tapping the ammunition reloads, and the weapon button shows what is in hand.
- The wheel moves away from an edge it would cross, so fpRing.aim() takes where the thumb is from its middle, and not how far it has moved.

Change on 2026-12-25: the title screen looks for an update at every visit.
- In the installable version, pwa/app.js asks the site for a new version when the game opens, each time the player comes back to the title screen (from a
  game, another screen or the story editor), and when the app comes to the front with the title screen showing. Before, it only looked when the game
  opened and once an hour. During a game it still looks once an hour, when the app comes to the front.
- The browser fetches sw.js past its own cache for this, so a release is seen as soon as the site serves it. "Update and restart" shows once it has downloaded.
- tools/test_update.mjs checks it: it serves a build, publishes a new version while the game is open, and counts the checks.

Fix on 2026-12-25: wrists in first person bent up to 99 degrees with a saber, sword or knives, and the whole arm swung as one stiff piece.
- fpBlade() in index.html says how a blade is held at rest and at the far end of a blow, and turns the hand evenly between the two. fpWield() bends the arm
  again for every frame from a shoulder that stays still, and fpGrip() lets the blade give way where the wrist would bend more than FPWRIST. The view from
  behind uses the same holds. Tune with FPFORE (which way the forearm runs), FPBLOW (how far the blade turns) and FPWRIST.

Change on 2026-12-25: one first-person layout for touch, upright and on its side, and a full screen button.
- The layout of a phone on its side is now the one for every touch screen (body.touch), with a short media query for portrait at its end. There the view,
  menu and full screen buttons go under the map, the weapons go above the right stick and the potions above the left one, and --lift moves both sticks up. .lie shows with touch
  and .up with a mouse.
- The box at the top left (#fpTop) shows only the goal. A tap opens it (.open) for the name of the deck, Auto lock, Auto fire and Zone. #fpTogB is gone. When
  defending a place and in duels, the health bar and the wave stay visible, because they change all the time.
- #fsBtn fills the screen and leaves it again. It shows in first person on touch screens whose browser has full screen (body.canfull), so not on an iPhone.

Change on 2026-12-25: how guns and blades are held and swung in first person, and an arc saber sends bolts back.
- The wrist was bent about 75 degrees behind every gun. fpSleeves() in index.html now brings the arm in from FPBACK, almost straight. Pistols are turned up
  and inward with the hand on them (FPTURN), toward the crosshair, and a third of what is left goes to the hand on the grip. More than that takes the
  fingers off it.
- A saber and a longsword are held in both hands, in the views from behind too, and cut across the body by turns from the right and from the left. FPCUT
  holds the poses and fpCutAt() goes through them on a curve. fpClasp() closes one hand round the handle: its knuckles face the way the forearm runs, and
  the wrist bends FPCLASP at most. FPLOW is how far down the handle the left hand is, and FPELBOW where the arms come from. In first person the
  shoulders move so that both arms stay nearly straight. fpStreak() draws the streak behind the blade. Knives keep fpBlade() and fpWield().
  A crew member without a model of their own type (a skin pack) still shows one plain sleeve.
- In first person floors, defenses and duels, a bolt that comes near from ahead during the first three quarters of a swing of the arc saber flies back to who
  fired it (fpParry(), FPPARRY): one and a half times the damage it would have done. A longsword does not do this.

Change on 2026-12-25: the rest of Nine Decks, and what it needed.
- The story now runs from Deck One to the bridge, and on to a second ship: five acts, a sixth for the wreck, eleven floors and four endings. It is written in
  tools/ninedecks.py, which draws the rooms and makes stories/nine-decks/story.json. Change that script and not the JSON: run it from port-titan, and then
  "python3 tools/library.py stamp nine-decks". It stops if furniture stands in the open that belongs at a wall, or if a letter can't be reached.
- "surrender" on a story: in first person, a badly hurt soldier may give up (roamYields(), roamYield()). They kneel with their hands on their heads and what
  they held is on the floor (roamLay()). ROAM.yield and ROAM.meek say when and how often. Events "yield" and "struck", and "shot" for a person that the crew hits.
- "dark" on a floor turns the lamps off while its conditions hold (isDark(), setDark()). The crew has a lamp, and enemies see half as far (ROAM.dim).
- "tough" on a floor makes its enemies stronger. "adrift" puts a dead ship outside (shipAdrift()).
- "begin" on an act can give items, potions and grenades. New views: salon, winter and wreck.
- People with a "place" are as solid as their furniture in first person. Enemies no longer push against furniture when the player stands close behind it.

Change on 2026-12-26: arcade machines, and The Token Ring on Saturn.
- Four machines that any story can use as furniture, or give a person as their "place": arcade, arcadeduo, arcaderacer and arcadetable (the sit-down table).
  ARCADES in data.js says how many fit on one tile.
- "art" on the letter is the side design, or a list with one for each machine on the tile: comet-run, saturn-rally, moon-moles, titan-fists, crystal-vault,
  drone-swarm. The story editor has a list for each machine. dressArcade() in index.html puts the pictures on the model.
- The models are packs/props/arcade*.gltf.json, without pictures in them. The pictures are packs/arcade/<design>-<upright, table, sign or screen>.webp.
- Both are made by "node tools/arcade/make.mjs FOLDER", where FOLDER is an unpacked three@0.128.0 package: cabinets.js holds the shapes and art.js the
  designs. For a new design, add it to art.js, run it, and add its name and edge colour to ARCADE in data.js.
- New view: arcade (neon walls, patterned carpet).
- Brotherhood: The Token Ring is behind a door in the docks in Act One, and a place to land on Saturn in Act Two. With every clue found, landing on Saturn
  now asks whether to go up to the Chairman or to the arcade first.

Change on 2026-12-26: the arcade machines can be played.
- arcade.js holds six small games with one level each, one for every side design. A machine that nobody stands at offers the games of the machines on its
  tile, in any story and on first person floors too (arcadeGames() and runArcade() in index.html). A "bump" event on the letter comes first. A person whose
  "place" is a machine only talks.
- Nothing is at stake: no credits and no flags. The best score of each game stays in the browser (portTitanArcade).
- The start of arcade.js says what a game is made of. A new design needs a game under its own id in GAMES, or its machine stays scenery.
- What moves in the games is drawn in art.js (SPRITES) and saved by make.mjs as packs/arcade/play-*.webp.
- Brotherhood, Act One: the south-east corner of the lounge in the docks is now The Layover, an airport kind of restaurant.
  It is made of new places that any story can use: fastfood (a counter with lit menu boards), foodtable, bins and divider.

Change on 2026-12-26: the people in a part of a floor leave the memory when the crew walks away from it.
- farParts() in index.html looks after each step how far everyone is, in steps round the walls. Beyond PART.gone their figures and any model nobody else uses are
  freed, and what stands there is not drawn. Within PART.back they are loaded again, the nearest first. It works on every floor of every story, with nothing
  to set. First person floors (fps) and the story editor's 3D view keep everyone.
- The furniture itself stays, since it is small, and so does everything the player can bump into, the map and the events.
- Whatever draws a person on a floor must go through leaves(), which notes how to draw them again.
- On an ordinary website (tools/pwa.py) no character model was ever freed, because the game's own store is off there and modelStore.has stayed empty. Now it
  lists what the service worker keeps, so models also leave between floors, as described under 2026-12-25.

Change on 2026-12-26: the crew can walk past flags, banners and boards with photographs.
- They stand along the back edge of their tile, so the rest of the tile is free. PAST in data.js lists the places this goes for.
  makeFloor() notes the side they stand on as "back", and inWay() says whether an object is in the way. PAST also says how many rows of squares they take up in a fight.
- A "bump" event on one runs when the crew stands on its tile and walks on towards it. A hint says so when they step onto the tile.
- The same goes for book shelves. between() keeps the crew from walking through any of these from behind, so they can also stand in the middle of a room.

Change on 2026-12-26: hair and shoe colors.
- The Look step has one color picker with four tabs: hair, shirt, pants and shoes. PARTS in index.html holds the tabs and the colors each one offers.
- outfit.js marks every corner of a model with four numbers: shirt, pants, shoes and hair. Shoes are what the foot bones move, and a boot goes up the shin as far as its color does.
  Hair is above and behind a hairline on the head, and has the color of the hair on the crown. Beards keep their color.
- The shirt ends in a level line at the belt (or at the hem, for a jacket without one), and a collar in the color of the chest belongs to it.
- Where hair and face differ in color, each point of the picture is told by the nearer of the two. Where they do not, the hairline in LOOKS is drawn as a smooth line.
- LOOKS in outfit.js says what the colors of a crew look cannot tell: its hairline, that it wears a helmet or a cap or is bald, where its belt is, where its sleeves end, or how high its boots go. A crew look
  whose model changes needs its line there checked. An uploaded model is worked out without it. The comment above the table explains every setting.
- 19 of the 90 looks show no hair, and their hair tab says so. The color is kept, and shows again with a look that has hair.

Change on 2026-12-26: pictures for the walls.
- Five framed pictures that any story can hang: picsaturn, picvenus, picadmiral, piccomet and picroses (PICTURES in data.js). In the story editor they are
  scenery like any other. Put one on the tile in front of a wall, with its back to the wall. The crew can walk on that tile.
- PROP_AT in index.html says how high each hangs. They carry more light of their own than other objects, so that they can be made out in a dark room.
  No wall lamp is put where a picture hangs.
- Brotherhood hangs all five: Saturn behind the Chairman, the Venus poster on the promenade of Aphros and the roses in the ballroom (Act Two), the admiral in
  the Council chamber and the comet in the members' corridor (Act Four).
- They were made with Tripo, which carves what is painted. tools/wallpic.py turns such a model into a flat picture in a thin frame. For a new one, run
  tools/foe_prep.mjs in.glb a.glb 6000 0, then tools/wallpic.py a.glb packs/props/<name>.gltf.json SIZE FRAME, and add its name to data.js
  (PLACES, PICTURES, PAST and WALLED) and to PROP_AT.

Change on 2026-12-27: poker for credits, at Lucan Fane's table on Aphros.
- The story step "poker" is a game of Texas hold'em with up to three people at a lettered object: {"t": "poker", "title", "text", "at": "L", "names": [...], "stakes": ["50", "100", "250"]}.
  The people are the ones on the floor ("at" and its "with"), so the table shows their faces. The story editor has it as "Play poker for credits".
- poker.js holds the rules, the way the others play (decide() and STYLES), and the page. They never look at the player's cards. runPoker() in index.html asks for the stakes.
- A chip is a credit. The blinds are a fiftieth and a twenty-fifth of the seat. Each opponent buys in once more, so a sitting pays six seats at most.
- After every hand the crew's credits are put right and the game is saved. A page that closes in the middle of a hand undoes that hand only.
- node tools/test_poker.mjs checks the hands, side pots, split pots and who may raise, and that no credits appear or disappear. It also prints what simple ways to play earn:
  the table should beat all of them except careful play.
- A save holds the story it was started with, so mendPoker() in index.html adds the game to Brotherhood saves from before. If the step changes in story.json, change it there too.

Change on 2026-12-27: every guest at the Vane gala looks different.
- A person on a floor, and each one in its "with", can have hair, shirt, pants and shoes (#rrggbb), like the crew. The story editor has them under the look.
  A gown takes the shirt color. A story's own characters ("who") do not have them.
- The nobles (figures 7 and 8) are dyed as 'court' and 'gown' in outfit.js: only the main cloth changes, so a sash, a waistcoat, medals and gold trim stay. ROOM there says
  how far a color may be from the cloth and still be part of it. LOOKS has lines for the nobles as well; the ones with hair: 'none' keep their hair.
- In the ballroom of Brotherhood no two of the 59 people have the same model and colors. The dancers have a letter for each tile (c d i j l m n o q s u x) where three
  letters used to be repeated four times, and each letter has its own "bump" event with what they say.
- They share the same 12 models as before, so there is nothing more to download. Adding a model there costs about 1 MB; another color costs nothing.
- Dark dyes turn black under the ballroom's lamps. Pick lighter ones than you want to see.

Change on 2026-12-27: a saved game can move to the newest version of its story.
- A save still holds the story it was started with, and nothing changes by itself. If the player's copy of that story is different now, by an update from the library, a newer .zip
  or a change in the editor, the save has an "Update story" button under Saved games. After a story update the game also says how many saves have the older version.
- updateSave() in index.html keeps the save from before as a save of its own, "... (before the update)". baseOf() finds the story of a save by its id or where it came from
  (from), and sameStory() compares version, or when it was last changed.
- The menu of a running game has the same button (offerUpdate() and updateGame()). It also downloads the newer version from the library if need be, and goes on from the same spot.
- update.js does the work and says how. A save knows events by their place in the act's list and things on a floor by their tile, so rebase() finds the same ones in the new
  version. What was taken, beaten or opened stays so, and what is new is there. Crew, credits, flags, values and mail stay as they are.
- A crew on a tile that is a wall now, or has something on it, gets the nearest free tile it could have walked to. If its floor is gone, it goes to where the act begins.
- What happens only when an act begins is not done again for the act the crew is in. A save in an act that the new version does not have cannot be updated.
- node tools/test_saves.mjs checks all of this.
