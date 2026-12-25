// The Workshop: reads a Stardew Valley save in the browser and works out what you can craft.
// Nothing is uploaded. Only a short summary (chests, progress, hearts) is remembered, in this browser.
(()=>{
// crafting recipes for game version 1.6.15: name | ingredient id and count pairs | how many you get | where it is learned
// ids starting BC are machines; -4 is any fish and -777 any wild seeds
const RAW=`Wood Fence|388 2|1|start
Stone Fence|390 2|1|Farming 2
Iron Fence|335 1|10|Farming 4
Hardwood Fence|709 1|1|Farming 6
Grass Starter|771 10|1|
Blue Grass Starter|771 25 Moss 10 MysticSyrup 1|1|
Gate|388 10|1|start
Chest|388 50|1|start
Big Chest|388 120 334 2|1|
Stone Chest|390 50|1|
Big Stone Chest|390 250|1|
Torch|388 1 92 2|1|start
Scarecrow|388 50 382 1 771 20|1|Farming 1
Deluxe Scarecrow|388 50 386 1 771 40|1|
Bee House|388 40 382 8 335 1 724 1|1|Farming 3
Keg|388 30 334 1 335 1 725 1|1|Farming 8
Cask|388 20 709 1|1|
Dehydrator|388 30 330 2 82 1|1|
Furnace|378 20 390 25|1|
Heavy Furnace|BC13 2 335 3 390 50|1|
Anvil|335 50|1|
Mini-Forge|852 5 335 10 336 10 337 5|1|
Garden Pot|330 1 390 10 338 1|1|
Wood Sign|388 25|1|start
Stone Sign|390 25|1|start
Dark Sign|767 5 881 5|1|Krobus 3♥
Text Sign|388 25|1|start
Cheese Press|388 45 390 45 709 10 334 1|1|Farming 6
Mayonnaise Machine|388 15 390 15 86 1 334 1|1|Farming 2
Seed Maker|388 25 382 10 336 1|1|Farming 9
Loom|388 60 771 30 726 1|1|Farming 7
Oil Maker|766 50 709 20 336 1|1|Farming 8
Recycling Machine|388 25 390 25 335 1|1|Fishing 4
Worm Bin|709 15 336 1 335 1 771 50|1|Fishing 4
Deluxe Worm Bin|BC154 1 Moss 30|1|Fishing 8
Bait Maker|335 3 393 3 397 1|1|Fishing 6
Fish Smoker|709 10 SeaJelly 1 RiverJelly 1 CaveJelly 1|1|
Preserves Jar|388 50 390 40 382 8|1|Farming 4
Charcoal Kiln|388 20 334 2|1|Foraging 2
Tapper|388 40 334 2|1|Foraging 4
Mushroom Log|709 10 Moss 10|1|Foraging 4
Lightning Rod|335 1 338 1 767 5|1|Foraging 6
Slime Incubator|337 2 766 100|1|Combat 8
Slime Egg-Press|382 25 82 1 787 1|1|Combat 6
Crystalarium|390 99 336 5 337 2 787 1|1|Mining 9
Mini-Jukebox|335 2 787 1|1|
Sprinkler|334 1 335 1|1|Farming 2
Quality Sprinkler|335 1 336 1 338 1|1|Farming 6
Iridium Sprinkler|336 1 337 1 787 1|1|Farming 9
Staircase|390 99|1|Mining 2
Flute Block|388 10 378 2 771 20|1|
Drum Block|390 10 378 2 771 20|1|
Basic Fertilizer|92 2|1|Farming 1
Tree Fertilizer|771 5 390 5|1|Foraging 7
Mystic Tree Seed|309 5 310 5 311 5 292 5|1|
Quality Fertilizer|92 4 -4 1|2|Farming 9
Basic Retaining Soil|390 2|1|Farming 4
Quality Retaining Soil|390 3 330 1|2|Farming 7
Speed-Gro|726 1 Moss 5|5|Farming 3
Deluxe Speed-Gro|725 1 881 5|5|Farming 8
Hyper Speed-Gro|909 1 881 3 768 1|1|
Deluxe Fertilizer|337 1 92 40|5|
Deluxe Retaining Soil|390 5 771 3 330 1|1|
Cherry Bomb|378 4 382 1|1|Mining 1
Bomb|380 4 382 1|1|Mining 6
Mega Bomb|384 4 768 1 769 1|1|Mining 8
Explosive Ammo|335 1 382 2|5|Combat 8
Transmute (Fe)|334 3|1|Mining 4
Transmute (Au)|335 2|1|Mining 7
Ancient Seeds|114 1|1|
Wild Seeds (Sp)|16 1 18 1 20 1 22 1|10|Foraging 1
Wild Seeds (Su)|396 1 398 1 402 1|10|Foraging 4
Wild Seeds (Fa)|404 1 406 1 408 1 410 1|10|Foraging 6
Wild Seeds (Wi)|412 1 414 1 416 1 418 1|10|Foraging 7
Fiber Seeds|770 1 92 5 330 1|4|
Tea Sapling|-777 2 771 5 388 5|1|
Warp Totem: Farm|709 1 340 1 771 20|1|Foraging 8
Warp Totem: Mountains|709 1 335 1 390 25|1|Foraging 7
Warp Totem: Beach|709 1 393 2 771 10|1|Foraging 6
Warp Totem: Desert|709 2 88 1 386 4|1|
Warp Totem: Island|709 5 852 1 829 1|1|
Rain Totem|709 1 432 1 726 5|1|Foraging 9
Treasure Totem|709 5 MysticSyrup 1 Moss 10|1|
Cookout Kit|388 15 771 10 382 3|1|Foraging 3
Tent Kit|709 10 771 25 428 1|1|Foraging 8
Field Snack|309 1 310 1 311 1|1|Foraging 1
Statue Of Blessings|390 999 771 999 92 999 Moss 333|1|
Statue Of The Dwarf King|337 20|1|
Jack-O-Lantern|276 1 93 1|1|
Wood Floor|388 1|1|
Straw Floor|388 1 771 1|1|
Weathered Floor|388 1|1|
Rustic Plank Floor|388 1|1|
Crystal Floor|338 1|5|
Stone Floor|390 1|1|
Stone Walkway Floor|390 1|1|
Brick Floor|330 2 390 5|5|
Wood Path|388 1|1|start
Gravel Path|390 1|1|start
Cobblestone Path|390 1|1|start
Stepping Stone Path|390 1|1|
Crystal Path|338 1|5|
Bait|684 1|5|Fishing 2
Deluxe Bait|685 5 Moss 2|5|Fishing 4
Wild Bait|771 10 684 5 766 5|5|
Challenge Bait|881 5 Moss 2|5|
Magnet|335 1|3|Fishing 9
Spinner|335 2|1|Fishing 6
Dressed Spinner|335 2 428 1|1|Fishing 8
Trap Bobber|334 1 92 10|1|Fishing 6
Sonar Bobber|335 1 338 2|1|Fishing 6
Cork Bobber|388 10 709 5 766 10|1|Fishing 7
Treasure Hunter|336 2|1|Fishing 7
Barbed Hook|334 1 335 1 336 1|1|Fishing 8
Oil Of Garlic|248 10 247 1|1|Combat 6
Life Elixir|420 1 422 1 257 1 281 1|1|Combat 2
Crab Pot|388 40 335 3|1|Fishing 3
Iridium Band|337 5 768 50 769 50|1|Combat 9
Wedding Ring|337 5 74 1|1|
Ring of Yoba|336 5 335 5 72 1|1|Combat 7
Sturdy Ring|334 2 684 25 766 25|1|Combat 1
Warrior Ring|335 10 382 25 84 10|1|Combat 4
Tub o' Flowers|388 15 427 1 429 1 453 1 455 1|1|
Wooden Brazier|388 10 382 1 771 5|1|
Wicked Statue|382 5 390 25|1|
Stone Brazier|390 10 382 1 771 5|1|
Gold Brazier|336 1 382 1 771 5|1|
Campfire|390 10 388 10 771 10|1|start
Stump Brazier|709 5 382 1|1|
Carved Brazier|709 10 382 1|1|
Skull Brazier|881 10|1|
Barrel Brazier|388 50 768 1 382 1|1|
Marble Brazier|567 1 62 1 390 100|1|
Wood Lamp-post|388 50 787 1|1|
Iron Lamp-post|335 1 787 1|1|
Fairy Dust|72 1 595 1|1|
Bug Steak|684 10|1|Combat 1
Quality Bobber|334 1 92 20 768 5|1|
Monster Musk|767 30 766 30|1|
Mini-Obelisk|709 30 768 20 336 3|1|
Farm Computer|122 1 787 1 338 10|1|
Ostrich Incubator|881 50 709 50 848 20|1|
Geode Crusher|336 2 390 50 72 1|1|
Solar Panel|338 10 335 5 336 5|1|
Bone Mill|881 10 330 3 390 20|1|
Thorns Ring|881 50 390 50 336 1|1|Combat 7
Glowstone Ring|768 5 335 5|1|Mining 4
Heavy Tapper|709 30 910 1|1|
Hopper|709 10 337 1 910 1|1|
Magic Bait|909 1 684 3|5|`;
const ITEM={};
`388 Wood|390 Stone|335 Iron Bar|709 Hardwood|771 Fiber|Moss Moss|MysticSyrup Mystic Syrup|334 Copper Bar|92 Sap|382 Coal|386 Iridium Ore|724 Maple Syrup|725 Oak Resin|726 Pine Tar|330 Clay|82 Fire Quartz|378 Copper Ore|BC13 Furnace|852 Dragon Tooth|336 Gold Bar|337 Iridium Bar|338 Refined Quartz|767 Bat Wing|881 Bone Fragment|86 Earth Crystal|766 Slime|BC154 Worm Bin|393 Coral|397 Sea Urchin|SeaJelly Sea Jelly|RiverJelly River Jelly|CaveJelly Cave Jelly|787 Battery Pack|909 Radioactive Ore|910 Radioactive Bar|768 Solar Essence|769 Void Essence|384 Gold Ore|380 Iron Ore|114 Ancient Seed|16 Wild Horseradish|18 Daffodil|20 Leek|22 Dandelion|396 Spice Berry|398 Grape|402 Sweet Pea|404 Common Mushroom|406 Wild Plum|408 Hazelnut|410 Blackberry|412 Winter Root|414 Crystal Fruit|416 Snow Yam|418 Crocus|309 Acorn|310 Maple Seed|311 Pine Cone|292 Mahogany Seed|770 Mixed Seeds|-777 Wild Seeds (any)|340 Honey|88 Coconut|829 Ginger|432 Truffle Oil|428 Cloth|276 Pumpkin|93 Torch|684 Bug Meat|685 Bait|248 Garlic|247 Oil|420 Red Mushroom|422 Purple Mushroom|257 Morel|281 Chanterelle|74 Prismatic Shard|72 Diamond|84 Frozen Tear|427 Tulip Bulb|429 Jazz Seeds|453 Poppy Seeds|455 Spangle Seeds|567 Marble|62 Aquamarine|595 Fairy Rose|122 Dwarf Gadget|848 Cinder Shard|-4 Fish (any)`.split('|').forEach(p=>{const n=p.indexOf(' ');ITEM[p.slice(0,n)]=p.slice(n+1);});
// where to get the things you tend to be short of
const HINT={725:'Tapper on an oak tree',724:'Tapper on a maple tree',726:'Tapper on a pine tree',378:'Mines, floors 1 to 39',380:'Mines, floors 40 to 79',384:'Mines, floors 80 to 119',386:'Skull Cavern',
  334:'Furnace: 5 Copper Ore + 1 Coal',335:'Furnace: 5 Iron Ore + 1 Coal',336:'Furnace: 5 Gold Ore + 1 Coal',337:'Furnace: 5 Iridium Ore + 1 Coal',338:'Furnace: 1 Quartz + 1 Coal',382:'Mines, or a Charcoal Kiln',
  684:'Bugs, grubs and flies in the Mines',393:'The Beach, on the sand',397:'The Beach, on the sand',428:'Loom, from wool',787:'Lightning Rod after a storm','-4':'Any fish you catch',BC154:'Craft a Worm Bin first',BC13:'Craft a Furnace first',
  420:'Forage, summer and fall',422:'Mines, or Mushroom Boxes',257:'Forage in spring',281:'Mushroom Boxes, or the Secret Woods',330:'Hoe the ground',709:'Large stumps and logs',771:'Cut weeds',92:'Chop trees',766:'Dropped by slimes',767:'Bats in the Mines',84:'Mines, floors 40 to 79',881:'Skeletons, or dig sites',
  16:'Forage in spring',18:'Forage in spring',20:'Forage in spring',22:'Forage in spring',396:'Forage in summer',398:'Forage in summer',402:'Forage in summer',406:'Forage in fall',408:'Forage in fall',410:'Forage in fall',404:'Forage in fall',
  412:'Dig in winter',416:'Dig in winter',414:'Forage in winter',418:'Forage in winter',88:'Forage in the desert',90:'Forage in the desert',78:'Mines, in boxes or dug up'};
// the most useful things first: [how many are worth having, why]
const GOOD={'Preserves Jar':[8,'Turns crops into jelly and pickles that sell for more.'],Keg:[8,'Turns fruit into wine and hops into pale ale.'],'Quality Sprinkler':[8,'Waters 8 tiles every morning.'],'Iridium Sprinkler':[6,'Waters 24 tiles every morning.'],
  Tapper:[6,'Collects the syrups that Kegs, Bee Houses and Looms need.'],'Bee House':[4,'Makes honey by itself, except in winter.'],'Lightning Rod':[4,'Catches storms and makes Battery Packs.'],Crystalarium:[2,'Copies a gem over and over.'],'Seed Maker':[1,'Turns a crop back into seeds.'],
  Furnace:[3,'Smelts ore into bars.'],'Ancient Seeds':[1,'Turns the artifact into a seed you can plant.'],'Recycling Machine':[1,'Turns fished-up trash into something useful.'],Chest:[6,'More room to sort things.'],Loom:[1,'Turns wool into cloth.'],'Cheese Press':[1,'Turns milk into cheese.'],'Mayonnaise Machine':[1,'Turns eggs into mayonnaise.'],'Oil Maker':[1,'Turns truffles into oil.'],'Deluxe Speed-Gro':[10,'Crops grow 25% faster.'],'Speed-Gro':[10,'Crops grow 10% faster.'],'Crab Pot':[6,'Catches shellfish every day.'],Staircase:[5,'Skips a floor in the Mines.']};
const RANK=Object.keys(GOOD);
const NICE={'Wild Seeds (Sp)':'Spring Seeds','Wild Seeds (Su)':'Summer Seeds','Wild Seeds (Fa)':'Fall Seeds','Wild Seeds (Wi)':'Winter Seeds','Transmute (Fe)':'Iron Bar, from copper','Transmute (Au)':'Gold Bar, from iron'};
const RECIPES=RAW.split('\n').map(l=>{const [id,parts,makes,from]=l.split('|'),p=parts.split(' '),need=[];for(let n=0;n<p.length;n+=2)need.push([p[n],+p[n+1]]);return{id,name:NICE[id]||id,need,makes:+makes,from};});

// ---------- reading the save ----------
const kid=(e,tag)=>{for(let c=e&&e.firstElementChild;c;c=c.nextElementSibling)if(c.tagName===tag)return c;return null;};
const say=(e,tag)=>{const c=kid(e,tag);return c?c.textContent:'';};
const type=e=>e.getAttribute('xsi:type')||'';
function itemsOf(list){
  const got={};
  for(const e of list?list.children:[]){
    if(e.getAttribute('xsi:nil')==='true'||!say(e,'name'))continue;
    const t=type(e),plain=!t||/Object$|^Torch$|^Chest$|^CrabPot$|^Cask$/.test(t),raw=say(e,'itemId')||say(e,'parentSheetIndex');
    const id=(plain?say(e,'bigCraftable')==='true'?'BC':'':t+':')+raw;
    const g=got[id]||(got[id]={id,name:say(e,'name'),cat:+say(e,'category')||0,n:0}),many=+say(e,'stack')||1,fine=+say(e,'quality')||0;g.n+=many;
    if(fine)(g.q||(g.q={}))[fine]=(g.q[fine]||0)+many; // q: how many are silver (1), gold (2) or iridium (4)
  }
  return Object.values(got);
}
const SORTS=[['Gear',c=>c<=-95||c===-22||c===-21],['Farming',c=>c===-74||c===-19||c===-75],['Minerals',c=>c===-2||c===-12||c===-15],['Food',c=>c===-7||c===-79||c===-26||c===-5||c===-6],['Fish',c=>c===-4],['Materials',c=>c===-16||c===-28||c===-81||c===-23||c===-8]];
const sortOf=items=>{let best=['Mixed',0];for(const [n,f] of SORTS){const k=items.filter(i=>f(i.cat)).length;if(k>best[1])best=[n,k];}return best[0];};
// the Community Center, straight from the save. need: what the unfinished bundles still want, [{id, bundle, room, n: how many,
// quality: the lowest that will do (0 any, 1 silver, 2 gold, 4 iridium), left: slots still to fill in that bundle, last: it is the Missing Bundle}].
// In the Vault the id is -1 and n is gold. rooms: {name: {done, total, bundles}} where a bundle is {name, left, items: [{id, n, quality, given}]}
function needs(root){
  const pick=tag=>[...root.getElementsByTagName(tag)],hall=pick('bundles').find(e=>e.firstElementChild&&e.parentElement.tagName==='GameLocation'),data=kid(root,'bundleData'),flagged={},out=[],rooms={};
  if(!hall||!data)return{need:out,rooms};
  for(const e of hall.children)flagged[say(kid(e,'key'),'int')]=[...(kid(kid(e,'value'),'ArrayOfBoolean')||{children:[]}).children].map(b=>b.textContent==='true');
  for(const e of data.children){
    const [room,n]=say(kid(e,'key'),'string').split('/'),[name,,items='',,count]=say(kid(e,'value'),'string').split('/'),part=items.trim().split(/\s+/),flags=flagged[n];
    if(!flags)continue;const wants=[];for(let k=0;k+2<part.length;k+=3)wants.push({id:part[k].replace(/^\(O\)/,''),n:+part[k+1]||1,quality:+part[k+2]||0});
    const left=(+count||wants.length)-wants.filter((_,k)=>flags[k]).length,r=rooms[room]||(rooms[room]={done:0,total:0,bundles:[]}),gold=room==='Vault';r.total++;
    r.bundles.push({name,left:Math.max(0,left),items:wants.map((w,k)=>({...w,quality:gold?0:w.quality,given:!!flags[k]}))});
    if(left<=0){r.done++;continue;}
    wants.forEach((w,k)=>{if(!flags[k])out.push({id:w.id,bundle:name,room,n:w.n,quality:gold?0:w.quality,left,last:/^Abandoned/.test(room)});});
  }
  return{need:out.every(q=>q.last)?out:out.filter(q=>!q.last),rooms}; // the Missing Bundle only turns up once the rest are done
}
function friendsOf(player){ // {name: [points, gifts this week, how you stand, share a house]}. The game forgets who you talked to before it saves, so that isn't in here
  const list=kid(player,'friendshipData');if(!list)return null;
  return Object.fromEntries([...list.children].map(e=>{const f=kid(kid(e,'value'),'Friendship');return[say(kid(e,'key'),'string'),[+say(f,'Points')||0,+say(f,'GiftsThisWeek')||0,say(f,'Status'),say(f,'RoommateMarriage')==='true']];}));
}
function readSave(text){
  const doc=new DOMParser().parseFromString(text.replace(/^\uFEFF/,''),'text/xml'),root=doc.documentElement;
  if(root.tagName==='Farmer')throw new Error('That is SaveGameInfo, which only holds your character. Pick the bigger file next to it, named after your farm.');
  if(root.tagName!=='SaveGame'||!kid(root,'player'))throw new Error('That does not look like a Stardew Valley save. Pick the file named after your farm, like Farm_123456789.');
  const player=kid(root,'player'),chests=[],placed={};
  const where=e=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='GameLocation'||p.tagName==='indoors')return say(p,'name');return'';};
  for(const e of root.getElementsByTagName('Object')){
    if(e.parentElement.tagName!=='value')continue;
    const at=where(e);if(at!=='Mountain'){const n=say(e,'name');placed[n]=(placed[n]||0)+1;}
    if(type(e)==='Chest'&&say(e,'playerChest')==='true'){
      const items=itemsOf(kid(e,'items')),c=kid(e,'playerChoiceColor'),rgb=['R','G','B'].map(k=>+say(c,k)||0),t=kid(e,'tileLocation');
      chests.push({items,at,x:+say(t,'X'),y:+say(t,'Y'),color:rgb.some(Boolean)?'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join(''):''});
    }
  }
  for(const e of root.getElementsByTagName('fridge')){const items=itemsOf(kid(e,'items'));if(items.length)chests.push({items,at:'Fridge',x:0,y:0,color:'#e8eef2',name:'Fridge'});}
  chests.sort((a,b)=>(a.at!=='Farm')-(b.at!=='Farm')||a.at.localeCompare(b.at)||a.y-b.y||a.x-b.x);
  const used={};for(const c of chests)if(!c.name){const n=c.items.length?sortOf(c.items):'Empty';used[n]=(used[n]||0)+1;c.name=n+(used[n]>1?' '+used[n]:'');}
  const caught=[...(kid(player,'fishCaught')||{children:[]}).children].map(e=>say(kid(e,'key'),'string').replace(/^\(O\)/,''));
  const list=kid(player,'craftingRecipes'),jobs=kid(player,'professions'),season=say(root,'currentSeason');
  return{farm:say(player,'farmName'),day:(season[0]||'').toUpperCase()+season.slice(1)+' '+say(root,'dayOfMonth')+', Year '+say(root,'year'),date:+say(root,'dayOfMonth')||null,year:+say(root,'year')||null, // as numbers too. A save remembered from before these were added has neither
    version:say(root,'gameVersion'),friends:friendsOf(player),
    chests,bag:itemsOf(kid(player,'items')),known:[...(list?list.children:[])].map(e=>say(kid(e,'key'),'string')),trapper:[...(jobs?jobs.children:[])].some(e=>e.textContent==='7'),placed,season,graded:true,rain:say(root,'isRaining')==='true',caught,...needs(root),
    deepest:Math.max(+say(player,'deepestMineLevel')||0,+say(root,'mine_lowestLevelReached')||0),kills:Object.fromEntries([...(kid(kid(player,'stats'),'specificMonstersKilled')||{children:[]}).children].map(e=>[say(kid(e,'key'),'string'),+say(kid(e,'value'),'int')||0])),
    museum:[...new Set([...root.getElementsByTagName('museumPieces')].flatMap(m=>[...m.children].map(e=>say(kid(e,'value'),'string').replace(/^\(O\)/,''))).filter(Boolean))]};
}
function work(s){ // what is there, where it is, and what it makes
  const stock={},add=(i,spot)=>{const g=stock[i.id]||(stock[i.id]={id:i.id,name:i.name,cat:i.cat,n:0,spots:[]});g.n+=i.n;g.spots.push([spot,i.n,i.q]);};
  s.chests.forEach((c,n)=>c.items.forEach(i=>add(i,n)));s.bag.forEach(i=>add(i,-1));
  const plain=Object.values(stock).filter(i=>!i.id.includes(':'));
  const have=id=>id==='-4'?plain.filter(i=>i.cat===-4).reduce((t,i)=>t+i.n,0):id==='-777'?['495','496','497','498'].reduce((t,k)=>t+(stock[k]?stock[k].n:0),0):stock[id]?stock[id].n:0;
  const known=new Set(s.known);
  const list=RECIPES.map(r=>{
    const need=r.id==='Crab Pot'&&s.trapper?[['388',25],['334',2]]:r.need; // Trappers build Crab Pots for less
    const parts=need.map(([id,q])=>({id,q,has:have(id),name:ITEM[id]||id}));
    return{...r,parts,known:known.has(r.id),times:Math.min(...parts.map(p=>p.has/p.q|0)),short:parts.filter(p=>p.has<p.q),own:(s.placed[r.id]||0)+Object.values(stock).filter(i=>i.name===r.id).reduce((t,i)=>t+i.n,0)};
  });
  const rank=r=>{const k=RANK.indexOf(r.id);return k<0?99:k;},by=(a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name);
  const mine=list.filter(r=>r.known).sort(by);
  const now=mine.filter(r=>r.times>0);
  return{stock,list,now,almost:mine.filter(r=>r.short.length===1),later:mine.filter(r=>r.short.length>1).sort((a,b)=>a.short.length-b.short.length||by(a,b)),next:now.filter(r=>GOOD[r.id]&&r.own<GOOD[r.id][0]).slice(0,3)};
}

// ---------- the panel ----------
const W=window.Workshop={save:null,onsave:null,onview:null,onvisit:null,readSave,work};
const box=document.getElementById('shop'),esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=v=>v.toLocaleString('en-US');
const small=matchMedia('(max-width:620px)');
let made=null,view={tab:'now'},back=[],words='',problem='',isOpen=false,LIVE=null;
function liveTime(iso){try{return new Date(iso).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});}catch{return'';}}
const REPO='https://github.com/JDT-Software/stardew-crops#plug-in-your-save';
function liveNote(){
  if(!LIVE)return'';
  if(LIVE.state==='live')return`<p class="live">● Live <small>saved ${esc(liveTime(LIVE.at))}</small></p>`;
  if(LIVE.state==='none')return`<p class="live off">○ Helper running, no save found yet</p>`;
  if(LIVE.state==='offline')return`<p class="live off">○ Helper not responding — retrying…</p>`;
  return`<p class="live off">○ Looking for the helper…</p>`;
}
const chip=p=>`<button class="part${p.has<p.q?' short':''}" data-item="${esc(p.id)}">${esc(p.name)} <b>${num(p.has)}/${num(p.q)}</b></button>`;
const recipe=(r,why)=>`<li><div class="line"><span>${esc(r.name)}${r.makes>1?` <small>makes ${r.makes}</small>`:''}</span>${!r.known?`<em>${r.from&&r.from!=='start'?esc(r.from):'Not learned'}</em>`:r.times?`<em class="yes">Make ${num(r.times)}</em>`:`<em>${r.short.length===1?'1 short':r.short.length+' short'}</em>`}</div>
  ${why&&GOOD[r.id]?`<p>${GOOD[r.id][1]}${r.own?` You have ${num(r.own)}.`:''}</p>`:''}<div class="parts">${r.parts.map(chip).join('')}</div>
  ${r.known&&r.short.length===1?`<p>Need ${num(r.short[0].q-r.short[0].has)} more ${esc(r.short[0].name)}${HINT[r.short[0].id]?'. '+HINT[r.short[0].id]:''}.</p>`:''}</li>`;
const uses=id=>made.list.filter(r=>r.parts.some(p=>p.id===id||(p.id==='-4'&&made.stock[id]&&made.stock[id].cat===-4)));
const thing=i=>{const all=uses(i.id),u=all.filter(r=>r.known).length;return`<li><button class="thing" data-item="${esc(i.id)}"><span>${esc(i.name)} <b>×${num(i.n)}</b></span><em>${u?`${u} recipe${u>1?'s':''}`:all.length?'Not learned yet':'Not in recipes'}</em></button></li>`;};
const group=(title,html)=>html?`<h3>${title}</h3><ul>${html}</ul>`:'';
function todayBody(){ // the Today board: the same rows as Crafting, one group for each kind of news
  const go=(kind,name)=>`data-visit="${kind}" data-name="${esc(name)}"`;
  const row=l=>{
    const text=`<div class="line"><span>${esc(l.name)}</span>${l.tag?`<em${l.now?' class="yes"':''}>${esc(l.tag)}</em>`:''}</div>${l.note?`<p>${esc(l.note)}</p>`:''}`;
    return`<li>${l.go?`<button class="visit" ${go(l.go,l.name)}>${text}</button>`:text}${l.crops&&l.crops.length?`<div class="parts">${l.crops.map(c=>`<button class="part" ${go('crop',c)}>${esc(c)}</button>`).join('')}</div>`:''}</li>`;};
  const list=window.Today?Today.list(W.save):[],groups=[...new Set(list.map(l=>l.group))];
  if(!W.save.date)return'<p class="none">This save was loaded before the page kept track of the day. Load it again to see what matters today.</p>';
  return groups.map(g=>group(g,list.filter(l=>l.group===g).map(row).join(''))).join('')||'<p class="none">Nothing special today.</p>';
}
function body(){
  if(!W.save)return`<div class="load"><div class="plug"><strong>Plug in your save</strong><a href="${REPO}" target="_blank" rel="noopener">Check the repo</a></div>${liveNote()}</div>`;
  if(view.today)return todayBody();
  const q=words.trim().toLowerCase();
  if(q){
    const things=Object.values(made.stock).filter(i=>i.name.toLowerCase().includes(q)).sort((a,b)=>b.n-a.n),rs=made.list.filter(r=>(r.name+' '+r.id).toLowerCase().includes(q)).sort((a,b)=>b.known-a.known||b.times-a.times);
    return group('In your chests',things.map(thing).join(''))+group('Recipes',rs.map(r=>recipe(r,true)).join(''))||'<p class="none">Nothing in your chests or recipes has that name.</p>';
  }
  if(view.item){
    const i=made.stock[view.item],name=i?i.name:ITEM[view.item]||view.item,u=uses(view.item),order=(a,b)=>b.times-a.times;
    const spots=i?i.spots.map(([c,n])=>c<0?`<li><div class="line"><span>Backpack</span><b>×${num(n)}</b></div></li>`:`<li><button class="thing" data-chest="${c}"><span>${dot(W.save.chests[c])}${esc(W.save.chests[c].name)} chest</span><b>×${num(n)}</b></button></li>`).join(''):'';
    return`<button class="back" data-do="back">‹ Back</button><h2>${esc(name)}${i?` <b>×${num(i.n)}</b>`:''}</h2>${i?'':`<p class="none">You have none.${HINT[view.item]?` Get it here: ${HINT[view.item]}.`:''}</p>`}`+group('Where it is',spots)
      +group('Used in',u.filter(r=>r.known).sort(order).map(r=>recipe(r)).join(''))+group('Used in, but not learned yet',u.filter(r=>!r.known).map(r=>recipe(r)).join(''))
      +(u.length?'':'<p class="none">No crafting recipe uses this. It may still go in a machine, a bundle or a quest, so check before you sell it.</p>');
  }
  if(view.chest!=null){
    const c=view.chest<0?{name:'Backpack',items:W.save.bag}:W.save.chests[view.chest];
    return`<button class="back" data-do="back">‹ Back</button><h2>${view.chest<0?'':dot(c)}${esc(c.name)}${view.chest<0||c.name==='Fridge'?'':' chest'}</h2><ul>${c.items.map(thing).join('')||'<p class="none">Empty.</p>'}</ul>`;
  }
  if(view.tab==='chests')return`<ul>${W.save.chests.map((c,n)=>`<li><button class="thing" data-chest="${n}"><span>${dot(c)}${esc(c.name)}</span><em>${c.items.length} kinds</em></button></li>`).join('')}<li><button class="thing" data-chest="-1"><span>Backpack</span><em>${W.save.bag.length} kinds</em></button></li></ul>`;
  if(view.tab==='now')return group('Available to craft',made.next.map(r=>recipe(r,true)).join(''))+group('More you can make',made.now.filter(r=>!made.next.includes(r)).map(r=>recipe(r)).join(''))+'<p class="none">Each number counts that craft on its own. Two crafts that share an ingredient share the pile.</p>';
  return`<ul>${made[view.tab].map(r=>recipe(r,true)).join('')||'<p class="none">Nothing here.</p>'}</ul>`;
}
const dot=c=>`<i style="background:${c.color||'#b9793c'}"></i>`;
function head(){
  const s=W.save;if(!s)return'';
  return`<p class="when"><span>${esc(s.farm)} Farm<br>${esc(s.day)}</span><button data-do="pick">Load newer save</button></p>${liveNote()}${view.today?'':`
  <input id="find" type="search" placeholder="Search an item or recipe" aria-label="Search an item or recipe" autocomplete="off" value="${esc(words)}">
  <div class="tabs">${[['now','Make now'],['almost','Almost'],['later','Not yet'],['chests','Chests']].map(([k,n])=>`<button data-tab="${k}" aria-pressed="${!words&&!view.item&&view.chest==null&&view.tab===k}">${n}<b>${k==='chests'?s.chests.length:made[k].length}</b></button>`).join('')}</div>`}`;
}
function draw(all=true){
  const was=sheet()&&!words?sheet().scrollTop:0;
  const title=view.today?'Today':'Crafting';if(all)box.setAttribute('aria-label',title);
  if(all)box.innerHTML=`<header><span>${title}</span><button data-do="close" aria-label="Close ${title}">×</button></header><p class="oops" role="alert"${problem?'':' hidden'}>${esc(problem)}</p><div class="sheet"><div class="head">${head()}</div><div class="body"></div></div>`;
  else for(const b of box.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',!words&&!view.item&&view.chest==null&&view.tab===b.dataset.tab);
  const b=box.querySelector('.body');b.innerHTML=body();
  const up=pin();sheet().scrollTop=small.matches?Math.min(was,up):0; // back to the top of the list, with the tabs where they were
}
// on a phone the farm name and search scroll away with the list, and the tabs stay pinned under the yellow bar.
// the browser does all of it (position:sticky), so nothing changes size under your finger
const sheet=()=>box.querySelector('.sheet');
function pin(){const h=box.querySelector('.head'),t=box.querySelector('.tabs'),up=t?Math.max(0,t.offsetTop-h.offsetTop-6):0;box.style.setProperty('--up',-up+'px');return up;}
addEventListener('resize',()=>{if(isOpen)pin();});
const tell=()=>W.onview&&W.onview(isOpen,isOpen&&view.chest!=null&&view.chest>=0?view.chest:-1);
function go(v,keep){if(!keep)back.push(view);view=v;words='';draw();tell();}
W.open=v=>{back=[];words=v&&v.find||'';problem='';view={tab:view.tab||'now',...v};delete view.find;if(v)back=[{tab:view.tab}];isOpen=true;box.hidden=false;document.body.classList.add('shopping');draw();tell();};
W.close=()=>{if(!isOpen)return;isOpen=false;box.hidden=true;document.body.classList.remove('shopping');view={tab:view.tab||'now'};tell();};
// what you have of an item for a bundle, at that quality or better: {n: how many, spots: [{chest, name, color, n}], sure: is the quality known}
// -4, -5 and -6 stand for any fish, egg or milk
W.have=(id,quality=0)=>{
  if(!made)return null;const list=+id<0?Object.values(made.stock).filter(i=>i.cat===+id&&!i.id.includes(':')):made.stock[id]?[made.stock[id]]:[],sure=!quality||!!W.save.graded,at={};
  for(const i of list)for(const [c,n,q] of i.spots){const good=quality&&W.save.graded?Object.entries(q||{}).reduce((t,[k,v])=>t+(+k>=quality?v:0),0):n;if(good)at[c]=(at[c]||0)+good;}
  const spots=Object.entries(at).map(([c,n])=>({chest:+c,n,name:c<0?'Backpack':W.save.chests[c].name+(W.save.chests[c].name==='Fridge'?'':' chest'),color:c<0?'#a8703a':W.save.chests[c].color||'#b9793c'})).sort((a,b)=>b.n-a.n);
  return{n:spots.reduce((t,s)=>t+s.n,0),spots,sure};
};
W.ITEM=ITEM;W.HINT=HINT;
W.isOpen=()=>isOpen;W.isToday=()=>isOpen&&!!view.today; // Workshop.open({today:true}) shows the Today board
function take(s,keep){W.save=s;made=work(s);W.made=made;if(keep)try{localStorage.setItem('farm-save',JSON.stringify({v:1,s}));}catch{}if(W.onsave)W.onsave(s);}
async function load(file){
  if(!file)return;problem='';
  try{take(readSave(await file.text()),true);view={tab:'now',today:view.today};back=[];words='';}
  catch(e){problem=/^That/.test(e.message)?e.message:'That file could not be read. Try choosing it again.';}
  if(isOpen){draw();tell();}else if(W.away&&W.away())return; // dropped on the page in the mines, the lake or the hall: they show it themselves
  else{const p=problem;W.open();problem=p;draw();}
}
W.load=load;
const pick=document.createElement('input');pick.type='file';pick.hidden=true;pick.id='savefile';document.body.appendChild(pick);
pick.addEventListener('change',()=>{load(pick.files[0]);pick.value='';});
box.addEventListener('click',e=>{
  if(e.target.closest('header')&&!e.target.closest('button')){sheet().scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return;}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.visit){if(W.onvisit)W.onvisit(d.visit,d.name);}
  else if(d.item)go({tab:view.tab,item:d.item});
  else if(d.chest)go({tab:view.tab,chest:+d.chest});
  else if(d.tab){back=[];go({tab:d.tab},true);}
  else if(d.do==='pick')pick.click();
  else if(d.do==='close')W.close();
  else if(d.do==='back')go(back.pop()||{tab:view.tab||'now'},true);
});
box.addEventListener('input',e=>{if(e.target.id==='find'){words=e.target.value;draw(false);}});
addEventListener('keydown',e=>{if(e.key==='Escape')W.close();});
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer&&e.dataTransfer.files[0]);});
try{const kept=JSON.parse(localStorage.getItem('farm-save'));if(kept&&kept.v===1)take(kept.s);}catch{}

function refreshPreserving(){
  if(!isOpen)return;
  if(view.chest!=null&&view.chest>=0&&(!W.save||!W.save.chests[view.chest]))view={tab:view.tab||'chests'};
  const b=sheet(),top=b?b.scrollTop:0;
  const find=box.querySelector('#find'),hadFocus=find===document.activeElement,sel=hadFocus?[find.selectionStart,find.selectionEnd]:null;
  draw();
  const b2=sheet();if(b2)b2.scrollTop=top;
  if(hadFocus){const f2=box.querySelector('#find');if(f2){f2.focus();f2.setSelectionRange(sel[0],sel[1]);}}
}
if(document.querySelector('meta[name="stardew-helper"]')){
  LIVE={state:'connecting',at:null};
  function setLive(next){
    if(LIVE===next)return;
    if(LIVE&&next&&LIVE.state===next.state&&LIVE.at===next.at)return;
    LIVE=next;refreshPreserving();
  }
  function syncNow(){
    fetch('/save/info').then(r=>{
      if(r.status===404){setLive({state:'none',at:null});return null;}
      if(!r.ok)throw new Error('bad status');
      return r.json();
    }).then(info=>info&&fetch('/save').then(r=>{if(!r.ok)throw new Error('bad status');return r.text();}).then(text=>{
      take(readSave(text),true);setLive({state:'live',at:info.lastWriteUtc});
    })).catch(()=>setLive({state:'offline',at:LIVE&&LIVE.at}));
  }
  syncNow();
  const es=new EventSource('/save/events');
  es.onopen=syncNow;
  es.onmessage=syncNow;
  es.onerror=()=>setLive({state:'offline',at:LIVE&&LIVE.at});
}
})();
