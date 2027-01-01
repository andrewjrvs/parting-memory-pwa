// Port Titan shared data: the lists the story editor offers.
// Hierarchy: Story > Acts (stored as "chapters") > (Floors, Events, Goals, extra Worlds).
window.PT_DATA = {
  FOES: {drone: 'Security drone', sentry: 'Sentry drone', shock: 'Shock drone', trooper: 'Army trooper', marksman: 'Army marksman', enforcer: 'Army enforcer', brawler: 'Brawler (fists only)', dog: 'Wild dog', mole: 'Giant mole', rabbit: 'Horned rabbit', loader: 'Loader mech', breaker: 'Breaker mech', welder: 'Welder mech', captain: 'Saturnian captain (boss)', 'captain-mercurian': 'Mercurian captain (boss)', 'captain-venusian': 'Venusian captain (boss)', 'captain-terran': 'Terran captain (boss)', 'captain-martian': 'Martian captain (boss)', 'captain-jovian': 'Jovian captain (boss)', 'captain-uranian': 'Uranian captain (boss)', 'captain-neptunian': 'Neptunian captain (boss)', 'captain-holo': 'Holo captain (boss)'},
  ORIGINS: {mercurian: 'Mercurian', venusian: 'Venusian', terran: 'Terran', martian: 'Martian', jovian: 'Jovian', saturnian: 'Saturnian', uranian: 'Uranian', neptunian: 'Neptunian', holo: 'Holo'},
  // The looks of a person: the name in the model packs and the one in the editor. Saves and stories hold the number of a look, so a new one goes at the end.
  LOOKS: [
    ['colonist', 'Generic'], ['engineer', 'Engineer'], ['scientist', 'Scientist'], ['soldier', 'Soldier'], ['clerk', 'Clerk'], ['clerk2', 'Clerk, second'],
    ['noble', 'Noble, court dress'], ['noble2', 'Noble, second (woman in a ball gown)'], ['trooper', 'Soldier, common army'], ['mia-gown', 'Mia, ball gown'],
    ['mia-brotherhood', 'Mia, Brotherhood uniform'], ['mia-yoga', 'Mia, yoga outfit'], ['mia-jumpsuit', 'Mia, jumpsuit'], ['mia-judge', 'Mia, judge'],
    ['ninja', 'Ninja'], ['swim-colonist', 'Swimsuit, generic'], ['swim-engineer', 'Swimsuit, engineer'], ['swim-scientist', 'Swimsuit, scientist'],
    ['swim-ninja', 'Swimsuit, ninja'], ['swim-soldier', 'Swimsuit, soldier'], ['yoga-colonist', 'Yoga outfit, generic'], ['yoga-engineer', 'Yoga outfit, engineer'],
    ['yoga-scientist', 'Yoga outfit, scientist'], ['yoga-ninja', 'Yoga outfit, ninja'], ['yoga-soldier', 'Yoga outfit, soldier'], ['kess', 'Dr. Mira Kess'],
    ['marrow', 'Old Marrow'], ['brandt', 'Grandmother Brandt']
  ],
  // Looks that are one person each, by the start of the look's name: the pack and the gender they are drawn from, whatever the story gives.
  ONE_LOOK: {mia: ['terrans', 'f'], kess: ['mercurians', 'f'], marrow: ['martians', 'm'], brandt: ['jovians', 'f']},
  // look counts from 0. In a story it is called figure, and counts from 1.
  onePerson(look) { const l = this.LOOKS[look]; return l && this.ONE_LOOK[l[0].split('-')[0]]; },
  ITEMS: {pistol: 'Blaster pistol', rifle: 'Pulse rifle', machinegun: 'Machine gun', shotgun: 'Shotgun', launcher: 'Grenade launcher', plasma: 'Plasma launcher', medkit: 'Medkit', saber: 'Arc saber', sword: 'Longsword', pistols: 'Twin pistols', knives: 'Twin knives', knuckles: 'Brass knuckles', suit: 'Space suit', weave: 'Scout weave', harness: 'Deflector harness', heavy: 'Heavy battle armor'},
  // What a story character can fight with when they join the crew in a battle.
  ALLYARMS: {pistol: 'Blaster pistol', rifle: 'Pulse rifle', machinegun: 'Machine gun', shotgun: 'Shotgun', saber: 'Arc saber', sword: 'Longsword', pistols: 'Twin pistols', knives: 'Twin knives', launcher: 'Grenade launcher', plasma: 'Plasma launcher', knuckles: 'Brass knuckles', fists: 'Fists'},
  // Gear that is never found in crates: it is bought, or handed out by a story step.
  NOCRATE: ['plasma'],
  SHOP: {potion: 'Potion', grenade: 'Grenade', pistol: 'Blaster pistol', rifle: 'Pulse rifle', machinegun: 'Machine gun', shotgun: 'Shotgun', launcher: 'Grenade launcher', plasma: 'Plasma launcher', medkit: 'Medkit', saber: 'Arc saber', sword: 'Longsword', pistols: 'Twin pistols', knives: 'Twin knives', knuckles: 'Brass knuckles', weave: 'Scout weave', harness: 'Deflector harness', heavy: 'Heavy battle armor'},
  WORLDS: {mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', ceres: 'Ceres', vesta: 'Vesta', juno: 'Juno', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', comet: 'Comet Halcyon'},
  // The default star system. A story with no systems of its own uses this one.
  SOL: {id: 'sol', name: 'Sol system', sun: '#ffd860', bodies: [
    {id: 'mercury', name: 'Mercury', port: 'Sunward Foundries', kind: 'planet', r: 2, period: 2, color: '#b0a090', size: 0.34, desc: 'Mercurian smelters run day and night on the sunward face. They sell what they forge.', stock: ['potion', 'grenade', 'weave', 'pistol', 'knuckles']},
    {id: 'venus', name: 'Venus', port: 'Aphros Cloud City', kind: 'planet', r: 3, period: 3, color: '#e8c880', size: 0.5, desc: 'A city of balloons and glass above the acid. Venusian duelists settle everything with sabers.', stock: ['potion', 'saber', 'harness', 'sword', 'knives']},
    {id: 'earth', name: 'Earth', port: 'Senate Orbital', kind: 'planet', r: 4, period: 4, color: '#3a7fe0', size: 0.52, desc: "The Senate's own dock, ringed by nervous patrol boats.", stock: ['potion', 'grenade', 'rifle', 'harness', 'medkit'],
      moons: [{id: 'luna', name: 'Luna', port: 'Tycho Yards', color: '#c8ccd4', desc: 'Shipyards cut into the old crater walls. Half the fleet was born here.', stock: ['potion', 'pistol', 'weave', 'pistols', 'knives', 'knuckles']}]},
    {id: 'mars', name: 'Mars', port: 'Dust Arcade', kind: 'planet', r: 5, period: 5, color: '#c8553a', size: 0.42, desc: 'A canyon market under a pressure dome, loud with Martian arms dealers.', stock: ['grenade', 'rifle', 'launcher', 'plasma', 'heavy', 'pistols', 'knives', 'knuckles', 'machinegun', 'shotgun'],
      moons: [{id: 'phobos', name: 'Phobos', port: 'Phobos Relay', color: '#9a8a7a', desc: 'A listening post bolted to a rock. The operators sell what they overhear.', stock: ['potion', 'grenade']},
              {id: 'deimos', name: 'Deimos', port: 'Deimos Lockup', color: '#b0a090', desc: 'A small, quiet moon where Mars keeps the things it would rather forget.', stock: ['potion']}]},
    {id: 'ceres', name: 'Ceres', port: 'Ceres Exchange', kind: 'asteroid', r: 6, period: 6, color: '#8a8a90', size: 0.28, desc: 'A hollowed asteroid where belt miners trade ore for anything that explodes.', stock: ['potion', 'grenade', 'launcher', 'machinegun', 'shotgun']},
    {id: 'vesta', name: 'Vesta', port: 'Vesta Scrapyard', kind: 'asteroid', r: 7, period: 7, color: '#9a8870', size: 0.26, desc: 'An asteroid heaped with wrecks from three wars, picked over by salvagers.', stock: ['saber', 'heavy', 'grenade', 'pistol', 'pistols', 'sword', 'knuckles']},
    {id: 'juno', name: 'Juno', port: 'Juno Deep', kind: 'asteroid', r: 6.5, period: 9, color: '#a88a78', size: 0.26, desc: 'A small co-op of miners on a rock of iron and stone. They do the work themselves and share what it brings.', stock: ['potion', 'grenade', 'machinegun', 'shotgun', 'medkit']},
    {id: 'jupiter', name: 'Jupiter', port: 'Jove Anchorage', kind: 'planet', r: 8, period: 8, color: '#d8a870', size: 0.9, desc: 'A storm-skimming station built to Jovian scale. Everything here is heavy.', stock: ['potion', 'saber', 'heavy', 'sword'],
      moons: [{id: 'io', name: 'Io', port: 'Sulphur Works', color: '#e0c850', desc: 'Volcanoes, yellow dust and the cheapest explosives in the system.', stock: ['grenade', 'launcher']},
              {id: 'europa', name: 'Europa', port: 'Under-ice Dock', color: '#d8e4f0', desc: 'A harbour drilled through the ice to the ocean below.', stock: ['potion', 'harness', 'medkit']},
              {id: 'ganymede', name: 'Ganymede', port: 'Ganymede Commons', color: '#a89888', desc: 'The biggest moon there is, and it knows it. A proper town with a proper market.', stock: ['potion', 'rifle', 'saber', 'weave', 'sword', 'pistols', 'knuckles', 'medkit']}]},
    {id: 'saturn', name: 'Saturn', port: 'Port Titan', kind: 'planet', r: 9, period: 10, color: '#e0c890', size: 0.78, rings: true, desc: 'The busiest dock in the rings.', stock: []},
    {id: 'uranus', name: 'Uranus', port: 'Tilt Station', kind: 'planet', r: 10, period: 12, color: '#8fe0e0', size: 0.62, desc: 'A sideways station of Uranian long-shots and telescope makers.', stock: ['potion', 'rifle', 'weave', 'machinegun']},
    {id: 'neptune', name: 'Neptune', port: 'Deepwell', kind: 'planet', r: 12, period: 14, color: '#3a5fe0', size: 0.6, desc: 'The last warm lights before the dark. Neptunian divers sell what they haul up.', stock: ['potion', 'grenade', 'harness', 'medkit']},
    {id: 'comet', name: 'Comet Halcyon', port: 'Halcyon Camp', kind: 'comet', r: 8, period: 2, color: '#cfefff', size: 0.24, desc: 'Prospectors ride this comet for its ice. They trade fast, because it never stops.', stock: ['potion', 'launcher', 'weave']}
  ]},
  BODYKINDS: {planet: 'Planet', asteroid: 'Asteroid', comet: 'Comet', gate: 'Jump gate'},
  PROPS: {crate: 'Supply crate', med: 'Med station', terminal: 'Terminal', person: 'Person', scenery: 'Furniture or scenery', ship: 'The ship'},
  // ships that can stand on a floor: "model" on a ship in the legend
  SHIPS: {corvette: 'Army corvette', gunboat: 'Army gunboat', 'raider-mercurian': 'Mercurian ship', 'raider-venusian': 'Venusian ship', 'raider-terran': 'Terran ship', 'raider-martian': 'Martian ship', 'raider-jovian': 'Jovian ship', 'raider-saturnian': 'Saturnian ship', 'raider-uranian': 'Uranian ship', 'raider-neptunian': 'Neptunian ship'},
  // Ships the crew can fly. They start with the Wren, and the step "ship" gives them another. name takes the place of "Wren" in everything the player reads.
  // hull is her full hull. guns multiplies what each of her shots does. armor is taken off every hit on her. aim and handy add to the chance to hit and to outfly.
  // mend multiplies repairs in a fight. len is how long her model is, and model is her file in packs/ships. deck is the floor inside her, further down here.
  CRAFT: {wren: {name: 'Wren', hull: 60, guns: 1, armor: 0, aim: 0, handy: 0, mend: 1, len: 9, deck: 'WREN'},
    kestrel: {name: 'Kestrel', hull: 180, guns: 2.5, armor: 3, aim: .12, handy: .12, mend: 3, len: 13, deck: 'KESTREL'},
    // own: stories that give her to the crew name her themselves, and still speak of the Wren
    patience: {name: 'Patience', hull: 50, guns: .8, armor: 1, aim: 0, handy: -.05, mend: 1.5, len: 9, deck: 'WREN', own: true, file: 'raider-neptunian'}},
  // what is around a floor: "view" in the floor's data. Without one, the world the floor is on decides
  VIEWS: {saturn: 'A station over Saturn', council: 'The Council house, in wood and brass', salon: 'The best rooms of a liner', winter: 'A winter garden under the stars', wreck: 'A ship that has been dead for years', wren: 'Inside the Wren', kestrel: 'Inside the Kestrel', comet: 'On a comet', sea: 'A platform in a stormy sea', deep: 'Close to the magma', mercury: 'Mercury at sunrise', venus: 'The clouds of Venus', earth: 'A city on Earth', beach: 'A beach on Earth, by day', mars: 'The red hills of Mars', jupiter: 'The storms of Jupiter', neptune: 'The sea under Triton', mine: 'Down a mine', archive: 'Old archive tunnels', garden: 'A garden over Venus', uranus: 'A station over Uranus', umbriel: 'Outside on a dark moon', camp: 'A camp on a dark moon', studio: 'A bright studio with a wooden floor', arcade: 'An arcade, dark and full of colored light', underlight: 'A town under the ice, lit from below', abyss: 'The bottom of a dark sea', ward: 'A white hospital'},
  // Things that furnish a floor. On their own they are scenery. On a person (place), that person and up to three others (with) use them.
  PLACES: {longtable: 'Long wooden table with benches (side by side: one longer one)', talk: 'A chat (people only)', stall: 'Market stall (art: blue, cart)', shop: 'Shop shelves and counter', cafe: 'Table and chairs', fastfood: 'Fast food counter (side by side: one long counter)', foodtable: 'Plain table with trays and four chairs', bins: 'Bins with a stack of trays', divider: 'Low divider (side by side: one long one)', desk: 'Desk', writing: 'Small folding table with a lamp, paper and a pen', bench: 'Bench with luggage', cones: 'Work area with cones', queue: 'Roped queue', crates: 'Stacked crates', press: 'Camera on a tripod', plant: 'Plants', flags: 'Flags on poles', exhibit: 'Display case', racks: 'Weapon shop: racks and counter', shelves: 'Book shelves', stands: 'Seats for a crowd', rail: 'Railing with a view', dance: 'Couples dancing', fountain: 'Fountain (art: frozen)', tree: 'Tree', statue: 'Statue', elevator: 'Elevator shaft', engine: 'Engine with pistons', tank: 'Fish tank', pool: 'Diving pool', banquet: 'Dressed table', piano: 'Grand piano', cart: 'Mine cart', crystals: 'Glowing crystals', gems: 'Gems in the rock', rocks: 'Fallen rocks', icefall: 'Fallen roof of ice', iceslab: 'Long slab of ice', burrow: 'Burrow', roses: 'Rose bed', spar: 'Two people fighting', ropes: 'Ropes of a ring', corner: 'Corner post of a ring', flood: 'Water over the floor', ringmat: 'Floor of a ring, 7 by 5 tiles (underfoot)', barrier: 'Barrier', window: 'Office window (side by side: one long counter)', chandelier: 'Chandelier (overhead)', carpet: 'Red carpet (underfoot)', light: 'Searchlight: its step event runs only while it is on', bunks: 'Bunk beds', bars: 'Prison bars', banner: 'Two long banners', fire: 'Fire', fuel: 'Fuel tanks', target: 'Shooting targets', stove: 'Kitchen stove (art: ice)', board: 'Board with photographs (art: drawings, letters, names)', globe: 'Table with a glowing globe', drill: 'Giant drill', borer: 'Drill standing over its hole', helm: 'Ship controls: window, desk and two seats', bow: 'Ship window with instruments', drive: 'Ship engine with a glowing core', warpcore: 'Warp core, from floor to ceiling', station: 'Engineer\'s desk under a big screen', pods: 'Flasks of antimatter', glass: 'Ship window with a seat', towel: 'Two beach towels', parasol: 'Parasol and two beach chairs', beachvolley: 'Beach volleyball court, 5 by 3 tiles (four players)', courtside: 'Sand of the volleyball court', palm: 'Palm tree', surfboards: 'Surfboards on a rack', lifeguard: 'Lifeguard tower', arch: 'Wooden gateway with a sign (overhead)', mat: 'Exercise mat', arcade: 'Arcade machines (up to three)', arcadeduo: 'Arcade machines for two players (up to two)', arcaderacer: 'Racing arcade machines (up to three)', arcadetable: 'Arcade table with two chairs', pane: "Window of a room", painted: "Window that is only painted on", mirror: "Mirror", frontdoor: "Front door, shut (art: blue, red, green, wood, white, iron)", steps: "Stairs going up", stepsdown: "Stairs going down", hole: "Hole in the wall", hatch: "Round hatch in the side of a ship", lift: "Elevator doors", rope: "Rope from above", postbox: "Mailbox", locker: "Lockers", drawers: "Cabinet of small drawers", reels: "Cabinet with reels", sink: "Kitchen sink", basin: "Table with a wash basin", bucket: "Bucket (art: onion)", pump: "Water pump", seat: "Plain bench", chair: "Chair (art: captain)", lamppost: "Lamp on a post (art: out)", lamp: "Lamp on a table (art: out)", bottle: "Blue bottle on a table (art: jar, buttons)", rowboat: "Rowboat", tram: "Streetcar (art: back, door, front, side by side)", doorstep: "Doorstep", post: "Beam that holds the roof up", stake: "Stake with a flag", jaw: "Jaw of a whale", rib: "Rib of a whale", icewhale: "Whale carved out of ice", clock: "Clock on the wall", crack: "Crack in the wall", patch: "Clean patch on the wall", drape: "Cloth hung on the wall", slate: "Slate to write on", coats: "Coats on hooks", bag: "Packed bag", sack: "Sack (art: coal)", heap: "Heap of cloth (art: white, blankets, boots)", boot: "One boot", grave: "Grave stones", mic: "Box with a microphone", pews: "Pews", valve: "Big wheel on a pipe", windlass: "Windlass", lance: "Whaling gun", gantry: "Diving frame (art: hooks)", vat: "Boiling vat", bell: "Huge diving bell", coldbox: "Cold box with a red cross", cake: "Cake under a glass cover", shelf: "Small shelf", grate: "Grating with light behind it", bundle: "Folded cloth on a rock", shrine: "Small thing of brass on a stand", bottles: "Shelves of little bottles", leaflet: "Printed page on the wall", boarded: "Door with planks nailed over it", barrels: "Barrels (art: full)", nets: "Fishing nets on a rail", sacks: "Sacks of flour", bowls: "Shelves of bowls", blueglass: "Two windows of blue glass", icerocks: "Small heap of fallen ice", paperchain: "Paper chains", picsaturn: 'Painting of Saturn over Titan', picvenus: 'Travel poster of Venus', picadmiral: 'Portrait of an old admiral', piccomet: 'Painting of a ship and a comet', picroses: 'Painting of roses and the Earth'},
  THINGS: ['longtable', 'writing', 'pane', 'painted', 'mirror', 'frontdoor', 'steps', 'stepsdown', 'hole', 'hatch', 'lift', 'rope', 'postbox', 'locker', 'drawers', 'reels', 'sink', 'basin', 'bucket', 'pump', 'seat', 'chair', 'lamppost', 'lamp', 'bottle', 'rowboat', 'tram', 'doorstep', 'post', 'stake', 'jaw', 'rib', 'icewhale', 'clock', 'crack', 'patch', 'drape', 'slate', 'coats', 'bag', 'sack', 'heap', 'boot', 'grave', 'mic', 'pews', 'valve', 'windlass', 'lance', 'gantry', 'vat', 'bell', 'coldbox', 'cake', 'shelf', 'grate', 'bundle', 'shrine', 'bottles', 'leaflet', 'boarded', 'barrels', 'nets', 'sacks', 'bowls', 'blueglass', 'icerocks', 'paperchain'], // the plain things in game/things.js
  PICTURES: ['picsaturn', 'picvenus', 'picadmiral', 'piccomet', 'picroses'], // framed, on the wall behind their tile
  // The arcade machines: how many fit on one tile. "art" on the object names their side designs, one for each machine: "art": ["comet-run", "moon-moles"].
  ARCADES: {arcade: 3, arcadeduo: 2, arcaderacer: 3, arcadetable: 1},
  // The designs, with the color of the machine's edge. The pictures are packs/arcade/<id>-upright, -table, -sign and -screen.
  ARCADE: {'comet-run': {name: 'Comet Run', edge: '#ff2e7e'}, 'saturn-rally': {name: 'Saturn Rally', edge: '#ff4a30'}, 'moon-moles': {name: 'Moon Moles', edge: '#ffb51f'}, 'titan-fists': {name: 'Titan Fists', edge: '#ea2a22'}, 'crystal-vault': {name: 'Crystal Vault', edge: '#14c8c0'}, 'drone-swarm': {name: 'Drone Swarm', edge: '#7dff5a'}},
  OVER: ['flood', 'chandelier', 'carpet', 'ringmat', 'light', 'arch'], // for a marked tile: these are overhead or underfoot
  PAST: {flags: 1, shelves: 1, banner: 0, board: 0, picsaturn: 0, picvenus: 0, picadmiral: 0, piccomet: 0, picroses: 0, glass: 1, bow: 1, pane: 0, painted: 0, mirror: 0, clock: 0, crack: 0, patch: 0, drape: 0, slate: 0, coats: 0, shelf: 0, grate: 0, frontdoor: 0, boarded: 0, leaflet: 0, lift: 0, hatch: 1, hole: 1, bottles: 1, drawers: 1, locker: 1, reels: 1}, // thin things along the back edge of their tile: the crew can walk on the rest of it, but not through that edge. The number is how many of the four rows of squares they take up in a fight
  // Things as high and as wide as a person's view, so that the map does not show what is behind them until the crew has been round (look() in game/world.js). 2: from the side as well
  SCREENS: {fastfood: 1, racks: 1, shop: 1, shelves: 1, board: 1, banner: 1, pods: 1, station: 1, painted: 1, reels: 1, drawers: 1, bottles: 1, leaflet: 1, hatch: 1, lift: 1, steps: 1, locker: 1, coats: 1, drape: 1, bunks: 1, fuel: 2, engine: 2, bell: 2},
  SIGNED: ['arch', 'window', 'fastfood', 'barrier', 'stall', 'shop', 'racks', 'desk', 'exhibit', 'statue', 'elevator', 'engine'],
  TALL: ['palm', 'lifeguard', 'elevator', 'engine', 'tree', 'tank', 'statue'], // no roof over these
  WALLED: ['window', 'fastfood', 'bins', 'stall', 'shop', 'racks', 'shelves', 'bottles', 'leaflet', 'boarded', 'bottles', 'leaflet', 'boarded', 'bench', 'crates', 'flags', 'stands', 'bunks', 'banner', 'target', 'stove', 'board', 'station', 'pods', 'arcade', 'arcadeduo', 'arcaderacer', 'picsaturn', 'picvenus', 'picadmiral', 'piccomet', 'picroses', 'pane', 'painted', 'mirror', 'locker', 'drawers', 'reels', 'sink', 'hole', 'hatch', 'lift', 'clock', 'crack', 'patch', 'drape', 'slate', 'coats', 'shelf', 'grate', 'steps'], // these have a back, so they belong with a wall behind them
  // the inside of the player's own ship, for a look around from open space (goAboard() in game/space.js). It has the rooms of the Wren in Brotherhood Act 5.
  WREN: {id: 'aboard', name: 'Inside the Wren', view: 'wren', locked: true, traffic: false, height: 3.5,
    grid: ['########~####~###########',
           '##f,g##bvb##svx##C##~~~~~',
           '##,,,##,,,##,,,##,,w~~~~~',
           '##D,,,,,,,,,S,,,,,,H~~~~~',
           '##,,,##,,,##,,,##,,w~~~~~',
           '##o,+##cVB##TVo##n##~~~~~',
           '########~####~###########'],
    legend: {S: {kind: 'start', dir: 1}, H: {kind: 'prop', look: 'scenery', place: 'helm', dir: 3, name: 'The controls'}, w: {kind: 'prop', look: 'scenery', place: 'bow', dir: 3, name: 'The bow window'},
      C: {kind: 'terminal', name: "The ship's computer"}, n: {kind: 'prop', look: 'scenery', place: 'globe', dir: 0, name: 'The chart table'},
      v: {kind: 'prop', look: 'scenery', place: 'glass', dir: 2, name: 'A window seat'}, V: {kind: 'prop', look: 'scenery', place: 'glass', dir: 0, name: 'A window seat'},
      D: {kind: 'prop', look: 'scenery', place: 'drive', dir: 1, name: 'The engine'}, f: {kind: 'prop', look: 'scenery', place: 'fuel', dir: 2, name: 'Fuel tanks'}, g: {kind: 'prop', look: 'scenery', place: 'crates', dir: 2, name: 'Spare parts'},
      o: {kind: 'prop', look: 'scenery', place: 'crates', dir: 0, name: 'Things that we said we would sort out'}, '+': {kind: 'prop', look: 'med', name: 'First aid cabinet'},
      b: {kind: 'prop', look: 'scenery', place: 'bunks', dir: 2, name: 'Bunks'}, c: {kind: 'prop', look: 'scenery', place: 'crates', dir: 0, name: 'Lockers'},
      B: {kind: 'prop', look: 'scenery', place: 'bunks', dir: 0, name: 'Bunks'},
      s: {kind: 'prop', look: 'scenery', place: 'stove', dir: 2, name: 'The kettle'}, x: {kind: 'prop', look: 'scenery', place: 'shelves', dir: 2, name: 'Books and tins'}, T: {kind: 'prop', look: 'scenery', place: 'cafe', dir: 0, name: 'The table'}},
    // What the crew do aboard, which crewAboard() in game/space.js hands out anew on every visit. at: a letter of the legend, or a tile. crew: how many, at least
    // and at most (one, if it is left out). fit: the looks it suits best, as in MARS_LOOKS. place and doing are as for people in a story. says: one is shown when the captain bumps into them.
    jobs: [{at: 'D', fit: ['engineer'], says: ['She has been making a new noise. I like the old one better', 'Hand me that wrench. No, the other one', 'Do not touch that, captain. It is hot']},
      {at: 'o', says: ['We said that we would sort this out. So I am', 'Where do you want this one?', 'No idea what is in here. It ticks']},
      {at: 'f', fit: ['engineer'], says: ['Fuel is fine. The gauge is lying again', 'Half a tank more than I thought. Good news for once']},
      {at: 's', says: ['Tea in five minutes', 'It is soup. Mostly', 'Who finished the good cookies?']},
      {at: 'x', fit: ['scientist'], says: ['Give me one more chapter', 'The last page is missing. Again', 'Did you know that this ship has a manual?']},
      {at: 'n', fit: ['scientist'], says: ['There is a shorter way round. I am sure of it', 'We are here. Or here. One of those']},
      {at: 'w', says: ['I never get tired of that view', 'It is so quiet out there']},
      {at: 'H', says: ['I will keep her steady. The other seat is yours, captain', 'All clear ahead']},
      {at: 'b', sleep: true, says: ['Fast asleep. Best to be quiet', 'Snoring, just a little']}, {at: 'B', sleep: true, says: ['Fast asleep. Best to be quiet', 'Something about a dog, and then more snoring']},
      {at: 'T', crew: [2, 2], says: ['Sit down with us, captain', 'We are arguing about who cooks tomorrow', 'You should have heard that joke from the start']},
      {at: [3, 5], place: 'spar', crew: [2, 2], fit: ['soldier', 'ninja'], says: ['Just practice, captain. Nobody is angry', 'Best of three. Do not ask who is winning']}]},
  // The inside of the Kestrel, the bigger ship: engine hall, two cabins and stores, lounge, chart room and sickbay, bridge. "tall" is explained at topAt() in game/world.js.
  KESTREL: {id: 'aboard', name: 'Inside the Kestrel', view: 'kestrel', locked: true, traffic: false, height: 3.5, tall: [{x: 2, z: 3, w: 5, d: 5, top: 7, walk: [1, 3]}],
    grid: ['#################~~~~~##############',
           '########b,b#b,l##vvvvv##xnx#########',
           '########,,,#,,,##,,,,,##,,,###C#~~~~',
           '##pk,kp##,###,###T,f,T##,,,##,,w~~~~',
           '##,,,,,##,###,###,,,,,###,###,,w~~~~',
           '##q,D,,,,,,,,,,,,,,S,,,,,,,,,,,H~~~~',
           '##,,,,,##,###,###,,,,,###,###,,w~~~~',
           '##PK,KP##,###,###,T,T,##,,,##,,w~~~~',
           '########,,,#,,,##,,,,,##,,,#####~~~~',
           '########B,B#o,o##f,s,y##B+B#########',
           '####################################'],
    legend: {S: {kind: 'start', dir: 3}, H: {kind: 'prop', look: 'scenery', place: 'helm', dir: 3, name: 'The controls'}, w: {kind: 'prop', look: 'scenery', place: 'bow', dir: 3, name: 'The bow window'},
      C: {kind: 'terminal', name: "The ship's computer"}, n: {kind: 'prop', look: 'scenery', place: 'globe', dir: 2, name: 'The chart table'}, x: {kind: 'prop', look: 'scenery', place: 'shelves', dir: 2, name: 'Charts and books'},
      D: {kind: 'prop', look: 'scenery', place: 'warpcore', dir: 1, name: 'The warp core'}, k: {kind: 'prop', look: 'scenery', place: 'station', dir: 2, name: 'Matter control'}, K: {kind: 'prop', look: 'scenery', place: 'station', dir: 0, name: 'Antimatter control'},
      q: {kind: 'prop', look: 'scenery', place: 'station', dir: 1, name: 'Engine control'}, p: {kind: 'prop', look: 'scenery', place: 'pods', dir: 2, name: 'Antimatter flasks'}, P: {kind: 'prop', look: 'scenery', place: 'pods', dir: 0, name: 'Antimatter flasks'},
      b: {kind: 'prop', look: 'scenery', place: 'bunks', dir: 2, name: 'Bunks'}, B: {kind: 'prop', look: 'scenery', place: 'bunks', dir: 0, name: 'Bunks'}, l: {kind: 'prop', look: 'scenery', place: 'desk', dir: 2, name: "The captain's desk"},
      o: {kind: 'prop', look: 'scenery', place: 'crates', dir: 0, name: 'Stores'}, '+': {kind: 'prop', look: 'med', name: 'Sickbay'}, v: {kind: 'prop', look: 'scenery', place: 'glass', dir: 2, name: 'A window seat'},
      T: {kind: 'prop', look: 'scenery', place: 'cafe', dir: 0, name: 'A table'}, s: {kind: 'prop', look: 'scenery', place: 'stove', dir: 0, name: 'The galley'}, y: {kind: 'prop', look: 'scenery', place: 'shelves', dir: 0, name: 'Books and tins'},
      f: {kind: 'prop', look: 'scenery', place: 'plant', dir: 0, name: 'Something green'}},
    // as on the Wren
    jobs: [{at: 'q', fit: ['engineer'], says: ['The core is purring. Listen to that', 'I got two more percent out of her']},
      {at: 'k', fit: ['engineer', 'scientist'], says: ['Matter flow is steady', 'Nobody sneeze, please']}, {at: 'K', fit: ['engineer', 'scientist'], says: ['Antimatter is where it should be. That is all I ask of it', 'If this light goes red, run. It will not help, but run']},
      {at: 'o', says: ['I am making room. For what, I do not know yet', 'Where do you want this one?', 'No idea what is in here. It ticks']},
      {at: 's', says: ['Dinner is nearly ready', 'It is soup. Mostly', 'A real galley! I may never leave']},
      {at: 'y', says: ['Give me one more chapter', 'I came for a tin of beans and found this']}, {at: 'x', fit: ['scientist'], says: ['These charts are older than I am', 'Did you know that this ship has a manual?']},
      {at: 'n', fit: ['scientist'], says: ['There is a shorter way round. I am sure of it', 'We are here. Or here. One of those']},
      {at: 'v', says: ['The best seat on the ship', 'I counted forty stars, and then I lost my place']}, {at: 'w', says: ['I never get tired of that view', 'It is so quiet out there']},
      {at: 'H', says: ['I will keep her steady. The other seat is yours, captain', 'All clear ahead']},
      {at: 'b', sleep: true, says: ['Fast asleep. Best to be quiet', 'Snoring, just a little']}, {at: 'B', sleep: true, says: ['Fast asleep. Best to be quiet', 'Something about a dog, and then more snoring']},
      {at: 'T', crew: [2, 3], says: ['Sit down with us, captain', 'We are arguing about who cooks tomorrow', 'You should have heard that joke from the start']},
      {at: [19, 7], place: 'spar', crew: [2, 2], fit: ['soldier', 'ninja'], says: ['Just practice, captain. Nobody is angry', 'Best of three. Do not ask who is winning']}]},
  DOING: {stand: 'Standing', sit: 'Sitting', work: 'Busy with their hands', carry: 'Carrying a crate', dance: 'Dancing', spar: 'Fighting with fists', point: 'Pointing up', read: 'Reading a book', sleep: 'Asleep', curl: 'Asleep, curled up on one side', slump: 'Asleep at a desk', nod: 'Asleep, sitting up', ground: 'Sitting on the floor', pinned: 'Sitting on the floor, with the left arm caught under something', brace: 'Pushing something with their back', doze: 'Asleep, sitting on the floor', talk: 'Talking with their hands', cradle: 'Holding a bundle', dead: 'Dead, in bed', deadcurl: 'Dead, curled up on one side', frozen: 'Dead, sitting up, with snow on their shoulders'},
  KINDS: {start: 'Start tile', prop: 'Object', door: 'Door', terminal: 'Wall terminal', foes: 'Enemies', mark: 'Marked tile'},
  SOUNDS: ['alarm', 'talk', 'pick', 'heal', 'boom', 'win', 'lose', 'fight'],
  TRIGGERS: {
    start: 'The act starts',
    enter: 'The crew enters a floor',
    bump: 'The crew walks into an object or a door',
    step: 'The crew steps on a marked tile',
    meet: 'The crew walks into enemies, before the fight',
    win: 'The crew beats enemies',
    land: 'The ship lands on a world',
    fly: 'The ship flies out into open space',
    terminal: "The crew uses a wall terminal's own action",
    read: 'The crew reads a message for the first time',
    shot: 'A stray shot hits somebody, on a first person floor',
    yield: 'An enemy gives up, on a first person floor',
    struck: 'The crew hits somebody who has given up'
  },
  // Each step: label, then fields as [key, type, label].
  STEPS: {
    say: {label: 'Show text', f: [['title', 'text', 'Title'], ['text', 'long', 'Text. Leave a blank line between paragraphs'], ['button', 'text', 'Button label'], ['picture', 'picture', 'Picture above the text']]},
    choice: {label: 'Ask a choice', f: [['title', 'text', 'Title'], ['text', 'long', 'Text'], ['options', 'opts', 'Answers. Each one turns a flag on. An answer can ask for a skill, and can change global values'], ['picture', 'picture', 'Picture above the text']]},
    fight: {label: 'Start a fight', f: [['title', 'text', 'Title'], ['group', 'foes', 'Enemies'], ['fists', 'bool', 'Fist fight: nobody uses weapons or grenades'], ['at', 'letter', 'On a first person floor, they come in on tiles lettered'], ['allies', 'allies', 'Characters who fight beside the crew']]},
    defend: {label: 'Defend something in first person', f: [['title', 'text', 'Title'], ['text', 'long', 'Text above the choice of who goes'], ['floor', 'floor', 'On floor'], ['guard', 'letter', 'What to protect: the object lettered'], ['from', 'letter', 'Enemies come in on tiles lettered'], ['waves', 'waves', 'Waves of enemies, one after the other'], ['health', 'num', 'Strength of what they protect, 120 if empty'], ['lend', 'guns', 'Weapons lent to whoever goes'], ['flag', 'text', 'Turn this flag on if they hold'], ['reward', 'num', 'Credits if they hold, and no experience. If empty, both come from the enemies']]},
    duel: {label: 'One against one in first person', f: [['title', 'text', 'Title'], ['text', 'long', 'Text above the choice of who goes'], ['floor', 'floor', 'On floor'], ['at', 'letter', 'Round the tile lettered'], ['foe', 'foe', 'The opponent'], ['who', 'who', 'Drawn as this character, and with their name'], ['health', 'num', "The opponent's health, if not the usual"], ['fists', 'bool', 'Fists only: nobody uses weapons or grenades']]},
    minigame: {label: 'Play one of the story\'s mini-games', f: [['game', 'minigame', 'Mini-game'], ['title', 'text', 'Title'], ['text', 'long', 'Text above the choice of who plays'], ['at', 'letter', 'Played at the letter'], ['settings', 'text', 'Settings, such as points=7, level=2'], ['reward', 'num', 'Credits for the first win here'], ['flag', 'text', 'Flag to turn on after a win'], ['captain', 'bool', 'The captain plays, and nobody is asked'], ['single', 'bool', 'One go, and then the story goes on']]},
    poker: {label: 'Play poker for credits', f: [['title', 'text', 'Title'], ['text', 'long', 'Text above the choice of stakes'], ['at', 'letter', 'Against the people at the letter, up to three'], ['names', 'names', 'What they are called, in the order they sit'], ['stakes', 'names', 'What a seat may cost, 50, 100 and 250 if empty']]},
    join: {label: 'Let one of the crew join in with an animation', f: [['title', 'text', 'Title'], ['at', 'letter', 'On the object lettered, such as an empty yoga mat'], ['with', 'letter', 'They can follow the person lettered'], ['anims', 'names', 'Animations to pick from, or empty for all of the story'], ['wear', 'wear', 'What they wear']]},
    shipfight: {label: 'Start a ship battle', f: [['title', 'text', 'Name of the ship'], ['ship', 'ship', 'What she is'], ['mend', 'bool', 'Mend the Wren first']]},
    ship: {label: 'Give the crew another ship', f: [['id', 'craft', 'The ship'], ['quiet', 'bool', 'No pop-up']]},
    blockade: {label: 'Run a blockade: an arcade shooter in seven parts', f: [['title', 'text', 'Name of the warship at the end'], ...['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Neptune'].map(w => [w.toLowerCase(), 'text', w + ' helps if this flag is on']),
      ['flag', 'text', 'Turn this flag on if they fight their way through']]},
    give: {label: 'Give items', f: [['title', 'text', 'Title'], ['potions', 'num', 'Potions'], ['grenades', 'num', 'Grenades'], ['credits', 'num', 'Credits'], ['items', 'items', 'Gear'], ['quiet', 'bool', 'No pop-up']]},
    shop: {label: 'Open a shop', f: [['title', 'text', 'Name of the shop'], ['stock', 'stock', 'What it sells']]},
    spawn: {label: 'Place enemies', f: [['floor', 'floor', 'On floor'], ['at', 'letter', 'On tiles lettered'], ['title', 'text', 'Title'], ['group', 'foes', 'Enemies'], ['boss', 'bool', 'Boss'], ['fists', 'bool', 'Fist fight: nobody uses weapons or grenades'], ['allies', 'allies', 'Characters who fight beside the crew']]},
    remove: {label: 'Remove an object or enemies', f: [['floor', 'floor', 'On floor'], ['key', 'letter', 'Lettered']]},
    flag: {label: 'Set a flag', f: [['name', 'text', 'Flag name'], ['value', 'bool', 'On']]},
    draw: {label: 'Turn on one of these flags at random', f: [['flags', 'names', 'Flags, with commas between them. One that is already on is never picked']]},
    value: {label: 'Change a global value', f: [['id', 'value', 'Value'], ['how', 'how', 'What to do'], ['amount', 'num', 'Points (a minus number takes points away)']]},
    message: {label: 'Send the crew a message', f: [['id', 'text', 'Message id, needed only if an event waits for it to be read'], ['from', 'text', 'From'], ['subject', 'text', 'Subject'], ['text', 'long', 'Text. Leave a blank line between paragraphs'], ['flag', 'text', 'Turn this flag on when it is read'], ['quiet', 'bool', 'No pop-up']]},
    spend: {label: 'The crew\'s money is gone', f: [['left', 'num', 'Credits they have left. The account is emptied too'], ['title', 'text', 'Title'], ['text', 'long', 'Where it went. {had} is what they had']]},
    pay: {label: 'Pay into the bank account', f: [['amount', 'num', 'Credits (a minus number takes credits out)'], ['hand', 'bool', 'Into the hand instead'], ['note', 'text', 'Note shown to the player'], ['quiet', 'bool', 'No pop-up']]},
    lock: {label: 'Lock or unlock a door. Locking an open one shuts it', f: [['floor', 'floor', 'On floor'], ['key', 'letter', 'Door lettered'], ['value', 'bool', 'Locked']]},
    goal: {label: 'Change the goal', f: [['id', 'goal', 'New goal']]},
    goto: {label: 'Move the crew to a floor', f: [['floor', 'floor', 'Floor'], ['at', 'spot', 'Beside']]},
    space: {label: 'Send the crew into open space', f: [['at', 'body', 'Over world']]},
    heal: {label: 'Heal the crew', f: []},
    stay: {label: 'One of the crew stays behind', f: [['race', 'race', 'The last one in the crew who is'], ['flag', 'text', 'Flag to turn on if somebody stayed. A crew of one never splits up']]},
    rejoin: {label: 'Whoever stayed behind comes back', f: []},
    part: {label: 'The crew leaves the captain, until they return', f: [['flag', 'text', 'Flag to turn on if anybody left'], ['quiet', 'bool', 'No pop-up']]},
    return: {label: 'One of those who left comes back', f: [['all', 'bool', 'All of them'], ['flag', 'text', 'Flag to turn on if somebody came']]},
    card: {label: 'Show words on a black page', f: [['text', 'long', 'Text. Leave a blank line between paragraphs'], ['by', 'text', 'Who wrote it'], ['button', 'text', 'Button label']]},
    habit: {label: "Change the captain's habit", f: [['take', 'bool', 'They take it now'], ['day', 'num', 'Days since the last time'], ['more', 'num', 'Or this many more days'], ['n', 'num', 'How often they have taken it']]},
    toast: {label: 'Show a short notice', f: [['title', 'text', 'Title'], ['text', 'text', 'Text']]},
    look: {label: "Change a character's look", f: [['who', 'who', 'Character'], ['model', 'model', 'Drawn as, from now on']]},
    anim: {label: 'Have people do an animation of the story', f: [['floor', 'floor', 'On floor'], ['at', 'text', 'People lettered (several letters in a row for several people)'], ['anim', 'anim', 'Animation']]},
    cavein: {label: 'The roof comes down on something, and the crew is thrown back', f: [['at', 'letter', 'On the thing lettered'], ['flag', 'text', 'Flag to turn on. "then" on the thing says what lies there afterwards']]},
    sound: {label: 'Play a sound', f: [['name', 'sound', 'Sound']]},
    seal: {label: 'Seal or open a port', f: [['body', 'body', 'World'], ['value', 'bool', 'Sealed'], ['text', 'text', 'Reason shown']]},
    system: {label: 'Jump to another star system', f: [['id', 'system', 'System'], ['at', 'body', 'Arrive over']]},
    chapter: {label: 'Start another act', f: [['id', 'chapter', 'Act']]},
    end: {label: 'End the story', f: [['title', 'text', 'Title'], ['text', 'long', 'Closing text'], ['lost', 'bool', 'The crew has lost']]}
  }
};
