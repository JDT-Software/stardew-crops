// Tested mock-ups for "More room" in ROADMAP.md. The page doesn't load this: it was pasted at the end of index.html's script to try things out.
// It wraps the page's own functions (follow, speak, slide, weather), so fold each part into them properly instead of adding it on top.
// The numbers on the My farm panel are made up. Set window.NAVPROTO=1 before the script to see the new bar.

// ========== 1. cards on a phone, 2. the bar and the map ==========
;{ // ---- prototype: cards on a phone sit at the bottom, and the camera looks at what is left above them
const css=document.createElement('style');css.textContent=`
@media(max-width:620px){.close #bar,.close #bar2{display:none}.close #card{width:auto;left:12px!important;right:12px;transform:translate(0,-100%);max-width:none}.close #say{max-width:calc(100vw - 24px);font-size:18px}.close #say:after{bottom:auto;top:-11px;border-bottom:8px solid #3b2212;border-top:0}#card.told:has(.loves) .mid{max-height:none!important}}
#bar.old{display:none}#bar2{position:fixed;z-index:4;left:50%;bottom:14px;transform:translateX(-50%);display:flex;background:#4a2a14;border:3px solid #3b2212;box-shadow:0 0 0 3px #ffb627,0 6px 0 3px #3b2212;width:min(520px,calc(100% - 34px))}
#bar2 button{flex:1;display:flex;gap:8px;align-items:center;justify-content:center;border:0;border-right:3px solid #3b2212;background:#ffe9b8;min-height:50px;padding:4px 6px;font-size:22px;position:relative}#bar2 button:last-child{border-right:0}#bar2 button[aria-expanded=true]{background:#ffd54f}
#bar2 svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linejoin:round;stroke-linecap:round;flex:none}#bar2 em{position:absolute;top:-10px;right:8px;font-style:normal;background:#d9432f;color:#fff;border:2px solid #3b2212;font-size:17px;line-height:18px;min-width:20px;text-align:center}
@media(max-width:620px){#bar2 button{flex-direction:column;gap:0;font-size:19px;min-height:56px}}
.sheet{position:fixed;z-index:3;left:50%;bottom:84px;transform:translateX(-50%);background:#f3dfb0;border:4px solid #8a4b1f;box-shadow:0 0 0 3px #3b2212,0 12px 26px rgba(0,0,0,.45);box-sizing:border-box}@media(max-width:620px){.sheet{bottom:92px}}
#map{width:min(520px,calc(100% - 24px))}#map svg{display:block;width:100%;height:auto;font-family:'VT323',monospace}#map .p{cursor:pointer}
.row{display:flex;gap:6px;padding:8px;width:min(520px,calc(100% - 24px))}.row button{flex:1;padding:4px 2px;min-height:50px}.row i{display:block;width:14px;height:14px;margin:0 auto 1px;border:2px solid #3b2212}
.row small{display:block;font-size:16px;color:#7a5230}`;document.head.append(css);
const small_=()=>innerWidth<=620,close_=()=>small_()&&tracking&&!indoors();
const f0=follow,s0=speak,l0=slide;let stack=0;
follow=()=>{f0();const on=!!(close_()&&picked);document.body.classList.toggle('close',on);const mid=card.querySelector('.mid');if(!on){if(mid&&mid.dataset.p){mid.style.maxHeight='';delete mid.dataset.p;}return;}
 if(mid){const other=card.offsetHeight-mid.offsetHeight,most=Math.round(innerHeight*(say.hidden?0.42:0.34));mid.style.setProperty('max-height',Math.max(90,most-other)+'px','important');mid.dataset.p=1;}card.style.top=innerHeight-14+'px';cardH=card.offsetHeight;stack=innerHeight-14-cardH;};
speak=()=>{s0();if(!close_()||say.hidden)return;say.style.left='50%';const h=say.offsetHeight;if(picked){say.style.top=stack-7+'px';stack-=h+7;}else{say.style.top=innerHeight-14+'px';stack=innerHeight-14-h;document.body.classList.add('close');}};
slide=dt=>{if(!close_()){l0(dt);return;}const mid=(62+stack)/2,y=.5-mid/innerHeight,k=still.matches?1:1-Math.exp(-dt*7);slideX+=(0-slideX)*k;slideY+=(y-slideY)*k;lens();
 if(tracking&&!tracking.eased&&glide&&stack){tracking.eased=1;const free=(stack-62)/innerHeight;glide.to.far*=Math.max(1,.36/free);}};
if(window.NAVPROTO){
 bar.classList.add('old');const I={season:'<path d="M12 21c0-6 0-9 7-15-1 8-3 11-7 12M12 18C8 17 5 14 5 8c5 2 7 5 7 10"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',farm:'<path d="M12 20S4 15 4 9.500a4 4 0 0 1 8-1.500 4 4 0 0 1 8 1.500C20 15 12 20 12 20z"/>',seek:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>'};
 const b2=document.createElement('div');b2.id='bar2';document.body.append(b2);const sheets={};
 const btn=(k,t,n)=>{const b=document.createElement('button');b.innerHTML='<svg viewBox="0 0 24 24">'+I[k]+'</svg>'+t+(n?'<em>'+n+'</em>':'');b.onclick=()=>open_(k);b.dataset.k=k;b2.append(b);};
 btn('season','Season');btn('map','Map');btn('farm','My farm',3);btn('seek','Search');
 const open_=k=>{for(const q in sheets)sheets[q].hidden=q!==k||!sheets[q].hidden;for(const b of b2.children)b.setAttribute('aria-expanded',!!(sheets[b.dataset.k]&&!sheets[b.dataset.k].hidden));};window.__open=open_;
 const sheet=(k,cls,html)=>{const d=document.createElement('div');d.className='sheet '+cls;if(k==='map')d.id='map';d.innerHTML=html;d.hidden=true;document.body.append(d);sheets[k]=d;return d;};const st=document.createElement('style');st.textContent='.sheet[hidden]{display:none}';document.head.append(st);
 sheet('season','row',[['All','#8fce6a'],['Spring','#7ee06a'],['Summer','#ffd21f'],['Fall','#ff9a3c'],['Winter','#cfeaf5']].map(([n,c])=>`<button><i style="background:${c}"></i>${n}</button>`).join(''));
 sheet('farm','row',[['Today','3 things'],['Crafting','12 to make'],['Bundles','9 left']].map(([n,t])=>`<button>${n}<small>${t}</small></button>`).join(''));
 const lane=l=>'<path d="M'+l.pts.filter((_,n)=>n%2===0||n===l.pts.length-1).map(p=>p.x.toFixed(1)+' '+p.z.toFixed(1)).join('L')+'"/>',field=(o,c)=>`<rect x="-10" y="-5" width="20" height="10" rx="1" fill="${c}" stroke="#5a3418" stroke-width="1.200" transform="translate(${o.x} ${o.z}) rotate(${-o.turn*57})"/>`,
 house=(x,z,w,roof,wall)=>`<g transform="translate(${x} ${z})" stroke="#3b2212" stroke-width="1.100" stroke-linejoin="round"><rect x="${-w/2}" y="-2" width="${w}" height="7" fill="${wall}"/><path d="M${-w/2-1.5} -2L0 -9L${w/2+1.5} -2z" fill="${roof}"/><rect x="-1.500" y="1" width="3" height="4" fill="#3b2212"/></g>`,
 name=(x,z,t)=>`<text x="${x}" y="${z}" text-anchor="middle" font-size="7.200" fill="#2a1608" stroke="#f3dfb0" stroke-width="2.200" paint-order="stroke">${t}</text>`;
 let r_=5;const rr=()=>(r_=r_*16807%2147483647)/2147483647,trees=[];for(let n=0;n<260&&trees.length<64;n++){const x=(rr()-.5)*146,z=-98+rr()*150;if(!clear(x,z,3)&&!inPen(x,z,5)&&!forHall(x,z,5)&&!trees.some(q=>Math.hypot(q[0]-x,q[1]-z)<6)&&(Math.abs(x)>58||z<-72||rr()<.12))trees.push([x,z]);}
 const hit=(x,z,w,h)=>`<rect class="p" x="${x-w/2}" y="${z-h/2}" width="${w}" height="${h}" fill="transparent"/>`;
 sheet('map','',`<svg viewBox="-74 -102 148 152">${trees.map(([x,z])=>`<path d="M${x} ${z-5}l3 6h-6z" fill="#7fa35a" stroke="#4f6e3a" stroke-width=".700"/>`).join('')}<g fill="none" stroke="#b97a50" stroke-width="2.400" stroke-linecap="round">${[...lanes,...lateLanes].map(lane).join('')}</g>
 <ellipse cx="${LAKE.x}" cy="${LAKE.z}" rx="11" ry="6" fill="#5aa7d6" stroke="#2f6f9c" stroke-width="1.200"/><path d="M${PIT.x-10} ${PIT.z+5}l6-13 5 4 5-7 8 16z" fill="#a4a4a8" stroke="#3b2212" stroke-width="1.100"/><path d="M${PIT.x-1} ${PIT.z+5}v-4a2.500 2.500 0 0 1 5 0v4z" fill="#2a1608"/>
 ${field(PLOTS[0],'#8fd06a')}${field(PLOTS[1],'#ffd21f')}${field(PLOTS[2],'#f29a45')}${house(-56,1,13,'#b5432f','#d9694f')}${house(57,-1,12,'#4f86b5','#e9c48a')}${house(HALL.x,HALL.z,13,'#7a4f9a','#c9a06a')}${house(TAVERN.x,TAVERN.z,12,'#c9402f','#e9d2a0')}${house(SHOP.x,SHOP.z,13,'#4f9a98','#b9793c')}
 ${name(-9,-20,'Spring')}${name(8,10.5,'Summer')}${name(-10,39.5,'Fall')}${name(-55,13,'Barns')}${name(56,11,'Coops')}${name(HALL.x+2,HALL.z+12,'Community Center')}${name(TAVERN.x,TAVERN.z-11,'Tavern')}${name(LAKE.x+1,LAKE.z+13,'Fishing')}${name(PIT.x,PIT.z+12,'Mines')}${name(SHOP.x,SHOP.z+12,'Crafting')}
 <g transform="translate(16 20)"><circle r="3.400" fill="#d9432f" stroke="#fff4d6" stroke-width="1.300"/><circle r="5.400" fill="none" stroke="#d9432f" stroke-width=".800"/></g></svg>`);
 document.getElementById('seek-open').style.display='none';
}}

// ========== 3. season and time of day ==========
;{ // ---- prototype: a time of day over whatever season is picked. Hours run from 6 to 26, which is 2 AM
const NIGHTFALL=[20,20,20,19,18]; // All, Spring, Summer, Fall, Winter: when it gets dark, from the wiki's Day Cycle page
const C=c=>new THREE.Color(c),soft=(a,b,v)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k);};
let hour=12,now=12,moved=true;const top=C(LOOK.skyTop[0]),low=C(LOOK.skyLow[0]),aim=new THREE.Color(),w0=weather;
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:260},(_,n)=>{const a=n*2.399,h=0.12+0.85*((n*37%101)/101),r=Math.sqrt(1-h*h);return[Math.cos(a)*r*400,h*400,Math.sin(a)*r*400];}).flat(),3)),new THREE.PointsMaterial({color:'#fff6d8',size:2.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(stars);
const disc=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,196,96,.95)');r.addColorStop(.35,'rgba(255,170,70,.4)');r.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const glows=[];const glow=(x,y,z,k)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:disc,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.set(x,y,z);s.scale.setScalar(k);s.raycast=()=>{};scene.add(s);glows.push(s);};
for(const p of pens)glow(p.home[0]-p.side*2.6,2.6,p.home[1]+1,8);for(const [o,z] of[[HALL,6],[TAVERN,5.4]]){const [x,q]=out(o,0,z);glow(x,2.6,q,13);}{const [x,z]=out(SHOP,0,3);glow(x,2.6,z,13);}{const [x,z]=out(PIT,0,2.4);glow(x,2.6,z,8);}
weather=(t,dt)=>{w0(t,dt);const k=still.matches?1:1-Math.exp(-dt*2.6),s=season;top.lerp(aim.set(LOOK.skyTop[s]),k);low.lerp(aim.set(LOOK.skyLow[s]),k);
 if(Math.abs(hour-now)>0.004||calm>0){now+=(hour-now)*(still.matches?1:1-Math.exp(-dt*5));if(++tick%3===0)renderer.shadowMap.needsUpdate=true;}
 const N=NIGHTFALL[s],night=soft(N-1,N+2.6,now),dusk=Math.max(0,1-Math.abs(now-(N-0.4))/1.9),dawn=Math.max(0,1-(now-6)/2.4);
 blend.skyTop.copy(top).lerp(aim.set('#5b4f9c'),dusk*0.7).lerp(aim.set('#0c1536'),night);blend.skyLow.copy(low).lerp(aim.set('#ffc79a'),dawn*0.7).lerp(aim.set('#ff9560'),dusk*0.85).lerp(aim.set('#26356b'),night*0.94);
 sun.color.copy(blend.sunlight).lerp(aim.set('#ffb27a'),dawn*0.6).lerp(aim.set('#ff8f4a'),dusk*0.8).lerp(aim.set('#9fb8ff'),night);sun.intensity=mix.sun*(1-0.3*dawn)*(1-0.72*night);
 hemi.color.copy(blend.bounce).lerp(aim.set('#ffb99a'),dusk*0.5).lerp(aim.set('#7f97ea'),night);hemi.intensity=mix.sky*(1-0.22*dusk)*(1-0.5*night);scene.fog.color.copy(blend.skyLow);
 const day=Math.min(1,(now-6)/(N-6)),a=Math.PI*(0.12+0.76*day),swing=Math.abs(now-12)<0.01?0:1;if(swing){const big=night>0.55?1:0;sun.position.set(big?-30:Math.cos(a)*70,big?70:18+Math.sin(a)*62,big?30:34).multiplyScalar(sun.position.length()/84);}
 stars.material.opacity=soft(0.45,1,night);stars.visible=night>0.4;for(const g of glows){g.material.opacity=night*0.85;g.visible=night>0.02;}};
window.__time=h=>{hour=h;};
if(window.NAVPROTO&&window.__open){const d=document.querySelector('.sheet.row');d.classList.remove('row');d.classList.add('sky');const buttons=d.innerHTML;
 d.innerHTML='<div class="leaves">'+buttons+'</div><label class="clock"><span><b></b><em></em></span><input type="range" min="6" max="26" step="0.5" value="12" aria-label="Time of day"></label>';
 const st=document.createElement('style');st.textContent=`.sky{width:min(520px,calc(100% - 24px));padding:8px}.leaves{display:flex;gap:6px}.leaves button{flex:1;padding:4px 2px;min-height:52px}.leaves i{display:block;width:14px;height:14px;margin:0 auto 1px;border:2px solid #3b2212}.clock{display:block;margin-top:8px}.clock span{display:flex;justify-content:space-between;font-size:21px;margin:0 2px 4px}.clock b{font-weight:400}.clock em{font-style:normal;color:#7a5230;font-size:18px}
 .clock input{appearance:none;width:100%;height:44px;margin:0;border:3px solid #3b2212;box-sizing:border-box;background:linear-gradient(90deg,#ffc79a 0,#8fd0f5 14%,#6fc0f2 55%,#ff9560 68%,#3a3f86 80%,#0c1536 100%);display:block;cursor:pointer}.clock input::-webkit-slider-thumb{appearance:none;width:26px;height:44px;background:#ffd54f;border:3px solid #3b2212;box-shadow:0 0 0 3px #fff4d6}.clock input::-moz-range-thumb{width:20px;height:40px;background:#ffd54f;border:3px solid #3b2212;border-radius:0}#bar2 small{font-size:16px;color:#7a5230;line-height:1}`;document.head.append(st);
 const r=d.querySelector('input'),say_=h=>{const H=Math.floor(h)%24,m=h%1?'30':'00';return(H%12||12)+(m==='00'?'':':'+m)+(H<12?' AM':' PM');},b2=document.querySelector('#bar2 [data-k=season]');
 const show_=()=>{const N=NIGHTFALL[season],n=season?SEASONS[season-1]:'All';d.querySelector('b').textContent=say_(hour);d.querySelector('em').textContent='Dark from '+say_(N);b2.innerHTML=b2.querySelector('svg').outerHTML+'<span>'+n+'</span><small>'+say_(hour)+'</small>';d.querySelectorAll('.leaves button').forEach((b,j)=>b.setAttribute('aria-pressed',j===season));};
 r.oninput=()=>{hour=+r.value;show_();};window.__pick=(s,h)=>{highlight(s-1);hour=h;r.value=h;setTimeout(show_,50);};show_();}
}
