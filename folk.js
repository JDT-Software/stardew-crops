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
window.Folk={
  arrive(kit){k=kit;fisher();collector();},
  step(t,camera,still){if(!still)for(const b of busy)if(camera.position.distanceTo(b.at)<b.far)b.step(t/1000);}
};
})();
