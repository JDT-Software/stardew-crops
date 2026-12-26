// Who is out on the map, what they do and what they say. The smith is in index.html, with the rest of the forge.
// They are our own people, never the villagers: they only tell you about them, and what they say has to be true on the wiki.
(()=>{
let k=null;const busy=[]; // what each of them does, every frame you are near enough to see it
const V=(...a)=>new k.THREE.Vector3(...a);
const near=(at,far,step)=>busy.push({at,far,step});
const roomy=hat=>{hat.scale.set(1.08,1.22,1.08);hat.position.y=-0.13;return hat;}; // for the tallest head, or the hair comes through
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
function gather(p,size,turn,into,thing,floor,late){ // bends down for something every few seconds and puts it in what they carry
  const {THREE,scene}=k,B=p.bones,bag=k.wear(B.handslotl,into),inHand=k.wear(B.handslotr,thing),q=new THREE.Quaternion(),stand=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,turn,0));inHand.scale.setScalar(0.9);inHand.visible=false;
  const hang=()=>{p.g.updateMatrixWorld(true);B.handslotl.getWorldQuaternion(q);bag.quaternion.copy(q.invert()).multiply(stand);}; // it always hangs straight down
  const bend=p.clip('PickUp'),idle=p.clip('Idle'),LONG=bend.getClip().duration,spot=V(),h=V();let low=9,grab=0;
  bend.play();for(let f=0;f<=LONG;f+=1/30){p.mixer.setTime(f);p.g.updateMatrixWorld(true);B.handslotr.getWorldPosition(h);if(h.y<low){low=h.y;spot.copy(h);grab=f;}} // it lies where the hand is at its lowest
  const lying=k.wear(scene,thing);lying.position.set(spot.x,Math.max(k.landY(spot.x,spot.z)+0.02,floor),spot.z);
  p.mixer.stopAllAction();idle.play();bend.play();
  const step=t=>{
    const c=(t+late)%8,on=c<LONG?Math.min(1,c*5,(LONG-c)*5):0;idle.time=t%idle.getClip().duration;bend.time=Math.min(c,LONG-0.001);idle.setEffectiveWeight(1-on);bend.setEffectiveWeight(on);p.mixer.update(0);
    inHand.visible=c>=grab&&c<LONG+0.6;const back=c<grab?1:Math.max(0,Math.min(1,(c-6)*2));lying.visible=back>0;lying.scale.setScalar(size*Math.max(0.01,back));hang();
  };
  step(5);near(p.g.position,70,step);
}
function collector(){ // picks shells off the far bank and puts them in a pail
  const {THREE,scene,LAKE,G}=k,p=People.make({body:'Mage',head:'Knight',skin:'#7a4a30',hair:'#241a18',top:'#e8795a',trim:'#f6ead2',belt:'#3f8f8b',book:'#3f8f8b',pants:'#f0dcae',boots:'#c08a56',tie:'#f6ead2'}),B=p.bones,size=1.35;
  const [x,z]=LAKE.shells,y=Math.max(G+0.1,k.landY(x,z)),turn=-0.25;
  k.standAt({name:'The shell collector',line:'Alex is on the beach on summer mornings. Leo lives out on Ginger Island.',knows:['Alex','Leo'],turn:-0.12,tilt:0.2,far:6.6,spot:V(x+0.2,y+1.7,z),hat:0.25},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);roomy(k.wear(B.head,'sunhat'));k.wear(B.head,'goatee','#241a18');k.wear(B.head,'shortcurls','#241a18');
  [[-0.95,0.1,1],[1.25,-0.1,0],[-1.7,-0.3,0],[0.9,0.35,1]].forEach(([a,b,n],i)=>{const m=k.wear(scene,n?'shell2':'shell');m.scale.setScalar(size*(0.85+i*0.08));m.position.set(x+a,Math.max(G+0.12,k.landY(x+a,z+b)+0.02),z+b);m.rotation.y=i*2.1;});
  gather(p,size,turn,'pail','shell',G+0.12,0);
}
const smooth=x=>x*x*(3-2*x);
// a small turn of one bone on top of its animation. The mixer leaves a bone alone when its pose hasn't changed, so the last turn is undone first or they would pile up
function extra(p,bone){const own=bone.quaternion.clone();return(f,axis,turn)=>{bone.quaternion.copy(own);p.mixer.setTime(f);own.copy(bone.quaternion);bone['rotate'+axis](turn);};}
function miner(){ // by the campfire at the mine, holding up a lantern
  const {THREE,scene,G}=k,p=People.make({body:'Rogue',head:'Knight',skin:'#d8a077',hair:'#4a2a1a',top:'#5b6f8f',collar:'#c9553f',belt:'#4a3226',straps:'#4a3226',pants:'#5a4632',boots:'#33302e',gloves:'#8a5a36'}),B=p.bones,size=1.35;
  const x=-25.5,z=-56.7,y=k.landY(x,z),turn=0.35,arm=['upperarmr','lowerarmr','wristr','handr'];
  p.play('2H_Ranged_Aiming');p.mixer.setTime(0.8);const hold=arm.map(n=>B[n].quaternion.clone());p.play('Idle');
  k.standAt({name:'The miner',line:'Linus camps just west of the Mines, and the Dwarf is inside. Demetrius works in his lab at home.',knows:['Linus','Dwarf','Demetrius'],turn:0.62,tilt:0.16,far:6.6,spot:V(x+0.2,y+1.7,z),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);roomy(k.wear(B.head,'helmet'));k.wear(B.head,'chinstrap','#4a2a1a');
  const lamp=new THREE.Group(),q=new THREE.Quaternion(),e=new THREE.Euler();B.handslotr.add(lamp);k.wear(lamp,'lantern');k.wear(lamp,'glow').material=new THREE.MeshBasicMaterial({vertexColors:true});
  const step=t=>{p.mixer.setTime(t*0.8);arm.forEach((n,i)=>B[n].quaternion.copy(hold[i]));B.upperarmr.rotateX(Math.sin(t*0.9)*0.05);p.g.updateMatrixWorld(true);
    B.handslotr.getWorldQuaternion(q).invert();lamp.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(e.set(Math.sin(t*1.8)*0.09,turn,Math.sin(t*1.3+1)*0.07)));};
  step(0);near(p.g.position,70,step);
}
function carpenter(){ // saws through a plank, takes a breather, and starts again
  const {scene}=k,p=People.make({body:'Mage',head:'Mage',skin:'#e0a884',hair:'#2c2523',top:'#4f7a4a',trim:'#e9dfc4',belt:'#8a5a36',book:'#8a5a36',pants:'#46587a',boots:'#5a3a26',tie:'#e9dfc4'}),B=p.bones,size=1.35;
  const x=-34.8,z=-56.2,y=k.landY(x,z),turn=0.75;
  k.standAt({name:'The carpenter',line:'Robin runs the carpenter’s shop. Maru is in the lab there most mornings.',knows:['Robin','Maru'],turn:0.42,tilt:0.22,far:7,spot:V(x+0.5,y+1.5,z+0.5),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'cap');k.wear(B.handslotr,'saw');k.wear(p.g,'trestle').castShadow=true;p.play('1H_Melee_Attack_Stab');const pose=extra(p,B.head);
  const step=t=>{const c=t%7,go=c<5.2?smooth(Math.min(1,c*2,(5.2-c)*2)):0;pose((13.5+go*1.7*Math.sin(c*6.2))/30,'Y',(1-go)*Math.sin((c-5.2)*1.7)*0.35);}; // these frames move the hand level, to and fro
  step(0);near(p.g.position,70,step);
}
function farmhand(){ // forks hay off a stack
  const {scene}=k,p=People.make({body:'Rogue',head:'Rogue',skin:'#e3b08a',hair:'#2f2622',top:'#c9503f',collar:'#f1dfb8',belt:'#6b4024',straps:'#4a6a94',pants:'#4a6a94',boots:'#7a4a2b',gloves:'#d9b27c'}),B=p.bones,size=1.35;
  const x=-50.5,z=22.5,y=k.landY(x,z),turn=0.1;
  k.standAt({name:'The farmhand',line:'Marnie runs the ranch, and Jas lives there too. Penny teaches Jas at the museum.',knows:['Marnie','Jas','Penny'],turn:0.95,tilt:0.2,far:7.2,spot:V(x,y+1.6,z+0.7),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'straw');k.wear(B.handslotr,'fork');const load=k.wear(B.handslotr,'forkful'),pile=k.wear(p.g,'stack');pile.castShadow=true;pile.position.set(-0.25,0,2.15);
  p.play('2H_Melee_Attack_Stab');const LONG=1.6,pose=extra(p,B.spine);
  const step=t=>{const c=t%5,f=Math.min(LONG-0.001,c*0.8);pose(f,'X',f>=LONG-0.01?Math.sin((c-2)*2)*0.03:0);const on=f>0.6?Math.max(0,Math.min(1,(4.9-c)*4)):0;load.visible=on>0;load.scale.setScalar(Math.max(0.01,on));}; // in, and out again with a forkful
  step(3);near(p.g.position,70,step);
}
const reach=(p,b=['upperarmr','lowerarmr','wristr','handr'])=>{p.play('2H_Ranged_Aiming');p.mixer.setTime(0.8);const q=b.map(n=>p.bones[n].quaternion.clone());return()=>b.forEach((n,i)=>p.bones[n].quaternion.copy(q[i]));}; // one arm held out in front, to go with another animation
function level(bone,name,turn){ // something held upright however the hand turns. Tip it forward with the first number, sideways with the second
  const g=new k.THREE.Group(),q=new k.THREE.Quaternion(),e=new k.THREE.Euler(0,0,0,'YXZ'),r=new k.THREE.Quaternion();bone.add(g);if(typeof name==='function')name(g);else k.wear(g,name);
  return Object.assign(g,{hold(tip=0,side=0,spin=0){bone.getWorldQuaternion(q).invert();g.quaternion.copy(q).multiply(r.setFromEuler(e.set(tip,turn+spin,side)));}});
}
function carrier(){ // reads the address on a letter, then looks up at the door
  const {scene,HALL}=k,p=People.make({body:'Knight',head:'Knight',skin:'#b67850',hair:'#2a1d1a',top:'#3f63a3',trim:'#e9d9b8',belt:'#6b4024',pants:'#33415f',pin:'#d9553f'}),B=p.bones,size=1.35;
  const [x,z]=k.out(HALL,-6.6,4.9),y=k.landY(x,z),turn=0.15;
  k.standAt({name:'The letter carrier',line:'Letter for Mayor Lewis! And one for Harvey, who runs the clinic.',knows:['Lewis','Harvey'],turn:0.02,tilt:0.18,far:6.8,spot:V(x+0.2,y+1.7,z),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);roomy(k.wear(B.head,'postcap'));k.wear(B.head,'chops','#2a1d1a');k.wear(B.chest,'satchel');
  const arm=reach(p),post=level(B.handslotr,'letter',turn);p.play('Idle');const pose=extra(p,B.head);
  const step=t=>{const c=t%9,up=smooth(Math.max(0,Math.min(1,(c-5)*2,(8.6-c)*2)));pose(t*0.8%1.06,'X',0.24*(1-up)-0.08*up);arm();B.upperarmr.rotateX(up*0.25);p.g.updateMatrixWorld(true);post.hold(-0.5+up*0.2,Math.sin(t*2.1)*0.04);};
  step(0);near(p.g.position,70,step);
}
function friend(){ // on the bench by the door with something hot to drink
  const {scene,HALL}=k,p=People.make({body:'Mage',head:'Knight',skin:'#8a5638',hair:'#cfc8bd',top:'#8c3b5e',trim:'#f3ead6',belt:'#6b4a33',book:'#6b4a33',pants:'#4b5f86',boots:'#5a3a26',tie:'#f3ead6'}),B=p.bones,size=1.35;
  const [x,z]=k.out(HALL,4.3,5.6),y=k.landY(x,z),turn=HALL.turn+0.1,arm=reach(p);p.play('Sit_Chair_Idle');p.mixer.setTime(0);p.g.updateMatrixWorld(true);
  const seat=B.hips.getWorldPosition(V()).y-0.2;
  k.standAt({name:'The friend on the bench',line:'George is mostly at home, watching TV. Kent and Vincent live on Willow Lane.',knows:['George','Kent','Vincent'],turn:turn+0.3,tilt:0.18,far:6.8,spot:V(x+0.1,y+1.6,z),hat:0.15},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'beanie');k.wear(B.head,'bigbeard','#cfc8bd');const b=k.wear(p.g,'bench');b.castShadow=true;b.scale.y=seat/0.4;b.position.set(0.55,0,0.06);
  const cup=level(B.handslotr,'mug',turn);
  const step=t=>{const c=t%8,sip=smooth(Math.max(0,Math.min(1,(c-4.5)*1.6,(7.2-c)*1.6)));p.mixer.setTime(t*0.7%3.6);arm();B.lowerarmr.rotateX(-sip*0.5);B.upperarmr.rotateX(-sip*0.22);p.g.updateMatrixWorld(true);cup.hold(-sip*0.45);};
  step(0);near(p.g.position,70,step);
}
function gardener(){ // waters a patch of flowers beside the spring crops
  const {THREE,scene,G}=k,p=People.make({body:'Barbarian',head:'Mage',skin:'#c58a62',hair:'#2a1f1c',top:'#7fae5a',trim:'#f1e6c8',belt:'#8a5a36',pants:'#7a6a9a',boots:'#4f6a4a'}),B=p.bones,size=1.35;
  const x=27.7,z=-32.6,y=k.landY(x,z),turn=0.5;
  k.standAt({name:'The gardener',line:'Evelyn tends the flowers in town. Caroline and Jodi are in the square most afternoons.',knows:['Evelyn','Caroline','Jodi'],turn:0.95,tilt:0.2,far:6.8,spot:V(x+0.5,y+1.6,z+0.6),hat:0.1},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'kerchief');k.wear(B.head,'curls','#2a1f1c');const bed=k.wear(p.g,'patch');bed.castShadow=true;bed.position.set(-0.3,0,1.75);
  const arm=reach(p),can=level(B.handslotr,'can',turn);p.play('Idle');
  const drops=new THREE.InstancedMesh(new THREE.BoxGeometry(0.035,0.09,0.035),new THREE.MeshBasicMaterial({color:'#bfe6f7'}),14),d=new THREE.Object3D(),from=V();drops.frustumCulled=false;scene.add(drops);
  const step=t=>{const c=t%8,pour=smooth(Math.max(0,Math.min(1,(c-0.6)*1.5,(5.8-c)*1.5))),sway=Math.sin(t*1.1)*0.22;p.mixer.setTime(t*0.8%1.06);arm();B.upperarmr.rotateX(-pour*0.12);p.g.updateMatrixWorld(true);can.hold(0.12+pour*0.42,0,sway);can.updateWorldMatrix(false,true);
    can.localToWorld(from.set(0,-0.08,0.64));for(let n=0;n<14;n++){const a=(t*1.5+n/14)%1,wet=pour>0.95&&a<0.98;d.position.set(from.x+Math.sin(turn+sway)*a*0.45+Math.sin(n*2.4)*0.09*(1+a),Math.max(y+0.12,from.y-a*a*1.5),from.z+Math.cos(turn+sway)*a*0.45+Math.cos(n*2.4)*0.09*(1+a));d.scale.setScalar(wet?1:0.001);d.updateMatrix();drops.setMatrixAt(n,d.matrix);}drops.instanceMatrix.needsUpdate=true;};
  step(0);near(p.g.position,70,step);
}
function seller(){ // stands by the seed cart and calls people over
  const {scene}=k,p=People.make({body:'Rogue',head:'Barbarian',skin:'#c98f66',hair:'#2c211d',top:'#7a5aa6',collar:'#f2c230',belt:'#4a2f20',straps:'#5a3a26',pants:'#4a4238',boots:'#7a4a2b',gloves:'#c98f66'}),B=p.bones,size=1.35;
  const x=-16.6,z=19.9,y=k.landY(x,z),turn=1.05;
  k.standAt({name:'The seed seller',line:'Pierre sells seeds too, at his store in town.',knows:['Pierre'],turn:1.2,tilt:0.2,far:8,spot:V(x-0.5,y+1.8,z-0.6),hat:0.2},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'sprig');const c=k.wear(scene,'cart');c.castShadow=true;c.receiveShadow=true;const [cx,cz]=[x-1.6,z-1.9];c.position.set(cx,k.landY(cx,cz),cz);c.rotation.y=turn+0.1;c.scale.setScalar(1.25);
  const wave=p.clip('Cheer'),idle=p.clip('Idle'),LONG=wave.getClip().duration;idle.play();wave.play();
  const step=t=>{const c=t%10,on=c<LONG?Math.min(1,c*5,(LONG-c)*5):0;idle.time=t%idle.getClip().duration;wave.time=Math.min(c,LONG-0.001);idle.setEffectiveWeight(1-on);wave.setEffectiveWeight(on);p.mixer.update(0);};
  step(5);near(p.g.position,70,step);
}
function picker(){ // looking for mushrooms under the trees
  const {scene}=k,p=People.make({body:'Barbarian',head:'Knight',skin:'#e6b795',hair:'#a8582c',top:'#8a7f45',trim:'#e9dcc0',belt:'#6b4024',pants:'#5a4a5f',boots:'#4a3226'}),size=1.35;
  const x=55.6,z=-60.5,y=k.landY(x,z),turn=0.45;
  k.standAt({name:'The mushroom picker',line:'The Wizard’s tower is far out in the forest. Krobus has a shop in the sewers.',knows:['Wizard','Krobus'],turn:0.2,tilt:0.2,far:6.8,spot:V(x+0.2,y+1.7,z),hat:0.15},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(p.bones.head,'beret');k.wear(p.bones.head,'shortcurls','#a8582c');k.wear(p.bones.head,'stubbybeard','#a8582c');
  for(const [a,b,s,r] of[[-1.7,-0.5,1.3,0.4],[1.7,0.1,1.1,2.6]]){const m=k.wear(scene,'ring');m.position.set(x+a,k.landY(x+a,z+b)-0.02,z+b);m.scale.setScalar(s);m.rotation.y=r;}
  gather(p,size,turn,'basket','mushroom',-9,3.5);
}
function traveller(){ // checks the map, then looks about for the way
  const {scene}=k,p=People.make({body:'Rogue',head:'Mage',skin:'#7a4d34',hair:'#1f1a1a',top:'#d9a05a',collar:'#3f8f8b',belt:'#5a3a26',straps:'#5a3a26',pants:'#6f6a55',boots:'#7a4a2b',gloves:'#7a4d34'}),B=p.bones,size=1.35;
  const x=-8.5,z=-79.4,y=k.landY(x,z),turn=-0.7;
  k.standAt({name:'The traveller',line:'Sandy runs the Oasis, way out in the desert. Leah has a cottage in the forest.',knows:['Sandy','Leah'],turn:0.3,tilt:0.18,far:7,spot:V(x+0.2,y+1.8,z),hat:0.15},p,size,[x,y,z]);
  p.g.rotation.y=turn;scene.add(p.g);k.wear(B.head,'brim');k.wear(B.head,'braids','#1f1a1a');k.wear(B.chest,'pack');
  const arm=reach(p,['upperarml','lowerarml','wristl','handl']),plan=level(B.handslotl,'chart',turn),stick=level(B.handslotr,'staff',turn);p.play('Idle');const pose=extra(p,B.head);
  const step=t=>{const c=t%10,up=smooth(Math.max(0,Math.min(1,(c-4)*1.6,(9.4-c)*1.6)));pose(t*0.8%1.06,'Y',up*Math.sin((c-4)*1.25)*0.7);B.head.rotateX((1-up)*0.2);arm();B.upperarml.rotateX(up*0.3);p.g.updateMatrixWorld(true);plan.hold(-0.55);stick.hold(0,0.03);};
  step(0);near(p.g.position,70,step);
}
// is this in the picture? Nobody moves while they are out of it
function sees(camera){const {Frustum,Matrix4,Sphere}=k.THREE,f=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),s=new Sphere();return(at,r)=>f.intersectsSphere(s.set(at,r));}
// bends the elbow and the shoulder until the hand is where it should be, or as near as the arm goes
function bring(p,side,to){
  const {Quaternion}=k.THREE,B=p.bones,hand=B['handslot'+side],at=V(),tip=V(),aim=V(),turn=new Quaternion(),up=new Quaternion();
  for(let n=0;n<5;n++)for(const b of[B['lowerarm'+side],B['upperarm'+side]]){
    b.getWorldPosition(at);hand.getWorldPosition(tip).sub(at).normalize();aim.copy(to).sub(at).normalize();
    b.parent.getWorldQuaternion(up);turn.setFromUnitVectors(tip,aim).multiply(up);b.quaternion.premultiply(turn).premultiply(up.invert());b.updateMatrixWorld(true);
  }
}
window.Folk={
  hands:{reach,level,extra,bring,sees}, // the tavern's people use these too
  arrive(kit){k=kit;fisher();collector();miner();carpenter();farmhand();carrier();friend();gardener();seller();picker();traveller();kit.shade();},
  step(t,camera,still){if(still||!k)return;const seen=sees(camera);for(const b of busy)if(camera.position.distanceTo(b.at)<b.far&&seen(b.at,5))b.step(t/1000);}
};
})();
