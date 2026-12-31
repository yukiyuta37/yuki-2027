const OPEN=Date.UTC(2026,11,31,22); // منتصف ليلة 1/1/2027 بتوقيت القاهرة (UTC+2)
const LATER=Date.UTC(2027,11,31,22);
const $=s=>document.querySelector(s);
const el=(tag,cls,text,click)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;if(click)e.onclick=click;return e};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('yuki-'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('yuki-'+k,JSON.stringify(v))}catch{}};
const DEV=false;
let at=0,page=-1,found=load('stars2',[]),wishes=load('wishes',[]),test=false,opened=false,hold,timer;

for(let i=0;i<60;i++){const s=el('i');s.style.cssText=`top:${Math.random()*100}%;left:${Math.random()*100}%;animation-delay:${Math.random()*5}s`;$('#stars').append(s)}

function enter(){opened=true;$('#lock').hidden=true;$('#app').hidden=false;go(0);if(!test&&!load('seen',0)){save('seen',1);show()}}
function relock(){place(0);test=false;opened=false;$('#app').hidden=true;$('#lock').hidden=false;document.body.dataset.s=0;document.body.style.backgroundImage='';tick()}
function tick(){
 clearTimeout(timer);if(opened)return;
 const left=OPEN-Date.now();
 if(left<=0){enter();return}
 if(left<=4000){opened=true;if(left>2500){save('seen',1);show(enter,(4000-left)/1000)}else enter();return}
 const s=Math.ceil(left/1000),p=n=>String(n).padStart(2,'0');
 $('#count').textContent=`${Math.floor(s/86400)}d ${p(Math.floor(s/3600)%24)}:${p(Math.floor(s/60)%60)}:${p(s%60)}`;
 timer=setTimeout(tick,left>5000?1000:Math.max(10,left-4000));
}
const moon=$('#moon');$('#snd').onclick=e=>{enableSound();e.target.textContent='✓ صوت الاحتفال شغّال';e.target.disabled=true};
moon.onpointerdown=()=>{if(C.bypass&&!opened)hold=setTimeout(()=>{const t=el('input');t.type='password';t.placeholder='كلمة السر';modal(t,el('button','','دخول',()=>{if(t.value.trim()===C.bypass){$('#modal').hidden=true;test=true;enter()}}))},3000)};
moon.onpointerup=moon.onpointerleave=moon.onpointercancel=()=>clearTimeout(hold);
moon.oncontextmenu=e=>e.preventDefault();

// إرسال الإجابات إلى Formspree بدون مغادرة الصفحة
const sent=new Set(),drafts={};
function sender(key,label,input,btn,after){
 const msg=el('p','status');msg.setAttribute('role','status');
 const b=el('button','',btn,async()=>{
  const v=input.value.trim(),id=key+'|'+v;
  if(!v){msg.className='status bad';msg.textContent='اكتبي شي أول';return}
  if(sent.has(id)){msg.className='status ok';msg.textContent='وصلت من قبل ♡';return}
  b.disabled=true;msg.className='status';msg.textContent='عم تنبعت...';
  try{const r=await fetch(C.formspree,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'YUKI — '+label,[key]:v})});
   if(!r.ok)throw 0;sent.add(id);msg.className='status ok';msg.textContent='وصلت ♡';if(after)after(v)}
  catch{msg.className='status bad';msg.textContent='ما انبعتت. تأكدي من النت وجربي كمان مرة، كلامك لسه مكتوب.'}
  b.disabled=false});
 return [input,b,msg]}
let sending=false;
async function sendFuture(){const v=load('pending','');if(!v||sending)return;sending=true;
 try{const r=await fetch(C.formspree,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'YUKI — رسالتها لنفسها','رسالة يوكي لنفسها (لآخر 2027)':v})});if(r.ok)save('pending','')}catch{}
 sending=false}
sendFuture();addEventListener('online',sendFuture);
function modal(...nodes){$('#mbody').replaceChildren(...nodes);$('#modal').hidden=false;$('#close').focus()}
$('#close').onclick=()=>$('#modal').hidden=true;
onkeydown=e=>{if(e.key==='Escape')$('#modal').hidden=true};
function pic(m){const d=el('div','pic',m.image?'':'[MEMORY_IMAGE]');if(m.image)d.style.backgroundImage=`url("${m.image}")`;if(m.fit){d.style.backgroundSize=m.fit;d.style.backgroundColor='#9478d3';d.style.backgroundImage=`url("${m.image}")`;d.style.backgroundRepeat='no-repeat'}return d}
function memory(i){const n=C.memories.length,m=C.memories[i];
 const im=el('img','full');im.src=m.image;im.alt=m.title;
 modal(im,el('h2','',m.title),el('p','',m.date),el('p','',m.text),el('button','','الذكرى التالية',()=>memory((i+1)%n)))}

const scenes=[
 ['The Last Night',a=>a.append(el('h1','','Between Two Years'),el('p','yr','2026 ✦ 2027'),el('p','',"Some things don't need to be said to be remembered."),el('button','','ابدئي الرحلة',()=>go(1)),...(DEV?[el('button','','جرّب عرض منتصف الليل (تجربة)',()=>{enableSound();show()})]:[]))],
 ['Little Moments',a=>{const g=el('div','grid');C.memories.forEach((m,i)=>{const b=el('button','photo','',()=>memory(i));b.append(pic(m),el('div','',m.title));g.append(b)});a.append(g)}],
 ['Things I Never Said',a=>C.letters.forEach(l=>{const b=el('button','env','',()=>{tone(660);modal(el('h2','',l.name),el('p','',l.text))});b.append(el('span','seal','☾'),el('span','',l.name));a.append(b)})],
 ['A Place for New Wishes',a=>{
  const g=el('div','garden'),add=w=>g.append(el('button','flower','❀',()=>modal(el('p','',w))));
  [...C.wishes,...wishes].forEach(add);
  const inp=el('input');inp.placeholder='أمنيتك (إذا حبيتي)';inp.maxLength=140;
  a.append(el('p','','كل وردة فيها أمنية. المسي وحدة.'),g,...sender('أمنية يوكي','أمنية جديدة',inp,'ازرعي أمنية',w=>{if(!wishes.includes(w)){wishes.push(w);save('wishes',wishes);add(w)}inp.value=''}))}],
 ['The Next Chapter',a=>{
  const draw=()=>{const n=C.pages.length,turn=()=>{page=page>=n-1?-1:page+1;tone(440);draw()},b=el(page<0?'button':'div','book'+(page<0?'':' open'),'',turn);
   b.append(el('span','',page<0?'2027 — A Chapter Yet to Be Written':C.pages[page]));
   a.replaceChildren(a.firstChild,b,el('p','',page<0?'المسي الكتاب':`${page+1} من ${n}`));
   const q={2:['أفضل شي فرّحك هالسنة','صفحة 3'],3:['أمنياتك وأهدافك','صفحة 4'],4:['كلام حر من يوكي','صفحة 5']}[page];
   if(q){const t=el('textarea');t.rows=4;t.maxLength=3000;t.placeholder='اكتبي هون...';t.setAttribute('aria-label',q[0]);t.value=drafts[page]||'';const k=page;t.oninput=()=>drafts[k]=t.value;
    const w=el('div','answer');w.onclick=e=>e.stopPropagation();w.append(...sender(`${q[1]} - ${q[0]}`,q[0],t,'إرسال'));b.append(w)}
   if(page>0)a.append(el('button','','الصفحة السابقة',()=>{page--;draw()}))};
  a.append(el('span'));draw()}],
 ['A Little Something for You',a=>{
  a.append(el('p','final',C.final));
  if(found.length>=5)a.append(el('button','','✦ رسالة كانت مستخبية',()=>modal(el('p','',C.secretLetter))));
  else a.append(el('button','','❖ رسالة مستخبية',()=>modal(el('p','',`لازم تجمعي النجوم عشان تنفتح. باقي ${5-found.length} من 5`))));
  if(DEV)a.append(el('button','','صفّر النجوم (تجربة)',()=>{found=[];save('stars2',found);go(5)}));
  const f=load('future','');
  if(f&&Date.now()<LATER)a.append(el('p','','رسالتك لنفسك مقفولة لآخر 2027'));
  else if(f)a.append(el('button','','افتحي رسالتك لنفسك',()=>modal(el('p','',f))));
  else{const t=el('textarea');t.placeholder='اكتبي شي لنفسك، بينقفل لآخر 2027';a.append(t,el('p','','وبتوصلني نسخة منها ♡'),el('button','','اقفلي الرسالة',()=>{const v=t.value.trim();if(!v)return;save('future',v);save('pending',v);sendFuture();const y=scrollY;go(5);scrollTo(0,y)}))}
  a.append(el('button','','شوفي عرض منتصف الليل',()=>{enableSound();show()}),el('button','','من البداية',()=>{page=-1;go(0)}));
  if(DEV)a.append(el('button','','رجّع القفل (تجربة)',relock))}]
];

function go(i){
 const pr=at;at=i;mv(pr,i);document.body.dataset.s=i;$('#modal').hidden=true;
 const bg=C.backgrounds[i];document.body.style.backgroundImage=bg?`linear-gradient(#17121c99,#17121c99),url("${bg}")`:'';document.body.style.backgroundSize='cover';
 const a=el('div');a.style.display='contents';
 const sc=$('#scene');sc.style.animation='none';sc.offsetWidth;sc.style.animation='';
 sc.replaceChildren(a);
 const box=el('div');box.style.cssText='display:flex;flex-direction:column;align-items:center;gap:1.3rem;width:100%';
 scenes[i][1](box);a.append(el('h2','',scenes[i][0]),box);
 if(i<5){const s=el('button','secret star','✦',()=>{if(!found.includes(i)){found.push(i);save('stars2',found);sparkle(s);tone(880);s.classList.add('got')}modal(el('p','',`النجوم: ${found.length} من 5`))});if(found.includes(i))s.classList.add('got');s.setAttribute('aria-label','نجمة مخبية');s.style.alignSelf=i%2?'flex-start':'flex-end';i%2?a.append(s):a.insertBefore(s,box);s.style.alignSelf=['flex-start','flex-end','flex-start','flex-end','flex-start'][i]}
 $('#map').replaceChildren(...scenes.map((x,n)=>{const b=el('button',n===i?'on':'',n<=i?'★':'☆',()=>go(n));b.setAttribute('aria-label',x[0]);return b}));
 $('#prev').disabled=!i;$('#next').disabled=i===5;scrollTo(0,0);
}
$('#prev').onclick=()=>go(at-1);$('#next').onclick=()=>go(at+1);

let ctx,loop,playing=false,song=C.music?new Audio(C.music):null;if(song)song.loop=true;
function tone(f,d=1.2){if(!playing)return;ctx??=new(window.AudioContext||window.webkitAudioContext)();
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.04,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)}
function setMusic(m){clearInterval(loop);if(song)song.pause();playing=!!m;
 const btn=$('#music');btn.textContent=m==='song'?'♪ Snowman':m==='fantasy'?'♪ Into a Fantasy':m==='calm'?'♪ النغمات الهادية':'تشغيل الموسيقى';btn.setAttribute('aria-pressed',playing);
 if(m==='fantasy'){const u=C.music2;if(song.dataset.k!=='2'){song.dataset.k='2';song.src=u}}
 if(m==='song'&&song.dataset.k==='2'){song.dataset.k='1';song.src=C.music}
 if(m==='song'||m==='fantasy')song.play().catch(()=>setMusic(''));
 if(m==='calm'){let n=0;const notes=[262,330,392,494,440,392,330,294];const play=()=>tone(notes[n++%8],2.5);play();loop=setInterval(play,1400)}}
$('#music').onclick=()=>{const pick=(label,m)=>el('button','',label,()=>{$('#modal').hidden=true;setMusic(m)});
 const box=el('div','choices');box.append(pick('Sia — Snowman','song'),pick('Alexander Rybak — Into a Fantasy','fantasy'),pick('النغمات الهادية','calm'),pick('إيقاف الموسيقى',''));modal(el('h2','','اختاري الموسيقى'),box)};

function sparkle(at){const r=at.getBoundingClientRect();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<14;i++){const p=el('i','fw'),a=i/14*6.283;p.style.cssText=`left:${r.x+r.width/2}px;top:${r.y+r.height/2}px;background:#ffe2ad`;document.body.append(p);
  p.animate([{opacity:1},{transform:`translate(${Math.cos(a)*60}px,${Math.sin(a)*60}px)`,opacity:0}],900).onfinish=()=>p.remove()}}
for(let i=0;i<8;i++){const p=el('i','lamp');p.style.cssText=`left:${4+i*12}%;animation-delay:-${Math.random()*16}s`;document.body.append(p)}
for(let i=0;i<24;i++){const p=el('i','spark');p.style.cssText=`left:${Math.random()*100}%;animation-delay:-${Math.random()*14}s`;document.body.append(p)}
if(C.lanterns)document.body.classList.add('lanterns');
const MP={0:{x:7,w:84},3:{x:70,w:64},5:{x:66,w:104}};
const mb=$('#manbox'),hop=$('#manbox svg'),eyes=$('#eyes'),aL=$('#armL'),aR=$('#armR'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,sleep=ms=>new Promise(r=>setTimeout(r,ms));let tok=0;
function stopMan(){[mb,hop,aL,aR].forEach(e=>e.getAnimations().forEach(a=>a.cancel()))}
function place(i){stopMan();const p=MP[i];mb.style.visibility=p?'visible':'hidden';if(p){mb.style.left=p.x+'%';mb.style.width=p.w+'px'}eyes.style.transform=''}
function puffs(ms,dir){const end=Date.now()+ms,t=setInterval(()=>{if(Date.now()>end)return clearInterval(t);const r=mb.getBoundingClientRect();
 for(let k=0;k<2;k++){const p=el('i','puff'),s=3+Math.random()*4;p.style.cssText=`left:${r.left+r.width/2+dir*r.width*(.2+k*.12)}px;top:${r.bottom-6-Math.random()*6}px;width:${s}px;height:${s}px`;document.body.append(p);
  p.animate([{opacity:.85,transform:'none'},{opacity:0,transform:`translate(${dir*(16+Math.random()*16)}px,${-8-Math.random()*14}px) scale(1.8)`}],{duration:800,easing:'ease-out'}).onfinish=()=>p.remove()}},140)}
async function run(from,to,dir,ms,ease){
 eyes.style.transform=`translateX(${dir===1?-1.6:1.6}px)`;
 mb.animate([{transform:`translateX(${from}px)`},{transform:`translateX(${to}px)`}],{duration:ms,easing:ease,fill:'both'});
 hop.animate([{transform:'translateY(0)'},{transform:'translateY(-24px)'},{transform:'translateY(0)'}],{duration:ms/4,iterations:4,easing:'ease-in-out'});
 aL.animate([{transform:'rotate(-12deg)'},{transform:'rotate(35deg)'},{transform:'rotate(-12deg)'}],{duration:ms/4,iterations:4,easing:'ease-in-out'});
 aR.animate([{transform:'rotate(12deg)'},{transform:'rotate(-35deg)'},{transform:'rotate(12deg)'}],{duration:ms/4,iterations:4,easing:'ease-in-out'});
 puffs(ms,dir);await sleep(ms);eyes.style.transform=''}
async function mv(a,b){const t=++tok,dir=b>a?1:-1,w=innerWidth;
 if(still||a===b||(!MP[a]&&!MP[b])){place(b);return}
 if(MP[a]){const r=mb.getBoundingClientRect();await run(0,dir===1?-(r.right+20):w-r.left+20,dir,1000,'ease-in');if(t!==tok)return}
 place(b);
 if(MP[b]){const r=mb.getBoundingClientRect();await run(dir===1?w-r.left+20:-(r.right+20),0,dir,1100,'ease-out')}}
place(0);
let ac,soundOn=false,nb,out;
function enableSound(){ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();soundOn=true;
 if(!out){out=ac.createGain();out.gain.value=.8;const lp=ac.createBiquadFilter(),d=ac.createDelay(),fb=ac.createGain(),wet=ac.createGain();lp.type='lowpass';lp.frequency.value=7000;d.delayTime.value=.19;fb.gain.value=.28;wet.gain.value=.22;
  out.connect(lp);lp.connect(ac.destination);lp.connect(d);d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(ac.destination)}}
function sfx(k,at=0,v=1){if(!soundOn||!ac)return;const t=ac.currentTime+at;
 nb??=(()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})();
 const nz=(f,ty,vv,dur,f2,d=0,a=.3)=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain(),tt=t+d;s.buffer=nb;fl.type=ty;fl.frequency.setValueAtTime(f,tt);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,tt+dur);g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(vv,tt+dur*a);g.gain.exponentialRampToValueAtTime(.001,tt+dur);s.connect(fl).connect(g).connect(out);s.start(tt,Math.random(),dur)};
 const o=(f,f2,vv,dur,d=0)=>{const q=ac.createOscillator(),g=ac.createGain(),tt=t+d;q.frequency.setValueAtTime(f,tt);q.frequency.exponentialRampToValueAtTime(f2,tt+dur);g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(vv,tt+.01);g.gain.exponentialRampToValueAtTime(.001,tt+dur);q.connect(g).connect(out);q.start(tt);q.stop(tt+dur)};
 if(k==='tick'){o(1046,1046,.07*v,.7);o(2093,2093,.025*v,.4)}
 if(k==='whoosh')nz(400,'bandpass',.07*v,.8,1800,0,.6);
 if(k==='boom'){o(95,36,.4*v,.6);nz(300,'lowpass',.3*v,1,60,0,.02)}
 if(k==='pop'){o(120,50,.2*v,.35);nz(1500,'lowpass',.12*v,.4,300,0,.02)}
 if(k==='crackle'){for(let i=0;i<10;i++)nz(2800+Math.random()*2500,'bandpass',.035*v,.06,0,.2+Math.random()*1.2,.1);for(let i=0;i<5;i++)o(2200+Math.random()*1400,2200,.018*v,.5,.15+Math.random()*.9)}}
function show(done,skip=0){
 if(still){done&&done();return}
 const c=el('canvas'),W=innerWidth,H=innerHeight,x=c.getContext('2d'),k=Math.min(W,H)/420;c.width=W;c.height=H;
 c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:20;transition:opacity 1.2s';document.body.append(c);
 const R=(a,b)=>a+Math.random()*(b-a),hz=H*.64,gold=['#f2d18a','#f6d07e','#fce7b0'],bg=el('canvas'),b=bg.getContext('2d');bg.width=W;bg.height=H;
 let g=b.createLinearGradient(0,0,0,hz);[[0,'#040b27'],[.7,'#171a4d'],[1,'#4a2f6b']].forEach(([o,q])=>g.addColorStop(o,q));b.fillStyle=g;b.fillRect(0,0,W,H);
 g=b.createRadialGradient(W*.4,hz-H*.12,0,W*.4,hz-H*.12,W*.6);g.addColorStop(0,'rgba(130,80,190,.28)');g.addColorStop(1,'rgba(130,80,190,0)');b.fillStyle=g;b.fillRect(0,0,W,hz);
 for(let i=0;i<130;i++){b.fillStyle=`rgba(255,255,255,${R(.2,.9)})`;b.fillRect(R(0,W),R(0,hz*.8),R(1,2),R(1,2))}
 b.strokeStyle='rgba(255,255,255,.75)';b.lineWidth=1;for(let i=0;i<16;i++){const qx=R(0,W),qy=R(0,hz*.6),z=R(2.5,5);b.beginPath();b.moveTo(qx-z,qy);b.lineTo(qx+z,qy);b.moveTo(qx,qy-z);b.lineTo(qx,qy+z);b.stroke()}
 b.fillStyle='#f5e3bd';b.beginPath();b.arc(W-37,33,19,0,7);b.fill();b.fillStyle='#050c2a';b.beginPath();b.arc(W-43,29,18,0,7);b.fill();
 const peak=(px,h,w,c1,c2)=>{const ty=hz-h,pl=(pts,f)=>{b.fillStyle=f;b.beginPath();pts.forEach(([a,c],i)=>b[i?'lineTo':'moveTo'](px+a,ty+c));b.fill()};
  g=b.createLinearGradient(0,ty,0,hz);g.addColorStop(0,c1);g.addColorStop(1,c2);pl([[-w,h+3],[0,0],[w,h+3]],g);
  pl([[0,0],[-w*.2,h],[w*.1,h]],'rgba(125,145,225,.2)');b.strokeStyle='rgba(150,172,238,.55)';b.lineWidth=1.2;b.beginPath();b.moveTo(px-w,hz);b.lineTo(px,ty);b.lineTo(px+w,hz);b.stroke();
  pl([[0,0],[w*.22,h*.22],[w*.11,h*.17],[w*.02,h*.26],[-w*.1,h*.18],[-w*.22,h*.22]],'#eaf1ff');pl([[0,0],[w*.22,h*.22],[w*.11,h*.17],[w*.02,h*.26]],'#b9c9f0')};
 [[.1,.3,.22],[.4,.38,.24],[.68,.33,.22],[.95,.29,.2]].forEach(([a,c,d])=>peak(W*a,H*c,H*d,'#40519c','#232f74'));
 [[0,.2,.17],[.27,.27,.19],[.55,.22,.17],[.83,.26,.19]].forEach(([a,c,d])=>peak(W*a,H*c,H*d,'#31408a','#1b2465'));
 b.fillStyle='#0a0f38';for(let i=0;i<W/11;i++){const px=R(0,W),ph=R(30,66),yb=hz+4;b.beginPath();b.moveTo(px,yb-ph);b.lineTo(px+ph*.12,yb-ph*.65);b.lineTo(px+ph*.07,yb-ph*.65);b.lineTo(px+ph*.18,yb-ph*.3);b.lineTo(px+ph*.1,yb-ph*.3);b.lineTo(px+ph*.24,yb);b.lineTo(px-ph*.24,yb);b.lineTo(px-ph*.1,yb-ph*.3);b.lineTo(px-ph*.18,yb-ph*.3);b.lineTo(px-ph*.07,yb-ph*.65);b.lineTo(px-ph*.12,yb-ph*.65);b.fill()}
 const cx=W*.8;b.fillStyle='#0a0d28';b.fillRect(cx-18,hz-18,36,22);b.beginPath();b.moveTo(cx-24,hz-17);b.lineTo(cx,hz-38);b.lineTo(cx+24,hz-17);b.fill();b.fillStyle='#e4edfd';b.beginPath();b.moveTo(cx-24,hz-17);b.lineTo(cx,hz-38);b.lineTo(cx+24,hz-17);b.lineTo(cx+19,hz-17);b.lineTo(cx,hz-32);b.lineTo(cx-19,hz-17);b.fill();b.fillStyle='#f6d07e';b.fillRect(cx-5,hz-12,10,9);
 g=b.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#1e285e');g.addColorStop(1,'#070b24');b.fillStyle=g;b.fillRect(0,hz+4,W,H);
 const lights=Array.from({length:70},()=>({x:R(0,W),y:hz+R(-1,4),p:R(0,6)})),waves=Array.from({length:190},(_,i)=>({x:R(0,W),y:R(hz+8,H),w:R(10,40),p:R(0,6),sp:R(-22,22),c:['232,154,185','131,146,187','246,208,126','150,205,235'][i%4]})),
  flakes=Array.from({length:70},()=>({x:R(0,W),y:R(0,H),r:R(.8,2.2),v:R(14,40),p:R(0,6)}));
 const P=[],S=[];let rk=null,over=0;
 const form=(lines,size,cy,t0,hold)=>{const o=el('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.fillStyle='#fff';q.font=`700 ${size}px Georgia,serif`;q.textAlign='center';q.textBaseline='middle';
  lines.forEach((l,i)=>q.fillText(l,W/2,cy+(i-(lines.length-1)/2)*size*1.2));const d=q.getImageData(0,0,W,H).data,st=Math.max(3,Math.round(size/26));
  for(let yy=0;yy<H;yy+=st)for(let xx=0;xx<W;xx+=st)if(d[(yy*W+xx)*4+3]>128)P.push({x:W/2+R(-70,70),y:cy+R(-70,70),tx:xx,ty:yy,s:t0+R(0,.5),e:t0+hold,vy:0,c:gold[(Math.random()*3)|0],z:st*.6})};
 const burst=(bx,by,n,cols)=>{for(let i=0;i<n;i++){const a=R(0,6.283),v=R(50,210)*k;S.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(1.2,2.2),m:2.2,c:cols[i%cols.length],r:R(1.2,2.4)})}};
 const end=()=>{if(over)return;over=1;c.style.opacity=0;setTimeout(()=>{c.remove();done&&done()},1200)};c.onclick=end;
 const dg=Math.min(W,H)*.38,tx=Math.min(W*.115,H*.06),pink=['#e89ab9','#f3dce8','#f6d07e'],ox=cx+16,oy=hz-30,rx=W*.5,ry=H*.28;
 const ev=[[1,()=>{form(['3'],dg,H*.32,1,.95);sfx('tick')}],[2,()=>{form(['2'],dg,H*.32,2,.95);sfx('tick')}],[3,()=>{form(['1'],dg,H*.32,3,.95);sfx('tick')}],[4,()=>{rk=1;sfx('whoosh')}],
  [4.8,()=>{rk=0;burst(rx,ry,150,pink);sfx('boom');sfx('crackle')}],[5.1,()=>form(['Happy New Year','Yuki · 2027'],tx,H*.3,5.1,5)],
  [5.4,()=>{burst(W*.2,H*.24,80,gold);sfx('pop')}],[5.8,()=>{burst(W*.8,H*.2,80,pink);sfx('pop');sfx('crackle',0,.6)}],[6.3,()=>{burst(W*.3,H*.12,70,pink);sfx('pop')}],[6.7,()=>{burst(W*.7,H*.14,70,gold);sfx('pop')}],
  [7.2,()=>{burst(W*.5,H*.14,100,pink.concat(gold));sfx('boom',0,.7);sfx('crackle')}],[7.9,()=>{burst(W*.18,H*.3,70,gold);sfx('pop')}],[8.4,()=>{burst(W*.82,H*.28,70,pink);sfx('pop')}],[9,()=>{burst(W*.5,H*.2,160,pink.concat(gold));sfx('boom');sfx('crackle')}],[12.2,end]].map(([t,f])=>({t,f}));
 const st=performance.now(),t0=st-skip*1000;let last=st;
 (function loop(now){if(!c.isConnected)return;const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
  ev.forEach(e=>{if(!e.d&&t>=e.t){e.d=1;e.f()}});
  x.globalAlpha=Math.min(1,t*2);x.drawImage(bg,0,0);x.globalAlpha=1;
  lights.forEach(l=>{x.fillStyle=`rgba(246,208,126,${.55+.45*Math.sin(t*2+l.p)})`;x.fillRect(l.x,l.y,2,2)});
  waves.forEach(w=>{x.fillStyle=`rgba(${w.c},${.3+.3*Math.sin(t*1.8+w.p)})`;x.fillRect(((w.x+t*w.sp)%W+W)%W,w.y+Math.sin(t*1.2+w.p)*1.5,w.w,2)});
  lights.forEach((l,i)=>{if(i%3)return;for(let q=0;q<3;q++){x.fillStyle=`rgba(246,208,126,${.28-q*.07})`;x.fillRect(l.x-3+Math.sin(t*1.5+l.p+q)*3,hz+9+q*9,6-q,1.5)}});
  for(let i=0;i<9;i++){x.fillStyle=`rgba(245,227,189,${.25+.25*Math.sin(t*2+i)})`;x.fillRect(W-39+Math.sin(t+i)*4,hz+14+i*((H-hz)/10),5-i*.3,1.5)}
  flakes.forEach(f=>{f.y+=f.v*dt;f.x+=Math.sin(t+f.p)*.3;if(f.y>H){f.y=-4;f.x=R(0,W)}x.fillStyle='rgba(243,246,251,.7)';x.beginPath();x.arc(f.x,f.y,f.r,0,7);x.fill()});
  if(rk){const f=Math.min(1,(t-4)/.8),qx=ox+(rx-ox)*f,qy=oy+(ry-oy)*f;x.fillStyle='#fff';x.beginPath();x.arc(qx,qy,2.5,0,7);x.fill();S.push({x:qx,y:qy,vx:R(-12,12),vy:R(20,70),l:.7,m:.7,c:'#f6d07e',r:1.6})}
  if(t>7&&t<11)for(let i=0;i<3;i++)S.push({x:R(0,W),y:-4,vx:0,vy:R(90,170)*k,l:R(2,3.5),m:3.5,c:gold[i],r:1.5});
  for(let i=S.length;i--;){const s=S[i];s.l-=dt;if(s.l<=0){S.splice(i,1);continue}s.vy+=140*dt;s.vx*=.99;s.x+=s.vx*dt;s.y+=s.vy*dt;x.globalAlpha=Math.min(1,s.l/s.m*1.6);x.fillStyle=s.c;x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill()}
  for(let i=P.length;i--;){const p=P[i];if(t<p.s)continue;let a=1;if(t<p.e){p.x+=(p.tx-p.x)*Math.min(1,dt*5);p.y+=(p.ty-p.y)*Math.min(1,dt*5)}else{p.vy+=300*dt;p.y+=p.vy*dt;a=1-(t-p.e)/1.3;if(a<=0){P.splice(i,1);continue}}
   x.globalAlpha=a*(.75+.25*Math.sin(t*7+p.tx));x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.z,0,7);x.fill()}
  x.globalAlpha=1;requestAnimationFrame(loop)})(st);
}
function fireworks(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let b=0;b<5;b++)setTimeout(()=>{const x=15+Math.random()*70,y=15+Math.random()*40;
  for(let i=0;i<28;i++){const p=el('i','fw'),a=i/28*6.283;p.style.cssText=`left:${x}vw;top:${y}vh;background:${['#E9C08A','#E89AB9','#F3DCE8'][b%3]}`;document.body.append(p);
   p.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*110}px,${Math.sin(a)*110+40}px)`,opacity:0}],{duration:1600,easing:'ease-out'}).onfinish=()=>p.remove()}},b*600)}
const cv=$('#snow'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let fl=[];
function fit(){cv.width=innerWidth;cv.height=innerHeight;fl=Array.from({length:Math.min(110,innerWidth/6|0)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:.8+Math.random()*2.2,v:.25+Math.random()*.6,p:Math.random()*6}))}
function snow(){g.clearRect(0,0,cv.width,cv.height);g.fillStyle='#f3f6fb';for(const f of fl){f.p+=.01;f.y+=f.v;f.x+=Math.sin(f.p)*.3;if(f.y>cv.height){f.y=-5;f.x=Math.random()*cv.width}g.globalAlpha=.3+f.r/4;g.beginPath();g.arc(f.x,f.y,f.r,0,6.283);g.fill()}if(!calm)requestAnimationFrame(snow)}
fit();addEventListener('resize',fit);snow();
document.body.dataset.s=0;tick();
