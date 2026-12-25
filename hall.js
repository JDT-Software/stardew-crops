// The inside of the Community Center: a cut-open room where every bundle has its own shelves.
// What you have given stands there in colour, and what could still go there is a dark shape.
(()=>{
const ROOMS={Pantry:{model:'pantry',gives:'the greenhouse is repaired'}};
// goods with a model of their own, by item number. Crops use the ones from the fields, and anything else is a parcel
const GOODS={174:'egg',176:'egg',180:'brownegg',182:'brownegg',442:'duckegg',184:'milk',186:'milk',436:'goatmilk',438:'goatmilk',440:'wool',428:'cloth',432:'oil',424:'cheese',426:'goatcheese',340:'honey',344:'jelly',613:'apple',634:'apricot',635:'orange',636:'peach',637:'pomegranate',638:'cherry'};
const API=window.Hall={ROOMS,isOpen:()=>false};

API.start=kit=>{
  const {THREE,still,phone,piece,merge}=kit;
  const root=new THREE.Scene();root.background=new THREE.Color('#2b1c14');
  const sky=new THREE.HemisphereLight('#fff3e2','#5a463c',1.7),sun=new THREE.DirectionalLight('#fff0d8',1.5),lamps=[-1,1].map(s=>{const l=new THREE.PointLight('#ffc37a',4,9,1.3);l.position.set(s*4.2,3.4,-0.4);return l;});
  sun.position.set(3,6,9);root.add(sky,sun,...lamps);
  const colours=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),shadow=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,color:'#43322a'}),shine=new THREE.MeshBasicMaterial({vertexColors:true});
  const BAY={w:2.5,far:-2.86,shelf:[0.93,0.1],high:0.68},ACROSS=[-2.72,0,2.72],UP=[2.85,0.12];
  let open=false,time=0,room='Pantry',held=null,bays=[],built='',things=[];
  const add=(g,m)=>{const o=new THREE.Mesh(g,m);root.add(o);return o;};
  const bundles=()=>{const s=kit.save(),r=s&&s.rooms&&s.rooms[room];return r&&r.bundles||null;};
  function good(id){const crop=kit.crop(id);return crop?piece(crop,'CROPS'):piece(GOODS[id]||'parcel','HALLS');}
  function fit(id,x,y,w){ // the item, sized to its place and standing on the shelf
    const g=good(id).clone();g.computeBoundingBox();const b=g.boundingBox,k=Math.min(w/(b.max.x-b.min.x),BAY.high/(b.max.y-b.min.y),0.6/(b.max.z-b.min.z));
    return g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2).scale(k,k,k).translate(x,y,BAY.far+0.05);
  }
  function build(){
    const list=(bundles()||[]).slice(0,6),key=JSON.stringify([room,list]);if(key===built)return;built=key;
    for(const o of things){root.remove(o);if(o.userData.own)o.geometry.dispose();}for(const b of bays)kit.unsign(b.sign);things=[];bays=[];
    things.push(add(piece(ROOMS[room].model,'HALLS'),colours),add(piece(ROOMS[room].model+'glow','HALLS'),shine));
    const shelves=[],given=[],missing=[];
    for(let n=0;n<6;n++){
      const x=ACROSS[n%3],y=UP[n/3|0],b=list[n];shelves.push(piece('bay','HALLS').clone().translate(x,y,BAY.far));if(!b)continue;
      const done=b.left<=0,show=done?b.items.filter(q=>q.given):b.items,rows=show.length>3?2:1,each=Math.ceil(show.length/rows);
      show.forEach((q,k)=>{const row=rows===1?1:k/each|0,many=row&&rows>1?show.length-each:each,wide=(BAY.w-0.3)/Math.max(many,2),at=x+(k%each-(many-1)/2)*wide;(q.given?given:missing).push(fit(q.id,at,y+BAY.shelf[row],Math.min(0.72,wide*0.86)));});
      const sign=kit.solidSign(b.name+'\n',done?2:1,{gold:done?'Done':b.left+' left',unit:0.0145,fit:2.35,far:1,slim:true,to:root});
      Object.assign(sign.userData,{face:0,base:y+1.86,see:()=>open?1:0});sign.position.set(x,y+1.86,BAY.far+0.42);bays.push({n,b,x,y,sign});
    }
    for(const [l,m] of[[shelves,colours],[given,colours],[missing,shadow]])if(l.length){const o=add(merge(l),m);o.userData.own=true;things.push(o);l.forEach(g=>g.dispose());}
  }
  const box=document.getElementById('rooms');
  function panel(){
    const list=bundles(),save=kit.save(),done=list?list.filter(b=>b.left<=0).length:0,gives=ROOMS[room].gives;
    box.innerHTML='<div class="room"><b></b><span></span></div>';box.querySelector('b').textContent=room+(list?`: ${done} of ${list.length} done`:'');
    box.querySelector('span').textContent=!save?'Open Crafting and plug in your save to see what is still missing.':!save.rooms?'Load your save again to see what is still missing.':!list?'There are no bundles for this room in your save.':done===list.length?`Every bundle is done, so ${gives}.`:`Dark shapes are still missing. Finish every bundle and ${gives}.`;
  }
  const release=()=>{held=null;kit.stepBack();};
  function pick(b){held=b;kit.pop(b.sign);kit.closeUp(b.sign,new THREE.Vector3(b.x,b.y+1.15,BAY.far),4.4,release);}
  Object.assign(API,{root,bays:()=>bays,build,at:()=>new THREE.Vector3(0,2.5,-1.4),
    show(){open=true;build();panel();box.hidden=false;},hide(){open=false;held=null;box.hidden=true;},refresh(){build();panel();},isOpen:()=>open,
    step(t,dt){if(!open||still.matches)return;time+=dt;lamps.forEach((l,k)=>l.intensity=4*(0.95+0.05*Math.sin(time*8+k*2)));},
    tap(ray){ // where the finger meets the front of the shelves
      const f=(BAY.far+0.4-ray.origin.z)/ray.direction.z,x=ray.origin.x+ray.direction.x*f,y=ray.origin.y+ray.direction.y*f,b=bays.find(b=>Math.abs(x-b.x)<1.33&&y>b.y-0.05&&y<b.y+2.5);
      if(!b||b===held)return !!b;pick(b);return true;}});
  return API;
};
})();
