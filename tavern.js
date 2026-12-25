// The inside of the tavern: the room, the bar and whoever is in tonight. It is our own tavern, not the one in the game.
// Like the people outside, they only tell you about the villagers, and what they say has to be true on the wiki.
(()=>{
const API=window.Tavern={isOpen:()=>false};
API.start=kit=>{
  const {THREE,still,phone,merge}=kit,piece=n=>kit.piece(n,'TAVERNS');
  const root=new THREE.Scene();root.background=new THREE.Color('#1c110b');
  const lamps=[[-4.4,-0.6],[0.8,-0.5],[4.6,0.5]].map(([x,z])=>{const l=new THREE.PointLight('#ffcf98',9,11,1.2);l.position.set(x,3.1,z);return l;}),sun=new THREE.DirectionalLight('#fff0dc',1.3);
  sun.position.set(-3,6,9);root.add(new THREE.HemisphereLight('#fff1e0','#5a4436',1.45),sun,...lamps);
  const colours=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),shine=new THREE.MeshBasicMaterial({vertexColors:true});
  const people=[],busy=[],box=document.getElementById('inn');let open=false,time=0,built=false,called=false;
  // ---------- the furniture: name, x, y, z, size, turn ----------
  const BAR=1.075,things=[['barrellarge',6.1,0,-3.2,1,0.3],['kegdecorated',5.5,0,-1.5,0.82,-0.5],['barrelsmallstack',-6.1,0,1.9,0.9,1.3],
    ['candletriple',3.1,BAR,-1.75,0.7,0.4],['platefoodA',2.25,BAR,-1.55,0.62,0.5],['platestack',-1.6,BAR,-1.75,0.55,0],['bottleAlabeledgreen',-1.05,BAR,-1.8,0.62,0],['bottleCbrown',2.75,BAR,-1.85,0.55,0],
    ['pictureframemedium',-3.4,2.6,-4.12,1.1,0],['pictureframesmallB',-5.75,3.0,-4.12,1.1,0],['pictureframelargeA',5.4,3.0,-4.12,1.15,0]];
  const STOOLS=[-0.9,0.55,2.0,3.3],SEAT=0.66,shapes=['bottleAbrown','bottleBgreen','bottleCgreen','bottleAlabeledbrown','bottleAgreen','bottleCbrown','bottleBbrown','bottleAlabeledgreen'];
  for(const y of[1.95,2.85,3.75]){
    for(const x of[0.35,2.55])things.push(['shelflarge',x,y,-4.14,1.1,0]);
    for(let n=0;n<8;n++)things.push([shapes[(n*3+Math.round(y*2))%8],-0.4+n*0.53,y+0.11,-3.88,0.72,n*1.3]);
  }
  function build(){
    built=true;if(!window.TAVERNS)return;
    const put=([n,x,y,z,k,turn,tall=k])=>piece(n).clone().scale(k,tall,k).rotateY(turn).translate(x,y,z);
    const all=[...['room','bar','lamps','art'].map(n=>piece(n).clone()),...things.map(put),...STOOLS.map((x,n)=>put(['stool',x,0,-0.45,1,n*0.8,SEAT/0.5]))];
    root.add(new THREE.Mesh(merge(all),colours),new THREE.Mesh(piece('innglow'),shine));all.forEach(g=>g.dispose()); // one mesh for the lot
  }
  const wear=(bone,name)=>{const m=new THREE.Mesh(piece(name),colours);bone.add(m);return m;},V=(...a)=>new THREE.Vector3(...a);
  function barkeeper(){ // behind the bar, on the step
    const p=People.make({body:'Knight',head:'Rogue',skin:'#74492f',hair:'#241a18',top:'#2f8a8b',trim:'#f1e6c8',belt:'#7a4a2b',pants:'#4a3b33',pin:'#e0b24a'});
    kit.standAt({name:'The barkeeper',line:'Gus runs the saloon in town. Emily works there most evenings.',knows:['Gus','Emily'],turn:0.1,tilt:0.1,far:6.4,spot:V(1.35,1.9,-2.2),hat:0.05},p,1,[1.3,0.3,-2.75],0.02,people);
    root.add(p.g);wear(p.bones.head,'bandana');p.play('Idle');busy.push(t=>p.mixer.setTime(t*0.8));
  }
  function regular(){ // on a stool, back against the bar
    const p=People.make({body:'Rogue',head:'Barbarian',skin:'#e3ab86',hair:'#ece7dc',top:'#d99a34',collar:'#b5533c',belt:'#6b4024',straps:'#8a5a36',pants:'#5a4a3a',boots:'#4a3226',gloves:'#e3ab86'}),B=p.bones,turn=0.2,{reach,level}=Folk.hands;
    const arm=reach(p);p.play('Sit_Chair_Idle');p.mixer.setTime(0);p.g.updateMatrixWorld(true);const y=SEAT-(B.hips.getWorldPosition(V()).y-0.2);
    kit.standAt({name:'The regular',line:'Pam’s in the town saloon every evening.',knows:['Pam'],turn:0.05,tilt:0.12,far:6.2,spot:V(-0.7,1.7,-0.4),hat:0.05},p,1,[-0.9,y,-0.45],(0.02-y),people);
    p.g.rotation.y=turn;root.add(p.g);wear(B.head,'flatcap');const cup=level(B.handslotr,g=>wear(g,'tankard'),turn);
    busy.push(t=>{p.mixer.setTime(t*0.7%3.6);arm();p.g.updateMatrixWorld(true);cup.hold();});
  }
  const come=()=>{if(called)return;called=true;kit.people().then(()=>{if(window.PEOPLE&&window.Folk&&window.TAVERNS){barkeeper();regular();busy.forEach((f,n)=>f(n*1.7));}}).catch(()=>{});};
  // on a phone the bar fills the screen, and a computer sees the whole room
  Object.assign(API,{root,people,at:()=>V(phone||innerWidth<=620?0.35:0,2.15,-1.5),
    far:(tall,wide,cover)=>2.6+Math.max(2.75/tall/(1-cover),(innerWidth<=620?2.7:6.9)/wide),
    show(){open=true;if(!built)build();come();box.hidden=false;},hide(){open=false;box.classList.remove('hooked');box.hidden=true;},isOpen:()=>open,
    step(t,dt){
      if(!open)return;box.classList.toggle('hooked',kit.talking());if(still.matches)return;
      time+=dt;busy.forEach((f,n)=>f(time+n*1.7));lamps.forEach((l,n)=>l.intensity=9*(0.97+0.03*Math.sin(time*5+n*2)));
    },
    tap(ray){const hit=ray.intersectObjects(people)[0];if(hit)kit.meet(hit.object.userData.folk);return !!hit;}});
  return API;
};
})();
