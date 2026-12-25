// Who is out on the map, what they do and what they say. The smith is in index.html, with the rest of the forge.
// They are our own people, never the villagers: they only tell you about them, and what they say has to be true on the wiki.
(()=>{
let k=null;const busy=[]; // what each of them does, every frame you are near enough to see it
const V=(...a)=>new k.THREE.Vector3(...a);
const near=(at,far,step)=>busy.push({at,far,step});
function fisher(){ // sits on the edge of the jetty with a rod
  const {THREE,scene,LAKE,G}=k,p=People.make({body:'Rogue',head:'Rogue_Hooded',skin:'#c98f66',hair:'#2c211d',top:'#f2c230',collar:'#f7cf45',belt:'#c23b3b',straps:'#d9a82a',pants:'#3f5d7c',boots:'#c23b3b',gloves:'#c98f66'}),B=p.bones,size=1.35;
  const at=[LAKE.x-0.42,0,LAKE.z+LAKE.d-3.3],turn=-Math.PI/2-0.15,arms=Object.keys(B).filter(n=>/arm|wrist|hand/.test(n));
  p.play('2H_Ranged_Aiming');p.mixer.setTime(0.8);const hold=arms.map(n=>B[n].quaternion.clone()); // the arms come from another animation
  p.play('Sit_Chair_Idle');p.mixer.setTime(0);p.g.updateMatrixWorld(true);
  at[1]=G+0.48+0.16-(B.hips.getWorldPosition(V()).y-0.2)*size; // sitting on the planks
  k.standAt({name:'The fisher',line:'Need bait? Willy has the shop on the beach. Elliott lives out there too.',knows:['Willy','Elliott'],turn:-0.5,tilt:0.18,far:7.2,spot:V(at[0]-1.1,G+1.7,at[2]-0.2)},p,size,at,(G+0.5-at[1])/size);
  p.g.rotation.y=turn;scene.add(p.g);
  const pose=()=>arms.forEach((n,i)=>B[n].quaternion.copy(hold[i]));pose();p.g.updateMatrixWorld(true);
  const ahead=V(Math.sin(turn),0,Math.cos(turn)),rod=k.wear(scene,'rod');rod.position.copy(B.handslotr.getWorldPosition(V()));
  rod.quaternion.setFromUnitVectors(V(0,1,0),ahead.clone().multiplyScalar(0.84).setY(0.55).normalize());B.handslotr.attach(rod);
  const cork=k.wear(scene,'bobber'),line=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,1,4).translate(0,0.5,0),new THREE.MeshBasicMaterial({color:'#f4f1e6'}));scene.add(line);
  const tip=V(),end=V(),up=V(0,1,0),rest=rod.localToWorld(V(0,3.7,0)).addScaledVector(ahead,0.35);
  const step=t=>{ // the float rides the water, and now and then something has a nibble
    p.mixer.setTime(t*0.7);pose();p.g.updateMatrixWorld(true);
    const n=t%9,dip=n>7&&n<8.2?Math.abs(Math.sin((n-7)*Math.PI/0.4))*0.12:0;cork.position.set(rest.x+Math.sin(t*0.7)*0.04,k.G+0.2+Math.sin(t*1.7)*0.03-dip,rest.z+Math.cos(t*0.6)*0.04);cork.rotation.z=Math.sin(t*1.3)*0.12;
    rod.localToWorld(tip.set(0,3.7,0));end.copy(cork.position).setY(cork.position.y+0.24);line.position.copy(end);tip.sub(end);line.scale.y=tip.length();line.quaternion.setFromUnitVectors(up,tip.normalize());
  };
  step(0);near(p.g.position,70,step);
}
function collector(){ // picks shells off the far bank and puts them in a pail
  const {THREE,scene,LAKE,G}=k,p=People.make({body:'Mage',head:'Rogue',skin:'#7a4a30',hair:'#241a18',top:'#e8795a',trim:'#f6ead2',belt:'#3f8f8b',book:'#3f8f8b',pants:'#f0dcae',boots:'#c08a56',tie:'#f6ead2'}),B=p.bones,size=1.35;
  const [x,z]=LAKE.shells,y=Math.max(G+0.1,k.landY(x,z)),turn=-0.25;
  k.standAt({name:'The shell collector',line:'Alex is on the beach on summer mornings. Leo lives out on Ginger Island.',knows:['Alex','Leo'],turn:-0.12,tilt:0.2,far:6.6,spot:V(x+0.2,y+1.7,z),hat:0.25},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'sunhat');
  const pail=k.wear(B.handslotl,'pail'),inHand=k.wear(B.handslotr,'shell'),q=new THREE.Quaternion(),stand=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,turn,0));inHand.scale.setScalar(0.9);inHand.visible=false;
  const hang=()=>{p.g.updateMatrixWorld(true);B.handslotl.getWorldQuaternion(q);pail.quaternion.copy(q.invert()).multiply(stand);}; // it always hangs straight down
  const bend=p.clip('PickUp'),idle=p.clip('Idle'),LONG=bend.getClip().duration;
  // where the hand is at its lowest is where the shell lies
  bend.play();let low=9;const spot=V(),h=V();for(let f=0;f<=LONG;f+=1/30){p.mixer.setTime(f);p.g.updateMatrixWorld(true);B.handslotr.getWorldPosition(h);if(h.y<low){low=h.y;spot.copy(h);p.grab=f;}}
  const shell=k.wear(scene,'shell');shell.scale.setScalar(size);shell.position.set(spot.x,k.landY(spot.x,spot.z)+0.02,spot.z);shell.position.y=Math.max(shell.position.y,G+0.12);
  [[-0.95,0.1,1],[1.25,-0.1,0],[-1.7,-0.3,0],[0.9,0.35,1]].forEach(([a,b,n],i)=>{const m=k.wear(scene,n?'shell2':'shell');m.scale.setScalar(size*(0.85+i*0.08));m.position.set(x+a,Math.max(G+0.12,k.landY(x+a,z+b)+0.02),z+b);m.rotation.y=i*2.1;});
  p.mixer.stopAllAction();idle.play();bend.play();
  const step=t=>{
    const c=t%8,on=c<LONG?Math.min(1,c*5,(LONG-c)*5):0;idle.time=t%idle.getClip().duration;bend.time=Math.min(c,LONG-0.001);idle.setEffectiveWeight(1-on);bend.setEffectiveWeight(on);p.mixer.update(0);
    inHand.visible=c>=p.grab&&c<LONG+0.6;const back=c<p.grab?1:Math.max(0,Math.min(1,(c-6)*2));shell.visible=back>0;shell.scale.setScalar(size*Math.max(0.01,back));hang();
  };
  step(5);near(p.g.position,70,step);
}
const smooth=x=>x*x*(3-2*x);
// a small turn of one bone on top of its animation. The mixer leaves a bone alone when its pose hasn't changed, so the last turn is undone first or they would pile up
function extra(p,bone){const own=bone.quaternion.clone();return(f,axis,turn)=>{bone.quaternion.copy(own);p.mixer.setTime(f);own.copy(bone.quaternion);bone['rotate'+axis](turn);};}
function miner(){ // by the campfire at the mine, holding up a lantern
  const {THREE,scene,G}=k,p=People.make({body:'Rogue',head:'Knight',skin:'#d8a077',hair:'#4a2a1a',top:'#5b6f8f',collar:'#c9553f',belt:'#4a3226',straps:'#4a3226',pants:'#5a4632',boots:'#33302e',gloves:'#8a5a36'}),B=p.bones,size=1.35;
  const x=-12.5,z=-35.7,y=k.landY(x,z),turn=0.35,arm=['upperarmr','lowerarmr','wristr','handr'];
  p.play('2H_Ranged_Aiming');p.mixer.setTime(0.8);const hold=arm.map(n=>B[n].quaternion.clone());p.play('Idle');
  k.standAt({name:'The miner',line:'Linus camps just west of the Mines. The Dwarf is inside, behind a rock.',knows:['Linus','Dwarf'],turn:0.62,tilt:0.16,far:6.6,spot:V(x+0.2,y+1.7,z),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'helmet');
  const lamp=new THREE.Group(),q=new THREE.Quaternion(),e=new THREE.Euler();B.handslotr.add(lamp);k.wear(lamp,'lantern');k.wear(lamp,'glow').material=new THREE.MeshBasicMaterial({vertexColors:true});
  const step=t=>{p.mixer.setTime(t*0.8);arm.forEach((n,i)=>B[n].quaternion.copy(hold[i]));B.upperarmr.rotateX(Math.sin(t*0.9)*0.05);p.g.updateMatrixWorld(true);
    B.handslotr.getWorldQuaternion(q).invert();lamp.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(e.set(Math.sin(t*1.8)*0.09,turn,Math.sin(t*1.3+1)*0.07)));};
  step(0);near(p.g.position,70,step);
}
function carpenter(){ // saws through a plank, takes a breather, and starts again
  const {scene}=k,p=People.make({body:'Mage',head:'Barbarian',skin:'#e0a884',hair:'#8f7a68',top:'#4f7a4a',trim:'#e9dfc4',belt:'#8a5a36',book:'#8a5a36',pants:'#46587a',boots:'#5a3a26',tie:'#e9dfc4'}),B=p.bones,size=1.35;
  const x=-21.8,z=-35.2,y=k.landY(x,z),turn=0.75;
  k.standAt({name:'The carpenter',line:'Robin runs the carpenter’s shop. Demetrius and Maru have a lab there.',knows:['Robin','Demetrius','Maru'],turn:0.42,tilt:0.22,far:7,spot:V(x+0.5,y+1.5,z+0.5),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'cap');k.wear(B.handslotr,'saw');k.wear(p.g,'trestle').castShadow=true;p.play('1H_Melee_Attack_Stab');const pose=extra(p,B.head);
  const step=t=>{const c=t%7,go=c<5.2?smooth(Math.min(1,c*2,(5.2-c)*2)):0;pose((13.5+go*1.7*Math.sin(c*6.2))/30,'Y',(1-go)*Math.sin((c-5.2)*1.7)*0.35);}; // these frames move the hand level, to and fro
  step(0);near(p.g.position,70,step);
}
function farmhand(){ // forks hay off a stack
  const {scene}=k,p=People.make({body:'Rogue',head:'Rogue',skin:'#e3b08a',hair:'#2f2622',top:'#c9503f',collar:'#f1dfb8',belt:'#6b4024',straps:'#4a6a94',pants:'#4a6a94',boots:'#7a4a2b',gloves:'#d9b27c'}),B=p.bones,size=1.35;
  const x=-31.5,z=10,y=k.landY(x,z),turn=0.1;
  k.standAt({name:'The farmhand',line:'Marnie runs the ranch, and Jas lives there too. Vincent lives in town.',knows:['Marnie','Jas','Vincent'],turn:0.95,tilt:0.2,far:7.2,spot:V(x,y+1.6,z+0.7),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'straw');k.wear(B.handslotr,'fork');const load=k.wear(B.handslotr,'forkful'),pile=k.wear(p.g,'stack');pile.castShadow=true;pile.position.set(-0.25,0,2.15);
  p.play('2H_Melee_Attack_Stab');const LONG=1.6,pose=extra(p,B.spine);
  const step=t=>{const c=t%5,f=Math.min(LONG-0.001,c*0.8);pose(f,'X',f>=LONG-0.01?Math.sin((c-2)*2)*0.03:0);const on=f>0.6?Math.max(0,Math.min(1,(4.9-c)*4)):0;load.visible=on>0;load.scale.setScalar(Math.max(0.01,on));}; // in, and out again with a forkful
  step(3);near(p.g.position,70,step);
}
window.Folk={
  arrive(kit){k=kit;fisher();collector();miner();carpenter();farmhand();kit.shade();},
  step(t,camera,still){if(!still)for(const b of busy)if(camera.position.distanceTo(b.at)<b.far)b.step(t/1000);}
};
})();
