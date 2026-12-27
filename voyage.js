const COLORS = ["#e2b15a","#d4654a","#d7e4ea","#3f7d86","#c9844a","#8ea8b3","#e2b15a","#d4654a","#d7e4ea","#3f7d86","#c9844a","#8ea8b3"];
const FRAMES = [
  { src: "voyage/j.jpg", at: 0, pos: "center" },
  { src: "voyage/r.jpg", at: 0.12, pos: "center 28%" },
  { src: "voyage/c.jpg", at: 0.26, pos: "center 42%" },
  { src: "voyage/d.jpg", at: 0.42, pos: "center 60%" },
  { src: "voyage/f.jpg", at: 0.54, pos: "center" },
  { src: "voyage/g.jpg", at: 0.64, pos: "center" },
  { src: "voyage/l.jpg", at: 0.74, pos: "center 40%" },
  { src: "voyage/n.jpg", at: 0.83, pos: "left center" },
  { src: "voyage/t.jpg", at: 0.91, pos: "center 60%" },
  { src: "voyage/w.jpg", at: 1, pos: "center" },
];
const BEATS = [
  { at: 0, rail: "Berth", kicker: "01 — The berth", title: "The hook is empty.", body: "Ship alongside, crane parked. Nothing moves until a box is on the spreader." },
  { at: 0.1, rail: "Hook", kicker: "02 — On the hook", title: "One box. One minute.", body: "The trolley runs out, the wires drop, the twistlocks turn. Twelve times. A real ship is this minute, a few thousand times." },
  { at: 0.34, rail: "Off", kicker: "03 — Cast off", title: "The crane stays.", body: "Lines gone. The gantry does not follow. From here the box is just weight and a fuel bill." },
  { at: 0.46, rail: "Sea", kicker: "04 — Open water", title: "Three weeks of horizon.", body: "Asia to North Europe is about 10,500 nautical miles if the canal is open. Out here the crane cannot help you." },
  { at: 0.68, rail: "In", kicker: "05 — Arrival", title: "Other coast. Same job.", body: "A berth window, a gantry that looks like the one you left, and a stack that has to come apart in truck order." },
  { at: 0.76, rail: "Offload", kicker: "06 — Discharge", title: "The stack comes off.", body: "Last on is not always first off. The crane is reading a plan, not a pile." },
  { at: 0.86, rail: "Truck", kicker: "07 — The cab", title: "Then it is a truck.", body: "Under the legs, onto a chassis, out the gate. The ship is already someone else’s problem." },
  { at: 0.94, rail: "Chain", kicker: "08 — The whole move", title: "Yard. Crane. Ship. Crane. Truck. Door.", body: "The sea is the long cheap part. The queue lives in the minutes the box is standing still." },
];
const NODES = ["Yard", "Crane", "Ship", "Crane", "Truck", "Door"];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const smooth = (t) => t * t * (3 - 2 * t);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

function frameAlpha(p, i) {
  const at = FRAMES[i].at;
  const left = i === 0 ? 0.14 : at - FRAMES[i - 1].at;
  const right = i === FRAMES.length - 1 ? 0.14 : FRAMES[i + 1].at - at;
  const dist = p - at;
  return Math.max(0, 1 - Math.abs(dist) / (dist < 0 ? left : right));
}
function boxLocal(i) {
  return { x: 168 + (i % 4) * 64, y: 214 - Math.floor(i / 4) * 32 };
}
function model(p) {
  let u = 0;
  if (p < 0.08) u = 0;
  else if (p < 0.34) u = seg(p, 0.08, 0.34);
  else if (p < 0.74) u = 1;
  else if (p < 0.86) u = 1 - seg(p, 0.74, 0.86);
  const n = u * 12;
  const index = Math.min(11, Math.floor(n));
  const f = n - Math.floor(Math.min(n, 11.999));
  const working = (p >= 0.08 && p < 0.34) || (p >= 0.74 && p < 0.86);
  const hanging = working && f > 0.08 && f < 0.9 && u > 0.001 && u < 0.999;
  let placed = Math.floor(n);
  if (f > 0.9) placed = Math.min(12, placed + 1);
  if (!working) placed = Math.round(u * 12);
  const x0 = 168;
  let shipX = x0;
  let scale = 1;
  if (p >= 0.36 && p < 0.48) {
    const t = smooth(seg(p, 0.36, 0.48));
    shipX = x0 + t * 70;
    scale = 1 - t * 0.16;
  } else if (p < 0.66) {
    shipX = x0 + 70 + Math.sin(seg(p, 0.48, 0.66) * Math.PI * 2) * 18;
    scale = 0.84;
  } else if (p < 0.74) {
    const t = smooth(seg(p, 0.66, 0.74));
    shipX = x0 + 70 * (1 - t);
    scale = 0.84 + 0.16 * t;
  }
  let crane = 0;
  if (p < 0.06) crane = seg(p, 0, 0.06);
  else if (p < 0.36) crane = 1;
  else if (p < 0.46) crane = 1 - seg(p, 0.36, 0.46);
  else if (p < 0.66) crane = 0;
  else if (p < 0.74) crane = seg(p, 0.66, 0.74);
  else if (p < 0.88) crane = 1;
  else crane = 1 - seg(p, 0.88, 0.94);
  return {
    index, hanging, placed, shipX, scale, crane,
    hoist: hanging ? smooth(clamp((f - 0.08) / 0.72, 0, 1)) : 0.12,
    miles: Math.round(smooth(seg(p, 0.36, 0.74)) * 10500),
    truck: seg(p, 0.84, 0.96),
    chain: seg(p, 0.93, 1),
    dim: p < 0.93 ? 1 : 1 - seg(p, 0.93, 1) * 0.72,
  };
}

const frames = document.getElementById("frames");
const dock = document.getElementById("dock");
const card = document.getElementById("card");
const rail = document.getElementById("rail");
const nm = document.getElementById("nm");
const meta = document.getElementById("meta");
const fill = document.getElementById("fill");
const track = document.getElementById("track");
let progress = 0;

for (const frame of FRAMES) {
  const img = document.createElement("img");
  img.className = "frame";
  img.src = frame.src;
  img.alt = "";
  frames.appendChild(img);
}

function wave() {
  let d = "M0 332";
  for (let i = 0; i <= 12; i++) d += ` L${i * 100} ${332 + Math.sin(progress * 18 + i) * 3}`;
  return `${d} L1200 480 L0 480 Z`;
}

function paint() {
  const scene = model(progress);
  const beat = [...BEATS].reverse().find((item) => progress >= item.at - 0.001);
  const beatIndex = BEATS.indexOf(beat);
  const bay = boxLocal(scene.index);
  const trolleyX = 168 + bay.x + 26;
  const hookY = 78 + scene.hoist * (bay.y - 8 - 78);
  const sailing = progress >= 0.36 && progress < 0.74;
  [...frames.children].forEach((img, i) => {
    const alpha = frameAlpha(progress, i);
    const shift = reduce ? 0 : (progress - FRAMES[i].at) * -10;
    img.style.opacity = String(alpha);
    img.style.objectPosition = FRAMES[i].pos;
    img.style.transform = `translate3d(${shift}%, 0, 0) scale(1.08)`;
  });
  nm.textContent = `${scene.miles.toLocaleString("en-US")} nm`;
  meta.textContent = `${scene.placed}/12 on deck · ${String(beatIndex + 1).padStart(2, "0")}/08`;
  fill.style.width = `${progress * 100}%`;
  const nodes = beat.rail === "Chain" ? `<ol class="nodes">${NODES.map((name, i) => {
    const on = scene.chain > i / NODES.length;
    const hot = Math.round(scene.chain * (NODES.length - 1)) === i;
    return `<li class="${on ? "on" : ""} ${hot ? "hot" : ""}">${name}</li>`;
  }).join("")}</ol>` : "";
  card.innerHTML = `<div class="sheet"><p class="kicker">${beat.kicker}</p><h1>${beat.title}</h1><p class="body">${beat.body}</p>${nodes}</div>`;
  rail.innerHTML = BEATS.map((item, i) => `<li><button class="stop ${i === beatIndex ? "on" : ""}" type="button" data-at="${item.at}" ${i === beatIndex ? 'aria-current="step"' : ""}>${item.rail}</button></li>`).join("");
  const boxes = Array.from({ length: scene.placed }, (_, i) => {
    const box = boxLocal(i);
    return `<g><rect x="${box.x}" y="${box.y}" width="56" height="28" rx="1" fill="${COLORS[i]}" stroke="#07141c"/><path d="M${box.x + 18} ${box.y} V${box.y + 28}" stroke="#07141c" opacity="0.35"/></g>`;
  }).join("");
  const trucks = Array.from({ length: 3 }, (_, i) => {
    const local = clamp((scene.truck - i * 0.16) / 0.62, 0, 1);
    if (local <= 0 || progress < 0.84) return "";
    const x = 470 + i * 170 + smooth(local) * 90;
    const opacity = progress > 0.97 ? 1 - seg(progress, 0.97, 1) : 1;
    return `<g transform="translate(${x} 262)" opacity="${opacity}"><rect x="0" y="18" width="118" height="8" fill="#8ea8b3"/><rect x="78" y="0" width="36" height="26" rx="3" fill="#d7e4ea"/><rect x="84" y="4" width="16" height="10" fill="#163243"/><circle cx="28" cy="28" r="7" fill="#07141c" stroke="#e2b15a"/><circle cx="96" cy="28" r="7" fill="#07141c" stroke="#e2b15a"/><rect x="8" y="-8" width="52" height="26" fill="${COLORS[i + 4]}" stroke="#07141c"/></g>`;
  }).join("");
  const wake = sailing ? Array.from({ length: 4 }, (_, i) => `<ellipse cx="${-20 - i * 36}" cy="${338 + (i % 2) * 8}" rx="${18 + i * 6}" ry="3" fill="none" stroke="#d7e4ea"/>`).join("") : "";
  dock.style.opacity = String(scene.dim);
  dock.innerHTML = `<svg viewBox="0 0 1200 480" preserveAspectRatio="xMidYMax meet">
    <defs><linearGradient id="stage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07141c" stop-opacity="0"/><stop offset="0.22" stop-color="#07141c" stop-opacity="0.35"/><stop offset="1" stop-color="#07141c" stop-opacity="0.94"/></linearGradient></defs>
    <rect width="1200" height="480" fill="url(#stage)"/>
    <path d="${wave()}" fill="#0c2836" opacity="0.85"/>
    <rect x="0" y="318" width="1200" height="16" fill="#163243"/>
    <rect x="40" y="308" width="1120" height="6" fill="#244054"/>
    <g opacity="${scene.crane}">
      <rect x="150" y="64" width="18" height="250" fill="#1c3c4c" stroke="#e2b15a" stroke-width="1.4"/>
      <rect x="690" y="64" width="18" height="250" fill="#1c3c4c" stroke="#e2b15a" stroke-width="1.4"/>
      <rect x="120" y="52" width="620" height="16" rx="2" fill="#d7e4ea"/>
      <rect x="${trolleyX - 22}" y="68" width="44" height="16" rx="2" fill="#e2b15a"/>
      <line x1="${trolleyX - 10}" y1="84" x2="${trolleyX - 10}" y2="${hookY}" stroke="#e7f2f4" stroke-width="1.4"/>
      <line x1="${trolleyX + 10}" y1="84" x2="${trolleyX + 10}" y2="${hookY}" stroke="#e7f2f4" stroke-width="1.4"/>
      <rect x="${trolleyX - 30}" y="${hookY}" width="60" height="8" rx="1" fill="#e2b15a"/>
      ${scene.hanging ? `<rect x="${trolleyX - 26}" y="${hookY + 10}" width="52" height="26" fill="${COLORS[scene.index]}" stroke="#07141c"/>` : ""}
    </g>
    <g transform="translate(${scene.shipX} 0) translate(260 310) scale(${scene.scale}) translate(-260 -310)">
      <path d="M40 286 L58 248 L430 248 L498 292 L496 346 C420 378 150 378 46 346 L22 308 Z" fill="#102833" stroke="#e2b15a" stroke-width="1.6"/>
      <rect x="70" y="196" width="84" height="52" rx="2" fill="#163243" stroke="#8ea8b3"/>
      <rect x="92" y="172" width="24" height="26" fill="#d4654a"/>
      <text x="250" y="330" fill="#e2b15a" font-size="16" font-family="Fraunces, Georgia, serif">KEEL</text>
      ${boxes}
      <g opacity="0.7">${wake}</g>
    </g>
    ${trucks}
  </svg>`;
}

function read() {
  const height = track.offsetHeight - innerHeight;
  const top = -track.getBoundingClientRect().top;
  progress = height <= 0 ? 0 : clamp(top / height, 0, 1);
  paint();
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-at]");
  if (!button) return;
  const height = track.offsetHeight - innerHeight;
  scrollTo({ top: track.offsetTop + height * Number(button.dataset.at), behavior: reduce ? "auto" : "smooth" });
});
let frame = 0;
addEventListener("scroll", () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read); }, { passive: true });
addEventListener("resize", read);
read();
