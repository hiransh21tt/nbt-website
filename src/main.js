import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './anim.css'
import { gsap, ScrollTrigger, initAnim } from './anim.js'

/* smooth scrolling, driven by the GSAP ticker so scroll animations stay in sync
   (skipped for people who prefer reduced motion) */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true })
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
/* selected work: floating collage, index list and project view */
const p2=n=>String(n).padStart(2,'0');
const W9=[['Komorebi','Bumble','bumble_bw'],['Rabab Randhawa','Hermès','artists'],['Vilas Nayak','Hermès','live2'],['Rashmeet Kaur','Radio Mirchi','vocal'],['Jaspreet Singh','Mama Mia, Indore','crew'],['Adnan Sami','Smartworks','keys_bw'],['Omen','Smartworks','hero'],['The Spindoctor','Red Bull','dj_bw'],['DJ Sukhbir','Cavore, Bengaluru','artists']];
const PZ=[[4,6,13,1.1],[22,26,11,.6],[38,2,15,1.3],[58,18,12,.8],[78,4,13,1],[8,58,11,.7],[30,60,12,1.2],[52,54,14,.9],[75,52,12,1.15]];
const clg=$('#clg'),wk=$('#work');
clg.innerHTML=W9.map((w,i)=>`<button class="pj" style="--l:${PZ[i][0]}%;--t:${PZ[i][1]}%;--w:${PZ[i][2]}%;--d:${PZ[i][3]};--fd:${(5+(i%4)*1.3).toFixed(1)}s;--dl:${i*90}ms" data-i="${i}" aria-label="${w[0]} × ${w[1]}"><span class="pi"><img src="img/${w[2]}.webp" alt="" loading="lazy"></span><span class="pn">${p2(i+1)}</span><span class="pl">${w[0]} × ${w[1]}</span></button>`).join('');
$('#idx').innerHTML=W9.map((w,i)=>`<button class="mr" data-i="${i}"><b>${w[0]}</b><span>× ${w[1]}</span><span class="th"><img src="img/${w[2]}.webp" alt="" loading="lazy"></span></button>`).join('');
const capT=$('#capT'),capR=$('#capR'),capT0=capT.textContent;
$$('.pj').forEach(b=>{const w=W9[b.dataset.i];const on=()=>{capT.textContent=`${w[0]} × ${w[1]}`;capR.textContent=`${p2(+b.dataset.i+1)} / ${p2(W9.length)}`};const off=()=>{capT.textContent=capT0;capR.textContent='Hover a project'};b.addEventListener('pointerenter',on);b.addEventListener('focus',on);b.addEventListener('pointerleave',off);b.addEventListener('blur',off)});
wk.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||RM)return;const r=wk.getBoundingClientRect();clg.style.setProperty('--mx',((e.clientX-r.left)/r.width*2-1).toFixed(3));clg.style.setProperty('--my',((e.clientY-r.top)/r.height*2-1).toFixed(3))});
$$('.vt button').forEach(b=>b.onclick=()=>{const ix=b.dataset.v==='idx';wk.classList.toggle('ix',ix);$('.vt').classList.toggle('ix',ix);$$('.vt button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
const pm=$('#pm');let pmI=0,pmFrom=null;
function showP(i){pmI=(i+W9.length)%W9.length;const w=W9[pmI];$('#pmImg').src=`img/${w[2]}.webp`;$('#pmImg').alt=`${w[0]} for ${w[1]}`;$('#pmN').textContent=`${p2(pmI+1)} / ${p2(W9.length)}`;$('#pmA').textContent=w[0];$('#pmB').textContent='× '+w[1];$('#pmR').textContent='Artist curation and show management by NBT Experience. Sample photo shown for layout.'}
function openP(i){pmFrom=document.activeElement;showP(i);pm.classList.add('o');window.__lenis&&window.__lenis.stop();setTimeout(()=>$('#pmX').focus(),250)}
function closeP(){pm.classList.remove('o');window.__lenis&&window.__lenis.start();pmFrom&&pmFrom.focus&&pmFrom.focus({preventScroll:true})}
$$('.pj,.idx .mr').forEach(b=>b.addEventListener('click',()=>openP(+b.dataset.i)));
$('#pmP').onclick=()=>showP(pmI-1);$('#pmNx').onclick=()=>showP(pmI+1);$('#pmX').onclick=closeP;
pm.addEventListener('click',e=>{if(e.target===pm)closeP()});
addEventListener('keydown',e=>{if(!pm.classList.contains('o'))return;if(e.key==='Escape')closeP();if(e.key==='ArrowRight')showP(pmI+1);if(e.key==='ArrowLeft')showP(pmI-1)});
const sv=[['Artist management','Bookings, contracts, calendar.','artists'],['Brand partnerships','Artists matched to brands.','bumble_bw'],['Live & private events','Weddings, hotels, corporate.','keys_bw'],['Tour & show management','Travel, tech, on-ground.','crew']];
$('#svs').innerHTML=sv.map((s,i)=>`<article class="cd" data-r><div class="rv"><img src="img/${s[2]}.webp" alt="" loading="lazy"><span class="pt">0${i+1}</span><div class="ov"><h3>${s[0]}</h3><p>${s[1]}</p></div></div></article>`).join('');
const cl=['The Macallan','Tanqueray','IHCL','Ginger','The Bay Club','Quorum','Kalki','Hermès','Bumble','Red Bull','Smartworks','Radio Mirchi','Mama Mia','Cavore'];
const pill=(a,o)=>a.concat(a).map((c,i)=>`<span class="${(i+o)%5==0?'d':(i+o)%7==0?'g':''}">${c}</span>`).join('');
$('#p1').innerHTML=pill(cl.slice(0,7),0);$('#p2').innerHTML=pill(cl.slice(7),2);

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
$('#dsv').innerHTML=[['Artist-led campaigns','Artists at the centre of a brand campaign.'],['Creator collaborations','Artists and creators matched to brands.'],['Content production','Reels, films and sessions, start to finish.'],['Launch amplification','Artist moments that carry a launch online.']].map((d,i)=>`<article data-r><span class="n">0${i+1}</span><div><h3>${d[0]}</h3><p>${d[1]}</p></div></article>`).join('');
$('#stp').innerHTML=[['Brief','What the brand needs to say'],['Match','The right artist for it'],['Create','Content made with the artist'],['Launch','Live on every feed']].map(t=>`<div><i></i><b>${t[0]}</b><span>${t[1]}</span></div>`).join('');
$('#stp').setAttribute('data-r','');

/* two homepages: gateway, header switch and a circular wipe between them */
const body=document.body,gate=$('#gate'),wipe=$('#wipe');
function applyMode(m){body.classList.toggle('dig',m==='digital');$$('.sw button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));try{sessionStorage.setItem('nbtmode',m)}catch(e){};try{history.replaceState(null,'','#'+m)}catch(e){};if(window.__lenis)window.__lenis.scrollTo(0,{immediate:true,force:true});else window.scrollTo(0,0);setTimeout(()=>window.dispatchEvent(new Event('scroll')),60);window.dispatchEvent(new Event('nbt:mode'))}
const curMode=()=>body.classList.contains('dig')?'digital':'offline';
function goMode(m,x,y){
 if(RM){applyMode(m);gate.classList.add('hide');body.classList.add('ready');return}
 wipe.style.background=m==='digital'?'#F2EFE9':'#0D0D0E';wipe.style.setProperty('--wx',x+'px');wipe.style.setProperty('--wy',y+'px');wipe.classList.remove('fade');wipe.classList.add('on');
 setTimeout(()=>{applyMode(m);gate.classList.add('hide');body.classList.remove('ready');void body.offsetWidth;wipe.classList.add('fade');setTimeout(()=>body.classList.add('ready'),150);setTimeout(()=>wipe.classList.remove('on','fade'),700)},880)}
$$('[data-m]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const m=b.dataset.m;$('#menu').classList.remove('o');if(m===curMode()&&gate.classList.contains('hide'))return;const r=b.getBoundingClientRect();goMode(m,e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2)}));
let startMode=location.hash==='#digital'?'digital':location.hash==='#offline'?'offline':null;
if(!startMode){try{startMode=sessionStorage.getItem('nbtmode')}catch(e){}}
if(startMode)applyMode(startMode);else gate.classList.remove('hide');
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if((h==='digital'||h==='offline')&&h!==curMode())goMode(h,innerWidth/2,innerHeight/2)});

/* intro: the NBT wordmark is drawn out of artist photo cards while a camera follows the stroke, then pulls back */
const pre=$('#pre'),ready=()=>{document.body.classList.add('ready');window.__lenis&&window.__lenis.start()};let seen=false;
try{seen=sessionStorage.getItem('nbt9')==='1';sessionStorage.setItem('nbt9','1')}catch(e){}
const ease=t=>1-Math.pow(1-t,3), tween=(d,f,done)=>{const t0=performance.now();(function k(t){const p=Math.min(1,Math.max(0,(t-t0)/d));f(ease(p));p<1?requestAnimationFrame(k):done&&done()})(t0)};
if(seen||RM){pre.classList.add('gone');ready()}
else{
 window.__lenis&&window.__lenis.stop();
 const pw=$('#pw'),stg=$('#stg'),ct=$('#ct'),L=pw.getTotalLength(),N=Math.max(60,Math.min(150,Math.round(L/22)));
 const TH=['artists','keys_bw','dj_bw','crew','vocal','live2','bumble_bw','hero'];
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const pts=[];for(let i=0;i<N;i++){const l=(i+.5)/N*L,a=pw.getPointAtLength(l),b=pw.getPointAtLength(Math.min(L,l+1.5));let ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;pts.push({x:a.x,y:a.y,r:ang*.35+(rnd()*14-7)})}
 stg.insertAdjacentHTML('beforeend',pts.map((p,i)=>`<i class="pc" style="left:${((p.x+4)/578*100).toFixed(2)}%;top:${((p.y+4)/270*100).toFixed(2)}%;--r:${p.r.toFixed(1)}deg;--dl:${Math.round(rnd()*500)}ms;background-image:url(img/t/${TH[i%TH.length]}.webp)"></i>`).join(''));
 const cards=[...stg.querySelectorAll('.pc')];
 const DRAW=3000,PULL=1300,S0=2.6,CX=285,CY=131;let cx=pts[0].x,cy=pts[0].y,shown=0;const t0=performance.now();
 (function cam(t){const e=Math.max(0,t-t0),dp=Math.min(1,e/DRAW),idx=Math.min(N-1,Math.floor(dp*N));
  for(;shown<=idx;shown++)cards[shown].classList.add('on');
  const pb=Math.max(0,Math.min(1,(e-DRAW*.82)/PULL)),q=pb*pb*pb*(pb*(pb*6-15)+10);
  const gx=pts[idx].x+(CX-pts[idx].x)*q,gy=pts[idx].y+(CY-pts[idx].y)*q,f=.08+q*.12;
  cx+=(gx-cx)*f;cy+=(gy-cy)*f;const sc=S0-(S0-1)*q,W=stg.offsetWidth,k=W/578;
  const dx=(cx-CX)*k,dy=(cy-CY)*k*(1-q*.0);
  stg.style.transform=`scale(${sc.toFixed(4)}) translate(${(-dx).toFixed(2)}px,${(-dy).toFixed(2)}px)`;
  if(e<DRAW*.82+PULL+400)requestAnimationFrame(cam);else stg.style.transform='none'})(t0);
 tween(DRAW+PULL,p=>ct.textContent=String(Math.round(p*100)).padStart(3,'0'));
 const T=DRAW*.82+PULL;
 setTimeout(()=>pre.classList.add('fill'),T-250);
 setTimeout(()=>tween(900,p=>$('#rEx').setAttribute('width',p*578)),T+150);
 setTimeout(()=>{tween(900,p=>{$('#rTg').setAttribute('x',285-p*289);$('#rTg').setAttribute('width',p*578)});try{$('#shA').beginElement();$('#shB').beginElement()}catch(e){}},T+650);
 setTimeout(()=>pre.classList.add('out'),T+2000);
 setTimeout(()=>{pre.classList.add('open');setTimeout(ready,350)},T+2300);
 setTimeout(()=>pre.classList.add('gone'),T+3700);
}

/* header */
const top=$('#top');let ly=0;addEventListener('scroll',()=>{const y=scrollY,h=$('#hero').offsetHeight-80;top.classList.toggle('s',y>h);top.classList.toggle('hide',y>ly&&y>h+200);ly=y},{passive:true});
const menu=$('#menu'),mb=$('#mb');const setM=o=>{menu.classList.toggle('o',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>setM(true);$('#mx').onclick=()=>setM(false);menu.querySelectorAll('a').forEach(a=>a.onclick=()=>setM(false));

/* enquiry dialog */
const dlg=$('#dlg'),fm=$('#fm');
const forms={'Brand or venue':['Start a conversation',"Tell us about the brand and the moment you have in mind.",'Company','Date & city','The brief'],'Artist':['Join the roster',"Tell us about your work. We listen to everything we're sent.",'Artist / act name','City','Links to your music or videos']};
function openF(t){const f=forms[t];$('#ft').textContent=f[0];$('#fs').textContent=f[1];$('#l3').firstChild.textContent=f[2];$('#l4').firstChild.textContent=f[3];$('#l5').firstChild.textContent=f[4];fm.classList.remove('ok');dlg.classList.add('o');setTimeout(()=>dlg.querySelector('input').focus(),300)}
$$('button[data-t]').forEach(b=>b.onclick=()=>openF(b.dataset.t));
$$('a[href="#contact"].btn').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openF('Brand or venue')}));
const closeD=()=>dlg.classList.remove('o');$('#dx').onclick=closeD;dlg.addEventListener('click',e=>{if(e.target===dlg)closeD()});
addEventListener('keydown',e=>{if(e.key==='Escape'){setM(false);closeD()}});
$('#f').addEventListener('submit',e=>{e.preventDefault();const f=e.target;let ok=true;[f.n,f.c].forEach(i=>{const bad=!i.value.trim();i.style.borderColor=bad?'#A3442C':'';if(bad)ok=false});if(ok)fm.classList.add('ok')});

/* showreel: frame widens as you scroll, then the counts appear */
const reel=$('#reel');let counted=false;const X0=()=>innerWidth<=860?7:22,Y0=()=>innerWidth<=860?18:12;
function reelP(){const r=reel.getBoundingClientRect(),tot=r.height-innerHeight,p=Math.min(1,Math.max(0,-r.top/tot)),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,k=Math.min(1,e/.75);
 reel.style.setProperty('--x',(X0()*(1-k))+'%');reel.style.setProperty('--y',(Y0()*(1-k))+'%');reel.style.setProperty('--rd',(6*(1-k))+'px');reel.style.setProperty('--s',1.25-.25*k);
 const o=Math.min(1,Math.max(0,(p-.55)/.25));reel.style.setProperty('--o',o);
 if(o>.6&&!counted){counted=true;$$('[data-n]').forEach(n=>{const t=+n.dataset.n,t0=performance.now();(function f(t1){const q=Math.min(1,(t1-t0)/1400);n.textContent=Math.round(t*(1-Math.pow(1-q,3)));if(q<1)requestAnimationFrame(f)})(t0)})}}
/* featured cards ease back as the next one stacks on top */
const fcs=$$('.fc');function stack(){if(innerWidth<=860){fcs.forEach(c=>c.style.transform='');return}fcs.forEach((c,i)=>{const n=fcs[i+1];if(!n)return;const r=n.getBoundingClientRect(),p=Math.min(1,Math.max(0,1-(r.top-100)/innerHeight));c.style.transform=`scale(${1-p*.05})`;c.style.filter=`brightness(${1-p*.12})`})}
if(RM){reel.style.setProperty('--x','0%');reel.style.setProperty('--y','0%');reel.style.setProperty('--s',1);reel.style.setProperty('--o',1);$$('[data-n]').forEach(n=>n.textContent=n.dataset.n)}
else{let tk=false;addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{reelP();stack();tk=false})}},{passive:true});reelP();stack()}

/* reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll(':scope > .rv').forEach(r=>r.classList.add('in'));io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-r]').forEach(el=>io.observe(el));
$$('.rv').forEach((el,i)=>{el.style.transitionDelay=((i%4)*90)+'ms';io.observe(el.parentElement)});
}

initAnim()
