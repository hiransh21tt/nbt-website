import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/manrope/wght.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './anim.css'
import { gsap, ScrollTrigger, initAnim } from './anim.js'
import { arcGallery } from './arc-gallery.js'

/* smooth scrolling, driven by the GSAP ticker so scroll animations stay in sync
   (skipped for people who prefer reduced motion) */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, anchors: true, allowNestedScroll: true })
  window.__lenis = lenis
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const P=['artists','keys_bw','dj_bw','crew','vocal','live2','bumble_bw','hero'].map(n=>`img/${n}.webp`);
/* hero wall: three slow columns, each doubled for a seamless loop */
const cols=[[0,3,6,1],[2,5,7,4],[1,6,3,0],[4,7,2,5]];
$('#wall').innerHTML=cols.map(c=>{const imgs=c.map(i=>`<img src="${P[i]}" alt="">`).join('');return `<div class="col">${imgs}${imgs}</div>`}).join('');
/* work grid */
/* selected work: brand list with a framed photo that follows the active row, plus the project view */
const p2=n=>String(n).padStart(2,'0');
const W9=[['Bumble','Komorebi','bumble_bw'],['Hermès','Rabab Randhawa','artists'],['Hermès','Vilas Nayak','live2'],['Radio Mirchi','Rashmeet Kaur','vocal'],['Mama Mia','Jaspreet Singh','crew','Indore'],['Smartworks','Adnan Sami','keys_bw'],['Smartworks','Omen','hero'],['Red Bull','The Spindoctor','dj_bw'],['Cavore','DJ Sukhbir','artists','Bengaluru']];
const wkf=$('#wkf'),wkl=$('#wkl');
wkf.innerHTML=W9.map((w,i)=>`<img src="img/${w[2]}.webp" alt="${w[1]} for ${w[0]}" ${i?'loading="lazy"':''}>`).join('');
wkl.innerHTML=W9.map((w,i)=>`<li><button class="wr" data-i="${i}"><span class="n">${p2(i+1)}</span><span><span class="b">${w[0]}</span><span class="a">${w[1]}${w[3]?' · '+w[3]:''}</span></span><span class="go" aria-hidden="true">→</span><span class="tm"><img src="img/${w[2]}.webp" alt="" loading="lazy"></span></button></li>`).join('');
const wimgs=[...wkf.children],wrows=$$('.wr');let wAct=-1;
function setW(i){if(i===wAct)return;wimgs.forEach((im,k)=>{im.classList.toggle('was',k===wAct);im.classList.toggle('on',k===i)});wrows.forEach((r,k)=>r.classList.toggle('on',k===i));$('#wkn').textContent=`${p2(i+1)} / ${p2(W9.length)}`;$('#wkt').textContent=`${W9[i][1]} × ${W9[i][0]}`;wAct=i}
setW(0);window.__setWork=setW;
wrows.forEach(r=>{r.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')setW(+r.dataset.i)});r.addEventListener('focus',()=>setW(+r.dataset.i))});
const pm=$('#pm');let pmI=0,pmFrom=null;
function showP(i){pmI=(i+W9.length)%W9.length;const w=W9[pmI];$('#pmImg').src=`img/${w[2]}.webp`;$('#pmImg').alt=`${w[1]} for ${w[0]}`;$('#pmN').textContent=`${p2(pmI+1)} / ${p2(W9.length)}`;$('#pmA').textContent=w[0];$('#pmB').textContent=w[1]+(w[3]?' · '+w[3]:'');$('#pmR').textContent='Artist curation and show management by NBT Experience. Sample photo shown for layout.'}
function openP(i){pmFrom=document.activeElement;showP(i);pm.classList.add('o');window.__lenis&&window.__lenis.stop();setTimeout(()=>$('#pmX').focus(),250)}
function closeP(){pm.classList.remove('o');window.__lenis&&window.__lenis.start();pmFrom&&pmFrom.focus&&pmFrom.focus({preventScroll:true})}
wrows.forEach(b=>b.addEventListener('click',()=>openP(+b.dataset.i)));
/* selected work: the arc gallery; falls back to the brand list if WebGL2 is not available */
{const pane=$('#arc');
 $('#arcl').innerHTML=W9.map((w,i)=>`<li><button data-i="${i}">${w[1]} for ${w[0]}${w[3]?', '+w[3]:''}. Open the story.</button></li>`).join('');
 $$('#arcl button').forEach(b=>b.addEventListener('click',()=>openP(+b.dataset.i)));
 const ag=arcGallery(pane,{items:W9.map(w=>({image:`img/${w[2]}.webp`,title:w[0],tag:w[3]||'',caption:`${w[1]} · Artist curation and show management`})),onSelect:i=>openP(i)});
 if(ag){$('#arcP').onclick=()=>ag.nudge(-1);$('#arcN').onclick=()=>ag.nudge(1)}
 else{pane.hidden=true;$('.wkfb').hidden=false}}
$('#pmP').onclick=()=>showP(pmI-1);$('#pmNx').onclick=()=>showP(pmI+1);$('#pmX').onclick=closeP;
pm.addEventListener('click',e=>{if(e.target===pm)closeP()});
addEventListener('keydown',e=>{if(!pm.classList.contains('o'))return;if(e.key==='Escape')closeP();if(e.key==='ArrowRight')showP(pmI+1);if(e.key==='ArrowLeft')showP(pmI-1)});
const sv=[['Artist management','Bookings, contracts, calendar.','artists'],['Brand partnerships','Artists matched to brands.','bumble_bw'],['Live & private events','Weddings, hotels, corporate.','keys_bw'],['Tour & show management','Travel, tech, on-ground.','crew']];
$('#svs').innerHTML=sv.map((s,i)=>`<article class="cd" data-r><div class="rv"><img src="img/${s[2]}.webp" alt="" loading="lazy"><span class="pt">0${i+1}</span><div class="ov"><h3>${s[0]}</h3><p>${s[1]}</p></div></div></article>`).join('');
/* brand wall: names set in type until the logo files arrive */
const cl=[['The Macallan','s3','','g3'],['Tanqueray','s2','','g7'],['IHCL','s1','','g1'],['Ginger','s4','','g6'],['The Bay Club','s2','','g2'],['Quorum','s3','','g5'],['Kalki','s1','','g8'],['Hermès','s2','','artists'],['Bumble','s1','','bumble_bw'],['Red Bull','s3','','dj_bw'],['Smartworks','s1','','keys_bw'],['Radio Mirchi','s4','','vocal'],['Mama Mia','s2','Indore','crew'],['Cavore','s3','Bengaluru','live2']];
$('#lg').innerHTML=cl.map((c,k)=>`<li data-k="${k}"><span class="${c[1]}">${c[0]}${c[2]?`<small>${c[2]}</small>`:''}</span></li>`).join('');
/* brand wall: a slow spotlight moves across the names; on desktop a framed photo follows the cursor */
{const lis=[...document.querySelectorAll('#lg li')],wall=$('#lg');let spot=0,hov=false,vis=false;
 const light=k=>lis.forEach((l,j)=>l.classList.toggle('on',j===k));
 new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(wall);
 if(!RM)setInterval(()=>{if(vis&&!hov&&!document.hidden){spot=(spot+1)%lis.length;light(spot)}},1400);
 if(matchMedia('(hover: hover) and (pointer: fine)').matches){
  const pv=document.createElement('div');pv.id='lgp';pv.setAttribute('aria-hidden','true');pv.innerHTML='<img alt="">';document.body.appendChild(pv);
  const pim=pv.firstChild;let tx=0,ty=0,x=0,y=0,run=false;
  const loop=()=>{x+=(tx-x)*.16;y+=(ty-y)*.16;pv.style.transform=`translate(${x}px,${y}px) rotate(${((tx-x)*.05).toFixed(2)}deg)`;if(pv.classList.contains('on')||Math.abs(tx-x)>.5)requestAnimationFrame(loop);else run=false};
  wall.addEventListener('pointermove',e=>{tx=e.clientX+24;ty=e.clientY-90;if(!run){run=true;requestAnimationFrame(loop)}});
  lis.forEach((l,k)=>l.addEventListener('pointerenter',e=>{hov=true;light(k);pim.src=`img/${cl[k][3]}.webp`;if(!pv.classList.contains('on')){x=tx=e.clientX+24;y=ty=e.clientY-90}pv.classList.add('on');if(!run){run=true;requestAnimationFrame(loop)}}));
  wall.addEventListener('pointerleave',()=>{hov=false;pv.classList.remove('on')});
 }}
/* moments strip */
const rmI=[['g4','Soundcheck','4/5',300],['g3','Live','3/4',380],['g6','Backstage','4/5',280],['g1','Lights','1/1',340],['g7','Encore','3/4',300],['g2','The crowd','4/5',420],['g5','Stage','3/4',280],['g8','After hours','4/5',340]];
$('#rm').innerHTML=rmI.map((r,i)=>`<figure style="--w:${r[3]}px;--a:${r[2]}"><div class="im"><img src="img/${r[0]}.webp" alt="" loading="lazy"></div><figcaption><span>${r[1]}</span><span>${String(i+1).padStart(2,'0')}</span></figcaption></figure>`).join('');

/* digital content */
const IC={h:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',c:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',s:'<svg viewBox="0 0 24 24"><path d="M4 12l16-7-6 16-3-6z"/></svg>'};
/* swipeable deck of artist × brand cards */
const deck=[['Komorebi','Bumble','Brand collab','bumble_bw'],['Rabab Randhawa','Hermès','Live session','artists'],['The Spindoctor','Red Bull','Artist reel','dj_bw'],['Rashmeet Kaur','Radio Mirchi','Studio session','vocal'],['Adnan Sami','Smartworks','Launch moment','keys_bw']];
const cs=$('#cs'),pad=n=>String(n).padStart(2,'0');
cs.innerHTML=deck.map(d=>`<article class="sc"><img src="img/${d[3]}.webp" alt="${d[0]} for ${d[1]}" draggable="false"><span class="bp">× ${d[1]}</span><span class="ty">${d[2]}</span><div class="mt"><b>${d[0]}</b><small>NBT Digital</small></div></article>`).join('');
const cards=[...cs.children];let ord=cards.map((_,i)=>i),busy=false;
const pos=k=>`translate(${k*10}%,${k*-1.2}%) rotate(${k*5}deg) scale(${1-k*.06})`;
function lay(){ord.forEach((ci,k)=>{const c=cards[ci];c.style.zIndex=20-k;c.style.transform=pos(k);c.style.opacity=k>3?0:1;c.setAttribute('aria-hidden',String(k!==0))});$('#dc').textContent=`${pad(ord[0]+1)} / ${pad(cards.length)}`}
function nextC(dir=1){if(busy)return;busy=true;const c=cards[ord[0]];c.style.transition='transform .6s var(--e),opacity .5s';c.style.transform=`translate(${dir*150}%,-6%) rotate(${dir*22}deg)`;c.style.opacity=0;
 setTimeout(()=>{ord.push(ord.shift());c.style.transition='none';c.style.transform=pos(ord.length-1);void c.offsetWidth;c.style.transition='';lay();busy=false},RM?0:540)}
function prevC(){if(busy)return;ord.unshift(ord.pop());lay()}
lay();
$('#dnx').onclick=()=>{nextC(1);held=Date.now()};$('#dp').onclick=()=>{prevC();held=Date.now()};
cs.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();nextC(1)}if(e.key==='ArrowLeft'){e.preventDefault();prevC()}});
let sx=0,dxx=0,drag=false,held=0,hov=false,vis=false;
cs.addEventListener('pointerdown',e=>{const c=cards[ord[0]];if(busy||!c.contains(e.target))return;drag=true;sx=e.clientX;dxx=0;c.style.transition='none';try{c.setPointerCapture(e.pointerId)}catch(_){}});
cs.addEventListener('pointermove',e=>{if(!drag)return;dxx=e.clientX-sx;cards[ord[0]].style.transform=`translate(${dxx}px,0) rotate(${dxx/16}deg)`});
const endD=()=>{if(!drag)return;drag=false;held=Date.now();const c=cards[ord[0]];c.style.transition='';if(Math.abs(dxx)>70)nextC(Math.sign(dxx));else lay()};
cs.addEventListener('pointerup',endD);cs.addEventListener('pointercancel',endD);
cs.addEventListener('mouseenter',()=>hov=true);cs.addEventListener('mouseleave',()=>hov=false);
new IntersectionObserver(es=>es.forEach(e=>vis=e.isIntersecting)).observe(cs);
if(!RM)setInterval(()=>{if(document.body.classList.contains('dig')&&vis&&!hov&&!drag&&!document.hidden&&Date.now()-held>6000)nextC(1)},3400);
const fmts=[['Artist-led reels','Short-form, made with the artist','vocal'],['Brand films','Launch and campaign films','keys_bw'],['Live sessions','Stripped-back sets for social','artists'],['Launch drops','Artist moments for product launches','dj_bw'],['Behind the scenes','Show-day stories','crew']];
$('#fs').innerHTML=fmts.map(f=>`<article class="fm9"><img src="img/${f[2]}.webp" alt="" loading="lazy"><span class="pl" aria-hidden="true"></span><div class="cp"><b>${f[0]}</b><span>${f[1]}</span></div></article>`).join('');
const fsEl=$('#fs'),fstep=d=>fsEl.scrollBy({left:d*(fsEl.querySelector('.fm9').offsetWidth+20),behavior:RM?'auto':'smooth'});
$('#fp').onclick=()=>fstep(-1);$('#fn').onclick=()=>fstep(1);
fsEl.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();fstep(1)}if(e.key==='ArrowLeft'){e.preventDefault();fstep(-1)}});
/* digital services: photo panels, the active one widens on desktop */
const DX=[['Artist-led campaigns','An artist at the centre of the campaign, from idea to final cut.','g7'],['Creator collaborations','Artists and creators matched to the brand, with a clear reason for each pick.','g3'],['Content production','Reels, films and live sessions, shot and delivered end to end.','g8'],['Launch amplification','Artist moments that carry a launch across feeds on day one.','g2']];
$('#dx').innerHTML=DX.map((d,k)=>`<article class="dxp${k?'':' on'}" tabindex="0"><img src="img/${d[2]}.webp" alt="" loading="lazy"><div class="dxo"><span class="n">0${k+1}</span><h3>${d[0]}</h3><p>${d[1]}</p></div></article>`).join('');
{const ps=$$('.dxp'),on=el=>ps.forEach(p=>p.classList.toggle('on',p===el));ps.forEach(p=>{p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')on(p)});p.addEventListener('focus',()=>on(p))})}
/* process timeline */
$('#sp').innerHTML=[['Brief','You tell us the launch, the audience and the feeling you want.'],['Match','We shortlist artists who genuinely fit the brand, with reasons for each.'],['Create','Content is made with the artist and managed end to end by NBT.'],['Launch','It goes live on the artist\'s and the brand\'s channels, on schedule.']].map((t,k)=>`<li><span class="sd"></span><span class="sn">0${k+1}</span><b>${t[0]}</b><p>${t[1]}</p></li>`).join('');
if(RM){$('#sp').style.setProperty('--p',1);$$('#sp li').forEach(l=>l.classList.add('on'))}

/* two homepages: gateway, header switch and a circular wipe between them */
const body=document.body,gate=$('#gate'),wipe=$('#wipe');
function applyMode(m){body.classList.toggle('dig',m==='digital');$$('.sw button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));try{sessionStorage.setItem('nbtmode',m)}catch(e){};try{history.replaceState(null,'','#'+m)}catch(e){};if(window.__lenis)window.__lenis.scrollTo(0,{immediate:true,force:true});else window.scrollTo(0,0);setTimeout(()=>window.dispatchEvent(new Event('scroll')),60);window.dispatchEvent(new Event('nbt:mode'))}
const curMode=()=>body.classList.contains('dig')?'digital':'offline';
/* one smooth curtain: cover, swap homepage underneath, uncover. The new page is already in place, so nothing animates twice */
const mw=document.createElement('div');mw.id='mw';mw.setAttribute('aria-hidden','true');mw.innerHTML='<span></span>';document.body.appendChild(mw);let mBusy=false;
function goMode(m){
 if(RM){applyMode(m);gate.classList.add('hide');body.classList.add('ready');return}
 if(mBusy)return;mBusy=true;mw.firstChild.textContent=m==='digital'?'Digital':'Offline';
 mw.classList.remove('out');void mw.offsetWidth;mw.classList.add('in');
 setTimeout(()=>{applyMode(m);gate.classList.add('hide');body.classList.add('ready');
  setTimeout(()=>{mw.classList.add('out');setTimeout(()=>{mw.classList.remove('in','out');mBusy=false},820)},380)},780)}
$$('[data-m]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const m=b.dataset.m;window.__closeNav&&window.__closeNav();if(m===curMode()&&gate.classList.contains('hide'))return;const r=b.getBoundingClientRect();goMode(m,e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2)}));
let startMode=location.hash==='#digital'?'digital':location.hash==='#offline'?'offline':null;
if(!startMode){try{startMode=sessionStorage.getItem('nbtmode')}catch(e){}}
if(startMode)applyMode(startMode);else gate.classList.remove('hide');
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if((h==='digital'||h==='offline')&&h!==curMode())goMode(h,innerWidth/2,innerHeight/2)});

/* intro: the wordmark outline draws itself, fills, then EXPERIENCE and the tagline appear before the curtain opens */
const pre=$('#pre'),ready=()=>{document.body.classList.add('ready');window.__lenis&&window.__lenis.start()};let seen=false;
try{seen=sessionStorage.getItem('nbt10')==='1';sessionStorage.setItem('nbt10','1')}catch(e){}
const ease=t=>1-Math.pow(1-t,3), tween=(d,f,done)=>{const t0=performance.now();(function k(t){const p=Math.min(1,Math.max(0,(t-t0)/d));f(ease(p));p<1?requestAnimationFrame(k):done&&done()})(t0)};
if(seen||RM){pre.classList.add('gone');ready()}
else{
 window.__lenis&&window.__lenis.stop();
 const pw=$('#pw'),L=pw.getTotalLength?pw.getTotalLength():3000,bar=$('#pbar');
 pw.style.strokeDasharray=L;pw.style.strokeDashoffset=L;
 tween(3000,p=>bar.style.transform=`scaleX(${p})`);
 setTimeout(()=>tween(1500,p=>pw.style.strokeDashoffset=L*(1-p),()=>pre.classList.add('fill')),150);
 setTimeout(()=>tween(800,p=>$('#rEx').setAttribute('width',p*578)),1400);
 setTimeout(()=>{tween(800,p=>{$('#rTg').setAttribute('x',285-p*289);$('#rTg').setAttribute('width',p*578)});try{$('#shA').beginElement();$('#shB').beginElement()}catch(e){}},1850);
 setTimeout(()=>pre.classList.add('out'),3300);
 setTimeout(()=>{pre.classList.add('open');setTimeout(ready,300)},3550);
 setTimeout(()=>pre.classList.add('gone'),4900);
}

/* header */
/* floating menu pill */
const nv=$('#nv'),pmb=$('#pmb'),nvm=$('#nvm');
const NAVS={offline:[['Home','#hero'],['About','#about'],['Our approach','#mf'],['Selected work','#work'],['What we bring','#services'],['Moments','#room'],['Clients','#clients'],['Contact','#contact']],digital:[['Home','#dhero'],['About','#dabout'],['What we make','#formats'],['What we bring','#dserv'],['How it works','#steps'],['Clients','#clients'],['Contact','#contact']]};
function fillNav(){const m=document.body.classList.contains('dig')?'digital':'offline';nvm.innerHTML=NAVS[m].map(n=>`<li><button data-go="${n[1]}">${n[0]}</button></li>`).join('');$$('#nvc li, #nvc .nvh').forEach((el,k)=>el.style.setProperty('--i',k));$('#pmode').textContent=m==='digital'?'Digital':'Offline'}
const setN=o=>{nv.classList.toggle('o',o);pmb.setAttribute('aria-expanded',String(o))};
window.__closeNav=()=>setN(false);
fillNav();addEventListener('nbt:mode',fillNav);
const markCur=()=>{const mid=innerHeight*.45;let cur=null;$$('#nvm [data-go]').forEach(b=>{const t=$(b.dataset.go);if(!t)return;const r=t.getBoundingClientRect();if(r.height&&r.top<=mid&&r.bottom>mid)cur=b});$$('#nvm [data-go]').forEach(b=>b.classList.toggle('cur',b===cur))};
pmb.onclick=()=>{const o=!nv.classList.contains('o');if(o)markCur();setN(o)};
nvm.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;setN(false);const t=$(b.dataset.go);if(!t)return;window.__lenis?window.__lenis.scrollTo(t,{duration:1.4}):t.scrollIntoView({behavior:'smooth'})});
$('#pmode').addEventListener('click',e=>{const m=document.body.classList.contains('dig')?'offline':'digital';setN(false);goMode(m,e.clientX||innerWidth/2,e.clientY||30)});
$$('#nvc [data-t]').forEach(b=>b.addEventListener('click',()=>setN(false)));
addEventListener('pointerdown',e=>{if(nv.classList.contains('o')&&!nv.contains(e.target))setN(false)});
addEventListener('wheel',()=>setN(false),{passive:true});addEventListener('touchmove',e=>{if(!nv.contains(e.target))setN(false)},{passive:true});
$('#tt').addEventListener('click',()=>{window.__lenis?window.__lenis.scrollTo(0,{duration:1.6}):scrollTo({top:0,behavior:'smooth'})});

/* enquiry dialog */
const dlg=$('#dlg'),fm=$('#fm');
const forms={'Brand or venue':['Start a conversation',"Tell us about the brand and the moment you have in mind.",'Company','Date & city','The brief'],'Artist':['Join the roster',"Tell us about your work. We listen to everything we're sent.",'Artist / act name','City','Links to your music or videos']};
function openF(t){const f=forms[t];$('#ft').textContent=f[0];$('#fs').textContent=f[1];$('#l3').firstChild.textContent=f[2];$('#l4').firstChild.textContent=f[3];$('#l5').firstChild.textContent=f[4];fm.classList.remove('ok');dlg.classList.add('o');setTimeout(()=>dlg.querySelector('input').focus(),300)}
$$('button[data-t]').forEach(b=>b.onclick=()=>openF(b.dataset.t));
$$('a[href="#contact"].btn').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openF('Brand or venue')}));
const closeD=()=>dlg.classList.remove('o');$('#dx').onclick=closeD;dlg.addEventListener('click',e=>{if(e.target===dlg)closeD()});
addEventListener('keydown',e=>{if(e.key==='Escape'){setN(false);closeD()}});
$('#f').addEventListener('submit',e=>{e.preventDefault();const f=e.target;let ok=true;[f.n,f.c].forEach(i=>{const bad=!i.value.trim();i.style.borderColor=bad?'#A3442C':'';if(bad)ok=false});if(ok)fm.classList.add('ok')});

/* reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll(':scope > .rv').forEach(r=>r.classList.add('in'));io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-r]').forEach(el=>io.observe(el));
$$('.rv').forEach((el,i)=>{el.style.transitionDelay=((i%4)*90)+'ms';io.observe(el.parentElement)});
}

initAnim()
