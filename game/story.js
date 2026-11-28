// Paper Samurai, stage 1: "The Sword Ban". Autumn of the ninth year of Meiji (1876): a new law forbids anyone but
// soldiers and police to carry swords. The ronin Hayato comes home with his father's katana and must decide, before
// sundown, what to do with it.
//
// The story runs on top of the papercraft harness: it reads where the hero stands each fixed step, offers a talk prompt
// near the village's people, shows paper dialogue cards, keeps a small task list, moves the light from afternoon to
// dusk as the day goes on, and plays one of three endings. Movement keys are held back while a card is open.
// Test hook: window.__story (state, talk(id), advance(), choose(n), skip()).

import { PORTRAITS } from './portraits.js';

const SCRIPT = {
  intro: {
    title: 'The Sword Ban',
    lines: [
      'Autumn, the ninth year of Meiji. 1876.',
      'A new law forbids anyone but soldiers and police to carry a sword.',
      'After years on the road, the ronin Hayato comes home to the village of his birth, his father’s katana in his hand.',
    ],
    controls: 'Arrow keys or WASD to walk · Space to talk',
  },
  mori: [
    ['Constable Mori', 'Halt. You there, with the sword.'],
    ['Constable Mori', 'Read the board. By order of the Council of State, no one may wear a sword in public but soldiers and police.'],
    ['Hayato', 'This was my father’s.'],
    ['Constable Mori', 'Then it is a fine thing to remember him by. Bring it to me before sundown and I’ll write you a receipt. Walk out of this village wearing it, and I will have to stop you.'],
  ],
  moriAgain: [['Constable Mori', 'Before sundown, ronin. I’ll be here.']],
  okiku: [
    ['Okiku', 'Hayato? Little Hayato from the house by the bridge? Look at you, hiding under that hat.'],
    ['Okiku', 'Your father sat on my bench every morning and drank his tea slowly, as if the world would wait for him.'],
    ['Okiku', 'It doesn’t wait any more. There’s a telegraph wire over the street now, and they say the railway will reach the next valley in a few years.'],
    ['Okiku', 'Whatever you decide about that sword, decide it before the lanterns are lit.'],
  ],
  okikuAgain: [['Okiku', 'The tea is still hot, if you want it.']],
  genzo: [
    ['Genzō', 'The harvest’s in. A good year, if the tax men leave us any of it. They want coin now, not rice.'],
    ['Genzō', 'Your father stood between this village and the bandits in the bad years. Nobody here has forgotten that.'],
    ['Genzō', 'But the bandits are gone, and the lord’s castle is a schoolhouse. A sword can’t plant rice, Hayato.'],
  ],
  genzoAgain: [['Genzō', 'Go on. The light won’t last.']],
  taro: [
    ['Taro', 'Is that a real katana? Can I see the blade?'],
    ['Hayato', 'A blade is not for looking at.'],
    ['Taro', 'My teacher says the samurai are finished. Are you finished?'],
    ['Hayato', '…I don’t know yet.'],
  ],
  taroAgain: [['Taro', 'If you keep it, will you teach me?']],
  priestEarly: [['Priest', 'The board by the bridge has news for you. Read it first, then come back to me.']],
  priestListen: [['Priest', 'Walk through the village before you choose. Listen to it. Then come back.']],
  priest: [
    ['Priest', 'So. The sword, or the road.'],
    ['Priest', 'Your father brought that blade here to be blessed, the year you were born. The kami remember it.'],
    ['Priest', 'Choose, Hayato. The sun is going down.'],
  ],
  choices: [
    ['Lay the sword before the shrine', 'offering'],
    ['Give it to Constable Mori', 'newera'],
    ['Keep it and leave tonight', 'road'],
  ],
  endings: {
    offering: { title: 'The Offering', light: 2, text: [
      'Hayato set his father’s katana before the shrine. He bowed twice, clapped twice, and bowed once more.',
      'The priest lit the lanterns. For the first time in years Hayato walked the village street with empty hands, and found them lighter than he remembered.' ] },
    newera: { title: 'The New Era', light: 2, text: [
      'At the notice board, Constable Mori wrote out a receipt in careful characters and took the sword in both hands.',
      'Hayato folded the paper into his sleeve. Down the valley the telegraph line hummed with the news of a country that no longer needed men like him. Okiku poured him tea. It was still hot.' ] },
    road: { title: 'The Road', light: 3, text: [
      'Hayato wrapped the katana in a length of indigo cloth and left by the north road as the lanterns came on.',
      'Behind him the village lights grew small. Ahead, the road went on, as roads do, to places the new law had not reached yet.',
      'To be continued…' ] },
  },
};
const NAMES = { mori: 'Constable Mori', okiku: 'Okiku', genzo: 'Genzō', taro: 'Taro', priest: 'the priest' };
const VILLAGE = ['okiku', 'genzo', 'taro'];
const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
// who speaks: their portrait and the pitch of their typing voice (Hz)
const SPEAKERS = { Hayato: ['hayato', 150], 'Constable Mori': ['mori', 130], Okiku: ['okiku', 320], 'Genzō': ['genzo', 112], Taro: ['taro', 520], Priest: ['priest', 200] };
const MUSIC = new URL('./audio/midnight-reflection.mp3', import.meta.url).href;

export function createStory(H, world) {
  const Q = new URLSearchParams(location.search);
  const state = { phase: 'intro', talked: {}, line: 0, lines: null, who: null, ending: null, light: 0, lightNow: 0 };
  // ---- the paper UI ---------------------------------------------------------------------------------------------------
  const el = (tag, cls, parent = document.body, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; parent.appendChild(e); return e; };
  const tasks = el('div', 'story-tasks');
  const prompt = el('div', 'story-prompt'); prompt.hidden = true;
  // the dialogue box: a portrait on the left, the speaker's name, text that types itself out with a blip per letter
  const dialog = el('div', 'story-dialog'); dialog.hidden = true;
  const portrait = el('div', 'story-portrait', dialog), body = el('div', 'story-body', dialog);
  const who = el('div', 'story-who', body), text = el('p', 'story-text', body), choices = el('div', 'story-choices', body), next = el('div', 'story-next', body, '▼');
  // ---- sound: the soundtrack (from the first tap or key) and the typing blips -----------------------------------------
  let muted = false; try { muted = localStorage.getItem('paper-samurai-muted') === '1'; } catch { /* storage blocked */ }
  const music = new Audio(MUSIC); music.loop = true; music.volume = 0.5; music.preload = 'auto';
  const muteBtn = el('button', 'story-mute', document.body); muteBtn.type = 'button';
  const showMute = () => { muteBtn.textContent = muted ? '♪ off' : '♪ on'; muteBtn.setAttribute('aria-label', muted ? 'Turn music and sound on' : 'Turn music and sound off'); };
  showMute();
  const startMusic = () => { if (!muted && music.paused) music.play().catch(() => { /* the browser wants a gesture first */ }); };
  muteBtn.addEventListener('click', (e) => { e.stopPropagation(); muted = !muted; try { localStorage.setItem('paper-samurai-muted', muted ? '1' : '0'); } catch { /* storage blocked */ }
    if (muted) music.pause(); else startMusic(); showMute(); muteBtn.blur(); });
  let actx = null;
  const blip = (hz) => {
    if (muted) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch { return; }
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'square'; o.frequency.value = hz * (0.94 + Math.random() * 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.06);
  };
  const card = el('div', 'story-card');
  // touch screens: a thumb pad that steers the hero (the harness's own scripted stick) and one action button
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (touch) document.body.classList.add('story-touch');
  const pad = el('div', 'story-pad'), knob = el('div', 'story-knob', pad), actBtn = el('button', 'story-act', document.body, 'Talk');
  pad.hidden = actBtn.hidden = !touch; actBtn.type = 'button';
  card.addEventListener('click', (e) => { if (state.phase === 'intro') act(); else if (state.phase === 'ending' && e.target.closest('button')) location.reload(); });
  dialog.addEventListener('click', (e) => { if (state.phase === 'dialog' && !e.target.closest('button')) act(); });
  actBtn.addEventListener('click', () => act());
  let padId = null;
  const steer = (x, z) => window.__papercraft?.steer(x, z);
  const padMove = (e) => {
    const r = pad.getBoundingClientRect(), R = r.width / 2, dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R), l = Math.hypot(dx, dy), k = Math.min(1, l / (R * 0.8));
    knob.style.transform = `translate(${(l ? dx / l : 0) * k * R * 0.55}px, ${(l ? dy / l : 0) * k * R * 0.55}px)`;
    if (k < 0.2 || busy()) steer(null); else steer(dx, dy);      // the page's x and z match the pad's right and down
  };
  const padEnd = () => { padId = null; knob.style.transform = ''; steer(null); };
  pad.addEventListener('pointerdown', (e) => { padId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer tracks */ } padMove(e); e.preventDefault(); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === padId) padMove(e); });
  pad.addEventListener('pointerup', padEnd); pad.addEventListener('pointercancel', padEnd);
  const markers = Object.fromEntries(Object.keys(world.npcs).map((id) => [id, el('div', 'story-marker', document.body, '…')]));
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  const heard = () => VILLAGE.filter((id) => state.talked[id]).length;
  function renderTasks() {
    const t = (done, s) => `<li class="${done ? 'done' : ''}">${s}</li>`;
    const ready = state.talked.mori && heard() >= 2;
    tasks.innerHTML = `<h2>Before sundown</h2><ul>${t(state.talked.mori, 'Read the notice at the board')}${t(heard() >= 2, `Listen to the village (${Math.min(heard(), 3)}/3)`)}${t(!!state.ending, ready ? 'Go to the shrine and choose' : 'Then go to the shrine')}</ul>`;
  }
  function showCard(html) { card.innerHTML = html; card.hidden = false; }

  // ---- holding the hero still while a card is open ----------------------------------------------------------------
  const busy = () => state.phase !== 'play';
  const release = () => { for (const code of MOVE) dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); };
  addEventListener('keydown', (e) => {
    if (busy() && MOVE.includes(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); }
    if (e.repeat) return;
    if (state.phase === 'choice' && choices.children.length && /^(ArrowUp|ArrowDown|KeyW|KeyS)$/.test(e.code)) { state.pick = ((state.pick - 1 + (/Up|W/.test(e.code) ? 2 : 1)) % 3) + 1; markPick(); return; }
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') { e.preventDefault(); if (state.phase === 'choice') { if (typing) typing.finish(); else if (choices.children.length) choose(state.pick); } else act(); }
    else if (state.phase === 'choice' && /^Digit[1-3]$/.test(e.code)) choose(Number(e.code.slice(5)));
    else if (state.phase === 'ending' && e.code === 'KeyR') location.reload();
  }, true);

  // ---- talking ---------------------------------------------------------------------------------------------------
  let near = null;
  function say(id, lines) { state.phase = 'dialog'; state.who = id; state.lines = lines; state.line = 0; release(); padEnd(); prompt.hidden = true; showLine(); }
  // the typewriter: a letter every 30 ms, a pause after punctuation, a blip every other letter in the speaker's voice;
  // Space or a tap shows the rest of the line at once
  let typing = null;
  const setSpeaker = (name) => { const [pid] = SPEAKERS[name] || ['hayato']; portrait.innerHTML = PORTRAITS[pid]; who.textContent = name; who.className = 'story-who' + (name === 'Hayato' ? ' hero' : ''); };
  function type(line, hz, done) {
    clearTimeout(typing?.timer); const full = '* ' + line; let i = 2;
    text.textContent = '* '; next.hidden = true;
    const finish = () => { clearTimeout(typing?.timer); typing = null; text.textContent = full; done?.(); };
    const tick = () => { if (i >= full.length) return finish(); const c = full[i++]; text.textContent = full.slice(0, i);
      if (c !== ' ' && i % 2 === 0) blip(hz); typing.timer = setTimeout(tick, /[.,!?…]/.test(c) ? 180 : 30); };
    typing = { finish, timer: setTimeout(tick, 30) };
  }
  function showLine() {
    const [name, line] = state.lines[state.line];
    setSpeaker(name); choices.innerHTML = ''; dialog.hidden = false;
    type(line, (SPEAKERS[name] || [0, 160])[1], () => { next.hidden = false; });
  }
  function talk(id) {
    const first = !state.talked[id];
    if (id === 'priest') {
      if (!state.talked.mori) return say(id, SCRIPT.priestEarly);
      if (heard() < 2) return say(id, SCRIPT.priestListen);
      return say(id, SCRIPT.priest);
    }
    say(id, first ? SCRIPT[id] : SCRIPT[id + 'Again']);
  }
  function advance() {
    if (state.line < state.lines.length - 1) { state.line++; showLine(); return; }
    const id = state.who;
    if (id === 'priest' && state.lines === SCRIPT.priest) {           // the choice
      state.phase = 'choice'; next.hidden = true; setSpeaker('Hayato'); state.pick = 1;
      type('What will you do with your father’s sword?', SPEAKERS.Hayato[1], () => {
        choices.innerHTML = SCRIPT.choices.map(([label], i) => `<button type="button" data-n="${i + 1}"><span class="story-cursor">▶</span> ${esc(label)}</button>`).join('');
        markPick(); });
      return;
    }
    if (SCRIPT[id] === state.lines) { state.talked[id] = true; state.light = Math.min(1.6, 0.4 * Object.keys(state.talked).length); }
    dialog.hidden = true; state.phase = 'play'; renderTasks();
  }
  choices.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(Number(b.dataset.n)); });
  function markPick() { [...choices.children].forEach((b, i) => b.classList.toggle('picked', i + 1 === state.pick)); }
  function choose(n) {
    if (state.phase !== 'choice') return;
    const [, key] = SCRIPT.choices[n - 1], end = SCRIPT.endings[key];
    state.ending = key; state.phase = 'ending'; dialog.hidden = true; state.light = end.light; renderTasks();
    if (key !== 'road' && world.sword) {
      world.sword.visible = false;
      if (key === 'offering') {                                        // the katana laid before the shrine hall
        const s = world.sword.clone(); s.visible = true; s.scale.setScalar(1.25);
        s.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + 0.2); s.position.set(world.shrine.x + 0.6, 0.06, world.shrine.z - 3.2);
        H.scene.add(s);
      }
    }
    setTimeout(() => showCard(`<p class="story-kicker">Ending</p><h1>${esc(end.title)}</h1>${end.text.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="story-controls"><button type="button" class="story-again">Play again</button>${touch ? '' : ' or press R'}</p>`), 1800);
  }
  function act() {
    if (state.phase === 'intro') { card.hidden = true; state.phase = 'play'; renderTasks(); startMusic(); return; }
    if (state.phase === 'dialog') { if (typing) return typing.finish(); return advance(); }
    if (state.phase === 'play' && near) talk(near);
  }

  // ---- every fixed step: who is near, the markers over their heads, the light -------------------------------------
  const v = new H.THREE.Vector3();
  const mix = (x) => { if (x < 1) H.mixMood('day', 'golden', x); else if (x < 2) H.mixMood('golden', 'dusk', x - 1); else H.mixMood('dusk', 'night', Math.min(1, x - 2)); };
  H.onStep((t, dt) => {
    const hp = world.hero.group.position;
    let best = null, bestD = 3.4;
    for (const [id, h] of Object.entries(world.npcs)) { const p = h.group.position, d = Math.hypot(p.x - hp.x, p.z - hp.z); if (d < bestD) { bestD = d; best = id; } }
    near = best;
    prompt.hidden = !(state.phase === 'play' && near);
    if (touch) { prompt.hidden = true; actBtn.hidden = !((state.phase === 'play' && near) || state.phase === 'dialog'); actBtn.textContent = state.phase === 'dialog' ? 'Next' : 'Talk'; }
    if (near) prompt.innerHTML = `<b>Space</b> talk to ${esc(NAMES[near])}`;
    const r = H.renderer.domElement.getBoundingClientRect();
    for (const [id, h] of Object.entries(world.npcs)) {
      const m = markers[id], hide = state.talked[id] || state.phase === 'ending' || (id === 'priest' && !(state.talked.mori && heard() >= 2));
      v.copy(h.group.position); v.y += 4.2; v.project(H.camera);
      m.hidden = hide || v.z > 1;
      if (!m.hidden) { m.style.left = `${r.left + (v.x + 1) / 2 * r.width}px`; m.style.top = `${r.top + (1 - v.y) / 2 * r.height}px`; m.classList.toggle('ready', id === 'priest'); }
    }
    const target = state.light;
    if (Math.abs(state.lightNow - target) > 1e-3) { state.lightNow += Math.sign(target - state.lightNow) * Math.min(Math.abs(target - state.lightNow), dt * 0.35); mix(state.lightNow); }
  });
  H.onRestart(() => { if (state.lightNow > 0) mix(state.lightNow); });

  // ---- start: the title card ----------------------------------------------------------------------------------------
  const I = SCRIPT.intro;
  showCard(`<p class="story-kicker">Paper Samurai · Stage 1</p><h1>${I.title}</h1>${I.lines.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="story-controls">${touch ? 'Drag the pad at the bottom left to walk · tap Talk near someone' : I.controls}</p><p class="story-start">${touch ? '<b>Tap</b> to begin' : '<b>Click</b> or press <b>Space</b> to begin'}</p>`);
  renderTasks();
  if (Q.has('skipintro')) act();
  window.__story = { get state() { return { ...state, talked: { ...state.talked }, near }; }, talk, advance, choose, act, skip: () => { if (state.phase === 'intro') act(); },
    where: () => Object.fromEntries(Object.entries(world.npcs).map(([id, h]) => [id, [+h.group.position.x.toFixed(1), +h.group.position.z.toFixed(1)]])) };
}
