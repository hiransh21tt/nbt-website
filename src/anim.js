import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { jelly } from './jelly.js'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger }

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches

/* live clock in the header, India time */
function clock() {
  const el = $('#clk')
  if (!el) return
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })
  const tick = () => { el.textContent = 'IST ' + fmt.format(new Date()) }
  tick()
  setInterval(tick, 15000)
}

/* headlines rise line by line through a mask */
function lineReveals() {
  const heads = $$('.h2, #about .abh, #dabout h2, #contact h2')
  heads.forEach((h) => {
    h.removeAttribute('data-r')
    h.classList.remove('in')
    SplitText.create(h, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'ln',
      autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 112,
        duration: 1.15,
        ease: 'expo.out',
        stagger: 0.09,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true },
      }),
    })
  })
}

/* manifesto: panel rises, then pins while each word lights up */
function manifesto(mm) {
  const sec = $('#mf')
  if (!sec) return
  const panel = $('.mfp', sec)
  const split = SplitText.create($('.mft', sec), { type: 'words', wordsClass: 'mw' })
  /* grows into place from its bottom edge, so it never overlaps the section below */
  gsap.from(panel, {
    scaleX: 0.94,
    transformOrigin: '50% 100%',
    ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 25%', scrub: true },
  })
  mm.add('(min-width: 861px)', () => {
    gsap.timeline({
      scrollTrigger: { trigger: sec, start: 'top top', end: '+=130%', pin: true, scrub: 0.6 },
    })
      .fromTo(split.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.12, ease: 'none' })
      .from($$('.mfr span', sec), { y: 20, opacity: 0, stagger: 0.1, duration: 0.6 }, '-=0.4')
  })
  mm.add('(max-width: 860px)', () => {
    gsap.fromTo(split.words, { opacity: 0.16 }, {
      opacity: 1, stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: '.mft', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
    })
  })
}

/* about portrait opens up as it scrolls in; WebGL jelly on hover */
function portrait() {
  const fig = $('.abp')
  if (!fig) return
  gsap.fromTo(fig, { clipPath: 'inset(16% 14% 16% 14% round 18px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 18px)',
    ease: 'none',
    scrollTrigger: { trigger: fig, start: 'top 95%', end: 'center 55%', scrub: true },
  })
  gsap.fromTo($$('img, canvas', fig), { scale: 1.25 }, {
    scale: 1,
    ease: 'none',
    scrollTrigger: { trigger: fig, start: 'top 95%', end: 'bottom 40%', scrub: true },
  })
  if (FINE) jelly(fig)
}

/* Artist × Brand: rows rise in, the row crossing the middle of the screen becomes active */
function work() {
  const rows = $$('.wr')
  if (!rows.length) return
  gsap.from(rows, {
    y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07,
    scrollTrigger: { trigger: '#wkl', start: 'top 85%', once: true },
  })
  rows.forEach((r, i) => {
    ScrollTrigger.create({
      trigger: r, start: 'top 55%', end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive && window.__setWork) window.__setWork(i) },
    })
  })
  gsap.fromTo('#wkf', { clipPath: 'inset(10% 8% 10% 8% round 14px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none',
    scrollTrigger: { trigger: '.wk', start: 'top 90%', end: 'top 35%', scrub: true },
  })
}

/* digital formats: pinned sideways scroll on desktop */
function formats(mm) {
  const sec = $('#formats')
  const track = $('#fs')
  if (!sec || !track) return
  mm.add('(min-width: 861px)', () => {
    sec.classList.add('pinx')
    track.scrollLeft = 0
    const dist = () => {
      const last = track.lastElementChild
      if (!last) return 0
      const pr = parseFloat(getComputedStyle(track).paddingRight) || 0
      return Math.max(0, last.offsetLeft + last.offsetWidth + pr - track.clientWidth)
    }
    gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true },
    })
    return () => sec.classList.remove('pinx')
  })
}

/* moments strip drifts sideways while the section passes; brand names rise in */
function moments() {
  const shots = $$('#rm figure')
  if (shots.length) {
    gsap.set(shots, { y: 50, opacity: 0 })
    ScrollTrigger.batch(shots, {
      start: 'top 92%', once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08 }),
    })
  }
  const logos = $$('#lg li')
  if (logos.length) {
    gsap.set(logos, { y: 30, opacity: 0 })
    ScrollTrigger.batch(logos, {
      start: 'top 92%', once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.06 }),
    })
  }
}

/* footer wordmark slides up as the page ends */
function footer() {
  const svg = $('.fwm svg')
  if (!svg) return
  gsap.from(svg, {
    yPercent: 65,
    ease: 'none',
    scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
  })
}

/* client pills lean with scroll speed */
function skew() {
  const pills = $$('.pr span')
  if (!pills.length || !window.__lenis) return
  const to = gsap.quickTo(pills, 'skewX', { duration: 0.5, ease: 'power3' })
  window.__lenis.on('scroll', ({ velocity }) => to(gsap.utils.clamp(-14, 14, -velocity * 0.5)))
}

/* mouse only: cursor label over cards, magnetic buttons */
function pointer() {
  if (!FINE) return
  const cur = $('#cur')
  const lab = $('span', cur)
  const xTo = gsap.quickTo(cur, 'x', { duration: 0.45, ease: 'power3' })
  const yTo = gsap.quickTo(cur, 'y', { duration: 0.45, ease: 'power3' })
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { xTo(e.clientX); yTo(e.clientY) } }, { passive: true })
  const label = (sel, text) => $$(sel).forEach((el) => {
    el.addEventListener('pointerenter', () => { lab.textContent = text; cur.classList.add('on') })
    el.addEventListener('pointerleave', () => cur.classList.remove('on'))
  })
  label('.wr', 'View')
  label('#cs', 'Drag')
  addEventListener('click', () => cur.classList.remove('on'))

  $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect()
      b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.28).toFixed(1) + 'px')
      b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.4).toFixed(1) + 'px')
    })
    b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px') })
  })
}

export function initAnim() {
  clock()
  if (RM) return
  const mm = gsap.matchMedia()
  const start = () => {
    lineReveals()
    manifesto(mm)
    portrait()
    work()
    moments()
    footer()
    skew()
    pointer()
    ScrollTrigger.refresh()
  }
  ;(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start)
  /* Offline and Digital homepages swap with display:none, so measure again after a switch */
  addEventListener('nbt:mode', () => requestAnimationFrame(() => ScrollTrigger.refresh()))
  addEventListener('load', () => ScrollTrigger.refresh())
}
