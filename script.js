const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, ms));
document.title = CONFIG.titreOnglet;

/* ---------- 1. Code secret ---------- */
let typed = "", unlocked = false;
const dots = $("#dots");
dots.innerHTML = "<i></i>".repeat(CONFIG.code.length);
$("#hint").textContent = CONFIG.indice ? "Indice : " + CONFIG.indice : "";

[1,2,3,4,5,6,7,8,9,"C",0,"⌫"].forEach(k => {
  const b = document.createElement("button");
  b.textContent = k;
  if (typeof k === "string") b.className = "alt";
  b.onclick = () => press(String(k));
  $("#pad").append(b);
});
addEventListener("keydown", e => {
  if (/^\d$/.test(e.key)) press(e.key);
  if (e.key === "Backspace") press("⌫");
});

function press(k) {
  if (unlocked || typed.length >= CONFIG.code.length && k !== "C") return;
  if (k === "C") typed = "";
  else if (k === "⌫") typed = typed.slice(0, -1);
  else typed += k;
  [...dots.children].forEach((d, i) => d.classList.toggle("on", i < typed.length));
  if (typed.length < CONFIG.code.length) return;
  if (typed === CONFIG.code) { unlocked = true; setTimeout(bloom, 350); }
  else {
    dots.classList.add("wrong");
    setTimeout(() => { dots.classList.remove("wrong"); press("C"); }, 500);
  }
}

/* ---------- 2. Les fleurs (dessinées par le code, aucune image) ---------- */
const COLORS = [[350,80,52],[14,85,55],[335,75,68],[45,90,68],[270,60,65],[212,75,62],[140,30,68],[30,20,88],[0,0,90]];

function makeFlower([h, s, l]) {
  const c = document.createElement("canvas");
  c.width = c.height = 200;
  const g = c.getContext("2d");
  g.translate(100, 100);
  for (let ring = 0; ring < 4; ring++) {          // du pétale extérieur vers le cœur
    const radius = 90 - ring * 20, n = 7 - ring, turn = rand(0, 6);
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate(i / n * Math.PI * 2 + turn + rand(-.15, .15));
      const r = radius * rand(.9, 1.08);
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
      grad.addColorStop(0, `hsl(${h},${s}%,${l - 24 + ring * 3}%)`);
      grad.addColorStop(.75, `hsl(${h},${s}%,${l + ring * 2}%)`);
      grad.addColorStop(1, `hsl(${h},${s}%,${Math.min(96, l + 22)}%)`);
      g.fillStyle = grad;
      g.shadowColor = "#0005"; g.shadowBlur = 9;
      g.beginPath();                              // pétale large à bord ondulé
      g.moveTo(0, 0);
      g.bezierCurveTo(r * .1, -r * .7, r * .7, -r * .85, r * .88, -r * .38);
      g.quadraticCurveTo(r * 1.06, -r * .18, r * .92, 0);
      g.quadraticCurveTo(r * 1.06, r * .2, r * .86, r * .42);
      g.bezierCurveTo(r * .7, r * .85, r * .1, r * .7, 0, 0);
      g.fill();
      g.restore();
    }
  }
  g.fillStyle = `hsl(${h},45%,28%)`;
  g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill();
  return c;
}

// marguerites et fleurs à cinq pétales, pour varier
function makeBlossom([h, s, l], n, width) {
  const c = document.createElement("canvas");
  c.width = c.height = 200;
  const g = c.getContext("2d");
  g.translate(100, 100);
  g.shadowColor = "#0003"; g.shadowBlur = 8;
  const grad = g.createRadialGradient(0, 0, 8, 0, 0, 94);
  grad.addColorStop(0, `hsl(${h},${s}%,${l - 14}%)`);
  grad.addColorStop(1, `hsl(${h},${s}%,${Math.min(96, l + 16)}%)`);
  g.fillStyle = grad;
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate((i + ring / 2) / n * Math.PI * 2);
      g.beginPath();
      g.ellipse(46 - ring * 12, 0, 48 - ring * 12, width - ring * 4, 0, 0, 7);
      g.fill();
      g.restore();
    }
  g.fillStyle = "#f6c945";
  g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill();
  g.fillStyle = "#8a5a10";
  for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(rand(-11, 11), rand(-11, 11), 2, 0, 7); g.fill(); }
  return c;
}
const makeKind = (color, kind) => kind === 0 ? makeFlower(color) : kind === 1 ? makeBlossom(color, 13, 12) : makeBlossom(color, 5, 38);

function soften(img) {             // version floue : on réduit puis on ré-agrandit
  const c = document.createElement("canvas");
  c.width = c.height = 28;
  c.getContext("2d").drawImage(img, 0, 0, 28, 28);
  return c;
}

// étincelle : halo doux + étoile à quatre branches
function makeSpark(color) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const halo = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  halo.addColorStop(0, color); halo.addColorStop(.25, color + "99"); halo.addColorStop(1, color + "00");
  g.fillStyle = halo; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#fff";
  g.beginPath(); g.moveTo(32, 6);
  for (const [x, y] of [[58, 32], [32, 58], [6, 32], [32, 6]]) g.quadraticCurveTo(32, 32, x, y);
  g.fill();
  return c;
}
const SPARKS = ["#ffc94d", "#ff7eb0", "#ffe9a8", "#c99bff"].map(makeSpark);

function bloom() {
  const canvas = $("#bloom"), W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.display = "block";
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  const sprites = [0, 1, 2].flatMap(kind => COLORS.map(c => makeKind(c, kind)));
  const soft = sprites.map(soften);
  const size = Math.max(90, Math.min(W, H) * .2), step = size * .52;
  const cx = W / 2, cy = H / 2, maxD = Math.hypot(W, H) / 2, flowers = [];
  for (let y = 0; y < H + step; y += step)
    for (let x = 0; x < W + step; x += step) {
      const fx = x + rand(-step, step) * .25, fy = y + rand(-step, step) * .25;
      const d = Math.hypot(fx - cx, fy - cy);
      const kind = Math.random() < .6 ? 0 : Math.random() < .5 ? 1 : 2;
      const color = kind * COLORS.length + Math.floor(rand(0, COLORS.length));
      flowers.push({ x: fx, y: fy, d, a: Math.atan2(fy - cy, fx - cx), s: size * rand(.9, 1.3), rot: rand(0, 7),
        color, img: sprites[color], delay: d / maxD * 2300 + rand(0, 250) });
    }
  flowers.sort((p, q) => p.delay - q.delay);

  const sparks = Array.from({ length: 190 }, (_, i) => ({
    a: rand(0, 7), r: rand(.05, 1.05) * maxD, s: rand(10, 34), img: SPARKS[i % SPARKS.length],
    delay: rand(0, 2600), life: rand(900, 1800) }));

  let start;
  requestAnimationFrame(function frame(t) {
    start ??= t;
    const time = t - start;
    g.clearRect(0, 0, W, H);

    // halo de lumière rose au centre
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, 60 + Math.min(time, 1600) * .25);
    glow.addColorStop(0, "#ffb3cfcc"); glow.addColorStop(1, "#ffb3cf00");
    g.globalAlpha = clamp(time / 300);
    g.fillStyle = glow; g.fillRect(0, 0, W, H);

    for (const f of flowers) {
      const p = clamp((time - f.delay) / 1200);
      if (!p) continue;
      const e = 1 - (1 - p) ** 3;                       // trajectoire en spirale
      const a = f.a - (1 - e) * 2.6, d = f.d * e;
      const s = f.s * (.15 + .85 * e + Math.sin(p * Math.PI) * .18);
      g.save();
      g.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
      g.rotate(f.rot + (1 - e) * 3);
      const sharp = clamp(p * 2.2 - .9);
      if (sharp < 1) { g.globalAlpha = clamp(p * 3) * .8; g.drawImage(soft[f.color], -s / 2, -s / 2, s, s); }
      g.globalAlpha = sharp;
      g.drawImage(f.img, -s / 2, -s / 2, s, s);
      g.restore();
    }

    for (const k of sparks) {
      const p = (time - k.delay) / k.life;
      if (p <= 0 || p >= 1) continue;
      const a = k.a + p * 1.4, r = k.r * (.35 + .65 * p), s = k.s * Math.sin(p * Math.PI);
      g.globalAlpha = Math.sin(p * Math.PI);
      g.drawImage(k.img, cx + Math.cos(a) * r - s, cy + Math.sin(a) * r - s - p * 30, s * 2, s * 2);
    }
    g.globalAlpha = 1;
    if (time < 4300) requestAnimationFrame(frame);
    else swans(canvas, g, flowers);
  });
}

/* ---------- 3. Les fleurs deviennent deux cygnes, puis zoom dans le cœur ---------- */
// Dessin du cygne de GAUCHE. x = 0 est le milieu du cœur ; le cygne de droite est son miroir.
const NECK = "M-24 250 C-38 222 -84 204 -82 162 C-80 118 -42 98 -23 130";
const BODY = "M-14 262 C-28 232 -60 212 -96 214 C-126 210 -150 186 -196 150 C-184 172 -188 180 -172 190 " +
             "C-190 190 -196 194 -212 196 C-196 214 -198 238 -190 262 Z";
const BEAK = "M-19 126 L-7 138 L-2 176 L-21 146 Z";
const MASK = "M-27 127 L-13 132 L-12 144 L-21 145 Z";
const HEART = "M0 166 C-8 122 -68 112 -68 162 C-68 198 -28 218 0 252 C28 218 68 198 68 162 C68 112 8 122 0 166 Z";

// Place des points réguliers à l'intérieur de la forme : une fleur par point.
function swanTargets() {
  const g = document.createElement("canvas").getContext("2d");
  const neck = new Path2D(NECK), body = new Path2D(BODY), beak = new Path2D(BEAK), mask = new Path2D(MASK);
  const head = new Path2D(); head.ellipse(-24, 133, 15, 14, 0, 0, 7);
  g.lineWidth = 27; g.lineCap = "round";
  const points = [], gap = 7;
  for (let y = 96; y <= 264; y += gap * .87)
    for (let x = -212 + (Math.round(y / gap) % 2) * gap / 2; x <= 0; x += gap) {
      let part = null;
      if (g.isPointInPath(body, x, y) || g.isPointInStroke(neck, x, y) || g.isPointInPath(head, x, y)) part = "body";
      if (g.isPointInPath(beak, x, y)) part = "beak";
      if (g.isPointInPath(mask, x, y)) part = "mask";
      if (part) for (const side of [1, -1]) points.push({ x: x * side, y, part });
    }
  // le corps d'abord, le visage dessiné par-dessus
  const order = { body: 0, beak: 1, mask: 2 };
  return points.sort((p, q) => order[p.part] - order[q.part]);
}

const ease = p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
const clamp = p => Math.min(1, Math.max(0, p));

async function swans(canvas, g, field) {
  await wait(700);
  $("#lock").remove();
  show(0);
  const W = innerWidth, H = innerHeight;
  const k = Math.min(W / 450, H / 330);            // taille des cygnes selon l'écran
  const cx = W / 2, cy = H / 2, ox = 0, oy = 185;  // (ox, oy) = centre du cœur
  const heart = new Path2D(HEART);
  const pale = [0, 1, 2].flatMap(kind => COLORS.map(([h, s, l]) => makeKind([h, s * .8, l + (90 - l) * .45], kind)));
  const tint = { beak: makeFlower([14,90,52]), mask: makeFlower([220,15,20]) };
  const background = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) / 2);
  background.addColorStop(0, "#c01e50"); background.addColorStop(1, "#5e0524");

  // Chaque point des cygnes reçoit une fleur qui part d'une fleur déjà à l'écran.
  const targets = swanTargets();
  const flying = targets.map((t, i) => {
    const from = field[Math.floor(i * field.length / targets.length)];
    return { from,
      x: cx + (t.x - ox) * k, y: cy + (t.y - oy) * k,
      s: (t.part === "body" ? rand(14, 18) : t.part === "mask" ? 8 : 11) * k,
      img: tint[t.part] || pale[from.color],
      delay: rand(0, 600) };
  });

  const GATHER = 2600, PAUSE = 1300, ZOOM = 2200;
  let start, typing = false;
  requestAnimationFrame(function frame(t) {
    start ??= t;
    const time = t - start;
    const z = clamp((time - GATHER - PAUSE) / ZOOM);
    const zoom = Math.exp(Math.log(22) * z * z);   // accélère en entrant dans le cœur
    g.clearRect(0, 0, W, H);

    // fond rouge qui apparaît pendant que les fleurs se rassemblent
    g.globalAlpha = clamp(time / 1200);
    g.fillStyle = background;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;

    g.save();
    g.translate(cx, cy); g.scale(zoom, zoom); g.translate(-cx, -cy);

    // le cœur devient une fenêtre qui laisse voir les photos
    g.save();
    g.translate(cx, cy); g.scale(k, k); g.translate(-ox, -oy);
    g.globalCompositeOperation = "destination-out";
    g.globalAlpha = clamp((time - GATHER) / PAUSE);
    g.fill(heart);
    g.restore();

    for (const f of flying) {
      const p = ease(clamp((time - f.delay) / (GATHER - 600)));
      const x = f.from.x + (f.x - f.from.x) * p, y = f.from.y + (f.y - f.from.y) * p;
      const s = f.from.s + (f.s - f.from.s) * p;
      const change = clamp(p * 2 - .6);            // la fleur pâlit (ou devient bec, œil) en vol
      g.save();
      g.translate(x, y);
      g.rotate(f.from.rot + p * 3);
      if (change < 1) g.drawImage(f.from.img, -s / 2, -s / 2, s, s);
      g.globalAlpha = change;
      g.drawImage(f.img, -s / 2, -s / 2, s, s);
      g.restore();
    }
    // quelques étincelles sur les cygnes
    for (let i = 0; i < 26; i++) {
      const f = flying[(i * 97) % flying.length], twinkle = Math.sin(time / 260 + i * 1.7);
      if (time < 2000 || twinkle <= 0) continue;
      const s = 16 * twinkle;
      g.drawImage(SPARKS[i % SPARKS.length], f.x - s, f.y - s, s * 2, s * 2);
    }
    g.restore();

    canvas.style.opacity = 1 - clamp((z - .85) / .15);
    if (z > .6 && !typing) { typing = true; enter(0); }
    if (z < 1) requestAnimationFrame(frame);
    else { canvas.remove(); document.body.classList.remove("locked"); }
  });
}

/* ---------- Effet machine à écrire ---------- */
// La place du texte est réservée d'avance : la page ne saute pas.
async function type(el, speed) {
  const text = el.dataset.text;
  for (let i = 1; i <= text.length; i++) {
    const rest = document.createElement("span");
    rest.className = "todo"; rest.textContent = text.slice(i);
    el.replaceChildren(text.slice(0, i), rest);
    await wait(speed);
  }
}
function prepare(el, text) {
  text = text.normalize("NFC");
  el.dataset.text = text;
  el.innerHTML = "";
  const s = document.createElement("span");
  s.className = "todo"; s.textContent = text;
  el.append(s);
  return el;
}
/* ---------- Passage d'une slide à l'autre ---------- */
const slides = [...document.querySelectorAll("main section")];
let current = 0, busy = false;
const entered = new Set();
function show(i) { slides.forEach((s, k) => s.classList.toggle("on", k === i)); current = i; }

function go(i) {
  if (busy || i < 0 || i >= slides.length || i === current || document.body.classList.contains("locked")) return;
  busy = true;
  const from = slides[current], to = slides[i], down = i > current;
  // « balayage » : la nouvelle slide est dévoilée par un bord doux qui traverse l'écran
  const mask = `linear-gradient(to ${down ? "bottom" : "top"}, transparent 34%, #000 50%)`;
  Object.assign(to.style, { zIndex: 2, maskImage: mask, webkitMaskImage: mask, maskSize: "100% 300%", webkitMaskSize: "100% 300%" });
  const place = p => to.style.maskPosition = to.style.webkitMaskPosition = `0 ${(down ? p : 1 - p) * 100}%`;
  place(0);
  to.classList.add("on");
  let start;
  requestAnimationFrame(function step(t) {
    start ??= t;
    const p = ease(clamp((t - start) / 1200));
    place(p);
    to.style.transform = `translateY(${(1 - p) * (down ? 40 : -40)}px)`;
    from.style.transform = `translateY(${p * (down ? -50 : 50)}px) scale(${1 - p * .05})`;
    const edge = (1.25 - 2 * p) * innerHeight;           // les pétales suivent le bord
    wave = p < 1 ? { y: down ? edge : innerHeight - edge, strength: Math.sin(p * Math.PI) } : null;
    if (p > .45) enter(i);
    if (p < 1) return requestAnimationFrame(step);
    from.style.cssText = to.style.cssText = "";
    show(i);
    busy = false;
  });
}

// un seul coup de molette = une slide (on ignore l'élan du pavé tactile)
let lastWheel = 0;
addEventListener("wheel", e => {
  const box = $("#letter");                              // lettre très longue : on la laisse défiler
  if (box.contains(e.target) && (e.deltaY > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 2 : box.scrollTop > 0)) return;
  e.preventDefault();
  const fresh = e.timeStamp - lastWheel > 200;
  lastWheel = e.timeStamp;
  if (fresh && Math.abs(e.deltaY) > 3) go(current + Math.sign(e.deltaY));
}, { passive: false });

let touchY = null;
addEventListener("touchstart", e => touchY = e.touches[0].clientY, { passive: true });
addEventListener("touchend", e => {
  const dy = touchY - e.changedTouches[0].clientY;
  const box = $("#letter"), scrolling = box.contains(e.target) && box.scrollHeight > box.clientHeight + 2;
  if (touchY !== null && Math.abs(dy) > 40 && !scrolling) go(current + Math.sign(dy));
  touchY = null;
}, { passive: true });
addEventListener("keydown", e => {
  if (["ArrowDown", "PageDown"].includes(e.key)) go(current + 1);
  if (["ArrowUp", "PageUp"].includes(e.key)) go(current - 1);
});
document.querySelectorAll(".scroll").forEach(b => b.onclick = () => go(current + 1));

/* ---------- Ce qui démarre à l'arrivée sur chaque slide ---------- */
function enter(i) {
  if (entered.has(i)) return;
  entered.add(i);
  if (i === 0) type($("#big"), 90);
  if (i === 1) (async () => { for (const p of paragraphs) await type(p, 35); })();
  if (i === 2) document.querySelectorAll(".track").forEach((t, k) => setTimeout(() => t.classList.add("show"), k * 140));
  if (i === 3) type($("#final"), 100);
}

/* ---------- Contenu ---------- */
prepare($("#big"), CONFIG.grandMessage);

// Les 12 polaroïds. Si "3.jpg" est introuvable, on essaie aussi .jpeg, .png, etc.
[...new Set(CONFIG.photos)].slice(0, 12).forEach((name, i) => {
  const card = document.createElement("div");
  card.className = "polaroid";
  card.style.cssText = `--r:${rand(-6, 6)}deg;animation-delay:${-rand(0, 5)}s`;
  const pic = document.createElement("div");
  pic.textContent = "♥ " + (i + 1);
  const base = name.replace(/\.[^.]+$/, "");
  const tries = [name, ...["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"].map(x => base + "." + x)];
  const img = new Image();
  img.onload = () => { pic.textContent = ""; pic.style.backgroundImage = `url("${img.src}")`; };
  img.onerror = () => { if (tries.length) img.src = "photos/" + encodeURIComponent(tries.shift()); };
  img.onerror();
  card.append(pic);
  $(i < 6 ? "#wallTop" : "#wallBottom").append(card);
});

const paragraphs = [CONFIG.salutation, ...CONFIG.lettre, CONFIG.signature].map(t => {
  const p = prepare(document.createElement("p"), t);
  $("#letter").append(p);
  return p;
});
// la taille de la lettre s'adapte pour tenir sur l'écran
function fitLetter() {
  const box = $("#letter");
  let size = Math.min(32, Math.max(22, innerWidth / 16));
  do box.style.fontSize = size + "px";
  while (box.scrollHeight > box.clientHeight && --size > 18);
}
document.fonts.ready.then(fitLetter);
addEventListener("resize", fitLetter);

$("#songsTitle").textContent = CONFIG.titreChansons;
$("#songsSub").textContent = CONFIG.sousTitreChansons;
CONFIG.chansons.forEach((link, i) => {
  const box = document.createElement("div");
  box.className = "track";
  const id = link.match(/track[\/:]([A-Za-z0-9]+)/)?.[1];
  if (id) {
    const f = document.createElement("iframe");
    f.src = "https://open.spotify.com/embed/track/" + id;
    f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    f.title = "Chanson " + (i + 1);
    box.append(f);
  } else box.innerHTML = `<span>♫ Chanson ${i + 1} (lien à coller)</span>`;
  $("#tracks").append(box);
});

prepare($("#final"), CONFIG.messageFinal);

/* ---------- Décors ---------- */
function makeRose([h, s, l]) {
  const c = document.createElement("canvas");
  c.width = c.height = 700;
  const g = c.getContext("2d");
  g.translate(350, 350);
  g.lineWidth = 3;
  for (let ring = 0; ring < 9; ring++) {
    const r = 340 * (1 - ring * .102), n = ring > 5 ? 3 : 5;
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate(i / n * Math.PI * 2 + ring * .62);
      const grad = g.createRadialGradient(0, 0, r * .25, 0, 0, r);
      grad.addColorStop(0, `hsl(${h},${s}%,${l - 22}%)`);
      grad.addColorStop(1, `hsl(${h},${s}%,${l + 6}%)`);
      g.fillStyle = grad; g.strokeStyle = `hsl(${h},${s}%,${l + 24}%)`;
      g.shadowColor = "#0007"; g.shadowBlur = 24;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(r * .2, -r * .9, r * .95, -r * .65, r * .93, 0);
      g.bezierCurveTo(r * .95, r * .65, r * .2, r * .9, 0, 0);
      g.fill(); g.shadowBlur = 0; g.stroke();
      g.restore();
    }
  }
  return c;
}
function rose(slide, x, y, size, opacity, speed, color = [345, 75, 48]) {
  const r = makeRose(color);
  r.className = "rose";
  r.style.cssText = `--x:${x};--y:${y};--size:${size};--speed:${speed}s;opacity:${opacity}`;
  slides[slide].prepend(r);
}
rose(0, "0%", "50%", "70vmin", .35, 80);
rose(0, "100%", "50%", "70vmin", .35, 95);
rose(1, "50%", "48%", "150vmin", .55, 110);
rose(2, "0%", "0%", "75vmin", .5, 70, [330, 70, 55]);
rose(2, "100%", "100%", "95vmin", .5, 90);
rose(3, "50%", "104%", "110vmin", .6, 100);
const moon = document.createElement("div");
moon.className = "moon";
slides[3].prepend(moon);
for (let i = 0; i < 70; i++) {
  const star = document.createElement("i");
  star.className = "star";
  star.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 75)}%;animation-delay:${-rand(0, 3)}s`;
  slides[3].prepend(star);
}

// pétales et petits cœurs qui flottent sur toutes les slides
const fx = $("#fx"), pen = fx.getContext("2d");
let wave = null;
function sizeFx() {
  const dpr = Math.min(devicePixelRatio, 2);
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
  pen.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeFx();
addEventListener("resize", sizeFx);
const drifting = Array.from({ length: 24 }, () => ({ x: rand(0, 1), y: rand(0, 1), s: rand(6, 14), v: rand(.02, .06), a: rand(0, 7) }));
const crest = Array.from({ length: 80 }, () => ({ x: rand(0, 1), y: rand(-50, 50), s: rand(7, 20), a: rand(0, 7) }));
function petal(x, y, s, a, alpha, color) {
  pen.save();
  pen.translate(x, y); pen.rotate(a); pen.scale(1, .55 + .4 * Math.sin(a * 2));
  pen.globalAlpha = alpha; pen.fillStyle = color;
  pen.beginPath(); pen.moveTo(-s, 0);
  pen.bezierCurveTo(-s * .4, -s, s, -s * .8, s, 0);
  pen.bezierCurveTo(s, s * .8, -s * .4, s, -s, 0);
  pen.fill();
  pen.restore();
}
requestAnimationFrame(function drift(t) {
  pen.clearRect(0, 0, innerWidth, innerHeight);
  if (!document.body.classList.contains("locked")) {
    drifting.forEach((p, i) => {
      const y = ((p.y + t / 1000 * p.v) % 1.1) - .05;
      petal(p.x * innerWidth + Math.sin(t / 1400 + p.a) * 30, y * innerHeight, p.s, p.a + t / 1500, .55, i % 3 ? "#ff9dba" : "#ffd3de");
    });
    if (wave) crest.forEach((p, i) => {
      petal(p.x * innerWidth, wave.y + p.y + Math.sin(t / 200 + p.a) * 14, p.s, p.a + t / 300, wave.strength, i % 3 ? "#ff86ab" : "#ffe0e8");
      if (i % 5 === 0) pen.drawImage(SPARKS[i % 4], p.x * innerWidth, wave.y - p.y, p.s * 2, p.s * 2);
    });
  }
  requestAnimationFrame(drift);
});
