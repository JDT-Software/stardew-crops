// The people: any head on any body, in clothes of our own colours. The models are in people-data.js, which a computer fetches once the farm is on screen, and a phone straight away.
// People.load().then(()=>People.make({body:'Mage',head:'Knight',skin:'#dba57c',top:'#2f8a8b'})) gives {g, mesh, bones, play(name)}
(()=>{
// a texture is eight columns by four rows of colour ramps, so new clothes only mean painting a few squares again: 'column,row'
const CELL={Knight:{skin:['0,0'],hair:['1,0'],top:['3,0','7,0'],trim:['4,0','2,1'],belt:['6,0'],pants:['7,1'],pin:['0,1','1,1']},
  Barbarian:{skin:['0,0','7,2'],hair:['1,0'],top:['0,1','1,1'],trim:['2,1'],belt:['6,0'],pants:['7,0','7,1'],boots:['3,2']},
  Mage:{skin:['0,0','7,2'],hair:['1,0'],top:['0,1'],trim:['3,0','4,0'],belt:['5,0'],pants:['7,1'],boots:['3,2'],tie:['1,1'],book:['2,2']},
  Rogue:{skin:['0,0'],hair:['1,0'],top:['0,1'],collar:['1,1'],trim:['3,0'],belt:['6,0'],straps:['5,0'],pants:['7,1'],boots:['3,2'],gloves:['5,2']}};
const coat=n=>n==='Rogue_Hooded'?'Rogue':n,SIDE=256; // the hooded head shares the Rogue's paint
let kit=null,wait=null,raw=null;const paints={},shapes={},clips={};
const list=(Kind,at,n)=>new Kind(raw,at,n);
function unpack(){
  raw=Uint8Array.from(atob(PEOPLE.data),c=>c.charCodeAt(0)).buffer;delete PEOPLE.data;
  return Promise.all(Object.entries(PEOPLE.paint).map(([n,png])=>{const i=new Image();i.src='data:image/png;base64,'+png;return i.decode().then(()=>{paints[n]=i;});}));
}
function shape(body,head){ // one mesh for the whole person: the body reads the left half of the picture, the head the right
  const key=body+'+'+head;if(shapes[key])return shapes[key];
  const two=[PEOPLE.bodies[body],PEOPLE.heads[head]],n=two[0][0]+two[1][0],pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),joint=new Uint8Array(n*4),pull=new Uint8Array(n*4),faces=new Uint16Array((two[0][1]+two[1][1])*3);
  let v=0,f=0;two.forEach(([points,tris,p,q,u,j,w,t],side)=>{
    pos.set(list(Int16Array,p,points*3).map(x=>x),v*3);nor.set(list(Int8Array,q,points*3),v*3);joint.set(list(Uint8Array,j,points*4),v*4);pull.set(list(Uint8Array,w,points*4),v*4);
    const at=list(Uint16Array,u,points*2);for(let i=0;i<points;i++){uv[(v+i)*2]=(at[i*2]/65535+side)/2;uv[(v+i)*2+1]=at[i*2+1]/65535;}
    const tri=list(Uint16Array,t,tris*3);for(let i=0;i<tri.length;i++)faces[f+i]=tri[i]+v;v+=points;f+=tri.length;
  });
  for(let i=0;i<pos.length;i++){pos[i]/=10000;nor[i]/=127;}
  const {THREE}=kit,g=new THREE.BufferGeometry(),add=(name,a,k,whole)=>g.setAttribute(name,new THREE.BufferAttribute(a,k,whole));
  add('position',pos,3);add('normal',nor,3);add('uv',uv,2);add('skinIndex',joint,4);add('skinWeight',pull,4,true);g.setIndex(new THREE.BufferAttribute(faces,1));
  return shapes[key]=g;
}
function paint(body,head,look){
  const {THREE}=kit,c=document.createElement('canvas');c.width=SIDE*2;c.height=SIDE;const p=c.getContext('2d'),W=SIDE/8,H=SIDE/4;
  [coat(body),coat(head)].forEach((n,side)=>{
    p.drawImage(paints[n],side*SIDE,0,SIDE,SIDE);
    for(const [part,cells] of Object.entries(CELL[n])){
      if(!look[part])continue;const a=new THREE.Color(look[part]),light=a.clone().lerp(new THREE.Color('#fff'),0.1),dark=a.clone().multiplyScalar(part==='skin'?0.72:0.55);
      for(const q of cells){const [x,y]=q.split(',').map(Number),ramp=p.createLinearGradient(0,y*H,0,y*H+H);ramp.addColorStop(0,'#'+light.getHexString());ramp.addColorStop(1,'#'+dark.getHexString());p.fillStyle=ramp;p.fillRect(side*SIDE+x*W,y*H,W,H);}
    }
  });
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t; // no smaller copies, so one square never bleeds into the next
}
function clip(name){
  if(clips[name])return clips[name];
  const {THREE}=kit,[long,tracks]=PEOPLE.clips[name];
  return clips[name]=new THREE.AnimationClip(name,(long-1)/30,tracks.map(([bone,kind,n,at])=>{
    const turn=kind==='q',v=Float32Array.from(list(Int16Array,at,n*(turn?4:3)),x=>x/(turn?32767:10000)),times=Float32Array.from({length:n},(_,i)=>i/30);
    return turn?new THREE.QuaternionKeyframeTrack(bone+'.quaternion',times,v):new THREE.VectorKeyframeTrack(bone+'.position',times,v);
  }));
}
const People=window.People={
  start(k){kit=k;},
  ready:()=>!!raw,
  load(){ // the same promise every time, so it is only fetched once
    if(wait)return wait;const fetched=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src+' did not load'));document.head.appendChild(s);});
    return wait=Promise.all([fetched('people-data.js?v=4'),fetched('gear-data.js?v=6')]).then(unpack);
  },
  make({body,head=body,...look}){
    const {THREE}=kit,all=PEOPLE.bones.map(([name,,at,turn])=>{const b=new THREE.Bone();b.name=name;b.position.fromArray(at);b.quaternion.fromArray(turn);return b;}),g=new THREE.Group();
    PEOPLE.bones.forEach(([,up],n)=>(up<0?g:all[up]).add(all[n]));
    const mesh=new THREE.SkinnedMesh(shape(coat(body),head),new THREE.MeshLambertMaterial({map:paint(body,head,look)}));mesh.castShadow=mesh.receiveShadow=true;
    mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.2,0),2.4); // room for a raised arm, so it needn't be measured again every frame
    g.add(mesh);mesh.bind(new THREE.Skeleton(all,PEOPLE.bones.map(b=>new THREE.Matrix4().fromArray(b[4]))),new THREE.Matrix4());
    const mixer=new THREE.AnimationMixer(g);
    return{g,mesh,mixer,bones:Object.fromEntries(all.map(b=>[b.name,b])),clip:name=>mixer.clipAction(clip(name)),play(name){mixer.stopAllAction();return mixer.clipAction(clip(name)).play();}};
  }
};
if(matchMedia('(pointer: coarse)').matches)People.load().catch(()=>{}); // on a phone they are there from the first picture
})();
