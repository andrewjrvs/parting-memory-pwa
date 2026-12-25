// Port Titan shared data: the lists the story editor offers.
// Hierarchy: Story > Acts (stored as "chapters") > (Floors, Events, Goals, extra Worlds).
window.PT_DATA = {
  FOES: {drone: 'Security drone', sentry: 'Sentry drone', shock: 'Shock drone', trooper: 'Army trooper', marksman: 'Army marksman', enforcer: 'Army enforcer', brawler: 'Brawler (fists only)', dog: 'Wild dog', mole: 'Giant mole', rabbit: 'Horned rabbit', loader: 'Loader mech', breaker: 'Breaker mech', welder: 'Welder mech', captain: 'Saturnian captain (boss)', 'captain-mercurian': 'Mercurian captain (boss)', 'captain-venusian': 'Venusian captain (boss)', 'captain-terran': 'Terran captain (boss)', 'captain-martian': 'Martian captain (boss)', 'captain-jovian': 'Jovian captain (boss)', 'captain-uranian': 'Uranian captain (boss)', 'captain-neptunian': 'Neptunian captain (boss)', 'captain-holo': 'Holo captain (boss)'},
  ORIGINS: {mercurian: 'Mercurian', venusian: 'Venusian', terran: 'Terran', martian: 'Martian', jovian: 'Jovian', saturnian: 'Saturnian', uranian: 'Uranian', neptunian: 'Neptunian', holo: 'Holo'},
  ITEMS: {pistol: 'Blaster pistol', rifle: 'Pulse rifle', machinegun: 'Machine gun', shotgun: 'Shotgun', launcher: 'Grenade launcher', plasma: 'Plasma launcher', saber: 'Arc saber', sword: 'Longsword', pistols: 'Twin pistols', knives: 'Twin knives', suit: 'Space suit', weave: 'Scout weave', harness: 'Deflector harness', heavy: 'Heavy battle armor'},
  // What a story character can fight with when they join the crew in a battle.
  ALLYARMS: {pistol: 'Blaster pistol', rifle: 'Pulse rifle', machinegun: 'Machine gun', shotgun: 'Shotgun', saber: 'Arc saber', sword: 'Longsword', pistols: 'Twin pistols', knives: 'Twin knives', launcher: 'Grenade launcher', plasma: 'Plasma launcher', fists: 'Fists'},
  // Gear that is never found in crates: it is bought, or handed out by a story step.
  NOCRATE: ['plasma'],
  SHOP: {potion: 'Potion', grenade: 'Grenade', pistol: 'Blaster pistol', rifle: 'Pulse rifle', machinegun: 'Machine gun', shotgun: 'Shotgun', launcher: 'Grenade launcher', plasma: 'Plasma launcher', saber: 'Arc saber', sword: 'Longsword', pistols: 'Twin pistols', knives: 'Twin knives', weave: 'Scout weave', harness: 'Deflector harness', heavy: 'Heavy battle armor'},
  WORLDS: {mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', ceres: 'Ceres', vesta: 'Vesta', juno: 'Juno', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', comet: 'Comet Halcyon'},
  // The default star system. A story with no systems of its own uses this one.
  SOL: {id: 'sol', name: 'Sol system', sun: '#ffd860', bodies: [
    {id: 'mercury', name: 'Mercury', port: 'Sunward Foundries', kind: 'planet', r: 2, period: 2, color: '#b0a090', size: 0.34, desc: 'Mercurian smelters run day and night on the sunward face. They sell what they forge.', stock: ['potion', 'grenade', 'weave', 'pistol']},
    {id: 'venus', name: 'Venus', port: 'Aphros Cloud City', kind: 'planet', r: 3, period: 3, color: '#e8c880', size: 0.5, desc: 'A city of balloons and glass above the acid. Venusian duelists settle everything with sabers.', stock: ['potion', 'saber', 'harness', 'sword', 'knives']},
    {id: 'earth', name: 'Earth', port: 'Senate Orbital', kind: 'planet', r: 4, period: 4, color: '#3a7fe0', size: 0.52, desc: "The Senate's own dock, ringed by nervous patrol boats.", stock: ['potion', 'grenade', 'rifle', 'harness'],
      moons: [{id: 'luna', name: 'Luna', port: 'Tycho Yards', color: '#c8ccd4', desc: 'Shipyards cut into the old crater walls. Half the fleet was born here.', stock: ['potion', 'pistol', 'weave', 'pistols', 'knives']}]},
    {id: 'mars', name: 'Mars', port: 'Dust Arcade', kind: 'planet', r: 5, period: 5, color: '#c8553a', size: 0.42, desc: 'A canyon market under a pressure dome, loud with Martian arms dealers.', stock: ['grenade', 'rifle', 'launcher', 'plasma', 'heavy', 'pistols', 'knives', 'machinegun', 'shotgun'],
      moons: [{id: 'phobos', name: 'Phobos', port: 'Phobos Relay', color: '#9a8a7a', desc: 'A listening post bolted to a rock. The operators sell what they overhear.', stock: ['potion', 'grenade']},
              {id: 'deimos', name: 'Deimos', port: 'Deimos Lockup', color: '#b0a090', desc: 'A small, quiet moon where Mars keeps the things it would rather forget.', stock: ['potion']}]},
    {id: 'ceres', name: 'Ceres', port: 'Ceres Exchange', kind: 'asteroid', r: 6, period: 6, color: '#8a8a90', size: 0.28, desc: 'A hollowed asteroid where belt miners trade ore for anything that explodes.', stock: ['potion', 'grenade', 'launcher', 'machinegun', 'shotgun']},
    {id: 'vesta', name: 'Vesta', port: 'Vesta Scrapyard', kind: 'asteroid', r: 7, period: 7, color: '#9a8870', size: 0.26, desc: 'An asteroid heaped with wrecks from three wars, picked over by salvagers.', stock: ['saber', 'heavy', 'grenade', 'pistol', 'pistols', 'sword']},
    {id: 'juno', name: 'Juno', port: 'Juno Deep', kind: 'asteroid', r: 6.5, period: 9, color: '#a88a78', size: 0.26, desc: 'A small co-op of miners on a rock of iron and stone. They do the work themselves and share what it brings.', stock: ['potion', 'grenade', 'machinegun', 'shotgun']},
    {id: 'jupiter', name: 'Jupiter', port: 'Jove Anchorage', kind: 'planet', r: 8, period: 8, color: '#d8a870', size: 0.9, desc: 'A storm-skimming station built to Jovian scale. Everything here is heavy.', stock: ['potion', 'saber', 'heavy', 'sword'],
      moons: [{id: 'io', name: 'Io', port: 'Sulphur Works', color: '#e0c850', desc: 'Volcanoes, yellow dust and the cheapest explosives in the system.', stock: ['grenade', 'launcher']},
              {id: 'europa', name: 'Europa', port: 'Under-ice Dock', color: '#d8e4f0', desc: 'A harbour drilled through the ice to the ocean below.', stock: ['potion', 'harness']},
              {id: 'ganymede', name: 'Ganymede', port: 'Ganymede Commons', color: '#a89888', desc: 'The biggest moon there is, and it knows it. A proper town with a proper market.', stock: ['potion', 'rifle', 'saber', 'weave', 'sword', 'pistols']}]},
    {id: 'saturn', name: 'Saturn', port: 'Port Titan', kind: 'planet', r: 9, period: 10, color: '#e0c890', size: 0.78, rings: true, desc: 'The busiest dock in the rings.', stock: []},
    {id: 'uranus', name: 'Uranus', port: 'Tilt Station', kind: 'planet', r: 10, period: 12, color: '#8fe0e0', size: 0.62, desc: 'A sideways station of Uranian long-shots and telescope makers.', stock: ['potion', 'rifle', 'weave', 'machinegun']},
    {id: 'neptune', name: 'Neptune', port: 'Deepwell', kind: 'planet', r: 12, period: 14, color: '#3a5fe0', size: 0.6, desc: 'The last warm lights before the dark. Neptunian divers sell what they haul up.', stock: ['potion', 'grenade', 'harness']},
    {id: 'comet', name: 'Comet Halcyon', port: 'Halcyon Camp', kind: 'comet', r: 8, period: 2, color: '#cfefff', size: 0.24, desc: 'Prospectors ride this comet for its ice. They trade fast, because it never stops.', stock: ['potion', 'launcher', 'weave']}
  ]},
  BODYKINDS: {planet: 'Planet', asteroid: 'Asteroid', comet: 'Comet', gate: 'Jump gate'},
  PROPS: {crate: 'Supply crate', med: 'Med station', terminal: 'Terminal', person: 'Person', scenery: 'Furniture or scenery', ship: 'The ship'},
  // ships that can stand on a floor: "model" on a ship in the legend
  SHIPS: {corvette: 'Army corvette', gunboat: 'Army gunboat', 'raider-mercurian': 'Mercurian ship', 'raider-venusian': 'Venusian ship', 'raider-terran': 'Terran ship', 'raider-martian': 'Martian ship', 'raider-jovian': 'Jovian ship', 'raider-saturnian': 'Saturnian ship', 'raider-uranian': 'Uranian ship', 'raider-neptunian': 'Neptunian ship'},
  // Ships the crew can fly. They start with the Wren, and the step "ship" gives them another. name takes the place of "Wren" in everything the player reads.
  // hull is her full hull. guns multiplies what each of her shots does. armor is taken off every hit on her. aim and handy add to the chance to hit and to outfly.
  // mend multiplies repairs in a fight. len is how long her model is, and model is her file in packs/ships.
  CRAFT: {wren: {name: 'Wren', hull: 60, guns: 1, armor: 0, aim: 0, handy: 0, mend: 1, len: 9},
    kestrel: {name: 'Kestrel', hull: 180, guns: 2.5, armor: 3, aim: .12, handy: .12, mend: 3, len: 13}},
  // what is around a floor: "view" in the floor's data. Without one, the world the floor is on decides
  VIEWS: {saturn: 'A station over Saturn', council: 'The Council house, in wood and brass', wren: 'Inside the Wren', comet: 'On a comet', sea: 'A platform in a stormy sea', deep: 'Close to the magma', mercury: 'Mercury at sunrise', venus: 'The clouds of Venus', earth: 'A city on Earth', mars: 'The red hills of Mars', jupiter: 'The storms of Jupiter', neptune: 'The sea under Triton', mine: 'Down a mine', archive: 'Old archive tunnels', garden: 'A garden over Venus', uranus: 'A station over Uranus', umbriel: 'Outside on a dark moon', camp: 'A camp on a dark moon'},
  // Things that furnish a floor. On their own they are scenery. On a person (place), that person and up to three others (with) use them.
  PLACES: {talk: 'A chat (people only)', stall: 'Market stall', shop: 'Shop shelves and counter', cafe: 'Table and chairs', desk: 'Desk', bench: 'Bench with luggage', cones: 'Work area with cones', queue: 'Roped queue', crates: 'Stacked crates', press: 'Camera on a tripod', plant: 'Plants', flags: 'Flags on poles', exhibit: 'Display case', racks: 'Weapon shop: racks and counter', shelves: 'Book shelves', stands: 'Seats for a crowd', rail: 'Railing with a view', dance: 'Couples dancing', fountain: 'Fountain', tree: 'Tree', statue: 'Statue', elevator: 'Elevator shaft', engine: 'Engine with pistons', tank: 'Fish tank', pool: 'Diving pool', banquet: 'Dressed table', piano: 'Grand piano', cart: 'Mine cart', crystals: 'Glowing crystals', gems: 'Gems in the rock', rocks: 'Fallen rocks', burrow: 'Burrow', roses: 'Rose bed', spar: 'Two people fighting', ropes: 'Ropes of a ring', corner: 'Corner post of a ring', flood: 'Water over the floor', ringmat: 'Floor of a ring, 7 by 5 tiles (underfoot)', barrier: 'Barrier', window: 'Office window (side by side: one long counter)', chandelier: 'Chandelier (overhead)', carpet: 'Red carpet (underfoot)', light: 'Searchlight: its step event runs only while it is on', bunks: 'Bunk beds', bars: 'Prison bars', banner: 'Two long banners', fire: 'Fire', fuel: 'Fuel tanks', target: 'Shooting targets', stove: 'Kitchen stove', board: 'Board with photographs', globe: 'Table with a glowing globe', drill: 'Giant drill', borer: 'Drill standing over its hole', helm: 'Ship controls: window, desk and two seats', bow: 'Ship window with instruments', drive: 'Ship engine with a glowing core'},
  OVER: ['flood', 'chandelier', 'carpet', 'ringmat', 'light'], // for a marked tile: these are overhead or underfoot
  SIGNED: ['window', 'barrier', 'stall', 'shop', 'racks', 'desk', 'exhibit', 'statue', 'elevator', 'engine'],
  TALL: ['elevator', 'engine', 'tree', 'tank', 'statue'], // no roof over these
  WALLED: ['window', 'stall', 'shop', 'racks', 'shelves', 'bench', 'crates', 'flags', 'stands', 'bunks', 'banner', 'target', 'stove', 'board'], // these have a back, so they belong with a wall behind them
  // the inside of the player's own ship, for a look around from open space (goAboard() in index.html). It has the rooms of the Wren in Brotherhood Act 5.
  WREN: {id: 'aboard', name: 'Inside the Wren', view: 'wren', locked: true, traffic: false, height: 3.5,
    grid: ['#########################',
           '##f,g##b,b##s,x##C##~~~~~',
           '##,,,##,,,##,,,##,,w~~~~~',
           '##D,,,,,,,,,S,,,,,,H~~~~~',
           '##,,,##,,,##,,,##,,w~~~~~',
           '##o,+##c,B##T,o##n##~~~~~',
           '#########################'],
    legend: {S: {kind: 'start', dir: 1}, H: {kind: 'prop', look: 'scenery', place: 'helm', dir: 3, name: 'The controls'}, w: {kind: 'prop', look: 'scenery', place: 'bow', dir: 3, name: 'The bow window'},
      C: {kind: 'terminal', name: "The ship's computer"}, n: {kind: 'prop', look: 'scenery', place: 'globe', dir: 0, name: 'The chart table'},
      D: {kind: 'prop', look: 'scenery', place: 'drive', dir: 1, name: 'The engine'}, f: {kind: 'prop', look: 'scenery', place: 'fuel', dir: 2, name: 'Fuel tanks'}, g: {kind: 'prop', look: 'scenery', place: 'crates', dir: 2, name: 'Spare parts'},
      o: {kind: 'prop', look: 'scenery', place: 'crates', dir: 0, name: 'Things that we said we would sort out'}, '+': {kind: 'prop', look: 'med', name: 'First aid cabinet'},
      b: {kind: 'prop', look: 'scenery', place: 'bunks', dir: 2, name: 'Bunks'}, c: {kind: 'prop', look: 'scenery', place: 'crates', dir: 0, name: 'Lockers'},
      B: {kind: 'prop', look: 'scenery', place: 'bunks', dir: 0, name: 'Bunks'},
      s: {kind: 'prop', look: 'scenery', place: 'stove', dir: 2, name: 'The kettle'}, x: {kind: 'prop', look: 'scenery', place: 'shelves', dir: 2, name: 'Books and tins'}, T: {kind: 'prop', look: 'scenery', place: 'cafe', dir: 0, name: 'The table'}}},
  DOING: {stand: 'Standing', sit: 'Sitting', work: 'Busy with their hands', carry: 'Carrying a crate', dance: 'Dancing', spar: 'Fighting with fists', point: 'Pointing up'},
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
    read: 'The crew reads a message for the first time'
  },
  // Each step: label, then fields as [key, type, label].
  STEPS: {
    say: {label: 'Show text', f: [['title', 'text', 'Title'], ['text', 'long', 'Text. Leave a blank line between paragraphs'], ['button', 'text', 'Button label'], ['picture', 'picture', 'Picture above the text']]},
    choice: {label: 'Ask a choice', f: [['title', 'text', 'Title'], ['text', 'long', 'Text'], ['options', 'opts', 'Answers. Each one turns a flag on. An answer can ask for a skill, and can change global values'], ['picture', 'picture', 'Picture above the text']]},
    fight: {label: 'Start a fight', f: [['title', 'text', 'Title'], ['group', 'foes', 'Enemies'], ['fists', 'bool', 'Fist fight: nobody uses weapons or grenades'], ['allies', 'allies', 'Characters who fight beside the crew']]},
    defend: {label: 'Defend something in first person', f: [['title', 'text', 'Title'], ['text', 'long', 'Text above the choice of who goes'], ['floor', 'floor', 'On floor'], ['guard', 'letter', 'What to protect: the object lettered'], ['from', 'letter', 'Enemies come in on tiles lettered'], ['waves', 'waves', 'Waves of enemies, one after the other'], ['health', 'num', 'Strength of what they protect, 120 if empty'], ['lend', 'guns', 'Weapons lent to whoever goes'], ['flag', 'text', 'Turn this flag on if they hold'], ['reward', 'num', 'Credits if they hold, and no experience. If empty, both come from the enemies']]},
    duel: {label: 'One against one in first person', f: [['title', 'text', 'Title'], ['text', 'long', 'Text above the choice of who goes'], ['floor', 'floor', 'On floor'], ['at', 'letter', 'Round the tile lettered'], ['foe', 'foe', 'The opponent'], ['who', 'who', 'Drawn as this character, and with their name'], ['health', 'num', "The opponent's health, if not the usual"], ['fists', 'bool', 'Fists only: nobody uses weapons or grenades']]},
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
    pay: {label: 'Pay into the bank account', f: [['amount', 'num', 'Credits (a minus number takes credits out)'], ['note', 'text', 'Note shown to the player'], ['quiet', 'bool', 'No pop-up']]},
    lock: {label: 'Lock or unlock a door. Locking an open one shuts it', f: [['floor', 'floor', 'On floor'], ['key', 'letter', 'Door lettered'], ['value', 'bool', 'Locked']]},
    goal: {label: 'Change the goal', f: [['id', 'goal', 'New goal']]},
    goto: {label: 'Move the crew to a floor', f: [['floor', 'floor', 'Floor'], ['at', 'spot', 'Beside']]},
    space: {label: 'Send the crew into open space', f: [['at', 'body', 'Over world']]},
    heal: {label: 'Heal the crew', f: []},
    stay: {label: 'One of the crew stays behind', f: [['race', 'race', 'The last one in the crew who is'], ['flag', 'text', 'Flag to turn on if somebody stayed. A crew of one never splits up']]},
    rejoin: {label: 'Whoever stayed behind comes back', f: []},
    toast: {label: 'Show a short notice', f: [['title', 'text', 'Title'], ['text', 'text', 'Text']]},
    look: {label: "Change a character's look", f: [['who', 'who', 'Character'], ['model', 'model', 'Drawn as, from now on']]},
    sound: {label: 'Play a sound', f: [['name', 'sound', 'Sound']]},
    seal: {label: 'Seal or open a port', f: [['body', 'body', 'World'], ['value', 'bool', 'Sealed'], ['text', 'text', 'Reason shown']]},
    system: {label: 'Jump to another star system', f: [['id', 'system', 'System'], ['at', 'body', 'Arrive over']]},
    chapter: {label: 'Start another act', f: [['id', 'chapter', 'Act']]},
    end: {label: 'End the story', f: [['title', 'text', 'Title'], ['text', 'long', 'Closing text'], ['lost', 'bool', 'The crew has lost']]}
  }
};
