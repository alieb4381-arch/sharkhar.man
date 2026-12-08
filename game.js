import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const fa = n => Math.floor(n).toLocaleString('fa-IR');
const STORE = 'sharKhermanSaveV1';
const CAT_NAMES = ['صورتی','ببری','سیاه','سفید','نارنجی','قهوه‌ای','زخمی','رنگین‌کمانی','آبی آسمانی','سیاه‌وسفید','آبی‌وقرمز','ببری سیاه‌وسفید'];
const CAT_COLORS = ['#f28dbd','#d88942','#242532','#f3f1ed','#f28b36','#8b563b','#b5a4a0','#b78be8','#78c8ed','#e8e8e8','#3985df','#e5e4dc'];
const MOUSE_NAMES = ['خاکستری','قهوه‌ای','سفید','صورتی','طلایی','بنفش','آبی','سبز','نارنجی','خال‌دار','کرم','ذغالی'];
const MOUSE_COLORS = ['#9298a8','#9a6746','#f2eee8','#f39bb7','#d7aa4d','#a78ad6','#73bce8','#78b78b','#e28a4e','#b9a38d','#d8c3a0','#4d5363'];
let saved = loadSave(), selectedRole='mouse', mode='ai', catChoice=0, mouseChoice=0, game=null, soundOn=true;
function loadSave(){try{return JSON.parse(localStorage.getItem(STORE))||{cat:0,mouse:0,theme:'galaxy',catScore:0,mouseScore:0,games:0,history:[]}}catch{return {cat:0,mouse:0,theme:'galaxy',catScore:0,mouseScore:0,games:0,history:[]}}}
function persist(){localStorage.setItem(STORE,JSON.stringify(saved))}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
function showScreen(id){$$('.screen').forEach(s=>s.classList.remove('active'));$('#'+id).classList.add('active');if(id==='scoresScreen')renderScores()}
function applyTheme(t){saved.theme=t;persist();$('#app').className='theme-'+t;$$('.theme-choice').forEach(b=>b.classList.toggle('active',b.dataset.theme===t))}
function buildCharacterChoices(){
 const cat=$('#catChoices'),mouse=$('#mouseChoices');cat.innerHTML='';mouse.innerHTML='';
 CAT_NAMES.forEach((name,i)=>{const b=document.createElement('button');b.className='character-card'+(i===catChoice?' selected':'');b.innerHTML=`<span class="avatar" style="color:${CAT_COLORS[i]}">🐱</span><small>${name}</small>`;b.onclick=()=>{catChoice=i;$$('#catChoices .character-card').forEach((x,j)=>x.classList.toggle('selected',j===i))};cat.append(b)});
 MOUSE_NAMES.forEach((name,i)=>{const b=document.createElement('button');b.className='character-card'+(i===mouseChoice?' selected':'');b.innerHTML=`<span class="avatar" style="color:${MOUSE_COLORS[i]}">🐭</span><small>${name}</small>`;b.onclick=()=>{mouseChoice=i;$$('#mouseChoices .character-card').forEach((x,j)=>x.classList.toggle('selected',j===i))};mouse.append(b)});
}
function renderScores(){
 $('#totalCat').textContent=fa(saved.catScore);$('#totalMouse').textContent=fa(saved.mouseScore);$('#totalGames').textContent=fa(saved.games);
 const h=$('#scoreHistory');h.innerHTML='';if(!saved.history.length){h.innerHTML='<div class="empty-state">هنوز مسابقه‌ای ثبت نشده؛ اولین بازی را شروع کن!</div>';return}
 saved.history.slice(0,12).forEach(r=>{const row=document.createElement('div');row.className='score-row';row.innerHTML=`<span>${r.result==='cat'?'🐱 گربه برنده شد':'🐭 موش فرار کرد'} <small> · ${r.mode==='ai'?'هوش مصنوعی':'دونفره'}</small></span><b>${r.cat>=0?'+':''}${fa(r.cat)} / ${r.mouse>=0?'+':''}${fa(r.mouse)}</b>`;h.append(row)});
}
function setup(role){selectedRole=role;catChoice=saved.cat||0;mouseChoice=saved.mouse||0;$('#roleBanner').textContent=role==='mouse'?'🐭 تو موشی! از دست گربه فرار کن و خروجی را پیدا کن.':'🐱 تو گربه‌ای! موش را قبل از فرارش پیدا کن.';buildCharacterChoices();showCharacterPanel(role);showScreen('setupScreen')}
$$('.choice-card').forEach(b=>b.addEventListener('click',()=>setup(b.dataset.role)));
function showCharacterPanel(which){
 $$('.character-tab').forEach(tab=>{const active=tab.dataset.characterTab===which;tab.classList.toggle('active',active);tab.setAttribute('aria-selected',String(active))});
 $('#catPanel').hidden=which!=='cat';$('#mousePanel').hidden=which!=='mouse';
 $('#catPanel').classList.toggle('active',which==='cat');$('#mousePanel').classList.toggle('active',which==='mouse');
}
$$('.character-tab').forEach(tab=>tab.addEventListener('click',()=>showCharacterPanel(tab.dataset.characterTab)));
$('#scoresHome').onclick=()=>showScreen('scoresScreen');$('#homeBtn').onclick=()=>{if(game){game.dispose();game=null}showScreen('homeScreen')};
$$('[data-back]').forEach(b=>b.addEventListener('click',()=>{if(game){game.dispose();game=null}showScreen(b.dataset.back)}));
$$('.mode-card').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;$$('.mode-card').forEach(x=>x.classList.toggle('selected',x===b))}));
$$('.theme-choice').forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.theme)));
$('#helpBtn').onclick=()=>$('#helpModal').classList.remove('hidden');$('#closeHelp').onclick=()=>$('#helpModal').classList.add('hidden');
$('#soundBtn').onclick=()=>{soundOn=!soundOn;$('#soundBtn').style.opacity=soundOn?'1':'.45';toast(soundOn?'صدا روشن شد':'صدا خاموش شد')};
$('#resetScores').onclick=()=>{if(confirm('همه‌ی امتیازات پاک شوند؟')){saved.catScore=0;saved.mouseScore=0;saved.games=0;saved.history=[];persist();renderScores()}};
$('#startGame').onclick=()=>{saved.cat=catChoice;saved.mouse=mouseChoice;persist();startGame()};
function startGame(){if(game){game.dispose();game=null}showScreen('gameScreen');$('#pauseOverlay').classList.add('hidden');$('#resultOverlay').classList.add('hidden');$('#loadingGame').style.display='grid';try{game=new MazeGame(mode,selectedRole,catChoice,mouseChoice)}catch(e){console.error(e);toast('ساخت بازی سه‌بعدی ناموفق بود؛ WebGL را بررسی کن.');showScreen('setupScreen')}}
$('#pauseBtn').onclick=()=>{if(game&&!game.finished){game.paused=true;$('#pauseOverlay').classList.remove('hidden')}};
$('#resumeBtn').onclick=()=>{if(game){game.paused=false;game.last=performance.now();$('#pauseOverlay').classList.add('hidden')}};
$('#restartBtn').onclick=()=>startGame();$('#againBtn').onclick=()=>startGame();

const DIRS=[{x:0,z:-1,d:'up'},{x:1,z:0,d:'right'},{x:0,z:1,d:'down'},{x:-1,z:0,d:'left'}];
const keyOf=p=>`${p.x},${p.z}`;
const manhattan=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

class MazeGame{
 constructor(gameMode,role,catIndex,mouseIndex){
  this.mode=gameMode;this.role=role;this.catIndex=catIndex;this.mouseIndex=mouseIndex;
  this.paused=false;this.finished=false;this.remaining=600;this.catScore=0;this.mouseScore=0;
  this.keys={cat:null,mouse:null};this.moveClock=0;this.aiClock=0;this.last=performance.now();
  this.size=41;this.cell=2;this.moveEvery=.16;this.map=[];this.exitTiles=[];this.moving={cat:null,mouse:null};
  this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#9eb9c2');this.scene.fog=new THREE.Fog('#9eb9c2',35,105);
  this.camera=new THREE.PerspectiveCamera(47,1,.1,190);
  this.renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});
  this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));this.renderer.outputColorSpace=THREE.SRGBColorSpace;
  this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.12;
  $('#gameViewport').appendChild(this.renderer.domElement);
  this.makeMap();this.makeWorld();this.makePlayers();this.setControls();this.resize=()=>this.onResize();window.addEventListener('resize',this.resize);
  this.onResize();$('#loadingGame').style.display='none';this.frame=this.frame.bind(this);this.raf=requestAnimationFrame(this.frame);this.updateHud();
 }
 makeMap(){
  const n=this.size;this.map=Array.from({length:n},()=>Array(n).fill(1));
  const stack=[{x:1,z:1}];this.map[1][1]=0;
  while(stack.length){
   const p=stack[stack.length-1],dirs=DIRS.slice().sort(()=>Math.random()-.5);let moved=false;
   for(const d of dirs){const nx=p.x+d.x*2,nz=p.z+d.z*2;if(nx>0&&nz>0&&nx<n-1&&nz<n-1&&this.map[nz][nx]===1){this.map[p.z+d.z][p.x+d.x]=0;this.map[nz][nx]=0;stack.push({x:nx,z:nz});moved=true;break}}
   if(!moved)stack.pop();
  }
  // Break a small number of walls to create alternative loops and tactical routes.
  for(let i=0;i<Math.floor(n*n*.055);i++){const x=1+Math.floor(Math.random()*(n-2)),z=1+Math.floor(Math.random()*(n-2));if(this.map[z][x]===1&&((this.map[z][x-1]===0&&this.map[z][x+1]===0)||(this.map[z-1][x]===0&&this.map[z+1][x]===0)))this.map[z][x]=0}
  const floors=[];for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++)if(this.map[z][x]===0)floors.push({x,z});
  this.start={x:1,z:1};
  const deadEnds=floors.filter(p=>DIRS.filter(d=>!this.blocked(p.x+d.x,p.z+d.z)).length===1&&manhattan(p,this.start)>14);
  const candidates=(deadEnds.length?deadEnds:floors).sort((a,b)=>manhattan(b,this.start)-manhattan(a,this.start));
  this.exitTiles=[...candidates.slice(0,Math.min(3,candidates.length))].sort(()=>Math.random()-.5);
  this.exitTiles=this.exitTiles.length?this.exitTiles:[floors[floors.length-1]];
  this.exit=this.exitTiles[0];
  this.catPos={...this.start};
  const valid=floors.filter(p=>manhattan(p,this.start)>12&&Math.min(...this.exitTiles.map(e=>manhattan(p,e)))>6);
  this.mousePos={...(valid.length?pick(valid):this.exitTiles[this.exitTiles.length-1])};
  this.map[this.mousePos.z][this.mousePos.x]=0;
 }
 blocked(x,z){return z<0||x<0||z>=this.size||x>=this.size||this.map[z][x]===1}
 world(p){return new THREE.Vector3(p.x*this.cell-this.offset,0,p.z*this.cell-this.offset)}
 makeWorld(){
  this.offset=(this.size-1)*this.cell/2;
  this.scene.add(new THREE.HemisphereLight(0xeaf8ff,0x53635c,2.05));
  const sun=new THREE.DirectionalLight(0xffe7c7,2.4);sun.position.set(-22,38,24);this.scene.add(sun);
  const fill=new THREE.DirectionalLight(0x9abaff,.65);fill.position.set(25,16,-25);this.scene.add(fill);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(this.size*this.cell+12,this.size*this.cell+12),new THREE.MeshStandardMaterial({color:'#536d5b',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;this.scene.add(ground);
  const floorGeo=new THREE.BoxGeometry(this.cell-.08,.13,this.cell-.08),wallGeo=new THREE.BoxGeometry(this.cell,2.55,this.cell);
  const floorMat=new THREE.MeshStandardMaterial({color:'#b9aa8e',roughness:.95}),wallMat=new THREE.MeshStandardMaterial({color:'#71848a',roughness:.88});
  const capMat=new THREE.MeshStandardMaterial({color:'#a7b6b4',roughness:.8});
  const floorCount=this.map.flat().filter(v=>v!==1).length,wallCount=this.size*this.size-floorCount;
  const floors=new THREE.InstancedMesh(floorGeo,floorMat,floorCount),walls=new THREE.InstancedMesh(wallGeo,wallMat,wallCount),caps=new THREE.InstancedMesh(new THREE.BoxGeometry(2.02,.14,2.02),capMat,wallCount);
  const dummy=new THREE.Object3D(),c1=new THREE.Color(),c2=new THREE.Color();let fi=0,wi=0;
  for(let z=0;z<this.size;z++)for(let x=0;x<this.size;x++){
   const wx=x*this.cell-this.offset,wz=z*this.cell-this.offset;
   if(this.map[z][x]!==1){dummy.position.set(wx,-.01,wz);dummy.rotation.set(0,0,0);dummy.updateMatrix();floors.setMatrixAt(fi,dummy.matrix);c1.set((x+z)%3===0?'#c4b698':'#b4a486');floors.setColorAt(fi,c1);fi++}
   else{dummy.position.set(wx,1.25,wz);dummy.updateMatrix();walls.setMatrixAt(wi,dummy.matrix);dummy.position.set(wx,2.57,wz);dummy.updateMatrix();caps.setMatrixAt(wi,dummy.matrix);if((x*3+z)%5===0){c2.set('#84989a');walls.setColorAt(wi,c2)}wi++}
  }
  floors.instanceMatrix.needsUpdate=true;walls.instanceMatrix.needsUpdate=true;caps.instanceMatrix.needsUpdate=true;this.scene.add(floors,walls,caps);
  // Sparse lanterns and small stones add atmosphere without heavy geometry.
  const deco=new THREE.Group();const stoneGeo=new THREE.DodecahedronGeometry(.12,0),stoneMat=new THREE.MeshStandardMaterial({color:'#7c8e78',roughness:1});
  for(let i=0;i<65;i++){const x=1+Math.floor(Math.random()*(this.size-2)),z=1+Math.floor(Math.random()*(this.size-2));if(this.map[z][x]!==1){const s=new THREE.Mesh(stoneGeo,stoneMat);s.position.set(x*this.cell-this.offset,.1,z*this.cell-this.offset);s.scale.set(rand(.7,1.6),rand(.5,1),rand(.7,1.6));deco.add(s)}}
  this.scene.add(deco);
  this.portals=[];
  for(const p of this.exitTiles){const g=new THREE.Group(),ring=new THREE.Mesh(new THREE.TorusGeometry(.78,.13,8,24),new THREE.MeshStandardMaterial({color:'#ffd46d',emissive:'#9c6816',emissiveIntensity:.85,metalness:.25,roughness:.35}));ring.rotation.x=Math.PI/2;g.add(ring);const glow=new THREE.PointLight(0xffd16a,1.1,8);glow.position.y=1.1;g.add(glow);g.position.set(p.x*this.cell-this.offset,.22,p.z*this.cell-this.offset);this.scene.add(g);this.portals.push(g)}
  this.exitMesh=this.portals[0];
 }
 makeAnimal(isCat,index){
  const group=new THREE.Group(),fur=new THREE.MeshStandardMaterial({color:isCat?CAT_COLORS[index]:MOUSE_COLORS[index],roughness:.8}),dark=new THREE.MeshStandardMaterial({color:isCat?'#4b3542':'#62464d'}),white=new THREE.MeshStandardMaterial({color:'#fffaf1'}),black=new THREE.MeshStandardMaterial({color:'#20202b'}),pink=new THREE.MeshStandardMaterial({color:'#ed91a8'});
  const parts={legs:[],tail:null,body:null,head:null};
  const sphere=(r,mat,scale,pos)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),mat);m.scale.set(...scale);m.position.set(...pos);group.add(m);return m};
  parts.body=sphere(isCat?.58:.43,fur,[1,.78,isCat?1.18:1.3],[0,.66,0]);
  parts.head=sphere(isCat?.43:.34,fur,[1,1,1],[0,1.08,.52]);
  if(isCat){
   for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.19,.4,5),fur);ear.position.set(side*.28,1.43,.55);ear.rotation.z=side*-.25;group.add(ear);const inner=new THREE.Mesh(new THREE.ConeGeometry(.09,.23,5),pink);inner.position.set(side*.28,1.44,.64);inner.rotation.z=side*-.25;group.add(inner);sphere(.055,white,[1,1,1],[side*.16,1.14,.89]);sphere(.027,black,[1,1,1],[side*.16,1.13,.94])}
   sphere(.06,pink,[1,.65,.65],[0,1,.96]);
   const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.75,-.48),new THREE.Vector3(.08,1,-.78),new THREE.Vector3(.28,.85,-1),new THREE.Vector3(.36,.65,-.94)]);
   parts.tail=new THREE.Mesh(new THREE.TubeGeometry(tailCurve,16,.075,7,false),fur);group.add(parts.tail);
  }else{
   for(const side of [-1,1]){sphere(.17,pink,[1,1,1],[side*.24,1.36,.48]);sphere(.045,black,[1,1,1],[side*.12,1.13,.82])}
   sphere(.07,pink,[1,1,1],[0,1.01,.86]);
   const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.55,-.35),new THREE.Vector3(.15,.72,-.62),new THREE.Vector3(.38,.62,-.82)]);parts.tail=new THREE.Mesh(new THREE.TubeGeometry(tailCurve,12,.035,6,false),pink);group.add(parts.tail);
  }
  for(const x of [-.24,.24])for(const z of [-.27,.27]){const leg=sphere(.14,fur,[.78,.62,.85],[x,.25,z]);parts.legs.push(leg)}
  // Style-specific markings: stripes, scars, spots and multi-colour bands.
  if(isCat&&[1,6,7,11].includes(index)){
   for(let k=-1;k<=1;k++){const mat=new THREE.MeshStandardMaterial({color:index===7?['#ff6380','#ffd45d','#55d6a0'][k+1]:'#3c3030'});const stripe=new THREE.Mesh(new THREE.BoxGeometry(.11,.055,.64),mat);stripe.position.set(k*.22,1.16,.5);group.add(stripe)}
  }
  if(isCat&&index===6){for(let i=0;i<3;i++){const scar=new THREE.Mesh(new THREE.BoxGeometry(.035,.025,.22),pink);scar.position.set(-.12+i*.09,1.2,.91);scar.rotation.y=-.35;group.add(scar)}}
  if(isCat&&index===9){const patch=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),dark);patch.scale.set(1,.8,.25);patch.position.set(.24,1.22,.72);group.add(patch)}
  if(!isCat&&[9].includes(index)){for(const [x,z] of [[-.2,.15],[.18,-.12],[.05,.28]])sphere(.075,dark,[1,.6,1],[x,.92,z])}
  if(!isCat&&index===11){const brow=sphere(.16,dark,[1,.3,.25],[0,1.31,.5]);}
  group.userData.parts=parts;group.userData.isCat=isCat;return group;
 }
 makePlayers(){
  this.cat=this.makeAnimal(true,this.catIndex);this.mouse=this.makeAnimal(false,this.mouseIndex);this.scene.add(this.cat,this.mouse);
  this.cat.position.copy(this.world(this.catPos));this.mouse.position.copy(this.world(this.mousePos));this.cat.rotation.y=Math.PI;this.mouse.rotation.y=Math.PI;
  this.player=this.mode==='ai'?(this.role==='cat'?this.cat:this.mouse):(this.role==='cat'?this.cat:this.mouse);
 }
 setControls(){
  const left=$('#leftPad'),right=$('#rightPad');left.classList.toggle('hidden',this.mode!=='local');right.style.display='';
  this.bindPad(left,this.mode==='local'?'cat':(this.role==='cat'?'cat':'mouse'));
  this.bindPad(right,this.mode==='local'?'mouse':(this.role==='cat'?'cat':'mouse'));
  this.keyHandler=e=>{const k=e.key.toLowerCase();let dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key],who='mouse';if(['w','a','s','d'].includes(k)){dir={w:'up',s:'down',a:'left',d:'right'}[k];who='cat'}else if(dir){who=this.mode==='local'?'mouse':(this.role==='cat'?'cat':'mouse')}if(dir){e.preventDefault();this.keys[who]=dir}};
  this.keyUp=e=>{const k=e.key.toLowerCase();if(['w','a','s','d'].includes(k))this.keys.cat=null;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))this.keys[this.mode==='local'?'mouse':(this.role==='cat'?'cat':'mouse')]=null};
  window.addEventListener('keydown',this.keyHandler);window.addEventListener('keyup',this.keyUp);
 }
 bindPad(el,who){if(!el)return;el.querySelectorAll('button').forEach(btn=>{const dir=btn.dataset.dir;const down=e=>{e.preventDefault();this.keys[who]=dir;btn.classList.add('pressed');try{btn.setPointerCapture(e.pointerId)}catch{}};const up=e=>{e.preventDefault();if(this.keys[who]===dir)this.keys[who]=null;btn.classList.remove('pressed')};btn.addEventListener('pointerdown',down,{passive:false});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,up,{passive:false}))})}
 beginMove(who,dir){
  if(!dir||this.moving[who])return;
  const p=who==='cat'?this.catPos:this.mousePos,d=DIRS.find(v=>v.d===dir);if(!d)return;
  const nx=p.x+d.x,nz=p.z+d.z;if(this.blocked(nx,nz))return;
  const from={x:p.x,z:p.z},to={x:nx,z:nz};p.x=nx;p.z=nz;
  const obj=who==='cat'?this.cat:this.mouse;obj.rotation.y=Math.atan2(d.x,d.z);
  this.moving[who]={from,to,elapsed:0,duration:this.moveEvery};
 }
 updateMove(who,dt){
  const m=this.moving[who];if(!m)return; m.elapsed+=dt;const t=Math.min(1,m.elapsed/m.duration),smooth=t*t*(3-2*t),obj=who==='cat'?this.cat:this.mouse;
  const a=this.world(m.from),b=this.world(m.to);obj.position.x=THREE.MathUtils.lerp(a.x,b.x,smooth);obj.position.z=THREE.MathUtils.lerp(a.z,b.z,smooth);
  if(t>=1){obj.position.x=b.x;obj.position.z=b.z;this.moving[who]=null}
 }
 findPath(from,to){
  const q=[from],prev=new Map([[keyOf(from),null]]);let found=false;
  for(let i=0;i<q.length;i++){const p=q[i];if(p.x===to.x&&p.z===to.z){found=true;break}for(const d of DIRS){const x=p.x+d.x,z=p.z+d.z,k=x+','+z;if(!this.blocked(x,z)&&!prev.has(k)){prev.set(k,p);q.push({x,z})}}}
  if(!found)return null;let p=to,path=[];while(p){path.push(p);p=prev.get(keyOf(p))}return path.reverse();
 }
 chooseMouseEscape(){
  const paths=this.exitTiles.map(exit=>this.findPath(this.mousePos,exit)).filter(p=>p&&p.length>1);
  if(!paths.length)return null;
  // Prefer the shortest exit path, with a bonus for routes that keep distance from the cat.
  let best=null,bestScore=-Infinity;
  for(const path of paths){const next=path[1],dist=manhattan(next,this.catPos),score=dist*1.8-path.length*.42+Math.random()*.8;if(score>bestScore){bestScore=score;best=next}}
  return best;
 }
 aiStep(){
  if(this.mode!=='ai')return;
  if(this.role==='mouse'){
   const path=this.findPath(this.catPos,this.mousePos);if(path&&path.length>1){const n=path[1];this.beginMove('cat',n.x>this.catPos.x?'right':n.x<this.catPos.x?'left':n.z>this.catPos.z?'down':'up')}
  }else{
   const n=this.chooseMouseEscape();if(n)this.beginMove('mouse',n.x>this.mousePos.x?'right':n.x<this.mousePos.x?'left':n.z>this.mousePos.z?'down':'up');
  }
 }
 checkState(){
  const cat=this.catPos,mouse=this.mousePos;
  if(cat.x===mouse.x&&cat.z===mouse.z){this.end('cat','caught');return}
  if(this.exitTiles.some(p=>p.x===mouse.x&&p.z===mouse.z)){this.end('mouse','escape');return}
 }
 frame(now){
  if(this.finished)return;this.raf=requestAnimationFrame(this.frame);if(this.paused)return;
  const dt=Math.min((now-this.last)/1000,.06);this.last=now;this.remaining=Math.max(0,this.remaining-dt);
  if(this.remaining<=0){this.end(this.mode==='ai'?(this.role==='mouse'?'mouse':'cat'):'mouse','time');return}
  this.aiClock+=dt;
  // Start the next grid step as soon as the previous animation ends.
  // Keeping the input held now produces uninterrupted movement instead of a stop between tiles.
  if(this.mode==='local'){
   if(!this.moving.cat)this.beginMove('cat',this.keys.cat);
   if(!this.moving.mouse)this.beginMove('mouse',this.keys.mouse);
  }else{
   const human=this.role==='cat'?'cat':'mouse';
   if(!this.moving[human])this.beginMove(human,this.keys[human]);
  }
  if(this.mode==='ai'&&this.aiClock>=this.moveEvery*1.12){this.aiClock=0;this.aiStep()}
  this.updateMove('cat',dt);this.updateMove('mouse',dt);this.checkState();
  const focus=this.player,desired=new THREE.Vector3(focus.position.x+5.8,17.5,focus.position.z+10.2);
  this.camera.position.lerp(desired,1-Math.pow(.001,dt));this.camera.lookAt(focus.position.x,.5,focus.position.z);
  const bob=Math.sin(now*.012)*.055;
  for(const [obj,phase] of [[this.cat,0],[this.mouse,1.3]]){const parts=obj.userData.parts;obj.position.y=.02+Math.abs(Math.sin(now*.014+phase))*.075;parts.body.rotation.x=Math.sin(now*.014+phase)*.035;parts.head.rotation.x=Math.sin(now*.014+phase+.7)*.035;parts.legs.forEach((leg,i)=>{leg.position.y=.23+Math.sin(now*.025+phase+(i%2)*Math.PI)*.045});if(parts.tail)parts.tail.rotation.x=Math.sin(now*.009+phase)*.18}
  this.portals.forEach((p,i)=>{p.rotation.y+=dt*.5;p.children[0].rotation.z+=dt*.3});
  this.renderer.render(this.scene,this.camera);this.updateHud();
 }
 updateHud(){
  const m=Math.floor(this.remaining/60),s=Math.floor(this.remaining%60);
  $('#timer').textContent=`${fa(m).padStart(2,'۰')}:${fa(s).padStart(2,'۰')}`;
  $('#catScore').textContent=fa(this.catScore);$('#mouseScore').textContent=fa(this.mouseScore);
  $('#statusLabel').textContent=this.mode==='ai'?(this.role==='cat'?'موش را پیدا کن!':'به یکی از خروجی‌ها برس!'):'گربه دنبال موش است!';
  $('#mazeHint').textContent=`${fa(this.exitTiles.length)} خروجی در هزارتو`;
 }
 onResize(){const w=$('#gameViewport').clientWidth,h=$('#gameViewport').clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false)}
 end(winner,reason){
  if(this.finished)return;this.finished=true;cancelAnimationFrame(this.raf);
  const catDelta=winner==='cat'?10:-15,mouseDelta=winner==='mouse'?10:-15;
  saved.catScore+=catDelta;saved.mouseScore+=mouseDelta;saved.games++;
  saved.history.unshift({result:winner,cat:catDelta,mouse:mouseDelta,mode:this.mode,date:Date.now()});saved.history=saved.history.slice(0,30);persist();
  $('#resultEmoji').textContent=winner==='cat'?'🐱🏆':'🐭✨';$('#resultTitle').textContent=winner==='cat'?'گربه برنده شد!':'موش فرار کرد!';
  $('#resultText').textContent=reason==='caught'?'گربه موش را گرفت.':reason==='escape'?'موش پیش از پیدا شدن به یکی از خروجی‌ها رسید.':'زمان مسابقه تمام شد.';
  $('#resultPoints').textContent=`گربه ${catDelta>0?'+':''}${fa(catDelta)} امتیاز  ·  موش ${mouseDelta>0?'+':''}${fa(mouseDelta)} امتیاز`;
  $('#resultOverlay').classList.remove('hidden');
 }
 dispose(){
  cancelAnimationFrame(this.raf);window.removeEventListener('resize',this.resize);window.removeEventListener('keydown',this.keyHandler);window.removeEventListener('keyup',this.keyUp);
  if(this.renderer){this.renderer.dispose();this.renderer.domElement.remove()}
  $('#leftPad').classList.add('hidden');
 }
}
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('selectstart',e=>e.preventDefault());
applyTheme(saved.theme||'galaxy');$$('.theme-choice').forEach(b=>b.classList.toggle('active',b.dataset.theme===saved.theme));showScreen('homeScreen');
