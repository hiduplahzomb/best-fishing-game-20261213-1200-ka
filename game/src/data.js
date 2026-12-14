// MOONREEL content data: 18 species, 6 spots, 9 baits, 3 depth layers.
// Every number shown on screen is read from these tables.

export const DEPTHS = [
  { id: 'surface', name: 'SURFACE', range: '0–3 m', color: '#7fe7dc' },
  { id: 'mid',     name: 'MIDWATER', range: '4–12 m', color: '#4db8e8' },
  { id: 'deep',    name: 'DEEP', range: '13–40 m', color: '#8f7fe8' },
];

export const SPOTS = [
  { id: 'pier',    key: '1', name: 'Lantern Pier',   depthM: 4,  temp: '24°C', current: 'Calm',     target: 'Moon Sardine',    x: 0.10, y: 0.30, blurb: 'Warm lamps, easy first casts' },
  { id: 'mouth',   key: '2', name: 'River Mouth',    depthM: 7,  temp: '23°C', current: 'Ebb tide', target: 'Mangrove Snapper', x: 0.30, y: 0.62, blurb: 'Fresh water meets the tide' },
  { id: 'reef',    key: '3', name: 'Coral Reef',     depthM: 14, temp: '22°C', current: 'Cross swell', target: 'Coral Bream',  x: 0.52, y: 0.34, blurb: 'Bright fish over bright stone' },
  { id: 'wreck',   key: '4', name: 'Sunken Wreck',   depthM: 22, temp: '19°C', current: 'Slow eddy', target: 'Phantom Ray',    x: 0.72, y: 0.66, blurb: 'An old hull full of shadows' },
  { id: 'mangrove',key: '5', name: 'Mangrove Swamp', depthM: 5,  temp: '25°C', current: 'Still',    target: 'Glass Eel',       x: 0.16, y: 0.82, blurb: 'Roots, mud and quiet water' },
  { id: 'abyss',   key: '6', name: 'Moon Abyss',     depthM: 38, temp: '15°C', current: 'Cold rise', target: 'Moon Leviathan', x: 0.88, y: 0.30, blurb: 'Where the moonlight ends' },
];

// rarity: common | uncommon | rare | epic | legendary
// fight: 1 (gentle) .. 10 (brutal). weight in kg [min,max], price = coins per kg.
export const SPECIES = [
  { id:'sardine',   name:'Moon Sardine',      rarity:'common',    depth:'surface', spots:['pier','mouth'],          kg:[0.2,0.6],   price:40,  fight:1, color:'#bfe3e8', accent:'#5b93a8', shape:'fish' },
  { id:'anchovy',   name:'Silver Anchovy',    rarity:'common',    depth:'surface', spots:['pier','reef'],           kg:[0.1,0.4],   price:35,  fight:1, color:'#d7e6ea', accent:'#7fa6b5', shape:'fish' },
  { id:'mackerel',  name:'Lantern Mackerel',  rarity:'common',    depth:'surface', spots:['pier','mouth','reef'],   kg:[0.5,1.4],   price:45,  fight:2, color:'#7fd4c9', accent:'#ffd166', shape:'fish' },
  { id:'bream',     name:'Coral Bream',       rarity:'common',    depth:'mid',     spots:['reef','pier'],           kg:[0.6,1.8],   price:40,  fight:2, color:'#ffb59e', accent:'#ff7a66', shape:'fish' },
  { id:'snapper',   name:'Mangrove Snapper',  rarity:'uncommon',  depth:'mid',     spots:['mouth','mangrove'],      kg:[1.2,3.6],   price:55,  fight:3, color:'#f2a65a', accent:'#c1443c', shape:'fish' },
  { id:'eel',       name:'Glass Eel',         rarity:'uncommon',  depth:'mid',     spots:['mangrove','mouth'],      kg:[0.4,1.1],   price:90, fight:3, color:'#cfe8d8', accent:'#57b98a', shape:'eel' },
  { id:'grouper',   name:'Reef Grouper',      rarity:'uncommon',  depth:'deep',    spots:['reef','wreck'],          kg:[2.5,7.0],   price:38,  fight:4, color:'#9a7b5f', accent:'#5f4632', shape:'fish' },
  { id:'moray',     name:'Spotted Moray',     rarity:'uncommon',  depth:'deep',    spots:['reef','wreck','mangrove'],kg:[1.8,4.5],  price:50,  fight:4, color:'#6fbf73', accent:'#2e6b34', shape:'eel' },
  { id:'amberjack', name:'Amberjack',         rarity:'rare',      depth:'mid',     spots:['reef','abyss'],          kg:[4.0,11.0],  price:45,  fight:5, color:'#d9c27a', accent:'#8a6d2f', shape:'fish' },
  { id:'tuna',      name:'Midnight Tuna',     rarity:'rare',      depth:'mid',     spots:['abyss','reef','mouth'],  kg:[6.0,16.0],  price:48, fight:6, color:'#4d7fb8', accent:'#dbeafe', shape:'fish' },
  { id:'koi',       name:'Moonlit Koi',       rarity:'rare',      depth:'surface', spots:['mangrove','pier'],       kg:[1.0,2.8],   price:220, fight:4, color:'#fff3d6', accent:'#ff8c42', shape:'fish' },
  { id:'lanternfish',name:'Abyss Lanternfish',rarity:'rare',      depth:'deep',    spots:['abyss','wreck'],         kg:[0.8,2.2],   price:180, fight:5, color:'#5b5bd6', accent:'#ffe66d', shape:'fish' },
  { id:'trevally',  name:'Giant Trevally',    rarity:'epic',      depth:'mid',     spots:['mouth','reef','abyss'],  kg:[8.0,22.0],  price:42, fight:7, color:'#a8b8c4', accent:'#3d5a6c', shape:'fish' },
  { id:'mahi',      name:'Golden Mahi',       rarity:'epic',      depth:'surface', spots:['abyss','reef'],          kg:[5.0,14.0],  price:60, fight:7, color:'#ffd166', accent:'#2a9d8f', shape:'fish' },
  { id:'sawfish',   name:'Harbor Sawfish',    rarity:'epic',      depth:'deep',    spots:['mouth','mangrove','wreck'],kg:[9.0,24.0], price:48, fight:8, color:'#b8a88f', accent:'#6b5d45', shape:'saw' },
  { id:'ray',       name:'Phantom Ray',       rarity:'epic',      depth:'deep',    spots:['wreck','abyss'],         kg:[10.0,26.0], price:38, fight:8, color:'#8f7fe8', accent:'#d8ccff', shape:'ray' },
  { id:'sturgeon',  name:'Elder Sturgeon',    rarity:'legendary', depth:'deep',    spots:['mouth','wreck'],         kg:[18.0,40.0], price:70, fight:9, color:'#7a8b99', accent:'#e8c872', shape:'fish' },
  { id:'leviathan', name:'Moon Leviathan',    rarity:'legendary', depth:'deep',    spots:['abyss'],                 kg:[28.0,55.0], price:95, fight:10,color:'#3fa7c4', accent:'#ffe9a8', shape:'leviathan' },
];

export const BAITS = [
  { id:'crumb',   name:'Bread Crumb',  price:0,   stock:12, lure:'surface', note:'Free, for small fry' },
  { id:'worm',    name:'Glow Worm',    price:12,  stock:8,  lure:'surface', note:'+surface bites' },
  { id:'shrimp',  name:'Fresh Shrimp', price:25,  stock:6,  lure:'mid',     note:'Snapper favourite' },
  { id:'squid',   name:'Squid Strip',  price:40,  stock:5,  lure:'mid',     note:'Tuna & amberjack' },
  { id:'crab',    name:'Crab Chunk',   price:55,  stock:4,  lure:'deep',    note:'Grouper & moray' },
  { id:'lure',    name:'Silver Lure',  price:80,  stock:3,  lure:'mid',     note:'Fast hunters chase it' },
  { id:'fly',     name:'Pearl Fly',    price:110, stock:3,  lure:'surface', note:'Koi cannot resist' },
  { id:'glow',    name:'Abyss Glow',   price:160, stock:2,  lure:'deep',    note:'Lights the dark water' },
  { id:'chum',    name:'Golden Chum',  price:240, stock:1,  lure:'deep',    note:'Legends smell gold' },
];

export const REEL_UPGRADES = [
  { level:1, name:'Harbor Reel',    price:0,    lineKg:18, note:'The reel you start with' },
  { level:2, name:'Braided Reel',   price:400,  lineKg:28, note:'Tension climbs 20% slower' },
  { level:3, name:'Moonsteel Reel', price:1100, lineKg:42, note:'Tension climbs 40% slower' },
];

export const WEATHERS = [
  { name:'Clear full moon', icon:'☾', bite:1.0,  note:'Calm water, honest fish' },
  { name:'Sea mist',        icon:'≋', bite:1.15, note:'Shy fish come closer' },
  { name:'Rising wind',     icon:'↗', bite:0.9,  note:'Casts drift, tension jumps' },
  { name:'Light rain',      icon:'☂', bite:1.25, note:'Surface fish feed hard' },
  { name:'Cold current',    icon:'≈', bite:1.1,  note:'Deep fish rise to feed' },
];

export const RARITY = {
  common:    { label:'COMMON',    color:'#a8c8d8', weight:100 },
  uncommon:  { label:'UNCOMMON',  color:'#7fe7a8', weight:46 },
  rare:      { label:'RARE',      color:'#5fc8ff', weight:18 },
  epic:      { label:'EPIC',      color:'#c79bff', weight:6 },
  legendary: { label:'LEGENDARY', color:'#ffd166', weight:1.6 },
};

export const speciesById = id => SPECIES.find(s => s.id === id);
export const spotById = id => SPOTS.find(s => s.id === id);
export const baitById = id => BAITS.find(b => b.id === id);
export const depthById = id => DEPTHS.find(d => d.id === id);
