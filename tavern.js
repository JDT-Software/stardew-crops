// The inside of the tavern: the bar, the fire, the pool table and whoever is in tonight. It is our own tavern, not the one in the game.
// Like the people outside, they only tell you about the villagers, and what they say has to be true on the wiki.
(()=>{
const API=window.Tavern={isOpen:()=>false};
API.start=kit=>{
  const {THREE,still,phone,merge}=kit,piece=n=>kit.piece(n,'TAVERNS');
  const root=new THREE.Scene();root.background=new THREE.Color('#1c110b');
  const lamps=[[-4.4,-0.6],[0.8,-0.5],[4.6,0.5]].map(([x,z])=>{const l=new THREE.PointLight('#ffcf98',9,11,1.2);l.position.set(x,3.1,z);return l;}),sun=new THREE.DirectionalLight('#fff0dc',1.3);
  sun.position.set(-3,6,9);const blaze=new THREE.PointLight('#ff8a3a',12,7,1.3);blaze.position.set(-4.75,0.9,-2.3);root.add(blaze,new THREE.HemisphereLight('#fff1e0','#5a4436',1.45),sun,...lamps);
  const colours=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),shine=new THREE.MeshBasicMaterial({vertexColors:true});
  const people=[],busy=[],box=document.getElementById('inn');let open=false,time=0,built=false,puss=null;const tongues=[];
  // ---------- the furniture: name, x, y, z, size, turn ----------
  const FIRE=-4.75,READER=[-6.05,0,-0.75,1,0.75],GUEST=[-3.4,0,-0.75,1,-0.7],TABLE=[4.55,0,1.5,1,0.1],CUE=new THREE.Vector3(3.5,0.835,1.5);
  const BAR=1.075,things=[['barrellarge',4.75,0,-3.45,0.95,0.3],['kegdecorated',5.75,0,-2.2,0.8,-0.35],
    ['candletriple',3.1,BAR,-1.75,0.7,0.4],['platefoodA',2.25,BAR,-1.55,0.62,0.5],['platestack',-1.6,BAR,-1.75,0.55,0],['bottleAlabeledgreen',-1.05,BAR,-1.8,0.62,0],['bottleCbrown',2.75,BAR,-1.85,0.55,0],
    ['pictureframemedium',-3.05,2.6,-4.12,1.1,0],['pictureframesmallB',FIRE,3.2,-3.29,1.1,0],['pictureframelargeA',5.4,3.0,-4.12,1.15,0],
    ['armchairpillows',...READER],['bluearmchair',...GUEST],['rugovalA',FIRE,0,-0.15,1.35,0],['tablesmall',-6.55,0,-2.0,0.8,0.2],['lamptable',-6.55,0.8,-2.0,0.75,0],
    ['pool',...TABLE],['cueball',CUE.x,CUE.y,CUE.z,1,0]];
  const STOOLS=[-0.9,0.55,2.0,3.3],SEAT=0.66,shapes=['bottleAbrown','bottleBgreen','bottleCgreen','bottleAlabeledbrown','bottleAgreen','bottleCbrown','bottleBbrown','bottleAlabeledgreen'];
  for(const y of[1.95,2.85,3.75]){
    for(const x of[0.35,2.55])things.push(['shelflarge',x,y,-4.14,1.1,0]);
    for(let n=0;n<8;n++)things.push([shapes[(n*3+Math.round(y*2))%8],-0.4+n*0.53,y+0.11,-3.88,0.72,n*1.3]);
  }
  // the window behind the bar: blue sky by day, the sunset as it was painted, and dark once night falls
  const glass=[],DAY=['#8fc6ee','#b4daf3','#d9eef8'].map(c=>new THREE.Color(c)),NIGHT=['#0c1533','#111c40','#1a274e'].map(c=>new THREE.Color(c)),tint=new THREE.Color();let pane=null;
  function outside(night,dusk){for(const [n,was,row] of glass){tint.copy(DAY[row]).lerp(was,dusk).lerp(NIGHT[row],night);pane.setXYZ(n,tint.r,tint.g,tint.b);}if(pane)pane.needsUpdate=true;}
  function build(){
    built=true;if(!window.TAVERNS)return;
    const put=([n,x,y,z,k,turn,tall=k])=>piece(n).clone().scale(k,tall,k).rotateY(turn).translate(x,y,z);
    const all=[...['room','bar','lamps','art','hearth'].map(n=>piece(n).clone()),...things.map(put),...STOOLS.map((x,n)=>put(['stool',x,0,-0.45,1,n*0.8,SEAT/0.5]))];
    const light=piece('innglow').clone(),q=light.attributes.position,c=light.attributes.color;for(let n=0;n<q.count;n++)if(Math.abs(q.getX(n)+1.62)<0.7&&q.getZ(n)<-3.5){const was=new THREE.Color(c.getX(n),c.getY(n),c.getZ(n));glass.push([n,was,was.r>was.b?2:was.r>was.g*1.1?1:0]);}
    pane=c;root.add(new THREE.Mesh(merge(all),colours),new THREE.Mesh(light,shine));
    for(const [x,z,w,tall,n] of[[0,-3.7,1,0.95,0],[-0.28,-3.68,0.75,0.68,0],[0.29,-3.7,0.78,0.74,0],[-0.12,-3.58,0.66,0.62,1],[0.13,-3.57,0.6,0.54,1],[0,-3.5,0.42,0.36,2]]){const m=new THREE.Mesh(piece('flame'+n),shine);m.position.set(FIRE+x,0.26,z);m.scale.set(w,tall,w);m.userData={w,tall};tongues.push(m);root.add(m);}
    puss=new THREE.Mesh(piece('cat'),colours);puss.position.set(-4.55,0.13,0.55);puss.rotation.y=-0.25;puss.scale.setScalar(0.95);root.add(puss);all.forEach(g=>g.dispose()); // one mesh for the lot
  }
  const wear=(bone,name)=>{const m=new THREE.Mesh(piece(name),colours);bone.add(m);return m;},V=(...a)=>new THREE.Vector3(...a);
  const smooth=x=>x*x*(3-2*x),swell=(c,from,to,pace=1.5)=>smooth(Math.max(0,Math.min(1,(c-from)*pace,(to-c)*pace))); // up at one moment, down again at another
  const live=(p,f)=>busy.push({at:p.g.position.clone().setY(1.2),f});
  const ahead=(p,x,y,z)=>V(x,y,z).applyAxisAngle(V(0,1,0),p.g.rotation.y); // from their own left, up and front to the room's
  function sipper(p,cup,arm,long,pose){ // holds a drink, and has some now and then
    const {bring}=Folk.hands,B=p.bones,rest=V(),lips=V(),lift=ahead(p,-0.17,0.06,0.62);
    live(p,t=>{pose(t);arm();p.g.updateMatrixWorld(true);const s=swell(t%long,long-3.4,long-0.6);
      if(s>0){B.handslotr.getWorldPosition(rest);B.head.getWorldPosition(lips).add(lift);bring(p,'r',rest.lerp(lips,s));}cup.hold(-s*0.75);});
  }
  function barkeeper(){ // behind the bar, on the step
    const p=People.make({body:'Knight',head:'Knight',skin:'#74492f',hair:'#241a18',top:'#2f8a8b',trim:'#f1e6c8',belt:'#7a4a2b',pants:'#4a3b33',pin:'#e0b24a'});
    kit.standAt({name:'The barkeeper',line:'Gus runs the saloon in town. He’s behind the bar from noon to midnight.',knows:['Gus'],turn:-0.24,tilt:0.1,far:6.4,spot:V(1.35,1.9,-2.05),hat:0.05},p,1,[1.3,0.3,-2.44],0.02,people);
    root.add(p.g);const B=p.bones,{reach,level,bring}=Folk.hands,arm=reach(p),names=['upperarmr','lowerarmr','wristr','handr'],own=names.map(n=>B[n].quaternion.clone()),to=V();
    wear(B.head,'bandana');kit.dress(B.head,'stubbybeard','#241a18');const rag=level(B.handslotr,g=>wear(g,'rag'),0);p.play('Idle');p.mixer.setTime(0);names.forEach((n,i)=>own[i].copy(B[n].quaternion));
    live(p,t=>{ // wipes the bar for a while, then has a rest
      names.forEach((n,i)=>B[n].quaternion.copy(own[i]));p.mixer.setTime(t*0.8);names.forEach((n,i)=>own[i].copy(B[n].quaternion));
      const w=swell(t%11,2,9);if(w>0){arm();p.g.updateMatrixWorld(true);bring(p,'r',to.set(1.02+Math.cos(t*3.2)*0.17,BAR+0.09,-1.93+Math.sin(t*3.2)*0.07));names.forEach((n,i)=>B[n].quaternion.slerpQuaternions(own[i],B[n].quaternion.clone(),w));}
      p.g.updateMatrixWorld(true);rag.hold((1-w)*0.9);
    });
  }
  function regular(){ // on a stool, back against the bar
    const p=People.make({body:'Rogue',head:'Rogue',skin:'#e3ab86',hair:'#cfcac4',top:'#d99a34',collar:'#b5533c',belt:'#6b4024',straps:'#8a5a36',pants:'#5a4a3a',boots:'#4a3226',gloves:'#e3ab86'}),B=p.bones,turn=0.2,{reach,level}=Folk.hands;
    const arm=reach(p);p.play('Sit_Chair_Idle');p.mixer.setTime(0);p.g.updateMatrixWorld(true);const y=SEAT-(B.hips.getWorldPosition(V()).y-0.2);
    kit.standAt({name:'The regular',line:'Pam’s in the town saloon every evening. Emily works there, and lives with Haley.',knows:['Pam','Emily','Haley'],turn:0.05,tilt:0.12,far:6.2,spot:V(-0.7,1.7,-0.4),hat:0.05},p,1,[-0.9,y,-0.45],(0.02-y),people);
    p.g.rotation.y=turn;root.add(p.g);wear(B.head,'flatcap');const cup=level(B.handslotr,g=>wear(g,'tankard'),turn);
    sipper(p,cup,arm,9,t=>p.mixer.setTime(t*0.7%3.6));
  }
  const sit=(p,[x,,z,,turn],high,deep)=>{p.play('Sit_Chair_Idle');p.mixer.setTime(0);p.g.updateMatrixWorld(true);p.g.rotation.y=turn;return[x+Math.sin(turn)*deep,high-(p.bones.hips.getWorldPosition(V()).y-0.2),z+Math.cos(turn)*deep];}; // into an armchair
  function reader(){ // by the fire with a book
    const p=People.make({body:'Barbarian',head:'Knight',skin:'#edbd9b',hair:'#8f8a86',top:'#e9dfc8',trim:'#c23a35',belt:'#6b4024',pants:'#5b6f8f',boots:'#6b4024'}),B=p.bones,arm=Folk.hands.reach(p),turn=READER[4],at=sit(p,READER,0.52,0.52);
    kit.standAt({name:'The reader by the fire',line:'Shane lives at Marnie’s Ranch, and spends most evenings in the saloon.',knows:['Shane'],turn:0.2,tilt:0.14,far:6,spot:V(-5.4,1.5,-0.5),hat:0.2},p,1,at,-9,people);
    root.add(p.g);wear(B.head,'bobble');kit.dress(B.head,'walrus','#8f8a86');wear(B.head,'glasses');const book=Folk.hands.level(B.handslotr,g=>wear(g,'novel'),turn);
    p.play('Sit_Chair_Idle');const nod=Folk.hands.extra(p,B.head);
    live(p,t=>{nod(t*0.6%3.6,'X',0.16);B.head.rotateY(Math.sin(t*0.9)*0.07);arm();p.g.updateMatrixWorld(true);book.hold(0.45);}); // eyes along the lines
  }
  function guest(){ // in the other armchair, warming up
    const p=People.make({body:'Mage',head:'Rogue',skin:'#8f5a3c',hair:'#2b1f1b',top:'#d9705a',trim:'#f3ead6',belt:'#6b4a33',book:'#6b4a33',pants:'#6a7f4f',boots:'#7a4a2b',tie:'#f3ead6'}),B=p.bones,arm=Folk.hands.reach(p),turn=GUEST[4],at=sit(p,GUEST,0.52,0.52);
    kit.standAt({name:'The straw hat by the fire',line:'Abigail lives at Pierre’s store, and loves a good pumpkin.',knows:['Abigail'],turn:-0.2,tilt:0.14,far:6,spot:V(-3.7,1.5,-0.5),hat:0.1},p,1,at,-9,people);
    root.add(p.g);wear(B.head,'shadehat');const cup=Folk.hands.level(B.handslotr,g=>wear(g,'tankard'),turn);
    sipper(p,cup,arm,13,t=>p.mixer.setTime(t*0.65%3.6));
  }
  function shooter(){ // lining up a shot at the near end of the table
    const p=People.make({body:'Rogue',head:'Knight',skin:'#c58a62',hair:'#d8d2c6',top:'#3f6fa8',collar:'#f3ead6',belt:'#3a2a24',straps:'#3a2a24',pants:'#4a4038',boots:'#8a4a32',gloves:'#c58a62'}),B=p.bones,turn=1.02;
    kit.standAt({name:'The pool player taking a shot',line:'Sam plays pool in the town saloon on weekends, and guitar at home.',knows:['Sam'],turn:0,tilt:0.16,far:6.2,spot:V(2.9,1.5,1.2),hat:0.05},p,1,[CUE.x-1.36,0,CUE.z-0.42],0.02,people);
    p.g.rotation.y=turn;root.add(p.g);wear(B.head,'visor');kit.dress(B.head,'handlebar','#d8d2c6');const arm=Folk.hands.reach(p),both=Folk.hands.reach(p,['upperarml','lowerarml','wristl','handl']);p.play('2H_Ranged_Aiming');p.mixer.setTime(0.8);p.g.updateMatrixWorld(true);
    const stick=wear(root,'cue'),hand=B.handslotr.getWorldPosition(V()),way=CUE.clone().sub(hand).normalize(),to=V(),look=Folk.hands.extra(p,B.head);stick.quaternion.setFromUnitVectors(V(0,1,0),way);
    live(p,t=>{ // a few slow strokes, never quite touching the ball, then another look
      const c=t%10,back=0.05+swell(c,1,7,1)*0.13*(1-Math.cos(c*2.4))/2;look(0.8,'Y',swell(c,7.4,9.6)*0.35);arm();both();p.g.updateMatrixWorld(true);
      Folk.hands.bring(p,'r',to.copy(hand).addScaledVector(way,-back));stick.position.copy(CUE).addScaledVector(way,-1.16-back);
    });
  }
  function waiting(){ // leaning on a cue behind the table
    const p=People.make({body:'Knight',head:'Barbarian',skin:'#e0a884',hair:'#a8582c',top:'#7a3f4f',trim:'#f1e6c8',belt:'#5a3a26',pants:'#3f4a5f',pin:'#e0b24a'}),B=p.bones,turn=-0.35,arm=Folk.hands.reach(p);
    kit.standAt({name:'The pool player waiting',line:'Sebastian’s mostly down in the basement, on the computer.',knows:['Sebastian'],turn:-0.12,tilt:0.16,far:6.2,spot:V(5.3,1.6,0.2),hat:0},p,1,[5.6,0,-0.2],0.02,people);
    p.g.rotation.y=turn;root.add(p.g);const stick=Folk.hands.level(B.handslotr,g=>wear(g,'cue'),turn);p.play('Idle');const look=Folk.hands.extra(p,B.head);
    live(p,t=>{look(t*0.75%1.06,'Y',Math.sin(t*0.5)*0.3-0.1);arm();p.g.updateMatrixWorld(true);stick.hold(0,0.02);}); // from the ball to the shot and back
  }
  const LATE=[0,1.3,2.6,4.2,0.5,3.7]; // everyone starts at a moment of their own
  let coming=null;
  const come=()=>coming||(coming=kit.people().then(()=>{if(window.PEOPLE&&window.Folk&&window.TAVERNS){barkeeper();regular();reader();guest();shooter();waiting();busy.forEach(({f},n)=>f(LATE[n]));}}).catch(()=>{}));
  // where you can look: the middle of it, and how much room it needs to each side and up. A phone is too narrow for the whole room
  const SPOTS={room:['Whole room',0,2.15,-1.5,6.9,2.75],bar:['The bar',0.35,2.15,-1.5,2.7,2.6],fire:['The fire',-4.7,1.85,-1,2.5,2.4],pool:['The pool table',4.25,1.7,0.6,2.6,2.3]},narrow=()=>innerWidth<=620;
  let spot='room';const here=()=>SPOTS[spot==='room'&&narrow()?'bar':spot],ways=box.querySelector('.ways');
  const mark=()=>{for(const b of ways.children)b.setAttribute('aria-pressed',SPOTS[b.dataset.spot]===here());};
  ways.innerHTML=Object.entries(SPOTS).map(([k,[name]])=>`<button data-spot="${k}">${name}</button>`).join('');
  ways.addEventListener('click',e=>{const b=e.target.closest('button');if(b){spot=b.dataset.spot;mark();kit.stepBack();}}); // stepBack takes the camera there
  // whose knower sits where, so you can be taken there before anyone has loaded
  const WHERE={Gus:'bar',Emily:'bar',Pam:'bar',Haley:'bar',Shane:'fire',Abigail:'fire',Sam:'pool',Sebastian:'pool'};
  Object.assign(API,{root,people,WHERE,ready:()=>come(),look(to){spot=narrow()?to:'room';mark();},at:()=>V(...here().slice(1,4)),
    far:(tall,wide,cover)=>2.6+Math.max(here()[5]/tall/(1-cover),here()[4]/wide),
    show(night=0,dusk=0){open=true;spot='room';mark();if(!built)build();outside(night,dusk);come();box.hidden=false;},hide(){open=false;box.classList.remove('hooked');box.hidden=true;},isOpen:()=>open,
    step(t,dt){
      if(!open)return;box.classList.toggle('hooked',kit.talking());if(still.matches)return;
      time+=dt;if(busy.length){const seen=Folk.hands.sees(kit.camera);busy.forEach(({at,f},n)=>{if(seen(at,1.6))f(time+LATE[n]);});}
      tongues.forEach((m,n)=>{const {w,tall}=m.userData,k=0.86+0.17*Math.sin(time*8+n*2.1)+0.1*Math.sin(time*15+n*5);m.scale.set(w*(1.12-k*0.12),tall*k,w);m.rotation.z=Math.sin(time*5+n*1.7)*0.08;});
      blaze.intensity=12*(0.88+0.09*Math.sin(time*10)+0.06*Math.sin(time*21));if(puss)puss.scale.y=0.95*(1+0.025*Math.sin(time*1.7));lamps.forEach((l,n)=>l.intensity=9*(0.97+0.03*Math.sin(time*5+n*2)));
    },
    tap(ray){const hit=ray.intersectObjects([...people,...kit.treats()])[0];if(hit)kit.meet(hit.object.userData.folk,hit.object.userData.name);return !!hit;}});
  return API;
};
})();
