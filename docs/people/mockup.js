// Rough code behind the two mock-up pictures. The page doesn't load it: it only shows how the people are put together.
// It was pasted at the end of index.html's script, then run with __room(), __out('smith', 0.3) or __out('lake', 0.3).
// /kk/adv, /kk/furn and /kk/dung were local copies of the three KayKit packs linked in ROADMAP.md (CC0).
{const M=(c,e)=>new THREE.MeshLambertMaterial({color:c,flatShading:true,emissive:e||'#000'}),V=(...a)=>new THREE.Vector3(...a);
const put=(g,geo,c,x,y,z,r,s,e)=>{const m=new THREE.Mesh(geo,M(c,e));m.position.set(x,y,z);if(r)m.rotation.set(...r);if(s)m.scale.set(...s);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=9)=>new THREE.CylinderGeometry(a,b,h,n),ball=(r,d=1)=>new THREE.IcosahedronGeometry(r,d);
const soft=(g,geo,c,x,y,z,r,s)=>{const m=put(g,geo,c,x,y,z,r,s);m.material=new THREE.MeshLambertMaterial({color:c,side:2});return m;};
const limb=(g,c,a,b,r,q)=>{const d=b.clone().sub(a),m=put(g,cyl(q||r,r,d.length(),7),c,0,0,0);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;};
const mug=()=>{};
const LD=new GLTFLoader(),AT='/kk/adv/addons/kaykit_character_pack_adventures/',FU='/kk/furn/addons/kaykit_furniture_bits/Assets/gltf/',DU='/kk/dung/addons/kaykit_dungeon_remastered/Assets/gltf/',kept={};
const lam=o=>{o.traverse(m=>{if(m.isMesh){m.material=new THREE.MeshLambertMaterial({map:m.material.map});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;}});return o;};
const item=async(P,u,x,y,z,t=0,k=1)=>{kept[u]??=LD.loadAsync(u);const o=lam((await kept[u]).scene.clone(true));o.position.set(x,y,z);o.rotation.y=t;o.scale.setScalar(k);P.add(o);return o;};
// the texture is eight columns by four rows of colour ramps, so changing clothes means repainting a few cells
const CELL={Knight:{skin:['0,0'],hair:['1,0'],top:['3,0','7,0'],trim:['4,0','2,1'],belt:['6,0'],pants:['7,1'],pin:['0,1','1,1']},
 Barbarian:{skin:['0,0','7,2'],hair:['1,0'],top:['0,1','1,1'],trim:['2,1'],belt:['6,0'],pants:['7,0','7,1'],boots:['3,2']},
 Mage:{skin:['0,0','7,2'],hair:['1,0'],top:['0,1'],trim:['3,0','4,0'],belt:['5,0'],pants:['7,1'],boots:['3,2'],tie:['1,1'],book:['2,2']},
 Rogue:{skin:['0,0'],hair:['1,0'],top:['0,1'],collar:['1,1'],trim:['3,0'],belt:['6,0'],straps:['5,0'],pants:['7,1'],boots:['3,2'],gloves:['5,2']}};CELL.Rogue_Hooded={...CELL.Rogue};
const dye=(img,kind,look)=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.drawImage(img,0,0,512,512);
 for(const [part,cells] of Object.entries(CELL[kind])){const col=look[part];if(!col)continue;const A=new THREE.Color(col),hi=A.clone().lerp(new THREE.Color('#fff'),.1),lo=A.clone().multiplyScalar(part==='skin'?.72:.55);for(const q of cells){const [x,y]=q.split(',').map(Number),r=g.createLinearGradient(0,y*128,0,y*128+128);r.addColorStop(0,'#'+hi.getHexString());r.addColorStop(1,'#'+lo.getHexString());g.fillStyle=r;g.fillRect(x*64,y*128,64,128);}}
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;return t;};
window.__cast=[];
const person=async(P,x,y,z,t,o)=>{const load=async n=>await LD.loadAsync(AT+'Characters/gltf/'+n+'.glb'),B=await load(o.body),g=B.scene,H=o.head&&o.head!==o.body?await load(o.head):B,bones={};g.traverse(b=>{if(b.isBone)bones[b.name]=b;});
 const paint=(kind,m)=>new THREE.MeshLambertMaterial({map:dye(m.material.map.image,kind,o)}),drop=[];
 g.traverse(m=>{if(!m.isMesh)return;if(!m.isSkinnedMesh||(H!==B&&/_Head/.test(m.name)))drop.push(m);});
 const isHead=m=>/_Head/.test(m.name)||/_Head/.test(m.parent?.name||'');
 const skinned=[];g.traverse(m=>{if(m.isSkinnedMesh&&!drop.includes(m))skinned.push(m);});for(const m of skinned){m.material=paint(o.body,m);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;}
 if(H!==B){H.scene.updateMatrixWorld(true);const hs=[];H.scene.traverse(m=>{if(m.isSkinnedMesh&&isHead(m))hs.push(m);});for(const m of hs){const sk=new THREE.Skeleton(m.skeleton.bones.map(b=>bones[b.name]),m.skeleton.boneInverses),n=new THREE.SkinnedMesh(m.geometry,paint(o.head,m));n.bind(sk,m.bindMatrix);n.castShadow=n.receiveShadow=true;n.frustumCulled=false;g.add(n);}}
 drop.forEach(m=>m.removeFromParent());
 const arms={};if(o.arms){const am=new THREE.AnimationMixer(g),ac=B.animations.find(a=>a.name===o.arms);am.clipAction(ac).play();am.setTime(.5*ac.duration);for(const n in bones)if(/arm|wrist|hand/.test(n)&&!/IK/.test(n))arms[n]=bones[n].quaternion.clone();am.stopAllAction();}
 const mx=new THREE.AnimationMixer(g),clip=B.animations.find(a=>a.name===o.clip);mx.clipAction(clip).play();mx.setTime((o.at||.2)*clip.duration);
 g.position.set(x,y,z);g.rotation.y=t;g.scale.setScalar(o.k||1.42);P.add(g);
 const bent=b=>{for(const n in arms)b[n].quaternion.copy(arms[n]);o.bend&&o.bend(b);};bent(bones);if(o.seat!==undefined){g.updateMatrixWorld(true);const h=bones.hips.getWorldPosition(V()).y-y;g.position.y=o.seat-h+.2;console.log('hips',h);}
 const on=(bone,f)=>{const h=new THREE.Group();bones[bone].add(h);f(h);return h;};if(o.wear)on('head',o.wear);if(o.tool)on('handslotr',o.tool);if(o.chest)on('chest',o.chest);
 for(const [u,p,r,k] of o.chestHolds||[]){const i=await item(bones.chest,u,...p);i.rotation.set(...r);i.scale.setScalar(k);}
 for(const [b,u,p,r,k] of o.holds||[]){const i=await item(bones[b],u,...(p||[0,0,0]));if(r)i.rotation.set(...r);if(k)i.scale.setScalar(k);}
 __cast.push({mx,clip,g,bones,bent,o});return{g,bones,on};};
const MUG=AT+'Assets/gltf/mug_full.gltf',BOOK=AT+'Assets/gltf/spellbook_open.gltf';
// hats and aprons of our own, on the head and chest bones
const lathe=(pts,n=20)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
const straw=(c,b)=>h=>{soft(h,lathe([[0,.98],[.3,.97],[.43,.88],[.49,.62],[.5,.58],[.95,.5],[.98,.52],[.97,.55],[.5,.63]]),c,0,.02,0);soft(h,cyl(.505,.52,.11,20),b,0,.67,0);};
const bobble=(c,b)=>h=>{soft(h,lathe([[0,1.05],[.24,1.02],[.43,.86],[.53,.6]]),c,0,0,0);soft(h,new THREE.TorusGeometry(.5,.085,8,22),b,0,.6,0,[1.57,0,0]);soft(h,ball(.14,2),b,0,1.12,0);};
const cap=(c,d)=>h=>{soft(h,lathe([[0,.93],[.35,.92],[.53,.8],[.56,.7],[.5,.62]]),c,0,0,.02);soft(h,cyl(.36,.4,.05,18),d,0,.63,.36,[.16,0,0],[1.05,1,.8]);};
const band=(c)=>h=>{soft(h,new THREE.TorusGeometry(.515,.06,8,24),c,0,.64,0,[1.5,0,0],[1,1,1.5]);};
const scarf=(c,d)=>h=>{soft(h,lathe([[0,.99],[.28,.96],[.46,.82],[.575,.6],[.57,.52]]),c,0,.02,-.03);for(const s of[-1,1])soft(h,ball(.12,2),c,s*.13,.5,-.56,[0,0,s*.5],[1.2,.7,.6]);soft(h,new THREE.TorusGeometry(.565,.04,8,24),d,0,.6,-.03,[1.57,0,0]);};
const apron=(c,d)=>h=>{};
const buildRoom=()=>{signs.splice(0).forEach(q=>q.removeFromParent());scene.children.forEach(o=>{if(!o.isLight&&!o.isCamera)o.visible=false;});scene.background=new THREE.Color('#160d08');scene.fog=new THREE.Fog('#160d08',60,300);
 const R=window.__R=new THREE.Group();scene.add(R);
 for(let i=0;i<24;i++)put(R,box(.96,.2,16),['#7d5030','#724829','#865a37','#7a4d2d'][i*7%4],-11.5+i,-.1,.5);
 for(let i=0;i<9;i++)put(R,box(24,.76,.3),['#94643a','#8b5d34','#9c6b40'][i*5%3],0,.4+i*.8,-7.4);
 for(const s of[-1,1])for(let i=0;i<9;i++)put(R,box(.3,.76,9),['#8b5d34','#845730','#94643a'][i*5%3],s*12,.4+i*.8,-3);
 for(const x of[-11.6,-4.3,4.6,11.6])put(R,box(.5,7.6,.5),'#4f3019',x,3.8,-7.1);put(R,box(24,.5,.6),'#4f3019',0,7.2,-7.05);
 // fireplace on the left
 const F=-8,st=['#8b8279','#7c746c','#989087','#6f6861'];for(let r=0;r<10;r++)for(let c=0;c<5;c++){const x=F+(c-2)*.78+(r%2?.2:-.2),y=.36+r*.72;if(y>7.2)continue;if(y<2.4&&Math.abs(x-F)<.95)continue;put(R,box(.76,.7,1.1+(r*c%3)*.08),st[(r*3+c*5)%4],x,y,-6.75);}
 put(R,box(2.2,2.3,.2),'#1d1512',F,1.15,-7.1);put(R,box(4.6,.24,1.5),'#5d3a1e',F,2.78,-6.6);put(R,box(4.4,.2,1.5),'#6f6861',F,.1,-5.9);
 for(const [x,r] of[[-.35,.3],[.35,-.3]])put(R,cyl(.14,.14,1.3,7),'#5a3a22',F+x,.38,-6.6,[0,0,1.57+r]);
 for(const [x,z,w,h,c] of[[0,0,.95,1.35,'#ff5a14'],[-.4,.1,.6,.95,'#ff7a1a'],[.4,.1,.6,1,'#ff7a1a'],[0,.25,.6,.9,'#ffb52b'],[-.12,.36,.32,.55,'#fff0a0']]){const f=new THREE.Mesh(new THREE.ConeGeometry(.5,1,5),new THREE.MeshBasicMaterial({color:c}));f.position.set(F+x,.4+h/2,-6.55+z);f.scale.set(w,h,w*.6);R.add(f);}
 mug(R,F-1.6,2.9,-6.4);put(R,cyl(.28,.2,.5,8),'#4f8a8b',F+1.5,3.15,-6.5);for(let i=0;i<5;i++)put(R,ball(.16,0),['#ec8fb0','#ffd76a','#f3f0e4'][i%3],F+1.5+Math.sin(i*2.2)*.24,3.6+Math.cos(i*1.7)*.12,-6.5+Math.cos(i*2.2)*.18);
 };
window.__room=async()=>{buildRoom();const R=window.__R,F=-8;
 const B=2.6;put(R,box(7.6,1.42,1),'#6b4024',B,.71,-4.6);put(R,box(8.1,.18,1.35),'#b67f45',B,1.5,-4.6);for(let i=0;i<8;i++)put(R,box(.1,1.25,.08),'#4f3019',B-3.5+i,.7,-4.07);
 const bottles=['bottle_A_brown','bottle_A_green','bottle_B_brown','bottle_C_green','bottle_A_labeled_green','bottle_C_brown','bottle_A_labeled_brown','bottle_B_green'];
 for(const [r,y] of[2.75,3.95,5.1].entries()){put(R,box(6.2,.14,.7),'#5d3a1e',B,y,-6.9);for(let i=0;i<11;i++)await item(R,DU+bottles[(i*3+r*5)%8]+'.gltf.glb',B-2.75+i*.55,y+.07,-6.9,i,1.15);}
 for(const x of[-1.1,1.1,3.2,5.6]){put(R,cyl(.52,.5,.16,18),'#a8653a',x,.98,-3);put(R,cyl(.44,.44,.06,18),'#c9834f',x,1.08,-3);for(let q=0;q<4;q++){const a=q*1.57+.78;limb(R,'#7a4426',V(x+Math.cos(a)*.3,.95,-3+Math.sin(a)*.3),V(x+Math.cos(a)*.48,0,-3+Math.sin(a)*.48),.08,.07);}put(R,new THREE.TorusGeometry(.42,.035,6,18),'#7a4426',x,.35,-3,[1.57,0,0]);}
 for(const [u,x,y,z,t,k] of[['keg_decorated',9.2,0,-5.9,-.3,1],['barrel_large',10.9,0,-4.6,0,.95],['barrel_small_stack',7.4,0,-6.3,0,1]])await item(R,DU+u+'.gltf.glb',x,y,z,t,k);
 await item(R,DU+'plate_food_A.gltf.glb',5,1.59,-4.45,0,.9);await item(R,DU+'candle_triple.gltf.glb',6,1.59,-4.7,0,1);await item(R,DU+'candle_lit.gltf.glb',F-1.7,2.9,-6.4,0,1);await item(R,DU+'candle_thin_lit.gltf.glb',F+1.6,2.9,-6.4,0,1);
 await item(R,FU+'pictureframe_large_A.gltf',-2.9,4.5,-7.2,0,1.5);await item(R,DU+'banner_patternA_red.gltf.glb',8.2,4.2,-7.2,0,.8).catch(()=>0);
 // pool table
 const X=5.4,Z=1.7,T=new THREE.Group();T.position.set(X,0,Z);T.rotation.y=-.1;R.add(T);put(T,box(5,.5,2.7),'#6b3a1f',0,.98,0);put(T,box(4.5,.06,2.2),'#2f8a5c',0,1.25,0);for(const z of[-1.22,1.22])put(T,box(5.1,.18,.3),'#8a5230',0,1.31,z);for(const x of[-2.4,2.4])put(T,box(.3,.18,2.7),'#8a5230',x,1.31,0);
 for(const x of[-2.1,2.1])for(const z of[-1,1])put(T,cyl(.16,.2,.8,8),'#4f3019',x,.4,z);for(const x of[-2.2,0,2.2])for(const z of[-1.06,1.06])put(T,cyl(.15,.15,.03,10),'#140d0a',x,1.4,z);
 [['#f4f1e6',-1.2,.1],['#e8b42e',.5,0],['#b5342f',.72,.12],['#3565b0',.72,-.12],['#2c2c30',.95,0],['#d9702b',.95,.24],['#2f7d4f',.95,-.24],['#8c3b5e',1.5,-.7],['#e8b42e',-.4,.75]].forEach(([c,x,z])=>put(T,ball(.105,2),c,x,1.385,z));
 
 await item(R,FU+'rug_oval_A.gltf',-7.5,.02,-2.2,0,1.8);await item(R,FU+'armchair_pillows.gltf',-9.75,0,-2.9,.95,1.7);await item(R,FU+'armchair.gltf',-4.85,0,-3.2,-.5,1.7);await item(R,DU+'table_small.gltf.glb',-11,0,-.4,.2,.8).catch(()=>0);
 const cat=new THREE.Group();cat.position.set(-7.6,.1,-4.1);R.add(cat);soft(cat,ball(.42,3),'#e6a25c',0,.2,0,null,[1.25,.6,.9]);soft(cat,ball(.22,3),'#e6a25c',.42,.26,.18);for(const s of[-1,1])soft(cat,new THREE.ConeGeometry(.08,.16,5),'#c97f3b',.42+s*.1,.46,.16);limb(cat,'#c97f3b',V(-.45,.12,.1),V(.05,.1,.45),.08,.06);
 await person(R,3.9,0,-5.8,-.15,{body:'Mage',head:'Mage',skin:'#8a5638',hair:'#2a1f1c',top:'#2f8a8b',trim:'#f3ead6',belt:'#f3ead6',book:'#f3ead6',pants:'#3b3f55',boots:'#4a3226',tie:'#f2c230',clip:'Idle',at:.3,wear:scarf('#f2c230','#e08a2e'),holds:[['handslotl',MUG]]});
 await person(R,1.1,0,-3.0,.55,{seat:1.1,body:'Rogue',head:'Barbarian',skin:'#dba57c',hair:'#e9e4da',top:'#d9a32e',collar:'#b5473a',belt:'#6b4024',straps:'#8a5a2b',pants:'#4a5a3f',boots:'#5a3a26',gloves:'#dba57c',clip:'Sit_Chair_Idle',at:.3,wear:cap('#6f7d5a','#5f6c4c'),holds:[['handslotr',MUG]]});
 await person(R,-9.55,0,-2.65,.95,{seat:.85,body:'Mage',head:'Mage',skin:'#f0c3a0',hair:'#cfcac4',top:'#e9dcc0',trim:'#c23b3b',belt:'#c9b48a',book:'#c9b48a',pants:'#4b5f86',boots:'#6b4024',tie:'#c23b3b',clip:'Sit_Chair_Idle',at:.5,wear:h=>{bobble('#c23b3b','#f4efe2')(h);for(const s of[-1,1])soft(h,new THREE.TorusGeometry(.125,.02,6,18),'#3a3a40',s*.185,.42,.5);},bend:b=>{b.upperarml.rotation.x-=.2;b.upperarmr.rotation.x-=.2;},chestHolds:[[BOOK,[0,.12,.62],[.9,0,0],.8]],bend2:b=>{}});
 await person(R,-4.95,0,-2.9,-.5,{seat:.85,body:'Rogue',head:'Rogue',skin:'#b67850',hair:'#2c211d',top:'#d9694a',collar:'#f1dfb8',belt:'#7a4a2b',straps:'#a86a3c',pants:'#3f5d4c',boots:'#7a4a2b',gloves:'#b67850',clip:'Sit_Chair_Idle',at:.7,wear:straw('#e6c878','#4b8f6a'),holds:[['handslotr',MUG]]});
 await person(R,2.35,0,-.15,.8,{body:'Barbarian',head:'Mage',skin:'#8a5638',hair:'#e4ded6',top:'#3f7fb0',trim:'#dbe7ee',belt:'#7a4a2b',pants:'#b5564a',boots:'#4a3226',tie:'#e2b765',clip:'2H_Ranged_Aiming',at:.5,wear:band('#e2b765'),cue:1});
 await person(R,8.6,0,-1.05,-.55,{body:'Rogue',head:'Knight',skin:'#6f4630',hair:'#1f1a1a',top:'#8c3b4e',collar:'#f0e9da',belt:'#4a2f20',straps:'#5a3a26',pants:'#33333c',boots:'#4a2f20',gloves:'#6f4630',clip:'Unarmed_Idle',at:.4,cueUp:1});
 for(const [x,z,p] of[[-1.8,-1.5,26],[5.4,1.2,30],[6.9,-3.6,20]]){put(R,cyl(.02,.02,2.2,4),'#160d08',x,6.4,z);put(R,cyl(.12,.62,.42,16),'#3f5a4c',x,5.2,z);const b=put(R,ball(.2,2),'#ffe9a8',x,4.98,z,null,null,'#ffcf5a');b.castShadow=false;const l=new THREE.PointLight('#ffc070',p,14,1.6);l.position.set(x,4.5,z);R.add(l);}
 const f=new THREE.PointLight('#ff8a3e',34,12,1.6);f.position.set(F+.3,1.5,-5.2);R.add(f);
 hemi.intensity=1.75;hemi.color.set('#fff0dc');hemi.groundColor.set('#8a6a55');sun.intensity=.9;sun.color.set('#ffe6c8');sun.position.set(6,16,12);
 controls.minDistance=1;controls.maxPolarAngle=1.6;camera.position.set(.2,6.1,12.2);controls.target.set(0,1.9,-1.9);controls.update();document.querySelectorAll('#bar,#nav,#about').forEach(e=>e.style.visibility='hidden');
 const w=(c,n)=>c.bones[n].getWorldPosition(V());scene.updateMatrixWorld(true);
 const shot=__cast.find(c=>c.o.cue),wait=__cast.find(c=>c.o.cueUp),goal=V(4.2,1.39,1.72);
 for(let q=0;q<4;q++){const a=w(shot,'handslotr'),b=w(shot,'handslotl'),h=Math.atan2(b.x-a.x,b.z-a.z),k=Math.atan2(goal.x-a.x,goal.z-a.z);shot.g.rotation.y+=k-h;shot.g.updateMatrixWorld(true);}
 {const a=w(shot,'handslotr'),d=goal.clone().sub(a).normalize();limb(R,'#e0b56e',a.clone().addScaledVector(d,-.95),goal.clone().addScaledVector(d,-.16),.055,.03);console.log(a.toArray(),w(shot,'handslotl').toArray());}
 {const a=w(wait,'handslotr');limb(R,'#e0b56e',V(a.x,.03,a.z+.05),V(a.x-.05,3.2,a.z-.1),.055,.03);}
 renderer.shadowMap.needsUpdate=true;};

window.__out=async(n,at)=>{document.querySelectorAll('#bar,#nav,#about').forEach(e=>e.style.visibility='hidden');signs.splice(0).forEach(q=>q.removeFromParent());controls.minDistance=1;controls.maxPolarAngle=1.6;
 if(n==='smith'){hammer.visible=false;await person(forge,-1.5,.27,.62,1.6,{k:1.32,sweep:1,body:'Barbarian',head:'Mage',skin:'#e3a77e',hair:'#ece9e2',top:'#3b8f9c',trim:'#7a4a2b',belt:'#8a5a36',pants:'#54433a',boots:'#3f2c20',tie:'#d9692e',clip:'1H_Melee_Attack_Chop',at,wear:h=>{soft(h,new THREE.TorusGeometry(.525,.045,8,24),'#5a3a22',0,.66,0,[1.5,0,0]);for(const s of[-1,1]){soft(h,cyl(.14,.14,.12,16),'#c08a3a',s*.17,.72,.5,[1.35,0,0]);soft(h,cyl(.1,.1,.13,16),'#9fdbe2',s*.17,.72,.51,[1.35,0,0]);}},
   tool:h=>{put(h,cyl(.04,.045,.85,8),'#8a5a2b',0,.28,0);put(h,box(.24,.24,.46),'#6d7683',0,.72,0);put(h,box(.27,.27,.08),'#8b95a3',0,.72,.23);}});
  controls.target.copy(forge.localToWorld(V(-.35,1.75,.2)));camera.position.copy(forge.localToWorld(V(2.6,2.9,6.6)));const c=__cast[0];scene.updateMatrixWorld(true);const h=V(0,.72,0).applyMatrix4(c.bones.handslotr.matrixWorld);forge.worldToLocal(h);console.log(at,'hammer head',h.toArray().map(q=>q.toFixed(2)).join());window.__sayW=forge.localToWorld(V(-1.45,3.45,.6));window.__step=t=>{c.mx.setTime(t*c.clip.duration);c.bent(c.bones);scene.updateMatrixWorld(true);return forge.worldToLocal(V(0,.72,0).applyMatrix4(c.bones.handslotr.matrixWorld)).toArray().map(q=>+q.toFixed(2));};{const q=__step(.555);c.g.position.x+=.24-q[0];c.g.position.z+=.1-q[2];const e=__step(.572);console.log('strike',e.join(),'root',c.g.position.toArray().map(q=>q.toFixed(2)).join());__step(at);window.__sayW=c.bones.head.getWorldPosition(V()).add(V(0,1.6,0));}}
 else{const px=LAKE.x+.2,pz=LAKE.z+LAKE.d-3.95,t=-Math.PI/2-.2,P=new THREE.Group();scene.add(P);await person(P,px-.35,0,pz,t,{k:1.32,seat:G+.5,body:'Rogue_Hooded',head:'Rogue_Hooded',skin:'#c98f66',hair:'#2c211d',top:'#f2c230',collar:'#f7cf45',belt:'#c23b3b',straps:'#d9a82a',pants:'#3f5d7c',boots:'#c23b3b',gloves:'#c98f66',clip:'Sit_Chair_Idle',arms:'2H_Ranged_Aiming',at:.3});
  const c=__cast[0];scene.updateMatrixWorld(true);const a=c.bones.handslotr.getWorldPosition(V()),b=c.bones.handslotl.getWorldPosition(V()),m=a.clone().lerp(b,.5),f=V(Math.sin(t),0,Math.cos(t)),tip=m.clone().addScaledVector(f,3.1).add(V(0,2.0,0)),fl=tip.clone().addScaledVector(f,.3);fl.y=G+.22;const back=a.clone().sub(tip).normalize();
  c.bones.upperarmr.rotation.x+=0;limb(P,'#8a5a2b',a.clone().addScaledVector(back,.35),tip,.055,.02);limb(P,'#f4f1e6',tip,fl,.012,.012);put(P,ball(.13,2),'#d9342f',fl.x,fl.y,fl.z);
  await item(P,DU+'barrel_small.gltf.glb',px+.75,G+.48,pz+.95,0,.55).catch(()=>0);
  controls.target.set(px-1.4,G+1.5,pz-.5);camera.position.set(px-4.6,G+2.7,pz+5.4);window.__sayW=c.bones.head.getWorldPosition(V()).add(V(0,1.55,0));}
 controls.update();renderer.shadowMap.needsUpdate=true;};
window.__card=()=>{card.style.cssText+=';display:block';fill('#ec8fb0','Pam',[['Birthday','Spring 18'],['Lives','Trailer'],['Hearts','4 of 10']],'<b>Loves:</b> Beer, Cactus Fruit, Glazed Yams, Mead, Pale Ale, Parsnip, Parsnip Soup, Piña Colada.<br><b>Read more</b> on the wiki ›','Today','Not talked to yet',true);card.style.left='1125px';card.style.top='250px';window.__sayW=__cast[1].bones.head.getWorldPosition(V()).add(V(0,1.75,0));};
window.__at=()=>{const v=__sayW.clone().project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};
}
