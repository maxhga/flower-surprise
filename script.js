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

function bloom() {
  const canvas = $("#bloom"), W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.display = "block";
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  const sprites = COLORS.map(makeFlower);
  const size = Math.max(90, Math.min(W, H) * .2), step = size * .52;
  const maxD = Math.hypot(W, H) / 2, flowers = [];
  for (let y = 0; y < H + step; y += step)
    for (let x = 0; x < W + step; x += step) {
      const fx = x + rand(-step, step) * .25, fy = y + rand(-step, step) * .25;
      flowers.push({ x: fx, y: fy, s: size * rand(.9, 1.3), rot: rand(0, 7),
        img: sprites[Math.floor(rand(0, sprites.length))],
        delay: Math.hypot(fx - W / 2, fy - H / 2) / maxD * 2600 + rand(0, 250) });
    }

  let start;
  requestAnimationFrame(function frame(t) {
    start ??= t;
    const time = t - start;
    g.clearRect(0, 0, W, H);
    for (const f of flowers) {
      const p = Math.min(1, Math.max(0, (time - f.delay) / 700));
      if (!p) continue;
      const e = 1 - (1 - p) ** 3;
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.rot + (1 - e) * 2.5);
      g.globalAlpha = e;
      g.drawImage(f.img, -f.s * e / 2, -f.s * e / 2, f.s * e, f.s * e);
      g.restore();
    }
    if (time < 3600) requestAnimationFrame(frame);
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
  scrollTo(0, 0);
  const W = innerWidth, H = innerHeight;
  const k = Math.min(W / 450, H / 330);            // taille des cygnes selon l'écran
  const cx = W / 2, cy = H / 2, ox = 0, oy = 185;  // (ox, oy) = centre du cœur
  const heart = new Path2D(HEART);
  const white = [[0,0,86],[40,30,86],[210,30,86]].map(makeFlower);
  const tint = { beak: makeFlower([14,90,52]), mask: makeFlower([220,15,20]) };
  const background = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) / 2);
  background.addColorStop(0, "#c80d2e"); background.addColorStop(1, "#8d0720");

  // Chaque point des cygnes reçoit une fleur qui part d'une fleur déjà à l'écran.
  const targets = swanTargets();
  const flying = targets.map((t, i) => {
    const from = field[Math.floor(i * field.length / targets.length)];
    return { from,
      x: cx + (t.x - ox) * k, y: cy + (t.y - oy) * k,
      s: (t.part === "body" ? rand(14, 18) : t.part === "mask" ? 8 : 11) * k,
      img: tint[t.part] || white[i % white.length],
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
      const change = clamp(p * 2 - .6);            // la fleur change de couleur en vol
      g.save();
      g.translate(x, y);
      g.rotate(f.from.rot + p * 3);
      if (change < 1) g.drawImage(f.from.img, -s / 2, -s / 2, s, s);
      g.globalAlpha = change;
      g.drawImage(f.img, -s / 2, -s / 2, s, s);
      g.restore();
    }
    g.restore();

    canvas.style.opacity = 1 - clamp((z - .85) / .15);
    if (z > .6 && !typing) { typing = true; type($("#big"), 90); }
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
  el.dataset.text = text;
  el.innerHTML = "";
  const s = document.createElement("span");
  s.className = "todo"; s.textContent = text;
  el.append(s);
  return el;
}
function whenVisible(el, fn, threshold = .4) {
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { obs.disconnect(); fn(); }
  }, { threshold }).observe(el);
}

/* ---------- Contenu ---------- */
prepare($("#big"), CONFIG.grandMessage);

// Polaroïds : en couronne, avec des positions adaptées à tous les écrans
const spots = [[3,3],[37,2],[70,4],[8,23],[72,22],[40,20],[4,62],[71,61],[37,64],[9,78],[68,77],[39,79]];
CONFIG.photos.slice(0, spots.length).forEach((name, i) => {
  const card = document.createElement("div");
  card.className = "polaroid";
  card.style.cssText = `left:${spots[i][0]}%;top:${spots[i][1]}%;--r:${rand(-11, 11)}deg;animation-delay:${-rand(0, 5)}s`;
  const pic = document.createElement("div");
  pic.textContent = "♥";
  const img = new Image();
  img.onload = () => { pic.textContent = ""; pic.style.backgroundImage = `url("${img.src}")`; };
  img.src = "photos/" + encodeURIComponent(name);
  card.append(pic);
  $("#wall").append(card);
});

const paragraphs = [CONFIG.salutation, ...CONFIG.lettre, CONFIG.signature].map(t => {
  const p = prepare(document.createElement("p"), t);
  $("#letter").append(p);
  return p;
});
whenVisible($("#letter"), async () => { for (const p of paragraphs) await type(p, 35); });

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
  whenVisible(box, () => setTimeout(() => box.classList.add("show"), i * 120), .2);
});

prepare($("#final"), CONFIG.messageFinal);
whenVisible($("#finale"), () => type($("#final"), 100), .6);
