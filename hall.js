// The inside of the Community Center: a cut-open building of six rooms, where every bundle has its own shelves.
// What you have given stands there in colour, and what could still go there is a dark shape.
(()=>{
// Each room: its model, the shelves it uses, where it is in the building (across, floor), how many bundles it normally has, what finishing it gives you,
// and the goods with a model of their own, by item number. Crops and fish use the models they already have, and anything else is a parcel
const ROOMS={
  'Crafts Room':{model:'crafts',shelf:'bay',at:[-1,1],holds:6,gives:'the bridge to the quarry is repaired',goods:{16:'horseradish',18:'daffodilbunch',20:'leek',22:'dandelionbunch',396:'spiceberry',402:'sweetpea',404:'mushroom',406:'plum',408:'hazelnut',410:'blackberry',412:'winterroot',414:'crystalfruit',416:'snowyam',418:'crocus',388:'wood',390:'stone',709:'hardwood',88:'coconut',90:'cactusfruit',78:'cavecarrot',420:'redmushroom',422:'purplemushroom',724:'syrup',725:'resin',726:'tar',257:'morel'}},
  Pantry:{model:'pantry',shelf:'bay',at:[0,1],holds:6,gives:'the greenhouse is repaired',goods:{174:'egg',176:'egg',180:'brownegg',182:'brownegg',442:'duckegg',184:'milk',186:'milk',436:'goatmilk',438:'goatmilk',440:'wool',428:'cloth',432:'oil',424:'cheese',426:'goatcheese',340:'honey',344:'jelly',613:'apple',634:'apricot',635:'orange',636:'peach',637:'pomegranate',638:'cherry'}},
  'Bulletin Board':{model:'bulletin',shelf:'cork',at:[1,1],holds:5,gives:'you gain two hearts with villagers you can’t date',goods:{259:'fern',430:'truffle',228:'maki',194:'friedegg',397:'urchin',444:'feather',62:'aquamarine',392:'nautilus',536:'frozengeode',178:'hay',348:'wine',446:'rabbitfoot'}},
  'Fish Tank':{model:'fishtank',shelf:'tank',at:[-1,0],holds:6,gives:'the glittering boulder by the mines is gone',goods:{715:'lobster',716:'crayfish',717:'crab',718:'cockle',719:'mussel',720:'shrimp',721:'snail',722:'periwinkle',723:'oyster',372:'clam'}},
  'Boiler Room':{model:'boiler',shelf:'rack',at:[0,0],holds:3,gives:'the minecarts run again',goods:{334:'copper',335:'iron',336:'gold',80:'quartz',86:'earth',84:'tear',82:'firequartz',766:'slime',767:'batwing',768:'solar',769:'void'}},
  Vault:{model:'vault',shelf:'safe',at:[1,0],holds:4,gives:'the bus to the desert is repaired',goods:{}},
};
const GOODS=Object.assign({},...Object.values(ROOMS).map(r=>r.goods)),NAMES=Object.keys(ROOMS);
const SAYS={};'174 Large Egg|176 Egg|180 Egg (brown)|182 Large Egg (brown)|442 Duck Egg|184 Milk|186 Large Milk|436 Goat Milk|438 Large Goat Milk|440 Wool|424 Cheese|426 Goat Cheese|344 Jelly|613 Apple|634 Apricot|635 Orange|636 Peach|637 Pomegranate|638 Cherry|259 Fiddlehead Fern|430 Truffle|228 Maki Roll|194 Fried Egg|444 Duck Feather|392 Nautilus Shell|536 Frozen Geode|178 Hay|348 Wine|446 Rabbit’s Foot|90 Cactus Fruit|78 Cave Carrot|80 Quartz|715 Lobster|716 Crayfish|717 Crab|718 Cockle|719 Mussel|720 Shrimp|721 Snail|722 Periwinkle|723 Oyster|372 Clam|-4 Any fish|-5 Any egg|-6 Any milk'.split('|').forEach(l=>{const n=l.indexOf(' ');SAYS[l.slice(0,n)]=l.slice(n+1);});
// what a game that isn't remixed asks for, from the wiki's Bundles page, for when there is no save: name|slots to fill|item number, x how many, * for gold quality
const STANDARD=Object.fromEntries(Object.entries({
  'Crafts Room':'Spring Foraging|4|16 18 20 22;Summer Foraging|3|398 396 402;Fall Foraging|4|404 406 408 410;Winter Foraging|4|412 414 416 418;Construction|4|388x99 388x99 390x99 709x10;Exotic Foraging|5|88 90 78 420 422 724 725 726 257',
  Pantry:'Spring Crops|4|24 188 190 192;Summer Crops|4|256 260 258 254;Fall Crops|4|270 272 276 280;Quality Crops|3|24x5* 254x5* 276x5* 270x5*;Animal|5|186 182 174 438 440 442;Artisan|6|432 428 426 424 340 344 613 634 635 636 637 638',
  'Bulletin Board':'Chef’s|6|724 259 430 376 228 194;Dye|6|420 397 421 444 62 266;Field Research|4|422 392 702 536;Fodder|3|262x10 178x10 613x3;Enchanter’s|4|725 348 446 637',
  'Fish Tank':'River Fish|4|145 143 706 699;Lake Fish|4|136 142 700 698;Ocean Fish|4|131 130 150 701;Night Fishing|3|140 132 148;Crab Pot|5|715 716 717 718 719 720 721 722 723 372;Specialty Fish|4|128 156 164 734',
  'Boiler Room':'Blacksmith’s|3|334 335 336;Geologist’s|4|80 86 84 82;Adventurer’s|2|766x99 767x10 768 769',
  Vault:'2,500g|1|-1x2500;5,000g|1|-1x5000;10,000g|1|-1x10000;25,000g|1|-1x25000',
}).map(([room,l])=>[room,l.split(';').map(b=>{const [name,left,items]=b.split('|');return{name:name.replace('’',"'"),left:+left,plain:true,items:items.split(' ').map(i=>{const [id,n]=i.replace('*','').split('x');return{id,n:+n||1,quality:i.endsWith('*')?2:0,given:false};})};})]));
const FINE={1:'silver',2:'gold',4:'iridium'};
const API=window.Hall={ROOMS,isOpen:()=>false};

API.start=kit=>{
  const {THREE,still,phone,piece,merge}=kit;
  const root=new THREE.Scene();root.background=new THREE.Color('#2b1c14');
  const sky=new THREE.HemisphereLight('#fff3e2','#5a463c',1.7),sun=new THREE.DirectionalLight('#fff0d8',1.5),lamps=[-1,1].map(s=>{const l=new THREE.PointLight('#ffc37a',4,9,1.3);l.position.set(s*4.2,3.4,-0.4);return l;});
  sun.position.set(3,6,9);root.add(sky,sun,...lamps);
  const colours=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),shadow=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,color:'#43322a'}),shine=new THREE.MeshBasicMaterial({vertexColors:true});
  const BAY={w:2.5,far:-2.86,shelf:[0.93,0.1],high:0.68},WIDE=10.1,TALL=6.75; // WIDE and TALL: from one room to the next
  let open=false,time=0,room='Pantry',held=null;const made={}; // made: what stands in each room so far
  const corner=n=>[ROOMS[n].at[0]*WIDE,ROOMS[n].at[1]*TALL],bundles=n=>{const s=kit.save(),r=s&&s.rooms;return r?r[n]&&r[n].bundles||null:STANDARD[n];};
  const spots=n=>({1:[1],2:[2],3:[3],4:[2,2],5:[3,2],6:[3,3]})[n].flatMap((many,row,all)=>Array.from({length:many},(_,k)=>[(k-(many-1)/2)*2.72,all.length===2&&!row?2.85:0.12]));
  function good(q){const crop=kit.crop(q.id);return +q.id===-1?piece('gold'+(q.n<4000?1:q.n<8000?2:q.n<20000?3:4),'HALLS'):crop?piece(crop,'CROPS'):GOODS[q.id]?piece(GOODS[q.id],'HALLS'):window.FISH&&FISH.index[q.id]?piece(q.id,'FISH'):piece('parcel','HALLS');}
  function fit(q,x,y,w,high=BAY.high){ // the item, sized to its place and standing on the shelf
    const g=good(q).clone();g.computeBoundingBox();const b=g.boundingBox,k=Math.min(w/(b.max.x-b.min.x),high/(b.max.y-b.min.y),0.6/(b.max.z-b.min.z));
    return g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2).scale(k,k,k).translate(x,y,BAY.far+0.05);
  }
  function build(name){
    const R=ROOMS[name],list=(bundles(name)||[]).slice(0,6),key=JSON.stringify(list),old=made[name];if(old&&old.key===key)return;
    if(old){root.remove(old.g);old.g.children.forEach(o=>o.userData.own&&o.geometry.dispose());old.bays.forEach(b=>kit.unsign(b.sign));}
    const g=new THREE.Group(),bays=[],[X,Y]=corner(name),add=(s,m)=>{const o=new THREE.Mesh(s,m);g.add(o);return o;};g.position.set(X,Y,0);root.add(g);made[name]={key,g,bays};
    add(piece(R.model,'HALLS'),colours);add(piece(R.model+'glow','HALLS'),shine);
    const shelves=[],given=[],missing=[],tank=R.shelf==='tank';
    spots(list.length||R.holds).forEach(([x,y],n)=>{
      const b=list[n];shelves.push(piece(R.shelf,'HALLS').clone().translate(x,y,BAY.far));if(!b)return;
      const done=b.left<=0,show=done?b.items.filter(q=>q.given):b.items,rows=show.length>3?2:1,each=Math.ceil(show.length/rows);
      show.forEach((q,k)=>{const row=rows===1?1:k/each|0,many=row&&rows>1?show.length-each:each,wide=(BAY.w-0.3)/Math.max(many,2),at=x+(k%each-(many-1)/2)*wide,safe=R.shelf==='safe';
        (q.given||b.plain?given:missing).push(safe?fit(q,x,y+0.1,2.05,0.8+Math.min(1,q.n/25000)*0.6):fit(q,at,y+BAY.shelf[row]+(tank?0.12:0),Math.min(tank?0.95:0.72,wide*0.86),tank?0.55:BAY.high));});
      const sign=kit.solidSign(b.name+'\n',done?2:1,{gold:done?'Done':!b.plain?b.left+' left':R.shelf==='safe'?'':b.left<b.items.length?'Any '+b.left:b.left+' items',unit:0.0145,fit:2.35,far:1,slim:true,to:root});
      Object.assign(sign.userData,{face:0,base:Y+y+1.86,see:()=>open?1:0});sign.position.set(X+x,Y+y+1.86,BAY.far+0.42);bays.push({n,b,x,y,sign});
    });
    for(const [l,m] of[[shelves,colours],[given,colours],[missing,shadow]])if(l.length){add(merge(l),m).userData.own=true;l.forEach(s=>s.dispose());}
  }
  if(piece('roof','HALLS')){const o=new THREE.Mesh(piece('roof','HALLS'),colours);o.position.y=TALL+6;root.add(o);}
  const box=document.getElementById('rooms');
  function panel(){
    const list=bundles(room),save=kit.save(),done=l=>l.filter(b=>b.left<=0).length,gives=ROOMS[room].gives;
    if(!box.firstElementChild){box.innerHTML='<div class="room"><b></b><span></span></div><div class="ways"></div>';box.addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b)go(b.dataset.room);});}
    box.querySelector('b').textContent=room+(!list?'':list[0]&&list[0].plain?`: ${list.length} bundles`:`: ${done(list)} of ${list.length} done`);
    box.querySelector('span').textContent=!save||!save.rooms?`Standard bundles. Remixed games differ. ${save?'Load your save again':'Plug in your save under Crafting'} to see yours.`:!list?'There are no bundles for this room in your save.':done(list)===list.length?`Every bundle is done, so ${gives}.`:`Dark shapes are missing. Finish every bundle and ${gives}.`;
    box.querySelector('.ways').innerHTML=NAMES.map(n=>{const l=bundles(n);return `<button data-room="${n}" aria-pressed="${n===room}">${n}${l?`<small>${l[0]&&l[0].plain?l.length+' bundles':done(l)===l.length?'Done':done(l)+' of '+l.length}</small>`:''}</button>`;}).join('');
  }
  // ---------- the card: what a bundle still needs, and where you have it ----------
  const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=v=>v.toLocaleString('en-US');
  const called=id=>{const f=window.FISH&&Fishing.FISH.find(f=>f.id===id),s=window.Workshop.made&&window.Workshop.made.stock[id];return SAYS[id]||kit.cropName(id)||f&&f.name||kit.names[id]||s&&s.name||(/^\d+$/.test(id)?'Item '+id:id.replace(/([a-z])([A-Z])/g,'$1 $2'));};
  function wants(b){
    const used={};
    return b.items.filter(q=>!q.given).map(q=>{
      const name=called(q.id),fine=FINE[q.quality]||'',ask=[q.n>1?num(q.n):'',fine].filter(Boolean).join(' '),key=q.id+'/'+q.quality;
      if(q.id==='-1')return`<span class="want"><span class="ask"><span>${num(q.n)}g</span></span>Pay it at the Vault.</span>`;
      const h=kit.have(q.id,q.quality)||{n:0,spots:[],sure:true},left=Math.max(0,h.n-(used[key]||0)),ok=left>=q.n&&h.sure;used[key]=(used[key]||0)+q.n; // two slots for the same thing need twice as many
      const at=kit.place(q.id,name),hint=kit.hints[q.id]||at&&at.what||'',rest=!h.sure&&h.n?`Load your save again to check for ${fine} ones.`:ok?`You have ${q.n>1?'enough':'it'}:`:left?`You have ${num(left)} of ${num(q.n)}${left<h.n?' left over':''}:`:used[key]>q.n&&h.n?'You have none to spare.':hint?hint+'.':b.plain?'':'You don’t have it yet.';
      const inside=left&&h.sure?`<span class="in">${h.spots.slice(0,3).map(s=>`<button data-chest="${s.chest}"><i style="background:${esc(s.color)}"></i>${esc(s.name)}${s.n>1?' ×'+num(s.n):''}</button>`).join('')}</span>`:'';
      const line=`<span>${esc(name)}</span><em>${ask}${at?' ›':''}</em>`;
      return`<span class="want${ok?' got':''}">${at?`<button class="ask" data-see="${esc(q.id)}">${line}</button>`:`<span class="ask">${line}</span>`}${rest}${inside}</span>`;
    });
  }
  function tell(b){
    const b_=b.b,given=b_.items.filter(q=>q.given),slots=given.length+b_.left,done=b_.left<=0,open_=b_.items.length-given.length,list=done?[]:wants(b_);
    kit.card(done?'#ffd54f':'#ffb59a',esc(b_.name),[],`${done||b_.plain&&room==='Vault'?'':`${open_>b_.left?`<b>Any ${b_.left} of these:</b>`:b_.plain?'<b>All of these:</b>':'<b>Still missing:</b>'}<span class="wants">${list.join('')}</span>`}${given.length?`<b>Given:</b> ${given.map(q=>esc(q.id==='-1'?num(q.n)+'g':called(q.id))).join(', ')}.`:''}${b_.plain?`Finish the whole ${esc(room)} and ${ROOMS[room].gives}.`:''}`,done?'Bundle done':b_.plain?room==='Vault'?'To pay':'Slots to fill':'Still to give',done?'':b_.plain?room==='Vault'?esc(b_.name):b_.left:`${b_.left} of ${slots}`);
  }
  document.getElementById('card').addEventListener('click',e=>{
    const b=open&&held&&e.target.closest('[data-see],[data-chest]');if(!b)return;
    if(b.dataset.chest)kit.chest(+b.dataset.chest);else{const at=kit.place(b.dataset.see,called(b.dataset.see));if(at)at.go();}
  });
  function release(){held=null;box.classList.remove('hooked');kit.stepBack();}
  function go(name){if(!ROOMS[name])return;held=null;box.classList.remove('hooked');room=name;build(name);panel();kit.stepBack();} // stepBack takes the camera to where the room is
  function pick(b){held=b;kit.pop(b.sign);const [X,Y]=corner(room);kit.closeUp(b.sign,new THREE.Vector3(X+b.x,Y+b.y+1.15,BAY.far),4.4,release);box.classList.add('hooked');tell(b);}
  const at=()=>{const [X,Y]=corner(room);return new THREE.Vector3(X,Y+2.5,-1.4);};
  Object.assign(API,{root,go,made,at,room:()=>room,bays:()=>made[room].bays,
    list:()=>NAMES.map(n=>[n,(bundles(n)||[]).map(b=>({name:b.name,left:b.left,plain:b.plain,items:b.items.filter(q=>q.id!=='-1').map(q=>called(q.id))}))]), // for search
    find(name,bundle){if(room!==name||held)go(name);const b=made[room].bays.find(b=>b.b.name===bundle);if(b)pick(b);},
    show(to){open=true;if(ROOMS[to])room=to;build(room);panel();box.hidden=false;lamps.forEach((l,k)=>l.position.set(at().x+(k*2-1)*4.2,at().y+0.9,-0.4));},hide(){open=false;held=null;box.classList.remove('hooked');box.hidden=true;},
    refresh(){const was=held;for(const n in made)build(n);panel();if(was){const b=made[room].bays.find(b=>b.b.name===was.b.name);if(b)pick(b);else release();}},isOpen:()=>open,
    step(t,dt){
      if(!open)return;const next=NAMES.find(n=>!made[n]);if(next)build(next); // the other rooms, one a frame
      if(!still.matches)time+=dt;const c=at(),k=still.matches?1:1-Math.exp(-dt*6);
      lamps.forEach((l,n)=>{l.position.x+=(c.x+(n*2-1)*4.2-l.position.x)*k;l.position.y+=(c.y+0.9-l.position.y)*k;l.intensity=4*(still.matches?1:0.95+0.05*Math.sin(time*8+n*2));});
    },
    tap(ray){ // where the finger meets the front of the shelves
      const [X,Y]=corner(room),f=(BAY.far+0.4-ray.origin.z)/ray.direction.z,x=ray.origin.x+ray.direction.x*f-X,y=ray.origin.y+ray.direction.y*f-Y,b=made[room].bays.find(b=>Math.abs(x-b.x)<1.33&&y>b.y-0.05&&y<b.y+2.5);
      if(b){if(b===held)release();else pick(b);return true;} // tap the same shelves again to step back
      const next=!held&&NAMES.find(n=>{const [a,c]=corner(n);return n!==room&&Math.abs(x+X-a)<WIDE/2&&y+Y>c-0.5&&y+Y<c+6;});if(next)go(next);return !!next;}});
  return API;
};
})();
