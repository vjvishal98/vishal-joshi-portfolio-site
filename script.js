'use strict';

const one = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const root = document.documentElement;
const hero = one('#home');
const motion = one('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 740px)');
const collapsed = matchMedia('(max-width: 940px)');
const nav = one('#nav');
const menu = one('#menu');
const viewer = one('#viewer');
root.classList.add('js');
one('#year').textContent = new Date().getFullYear();

const portrait = one('.portrait');
function recoverPortrait() {
  if (portrait.closest('.fallback')) return;
  portrait.parentElement.classList.add('fallback');
  portrait.src = 'assets/profile-fallback.svg';
  portrait.alt = 'Vishal Joshi initials';
}
portrait.addEventListener('error', recoverPortrait);
if (portrait.complete && !portrait.naturalWidth) recoverPortrait();

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) one('a',nav).focus();
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false);
});
collapsed.addEventListener('change', () => setMenu(false));

const navItems = all('nav a');
const sections = navItems.map(link => one(link.hash));
const progress = one('.progress');
let scheduled = false;
function refreshPage() {
  scheduled = false;
  const range = Math.max(1, root.scrollHeight - innerHeight);
  const fraction = Math.min(1, Math.max(0, scrollY / range));
  progress.style.transform = 'scaleX(' + fraction + ')';
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= innerHeight * .32) current = i;
  });
  if (fraction > .998) current = sections.length - 1;
  navItems.forEach((a, i) => {
    if (i === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
function onScroll() {
  if (!scheduled) requestAnimationFrame(refreshPage);
  scheduled = true;
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
if ('ResizeObserver' in window) new ResizeObserver(onScroll).observe(document.body);
refreshPage();

// Pause decorative work when it cannot be seen. Motion can be re-enabled explicitly.
let enabled = !reduced.matches;
let inView = true;
let timer;
let frame;
const role = one('#role');
const roles = ['Data Analyst', 'Data Scientist', 'Python Developer'];
let roleIndex = 0;
const canvas = one('.wave');
const ctx = canvas.getContext('2d');
let width = 0, height = 0, phase = 0, lastFrame = 0;
const art = one('.art');
function rotateRole() {
  roleIndex = (roleIndex + 1) % roles.length;
  role.textContent = roles[roleIndex];
  if (role.animate) role.animate([
    {opacity:.62, transform:'translateY(7px)'},
    {opacity:1, transform:'none'}
  ], {duration:380,easing:'cubic-bezier(.16,.8,.3,1)'});
}

// A flowing band of points behind the portrait, drawn at 24 fps or as a static frame.
function drawWave() {
  if (!ctx || !width) return;
  ctx.clearRect(0, 0, width, height);
  const small = mobile.matches;
  const start = small ? 0 : .31;
  const edge = height * (small ? .88 : .69);
  const amplitude = Math.min(height * (small ? .14 : .29), 179);
  const color = ctx.createLinearGradient(start * width, 0, width, 0);
  color.addColorStop(0,small ? '#f9243d' : '#ee183500');
  color.addColorStop(.35,'#ef1937');
  color.addColorStop(1,'#ff3547');
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  for (let line = 0; line < 27; line++) {
    const band = line / 26;
    ctx.globalAlpha = .17 + .63 * Math.pow(Math.sin(band * Math.PI), 2);
    ctx.beginPath();
    for (let px = start * width; px <= width; px += 6) {
      const x = px / width;
      const y = edge + amplitude * (
        .39 * Math.sin(x * 12 + phase + band * 1.9) +
        .3 * Math.cos(x * 18 - phase * .72 + band * .9) +
        (band - .5) * .82 - .6 * (x - .6)
      );
      ctx.fillRect(px,y,1.35,1.35);
      if (line % 4 === 0) ctx.lineTo(px,y);
    }
    if (line % 4 === 0) {
      ctx.globalAlpha *= .42;
      ctx.lineWidth = .7;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}
function resizeWave() {
  if (!ctx) return;
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = Math.min(1.5, window.devicePixelRatio || 1);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio,ratio);
  drawWave();
}
function tick(now) {
  if (now - lastFrame >= 1000/24) {
    phase += Math.min(60, now - lastFrame) * .00032;
    lastFrame = now;
    drawWave();
  }
  frame = requestAnimationFrame(tick);
}
function resetDepth() {
  art.style.removeProperty('--x');
  art.style.removeProperty('--y');
}
function syncMotion() {
  clearInterval(timer);
  cancelAnimationFrame(frame);
  root.classList.toggle('still', !enabled);
  root.classList.toggle('opt-in', enabled && reduced.matches);
  const running = enabled && inView && !document.hidden && !viewer.open;
  hero.classList.toggle('idle', !running);
  motion.hidden = false;
  const label = enabled ? 'Pause animations' : 'Play animations';
  motion.setAttribute('aria-label', label);
  motion.title = label;
  one('use', motion).setAttribute('href', enabled ? '#i-pause' : '#i-play');
  if (!enabled) {
    hero.getAnimations?.({subtree:true}).filter(a => a.effect.target === role).forEach(a => a.cancel());
  }
  if (running) {
    timer = setInterval(rotateRole, 3500);
    if (ctx) frame = requestAnimationFrame(tick);
  } else resetDepth();
}
motion.addEventListener('click', () => { enabled = !enabled; syncMotion(); });
reduced.addEventListener('change', () => { enabled = !reduced.matches; syncMotion(); });
document.addEventListener('visibilitychange', syncMotion);
hero.addEventListener('pointermove', e => {
  if (!enabled || e.pointerType !== 'mouse' || mobile.matches) return;
  const zone = hero.getBoundingClientRect();
  art.style.setProperty('--x', ((e.clientX / zone.width - .5) * 18) + 'px');
  art.style.setProperty('--y', (((e.clientY-zone.top) / zone.height - .5) * 15) + 'px');
});
hero.addEventListener('pointerleave', resetDepth);
if ('ResizeObserver' in window) new ResizeObserver(resizeWave).observe(hero);
else window.addEventListener('resize',resizeWave);
resizeWave();
syncMotion();

function reveal(item, delay = 0) {
  if (!enabled || !item.animate || item.hidden) return;
  item.animate([{opacity:.08,translate:'0 18px'},{opacity:1,translate:'0 0'}],
    {duration:480,delay,fill:'backwards',easing:'cubic-bezier(.17,.77,.26,1)'});
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(hero);
  const observer = new IntersectionObserver(entries => {
    let i = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal(entry.target, i++ * 55);
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -2% 0px'});
  all('.heading, .card, .section > .split').forEach(el => observer.observe(el));
}

// Project filtering also powers the three shortcuts around the profile.
const cards = all('.card');
const filters = all('[data-filter]');
const grid = one('#cards');
one('#projects .filters').hidden = false;
function filterProjects(tag) {
  const selected = filters.find(button => button.dataset.filter === tag);
  if (!selected) return;
  filters.forEach(button => button.setAttribute('aria-pressed',String(button === selected)));
  grid.dataset.filter = tag;
  let count = 0;
  cards.forEach(card => {
    card.hidden = tag !== 'all' && !card.dataset.tags.split(' ').includes(tag);
    if (!card.hidden) reveal(card, Math.min(3,count++) * 50);
  });
  one('#count').textContent = selected.textContent + ' · ' + count + (count === 1 ? ' project' : ' projects');
}
filters.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter)));
all('[data-tech]').forEach(link => link.addEventListener('click', () => filterProjects(link.dataset.tech)));
one('.headline a[href="#projects"]').addEventListener('click', () => filterProjects('all'));

// The original section links still select the corresponding background panel.
const chapters = all('[data-chapter]');
const background = one('#experience');
one('.chapters').hidden = false;
function updateHash(id) {
  try {
    history.replaceState(null, '', '#' + id);
  } catch {
    // Local file previews can run in a browser with restricted history.
  }
}
function showChapter(id) {
  chapters.forEach(button => {
    const selected = button.dataset.chapter === id;
    button.setAttribute('aria-pressed',String(selected));
    document.getElementById(button.dataset.chapter).hidden = !selected;
  });
}
chapters.forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.chapter;
  showChapter(id);
  updateHash(id === 'work' ? 'experience' : id);
}));
one('nav a[href="#experience"]').addEventListener('click', () => showChapter('work'));
one('a[href="#resume"]').addEventListener('click', () => {
  showChapter('resume');
  if (location.hash === '#resume') requestAnimationFrame(() => background.scrollIntoView());
});

// Load only the report requested. Local previews also work with the network offline.
const reports = new Map(all('[data-report]').map(card => [card.dataset.report, card]));
const choice = one('#choice');
const display = one('.display');
const snapshot = one('#snapshot');
const live = one('#live');
const note = one('.viewer-note');
let linkedReport = false;
function reportMode(interactive) {
  const card = reports.get(choice.value);
  const title = one('h3',card).textContent;
  const cover = one('.cover img',card);
  one('#report-title').textContent = title;
  one('#external').href = one('.open-report',card).href;
  live.setAttribute('aria-pressed', String(interactive));
  snapshot.setAttribute('aria-pressed', String(!interactive));
  display.replaceChildren();
  display.scrollTo(0,0);
  if (interactive) {
    const iframe = document.createElement('iframe');
    iframe.title = title + ' interactive dashboard';
    iframe.allowFullscreen = true;
    if (card.dataset.tags === 'tableau') iframe.className = 'tableau';
    iframe.src = card.dataset.frame;
    display.append(iframe);
    note.textContent = 'Interactive reports require internet access. If the report is blocked, choose Preview or open the live dashboard.';
  } else {
    const image = new Image();
    image.src = cover.src;
    image.alt = cover.alt;
    image.tabIndex = 0;
    image.setAttribute('role','button');
    image.setAttribute('aria-label','Toggle dashboard zoom');
    image.setAttribute('aria-pressed','false');
    const zoom = () => {
      const large = image.classList.toggle('zoom');
      image.setAttribute('aria-pressed', String(large));
      if (!large) display.scrollTo(0,0);
    };
    image.addEventListener('click', zoom);
    image.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom(); }
    });
    display.append(image);
    note.textContent = 'Select the image to zoom. Choose Interactive to use the live filters.';
  }
}
function openReport(id, direct = false) {
  choice.value = id;
  linkedReport = direct;
  reportMode(direct);
  if (!viewer.open) viewer.showModal();
  syncMotion();
}
if (typeof viewer.showModal === 'function') {
  reports.forEach((card, id) => one('.preview',card).addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openReport(id);
  }));
}
choice.addEventListener('change', () => reportMode(live.getAttribute('aria-pressed') === 'true'));
live.addEventListener('click', () => reportMode(true));
snapshot.addEventListener('click', () => reportMode(false));
one('#close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => {
  if (e.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) viewer.close();
});
viewer.addEventListener('close', () => {
  display.replaceChildren();
  if (linkedReport && reports.has(location.hash.slice(1))) {
    updateHash('projects');
    one('#projects').scrollIntoView({behavior:'instant'});
  }
  linkedReport = false;
  syncMotion();
});

function handleHash() {
  const id = location.hash.slice(1);
  if (reports.has(id) && typeof viewer.showModal === 'function') {
    openReport(id,true);
    return;
  }
  if (viewer.open) viewer.close();
  if (chapters.some(button => button.dataset.chapter === id)) {
    showChapter(id);
    requestAnimationFrame(() => background.scrollIntoView());
  } else if (id === 'experience') showChapter('work');
}
showChapter('work');
handleHash();
window.addEventListener('hashchange',handleHash);

const copy = one('#copy');
copy.hidden = false;
let hideMessage;
copy.addEventListener('click', async () => {
  const address = one('#address');
  const status = one('#copied');
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = 'Email address copied';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren(address);
    status.textContent = 'Email selected. Use your device’s copy command.';
  }
  clearTimeout(hideMessage);
  hideMessage = setTimeout(() => status.textContent = '', 3200);
});
