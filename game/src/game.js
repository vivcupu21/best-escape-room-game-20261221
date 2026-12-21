// game.js — The Clockmaker's Last Hour.
// One room, three locks, a clue in plain sight. Click to search; every
// object you find goes to the inventory bar and is used where it fits.
import { drawRoom, drawItemIcon, drawGear, rr, grad, BOOK_COLORS, BOOK_NAMES } from './room-art.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;

const ITEMS = {
  tinyKey: { name: 'tiny key', about: 'A tiny steel key, buried in the fern soil.' },
  screwdriver: { name: 'screwdriver', about: 'A flat-head screwdriver from the desk drawer.' },
  note: { name: 'torn note', about: '“The wall clock lies by one hour. Trust the painting — and mind the roofs.”' },
  brassKey: { name: 'brass key', about: 'A heavy brass key from the wall safe. It fits the padlock.' },
  oil: { name: 'oil can', about: 'Machine oil. Rust fears it.' },
  battery: { name: 'battery pack', about: 'A charged pack, hidden behind the four coloured books.' },
};

function freshState() {
  return {
    started: false, won: false, panel: 'intro',
    items: [], selected: null,
    drawerOpen: false, readNote: false, paintingOff: false,
    safeOpen: false, nicheOpen: false, keypadPowered: false,
    locks: { pad: false, keypad: false, bolt: false },
    bookSeq: [], dial: [0, 0, 0], keyEntry: '',
    message: 'You wake in the clockmaker’s study. The door has three locks. Dawn is coming.',
    clicks: 0, hints: 0, startedAt: 0, elapsed: 0, sound: true, shake: 0,
  };
}
let S = freshState();
let mouse = { x: -99, y: -99 };

// ---------- sound: tiny synthesized clicks, clunks and chimes ----------
let audioCtx = null;
function tone(freq, dur = 0.09, type = 'sine', gain = 0.05, when = 0) {
  if (!S.sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* silence is fine */ }
}
const sfx = {
  click: () => tone(660, 0.05, 'triangle', 0.03),
  pick: () => { tone(880, 0.08, 'triangle', 0.045); tone(1318, 0.1, 'triangle', 0.04, 0.07); },
  unlock: () => { tone(392, 0.09, 'square', 0.025); tone(784, 0.14, 'triangle', 0.05, 0.09); },
  denied: () => tone(160, 0.16, 'sawtooth', 0.03),
  creak: () => tone(110, 0.3, 'sawtooth', 0.02),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.05, i * 0.13)),
};

function say(text) { S.message = text; }
function give(id, text) {
  if (!S.items.includes(id)) S.items.push(id);
  S.selected = id;
  say(text);
  sfx.pick();
}
function has(id) { return S.items.includes(id); }
function locksOpen() { return Object.values(S.locks).filter(Boolean).length; }

function objective() {
  if (S.won) return 'You escaped before dawn.';
  if (locksOpen() === 3) return 'All three locks are open — click the door!';
  if (!has('tinyKey') && !S.drawerOpen) return 'Search the room. Something small is hidden in plain sight.';
  if (!S.drawerOpen) return 'The tiny key must fit something. The desk drawer?';
  if (!S.paintingOff) return 'Read the note. Then look at the painting — really look.';
  if (!S.safeOpen) return 'A wall safe. Its dial wants three numbers from the painting.';
  if (!S.locks.pad) return 'The brass key fits the padlock. The other locks still wait.';
  if (!S.keypadPowered) return 'The keypad is dead. It needs power — the books hide something.';
  if (!S.locks.keypad) return 'Keypad live. Four digits: the true time, not the lying clock’s.';
  if (!S.locks.bolt) return 'Only the rusty bolt remains. Oil it, then draw it.';
  return 'Open the door.';
}

const HINTS = [
  'Search the fern. Gardeners bury more than roots.',
  'The tiny key opens the desk drawer. Take everything inside.',
  'The note says the wall clock lies by one hour. The painting tells the truth.',
  'The painting hangs crooked and its corners are screwed. A screwdriver helps.',
  'Safe dial: the tower clock in the painting reads 9:35 — try 9, 3, 5.',
  'The four roofs in the painting are crimson, teal, amber, violet. Pull the books in that order.',
  'The battery pack powers the door keypad. The code is the true time: 0935.',
  'Brass key for the padlock, oil for the rusty bolt. Then the door is yours.',
];
function hint() {
  let i = 0;
  if (has('tinyKey') || S.drawerOpen) i = 1;
  if (S.drawerOpen) i = 2;
  if (S.readNote) i = 3;
  if (S.paintingOff) i = 4;
  if (S.safeOpen) i = 5;
  if (S.nicheOpen) i = 6;
  if (S.keypadPowered) i = 7;
  S.hints++;
  say('Hint: ' + HINTS[i]);
  sfx.click();
}

// ---------- hotspots ----------
function hotspots() {
  if (S.panel) return panelButtons();
  const hs = [
    { id: 'clock', x: 84, y: 118, w: 150, h: 258, label: 'stopped clock — 8:35' },
    { id: 'painting', x: 292, y: 116, w: 204, h: 196, label: S.paintingOff ? 'wall safe' : 'crooked painting' },
    { id: 'window', x: 712, y: 118, w: 128, h: 226, label: 'rainy window' },
    { id: 'desk', x: 58, y: 428, w: 300, h: 118, label: S.drawerOpen ? 'open drawer' : 'desk drawer' },
    { id: 'plant', x: 1086, y: 318, w: 140, h: 228, label: 'fern' },
    { id: 'padlock', x: 884, y: 330, w: 84, h: 110, label: 'lock 1 · brass padlock' },
    { id: 'keypad', x: 996, y: 300, w: 76, h: 130, label: 'lock 2 · keypad' },
    { id: 'bolt', x: 884, y: 438, w: 188, h: 52, label: 'lock 3 · rusty bolt' },
    { id: 'door', x: 884, y: 108, w: 188, h: 412, label: 'the door' },
    { id: 'hint', x: 1096, y: 10, w: 52, h: 34, label: 'hint (H)' },
    { id: 'sound', x: 1154, y: 10, w: 52, h: 34, label: 'sound (M)' },
    { id: 'restart', x: 1212, y: 10, w: 58, h: 34, label: 'restart (R)' },
  ];
  if (!S.nicheOpen) {
    BOOK_COLORS.forEach((c, i) => {
      hs.push({ id: 'book' + i, x: 578 + i * 17, y: 232, w: 16, h: 92, label: BOOK_NAMES[i] + ' book' });
    });
  } else if (!has('battery')) {
    hs.push({ id: 'battery', x: 572, y: 222, w: 76, h: 92, label: 'battery pack' });
  }
  hs.push({ id: 'shelf', x: 522, y: 112, w: 164, h: 408, label: 'bookshelf' });
  // inventory slots
  S.items.forEach((id, i) => {
    hs.push({ id: 'item:' + id, x: 330 + i * 86, y: 656, w: 78, h: 56, label: ITEMS[id].name });
  });
  return hs;
}

function act(id) {
  S.clicks++;
  if (id === 'hint') return hint();
  if (id === 'sound') { S.sound = !S.sound; say(S.sound ? 'Sound on.' : 'Sound off.'); return; }
  if (id === 'restart') { const snd = S.sound; S = freshState(); S.sound = snd; S.panel = null; S.started = true; S.startedAt = performance.now(); say('A new night. The door has three locks again.'); return; }
  if (id.startsWith('item:')) {
    const item = id.slice(5);
    S.selected = item;
    if (item === 'note') { S.panel = 'note'; S.readNote = true; }
    say(ITEMS[item].about);
    sfx.click();
    return;
  }
  switch (id) {
    case 'clock':
      S.panel = 'clock'; sfx.click();
      say('The wall clock stopped at 8:35, pendulum frozen mid-swing.');
      break;
    case 'window':
      say('Rain, rooftops, one lit window. The street below is far too far down.');
      sfx.click();
      break;
    case 'plant':
      if (!has('tinyKey') && !S.drawerOpen) give('tinyKey', 'Buried in the fern soil: a tiny steel key!');
      else { say('Just a fern now. It has given up its secret.'); sfx.click(); }
      break;
    case 'desk':
      if (!S.drawerOpen) {
        if (has('tinyKey')) {
          S.drawerOpen = true; sfx.unlock();
          say('The tiny key turns. Inside the drawer: a screwdriver and a torn note. Click again to take them.');
        } else { say('The desk drawer is locked. A tiny keyhole winks at you.'); sfx.denied(); }
      } else if (!has('screwdriver')) {
        give('screwdriver', 'Taken: screwdriver. The torn note is still in the drawer — click once more.');
      } else if (!has('note')) {
        give('note', 'Taken: torn note. Click it in your inventory to read it.');
      } else { say('Papers, gears, ink. Nothing else useful.'); sfx.click(); }
      break;
    case 'painting':
      if (!S.paintingOff) { S.panel = 'painting'; sfx.click(); }
      else if (!S.safeOpen) { S.panel = 'safe'; sfx.click(); }
      else if (!has('brassKey')) give('brassKey', 'From the safe: a heavy brass key!');
      else if (!has('oil')) give('oil', 'From the safe: a can of machine oil.');
      else { say('The safe is empty now.'); sfx.click(); }
      break;
    case 'shelf':
      say(S.nicheOpen ? 'The hidden niche gapes behind the books.' :
        'Four books stand proud of the rest: crimson, teal, amber, violet. They look pullable.');
      sfx.click();
      break;
    case 'battery':
      give('battery', 'Taken: battery pack. The dead keypad on the door wants this.');
      break;
    case 'padlock':
      if (S.locks.pad) { say('The padlock hangs open. One lock down.'); sfx.click(); }
      else if (has('brassKey')) {
        S.locks.pad = true; sfx.unlock();
        say(`The brass key turns with a deep clunk. Lock 1 open — ${locksOpen()} of 3.`);
      } else { say('A heavy brass padlock. It wants a heavy brass key.'); sfx.denied(); S.shake = 6; }
      break;
    case 'keypad':
      if (S.locks.keypad) { say('The keypad glows green: OPEN.'); sfx.click(); }
      else if (!S.keypadPowered) {
        if (has('battery')) {
          S.keypadPowered = true; sfx.unlock();
          say('Battery pack clicked in. The keypad wakes, asking for four digits. Click it again.');
        } else { say('The keypad is dead — no power. Something in this room must feed it.'); sfx.denied(); }
      } else { S.panel = 'keypad'; sfx.click(); }
      break;
    case 'bolt':
      if (S.locks.bolt) { say('The bolt is drawn.'); sfx.click(); }
      else if (has('oil')) {
        S.locks.bolt = true; sfx.creak(); setTimeout(() => sfx.unlock(), 220);
        say(`Oil, a heave, and the rusty bolt screeches back. Lock 3 open — ${locksOpen()} of 3.`);
      } else { say('The bolt is rusted solid. It will not move dry.'); sfx.denied(); S.shake = 6; }
      break;
    case 'door':
      if (locksOpen() === 3) win();
      else {
        say(`The door holds fast. ${3 - locksOpen()} lock${3 - locksOpen() === 1 ? '' : 's'} still shut: ` +
          [!S.locks.pad && 'padlock', !S.locks.keypad && 'keypad', !S.locks.bolt && 'rusty bolt'].filter(Boolean).join(', ') + '.');
        sfx.denied(); S.shake = 6;
      }
      break;
    default:
      if (id.startsWith('book')) pullBook(Number(id.slice(4)));
  }
}

function pullBook(i) {
  const expected = S.bookSeq.length;
  if (i === expected) {
    S.bookSeq.push(i);
    sfx.click(); tone(520 + i * 90, 0.1, 'triangle', 0.04);
    if (S.bookSeq.length === 4) {
      S.nicheOpen = true; sfx.unlock();
      say('Crimson, teal, amber, violet — a click behind the shelf! A hidden niche holds a battery pack. Click it.');
    } else {
      say(`The ${BOOK_NAMES[i]} book tilts and stays. Something mechanism-like stirs… (${S.bookSeq.length} of 4)`);
    }
  } else {
    S.bookSeq = [];
    sfx.denied();
    say(`The ${BOOK_NAMES[i]} book springs back and the others reset. Wrong order — think of the painting.`);
  }
}

function win() {
  S.won = true;
  S.elapsed = Math.floor((performance.now() - S.startedAt) / 1000);
  S.panel = 'win';
  sfx.win();
  say('Dawn, rain-washed streets, freedom. You escaped the clockmaker’s study!');
}

// ---------- panels ----------
function panelButtons() {
  const b = [{ id: 'close', x: 880, y: 128, w: 40, h: 40, label: 'close (Esc)' }];
  if (S.panel === 'intro') return [{ id: 'start', x: 520, y: 520, w: 240, h: 54, label: 'begin' }];
  if (S.panel === 'win') return [{ id: 'again', x: 520, y: 528, w: 240, h: 54, label: 'play again' }];
  if (S.panel === 'painting') {
    b.push({ id: 'unscrew', x: 470, y: 528, w: 340, h: 48, label: 'unscrew the painting' });
  }
  if (S.panel === 'safe') {
    for (let i = 0; i < 3; i++) {
      b.push({ id: 'dial+' + i, x: 512 + i * 96, y: 268, w: 72, h: 44, label: 'turn up' });
      b.push({ id: 'dial-' + i, x: 512 + i * 96, y: 404, w: 72, h: 44, label: 'turn down' });
    }
    b.push({ id: 'dialTry', x: 520, y: 486, w: 240, h: 50, label: 'try the handle' });
  }
  if (S.panel === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
    keys.forEach((k, i) => {
      b.push({ id: 'key' + k, x: 548 + (i % 3) * 68, y: 300 + Math.floor(i / 3) * 62, w: 58, h: 52, label: 'key ' + k });
    });
  }
  return b;
}

function panelAct(id) {
  S.clicks++;
  if (id === 'start') {
    S.panel = null; S.started = true; S.startedAt = performance.now(); sfx.click();
    return;
  }
  if (id === 'again') { const snd = S.sound; S = freshState(); S.sound = snd; S.panel = null; S.started = true; S.startedAt = performance.now(); return; }
  if (id === 'close') { S.panel = null; sfx.click(); return; }
  if (id === 'unscrew') {
    if (has('screwdriver')) {
      S.paintingOff = true; S.panel = null; sfx.creak(); setTimeout(() => sfx.unlock(), 200);
      say('Four screws out, painting down — and behind it, a wall safe with a dial lock!');
    } else {
      say('The painting is screwed to the wall at four corners. You need a screwdriver.');
      sfx.denied();
    }
    return;
  }
  if (id.startsWith('dial+') || id.startsWith('dial-')) {
    const i = Number(id.slice(5));
    S.dial[i] = (S.dial[i] + (id[4] === '+' ? 1 : 9)) % 10;
    tone(440 + S.dial[i] * 30, 0.05, 'square', 0.02);
    return;
  }
  if (id === 'dialTry') {
    if (S.dial.join('') === '935') {
      S.safeOpen = true; S.panel = null; sfx.unlock();
      say('9 – 3 – 5. The safe door swings open: a brass key and an oil can inside. Click the safe to take them.');
    } else {
      sfx.denied(); S.shake = 8;
      say('The handle refuses. The dial numbers must come from somewhere in this room…');
    }
    return;
  }
  if (id.startsWith('key')) {
    const k = id.slice(3);
    if (k === 'C') { S.keyEntry = ''; tone(330, 0.06, 'square', 0.02); return; }
    if (k === '⏎') {
      if (S.keyEntry === '0935') {
        S.locks.keypad = true; S.panel = null; sfx.unlock();
        say(`0-9-3-5. Green light! Lock 2 open — ${locksOpen()} of 3. The true time, not the lying clock’s.`);
      } else {
        sfx.denied(); S.shake = 8; S.keyEntry = '';
        say('Red buzz. Wrong code. The wall clock lies by one hour — trust the painting.');
      }
      return;
    }
    if (S.keyEntry.length < 4) { S.keyEntry += k; tone(700 + Number(k) * 40, 0.05, 'square', 0.02); }
  }
}

// ---------- drawing: HUD, inventory, panels ----------
function drawHud(t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 54, [[0, '#241a10'], [1, '#191008']]);
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(0, 53, W, 1.5);
  drawGear(ctx, 30, 27, 13, t / 1400);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ecd9ae'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('The Clockmaker’s Last Hour', 54, 27);
  ctx.fillStyle = '#c9b18c'; ctx.font = 'italic 14.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(objective(), 640, 27);
  // lock pips + timer
  const names = ['pad', 'keypad', 'bolt'];
  names.forEach((n, i) => {
    const x = 952 + i * 34;
    ctx.fillStyle = S.locks[n] ? '#2e7d4f' : '#4a3826';
    ctx.beginPath(); ctx.arc(x, 27, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#f0dfb2'; ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(S.locks[n] ? '✓' : String(i + 1), x, 28);
  });
  const secs = S.won ? S.elapsed : (S.started ? Math.floor((performance.now() - S.startedAt) / 1000) : 0);
  ctx.fillStyle = '#c9b18c'; ctx.font = '15px monospace'; ctx.textAlign = 'right';
  ctx.fillText(`${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`, 1086, 27);
  for (const [x, w, label] of [[1096, 52, 'Hint'], [1154, 52, S.sound ? '♪ on' : '♪ off'], [1212, 58, 'Restart']]) {
    ctx.fillStyle = '#33241a'; rr(ctx, x, 10, w, 34, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,.6)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#ecd9ae'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, 28);
  }
}

function drawInventory() {
  ctx.fillStyle = grad(ctx, 0, 648, 0, 720, [[0, '#1d130b'], [1, '#140d07']]);
  ctx.fillRect(0, 648, W, 72);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(0, 648, W, 1.5);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ecd9ae'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('INVENTORY', 22, 672);
  ctx.fillStyle = '#8f7a58'; ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText('what you have found', 22, 694);
  for (let i = 0; i < 8; i++) {
    const x = 330 + i * 86;
    ctx.fillStyle = 'rgba(255,235,190,.05)';
    rr(ctx, x, 656, 78, 56, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,.35)'; ctx.lineWidth = 1; ctx.stroke();
    const id = S.items[i];
    if (id) {
      if (S.selected === id) {
        ctx.strokeStyle = '#e8c87e'; ctx.lineWidth = 2.2;
        rr(ctx, x, 656, 78, 56, 9); ctx.stroke();
      }
      drawItemIcon(ctx, id, x + 39, 678, 40);
      ctx.fillStyle = '#e8d5a8'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + 39, 703);
    }
  }
  // message line, left of the slots on wide screens is tight: put it above
  ctx.fillStyle = 'rgba(16,10,6,.88)';
  const msg = S.message;
  ctx.font = '15px Georgia, serif';
  const tw = Math.min(ctx.measureText(msg).width + 36, 1240);
  rr(ctx, 640 - tw / 2, 606, tw, 34, 17); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,.5)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#f0dfb2'; ctx.textAlign = 'center';
  ctx.fillText(msg, 640, 624, 1200);
}

function panelFrame(title) {
  ctx.fillStyle = 'rgba(8,5,3,.66)'; ctx.fillRect(0, 54, W, 594);
  ctx.fillStyle = grad(ctx, 0, 110, 0, 610, [[0, '#2e2114'], [1, '#20150c']]);
  rr(ctx, 340, 108, 600, 500, 16); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ecd9ae'; ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, 640, 148);
  // close button
  ctx.fillStyle = '#33241a'; rr(ctx, 880, 128, 40, 40, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,.7)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#ecd9ae'; ctx.font = '19px Georgia, serif';
  ctx.fillText('✕', 900, 149);
}

function bigButton(x, y, w, h, label) {
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#7a5a26'], [1, '#5e441c']]);
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#e8c87e'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#fff3d0'; ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function drawPanel(t) {
  if (!S.panel) return;
  if (S.panel === 'intro') {
    ctx.fillStyle = 'rgba(8,5,3,.55)'; ctx.fillRect(0, 54, W, 594);
    ctx.fillStyle = grad(ctx, 0, 150, 0, 600, [[0, 'rgba(46,33,20,.97)'], [1, 'rgba(32,21,12,.97)']]);
    rr(ctx, 330, 140, 620, 452, 18); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.stroke();
    drawGear(ctx, 640, 226, 34, t / 1600);
    drawGear(ctx, 586, 252, 20, -t / 1100);
    drawGear(ctx, 694, 252, 20, -t / 1300);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ecd9ae'; ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText('The Clockmaker’s Last Hour', 640, 322);
    ctx.fillStyle = '#c9b18c'; ctx.font = 'italic 16.5px Georgia, serif';
    const lines = [
      'You wake locked in a clockmaker’s study, rain at the window.',
      'The door has three locks: a brass padlock, a dead keypad,',
      'and a bolt rusted solid. Somewhere in this one room,',
      'a clue hides in plain sight.',
      '',
      'Click to search. Everything you find goes to your inventory.',
    ];
    lines.forEach((l, i) => ctx.fillText(l, 640, 366 + i * 26));
    bigButton(520, 520, 240, 54, 'Begin the escape');
    return;
  }
  if (S.panel === 'win') {
    ctx.fillStyle = 'rgba(8,5,3,.45)'; ctx.fillRect(0, 54, W, 594);
    ctx.fillStyle = grad(ctx, 0, 170, 0, 600, [[0, 'rgba(46,33,20,.97)'], [1, 'rgba(32,21,12,.97)']]);
    rr(ctx, 360, 160, 560, 432, 18); ctx.fill();
    ctx.strokeStyle = '#e8c87e'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('You escaped!', 640, 232);
    ctx.fillStyle = '#c9b18c'; ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Dawn breaks over the rooftops. The clockmaker’s', 640, 282);
    ctx.fillText('secret stays behind you — all three locks open.', 640, 308);
    const mm = String(Math.floor(S.elapsed / 60)).padStart(2, '0');
    const ss = String(S.elapsed % 60).padStart(2, '0');
    ctx.fillStyle = '#ecd9ae'; ctx.font = '19px Georgia, serif';
    ctx.fillText(`Time ${mm}:${ss}   ·   ${S.clicks} clicks   ·   ${S.hints} hints`, 640, 368);
    const rank = S.hints === 0 ? 'Master of the house — no hints needed.'
      : S.hints <= 2 ? 'A sharp eye. The clockmaker would approve.'
      : 'Out is out. Dawn does not judge.';
    ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = '#a8f0c0';
    ctx.fillText(rank, 640, 408);
    // the three locks, open
    ['padlock', 'keypad', 'bolt'].forEach((n, i) => {
      ctx.fillStyle = '#2e7d4f';
      ctx.beginPath(); ctx.arc(556 + i * 84, 466, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#eafff0'; ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText('✓', 556 + i * 84, 467);
      ctx.fillStyle = '#c9b18c'; ctx.font = '12.5px Georgia, serif';
      ctx.fillText(n, 556 + i * 84, 496);
    });
    bigButton(520, 528, 240, 54, 'Play again');
    return;
  }
  if (S.panel === 'clock') {
    panelFrame('The stopped clock');
    const cx = 640, cy = 368, r = 128;
    ctx.fillStyle = grad(ctx, cx - r, cy - r, cx + r, cy + r, [[0, '#54391c'], [1, '#33220f']]);
    ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = grad(ctx, cx, cy - r, cx, cy + r, [[0, '#f4ead2'], [1, '#e2d2ae']]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a16'; ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(n, cx + Math.cos(a) * (r - 28), cy + Math.sin(a) * (r - 28));
    });
    const hA = ((8 + 35 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mA = (35 / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#2b1d0e'; ctx.lineCap = 'round'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hA) * 64, cy + Math.sin(hA) * 64); ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mA) * 96, cy + Math.sin(mA) * 96); ctx.stroke();
    ctx.fillStyle = '#a87f3a'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9b18c'; ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Stopped at 8:35. But is this clock telling the truth?', 640, 556);
    return;
  }
  if (S.panel === 'painting') {
    panelFrame('The crooked painting');
    // big render of the clue: tower clock 9:35, four roofs in order
    const x = 430, y = 186, w = 420, h = 300;
    ctx.fillStyle = grad(ctx, x, y, x + w, y + h, [[0, '#8a6528'], [1, '#543a14']]);
    rr(ctx, x, y, w, h, 6); ctx.fill();
    const px = x + 22, py = y + 22, pw = w - 44, ph = h - 44;
    ctx.fillStyle = grad(ctx, 0, py, 0, py + ph, [[0, '#2c4a63'], [.65, '#486a7d'], [1, '#7d8f7a']]);
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = '#f2e6c4';
    ctx.beginPath(); ctx.arc(px + pw - 52, py + 50, 24, 0, Math.PI * 2); ctx.fill();
    const tx = px + pw / 2 - 42;
    ctx.fillStyle = '#3d3226'; ctx.fillRect(tx, py + 92, 84, ph - 92);
    ctx.fillStyle = '#2b2118';
    ctx.beginPath(); ctx.moveTo(tx - 12, py + 96); ctx.lineTo(tx + 42, py + 26); ctx.lineTo(tx + 96, py + 96);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath(); ctx.arc(tx + 42, py + 138, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4c1e'; ctx.lineWidth = 3; ctx.stroke();
    const hA = ((9 + 35 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mA = (35 / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#2b1d0e'; ctx.lineCap = 'round'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(tx + 42, py + 138);
    ctx.lineTo(tx + 42 + Math.cos(hA) * 18, py + 138 + Math.sin(hA) * 18); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(tx + 42, py + 138);
    ctx.lineTo(tx + 42 + Math.cos(mA) * 26, py + 138 + Math.sin(mA) * 26); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(tx + 30, py + 196, 24, 32);
    BOOK_COLORS.forEach((c, i) => {
      const rx = px + 14 + i * 88;
      ctx.fillStyle = '#4a3b2a'; ctx.fillRect(rx, py + ph - 52, 72, 52);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(rx - 6, py + ph - 48); ctx.lineTo(rx + 36, py + ph - 88); ctx.lineTo(rx + 78, py + ph - 48);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(rx + 27, py + ph - 34, 16, 20);
      ctx.fillStyle = '#f0dfb2'; ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(BOOK_NAMES[i], rx + 36, py + ph + 2);
    });
    ctx.fillStyle = '#d8c690';
    for (const [sx, sy] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6b532f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy); ctx.stroke();
    }
    ctx.fillStyle = '#c9b18c'; ctx.font = 'italic 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('A tower clock at 9:35 over four coloured roofs. Screws in every corner.', 640, 506);
    bigButton(470, 528, 340, 48, has('screwdriver') ? 'Unscrew it with the screwdriver' : 'Unscrew the painting');
    return;
  }
  if (S.panel === 'safe') {
    panelFrame('Wall safe — dial lock');
    ctx.fillStyle = '#c9b18c'; ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Three wheels. The numbers hide somewhere in this room.', 640, 196);
    for (let i = 0; i < 3; i++) {
      const x = 512 + i * 96;
      ctx.fillStyle = '#33241a'; rr(ctx, x, 268, 72, 44, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(201,164,92,.7)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ecd9ae'; ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText('▲', x + 36, 291);
      ctx.fillStyle = grad(ctx, 0, 320, 0, 396, [[0, '#3c4148'], [1, '#23262c']]);
      rr(ctx, x, 320, 72, 76, 10); ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#f0dfb2'; ctx.font = 'bold 46px Georgia, serif';
      ctx.fillText(String(S.dial[i]), x + 36, 360);
      ctx.fillStyle = 'rgba(240,223,178,.4)'; ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(String((S.dial[i] + 9) % 10), x + 36, 334);
      ctx.fillText(String((S.dial[i] + 1) % 10), x + 36, 388);
      ctx.fillStyle = '#33241a'; rr(ctx, x, 404, 72, 44, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(201,164,92,.7)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ecd9ae'; ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText('▼', x + 36, 427);
    }
    bigButton(520, 486, 240, 50, 'Try the handle');
    return;
  }
  if (S.panel === 'keypad') {
    panelFrame('Door keypad');
    ctx.fillStyle = '#12351f'; rr(ctx, 548, 196, 184, 64, 10); ctx.fill();
    ctx.strokeStyle = '#57d98a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#a8f0c0'; ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText((S.keyEntry + '····').slice(0, 4).split('').join(' '), 640, 230);
    ctx.fillStyle = '#c9b18c'; ctx.font = 'italic 15.5px Georgia, serif';
    ctx.fillText('Four digits — the true time, not the lying clock’s.', 640, 282);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
    keys.forEach((k, i) => {
      const x = 548 + (i % 3) * 68, y = 300 + Math.floor(i / 3) * 62;
      ctx.fillStyle = k === '⏎' ? '#2e7d4f' : (k === 'C' ? '#6e2f2a' : '#31363f');
      rr(ctx, x, y, 58, 52, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(201,164,92,.55)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#f0dfb2'; ctx.font = 'bold 23px Georgia, serif';
      ctx.fillText(k, x + 29, y + 27);
    });
    return;
  }
  if (S.panel === 'note') {
    panelFrame('The torn note');
    ctx.save();
    ctx.translate(640, 372); ctx.rotate(-0.02);
    ctx.fillStyle = grad(ctx, 0, -150, 0, 150, [[0, '#f0e3c2'], [1, '#ddc99c']]);
    rr(ctx, -230, -150, 460, 300, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(107,83,47,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#4a3820'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'italic 24px Georgia, serif';
    const lines = [
      '“The wall clock lies by one hour.',
      'Trust the painting —',
      'and mind the roofs,',
      'left to right, as they stand.',
      '',
      'What rust has sealed,',
      'oil shall open.”',
    ];
    lines.forEach((l, i) => ctx.fillText(l, 0, -102 + i * 34));
    ctx.restore();
    return;
  }
}

function drawHoverLabel() {
  if (S.panel) return;
  const hs = hotspots();
  const hit = hs.find(h => mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h);
  canvas.style.cursor = hit ? 'pointer' : 'default';
  if (!hit || hit.y < 60) return;
  ctx.save();
  ctx.font = '600 13px Georgia, serif';
  const w = ctx.measureText(hit.label).width + 22;
  const x = Math.min(Math.max(mouse.x - w / 2, 8), W - w - 8);
  const y = Math.max(mouse.y - 44, 62);
  ctx.fillStyle = 'rgba(20,13,7,.92)';
  rr(ctx, x, y, w, 27, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(232,201,140,.65)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#f0dfb2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(hit.label, x + w / 2, y + 14);
  ctx.restore();
}

function frame(t) {
  ctx.save();
  if (S.shake > 0) {
    ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6);
    S.shake *= 0.82;
    if (S.shake < 0.4) S.shake = 0;
  }
  drawRoom(ctx, S, t);
  ctx.restore();
  drawHud(t);
  drawInventory();
  drawPanel(t);
  drawHoverLabel();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top) * (H / r.height),
  };
}
canvas.addEventListener('pointermove', e => { mouse = toGame(e); });
canvas.addEventListener('pointerdown', e => {
  const p = toGame(e);
  const hs = hotspots();
  const hit = hs.find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  if (!hit) return;
  if (S.panel) panelAct(hit.id);
  else act(hit.id);
});
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.panel && S.panel !== 'intro' && S.panel !== 'win') { S.panel = null; return; }
  if (e.key === 'Enter' && S.panel === 'intro') return panelAct('start');
  if ((e.key === 'h' || e.key === 'H') && !S.panel) return hint();
  if (e.key === 'm' || e.key === 'M') { S.sound = !S.sound; say(S.sound ? 'Sound on.' : 'Sound off.'); return; }
  if (e.key === 'r' || e.key === 'R') return act('restart');
  if (S.panel === 'keypad') {
    if (/^[0-9]$/.test(e.key)) panelAct('key' + e.key);
    else if (e.key === 'Enter') panelAct('key⏎');
    else if (e.key === 'Backspace') panelAct('keyC');
  }
  if (S.panel === 'safe' && /^[0-9]$/.test(e.key)) {
    S.dial = [S.dial[1], S.dial[2], Number(e.key)];
    tone(500, 0.05, 'square', 0.02);
  }
});

// ---------- screenshot presets: genuine mid-game states, for the dossier ----------
function preset(name) {
  const base = () => {
    S = freshState();
    S.panel = null; S.started = true;
    S.startedAt = performance.now() - 214000;
    S.clicks = 23;
  };
  if (name === 'shot-room') {
    base();
    S.items = ['tinyKey', 'screwdriver', 'note', 'brassKey', 'oil', 'battery'];
    S.selected = 'brassKey';
    S.drawerOpen = true; S.readNote = true; S.paintingOff = true;
    S.safeOpen = true; S.nicheOpen = true; S.keypadPowered = true;
    S.locks.pad = true;
    say('Padlock open. Keypad powered. One rusty bolt to go — and the true time to enter.');
  } else if (name === 'shot-keypad') {
    base();
    S.items = ['tinyKey', 'screwdriver', 'note', 'brassKey', 'oil', 'battery'];
    S.drawerOpen = true; S.readNote = true; S.paintingOff = true;
    S.safeOpen = true; S.nicheOpen = true; S.keypadPowered = true;
    S.locks.pad = true; S.keyEntry = '093'; S.panel = 'keypad';
    say('The keypad waits for the fourth digit.');
  } else if (name === 'shot-painting') {
    base();
    S.items = ['tinyKey', 'screwdriver', 'note'];
    S.drawerOpen = true; S.readNote = true; S.panel = 'painting';
    say('A tower clock at 9:35, four coloured roofs — the clue in plain sight.');
  } else if (name === 'shot-win') {
    base();
    S.items = ['tinyKey', 'screwdriver', 'note', 'brassKey', 'oil', 'battery'];
    S.drawerOpen = true; S.readNote = true; S.paintingOff = true;
    S.safeOpen = true; S.nicheOpen = true; S.keypadPowered = true;
    S.locks = { pad: true, keypad: true, bolt: true };
    S.won = true; S.elapsed = 214; S.panel = 'win';
    say('Dawn, rain-washed streets, freedom. You escaped!');
  }
}
if (location.hash.startsWith('#shot-')) preset(location.hash.slice(1));

requestAnimationFrame(frame);
