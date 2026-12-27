const WATCH = [
  { id: "malacca", name: "Malacca", tone: "ok", label: "Open", body: "The strait is carrying normal traffic. It is still the pinch point for East Asian oil and boxes — about 23 million barrels a day moved through it in the first half of 2025 — but nothing is shut." },
  { id: "hormuz", name: "Hormuz", tone: "bad", label: "Restricted", body: "Not this ship’s track. It is the oil gate beside it. Late December 2026 the strait is severely restricted: on the order of 8 AIS-visible commercial crossings a day, against about 85 before the 2026 conflict. Crude is moving again by convoy and ship-to-ship transfer. Attacks have not stopped." },
  { id: "suez", name: "Suez", tone: "watch", label: "Returning", body: "Early December 2026, about half of container crossings versus the Cape were back through the canal, up from roughly 29% in September. The long way round had fallen from 350-plus ships to under 110." },
  { id: "panama", name: "Panama", tone: "ok", label: "Open", body: "A different ocean, the same kind of risk. The 2023–24 drought cuts are gone. Full 50-foot draft is back, with no transit restrictions forecast through the end of 2026." },
];

const SUEZ = {
  id: "suez", rail: "Suez", kicker: "06 — The ditch", title: "Eleven days, given back.", place: "Suez Canal",
  body: "Tugs on the bow, banks close enough to touch. Early December, about half of boxship crossings versus the Cape were back in the canal. Gemini, MSC and Evergreen are restoring strings. The detour that tied up roughly 6% of the fleet is collapsing in one quarter.",
  image: "voyage/k.jpg", position: "center 45%",
  status: { tone: "watch", label: "Returning" },
  facts: [{ label: "Versus the Cape", value: "≈ 3,000 nm shorter" }, { label: "To Gibraltar", value: "≈ 11 days saved" }],
};

const CAPE = {
  id: "cape", rail: "Cape", kicker: "06 — The long way", title: "Weather, instead of a canal.", place: "Cape of Good Hope",
  body: "Three thousand extra miles. Ten to fourteen extra days. Fewer than 110 containerships were still rounding Africa by mid-December, down from more than 350 in January. Staying out is now the exception, not the network.",
  image: "voyage/f.jpg", position: "center",
  status: { tone: "watch", label: "Detour" },
  facts: [{ label: "Added distance", value: "+3,000 nm" }, { label: "Ships still out", value: "< 110" }],
};

const BASE = [
  { id: "yard", rail: "Load", kicker: "01 — Load", title: "The boxes go on.", place: "The terminal", body: "A working quay from above. This is how an Asia–Europe string actually starts: a ship in the water, a crane that does not pause for geopolitics, and a stack of other people’s goods.", image: "voyage/j.jpg", position: "center", facts: [{ label: "Port throughput, 2024", value: "920 million TEU" }, { label: "Developing Asia’s share", value: "about 60%" }] },
  { id: "quay", rail: "Quay", kicker: "02 — Alongside", title: "Three hulls. One tide.", place: "The berth", body: "Maersk and the neighbors, lines still on. A big container ship is a city block that floats. The loop is already early or already late. Both cost money before the pilot is even off.", image: "voyage/a.jpg", position: "center 40%" },
  { id: "off", rail: "Off", kicker: "03 — Cast off", title: "Bow in the water.", place: "Sea buoy", body: "Lines gone. The bulb is the only thing the sea has to argue with. From here the track runs south, then west — toward a strait that, for once, is behaving.", image: "voyage/i.jpg", position: "center 60%", facts: [{ label: "Seaborne cargo loaded, 2024", value: "12.1 billion tons" }] },
  { id: "malacca", rail: "Malacca", kicker: "04 — Under way", title: "The narrows are open.", place: "Strait of Malacca", body: "Most of East Asia’s oil, and a huge share of its containers, thread a passage a couple of miles wide at the pinch. Late 2026: normal traffic. No convoy. The ship just goes.", image: "voyage/d.jpg", position: "center 62%", status: { tone: "ok", label: "Open" } },
  { id: "gate", rail: "The gate", kicker: "05 — The gate", title: "Twenty miles. Three years of detours.", place: "Bab el-Mandeb", body: "Houthi attacks from late 2023 sent most container lines around Africa. By December 2026 the strait is busy again, and still not safe. Tonnage is well below 2023. This is where the loop splits.", image: "voyage/d.jpg", position: "12% 58%", choice: true, status: { tone: "watch", label: "Elevated" } },
];

const TAIL = [
  { id: "hamburg", rail: "Hamburg", kicker: "07 — Arrival", title: "Burchardkai, after dark.", place: "Port of Hamburg", body: "Hapag-Lloyd on the hook, HHLA cranes overhead. The Med is behind you if you took Suez. The South Atlantic, if you didn’t. Early ships and late ships queue for the same gantry.", image: "voyage/l.jpg", position: "center 42%" },
  { id: "offload", rail: "Discharge", kicker: "08 — Boxes off", title: "The loop closes on a hull.", place: "The Elbe", body: "Steel, a tug, and a berth window somebody already missed. Asia–Europe rates were still firm into late December — space tight, peak surcharges still in the tariff. A shorter route is not automatically a cheaper box.", image: "voyage/n.jpg", position: "left center", facts: [{ label: "Via Suez, about", value: "10,500 nm" }, { label: "Via the Cape, about", value: "13,500 nm" }] },
];

const MILES = { suez: 10500, cape: 13500 };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let route = "suez";
let watchId = null;
let progress = 0;

const track = document.getElementById("track");
const frames = document.getElementById("frames");
const card = document.getElementById("card");
const rail = document.getElementById("rail");
const watches = document.getElementById("watches");
const nm = document.getElementById("nm");
const left = document.getElementById("left");
const bar = document.getElementById("bar");

function legs() {
  return [...BASE, route === "suez" ? SUEZ : CAPE, ...TAIL];
}

function mountFrames() {
  const seen = new Map();
  for (const leg of [...BASE, SUEZ, CAPE, ...TAIL]) {
    if (seen.has(leg.image)) continue;
    const img = document.createElement("img");
    img.className = "frame";
    img.src = leg.image;
    img.alt = "";
    img.dataset.src = leg.image;
    frames.appendChild(img);
    seen.set(leg.image, img);
  }
}

function paint() {
  const list = legs();
  const count = list.length;
  const cursor = progress * (count - 1);
  const index = Math.min(count - 1, Math.max(0, Math.round(cursor)));
  const leg = list[index];
  const miles = Math.round(progress * MILES[route]);

  for (const img of frames.children) {
    let best = 0;
    let shift = 0;
    let pos = "center";
    list.forEach((item, i) => {
      if (item.image !== img.dataset.src) return;
      const opacity = Math.max(0, 1 - Math.abs(cursor - i));
      if (opacity >= best) {
        best = opacity;
        shift = reduce ? 0 : (cursor - i) * -12;
        pos = item.position;
      }
    });
    img.style.opacity = String(best);
    img.style.objectPosition = pos;
    img.style.transform = reduce ? "none" : `translate3d(${shift}%, 0, 0) scale(1.14)`;
  }

  nm.textContent = `${miles.toLocaleString("en-US")} nm`;
  left.textContent = `${(MILES[route] - miles).toLocaleString("en-US")} left · ${String(index + 1).padStart(2, "0")}/${String(count).padStart(2, "0")}`;
  bar.style.width = `${progress * 100}%`;

  const facts = (leg.facts || []).map((fact) => `<div><dt>${fact.label}</dt><dd>${fact.value}</dd></div>`).join("");
  const choices = leg.choice ? `
    <div class="choices">
      <button class="choice ${route === "suez" ? "on" : ""}" data-route="suez" type="button" aria-pressed="${route === "suez"}"><strong>Through Suez</strong><span>≈ 11 days shorter</span></button>
      <button class="choice ${route === "cape" ? "on" : ""}" data-route="cape" type="button" aria-pressed="${route === "cape"}"><strong>Round the Cape</strong><span>+3,000 nautical miles</span></button>
    </div>` : "";
  const status = leg.status ? `<p class="status ${leg.status.tone}">${leg.status.label}</p>` : "";
  card.innerHTML = `<div class="sheet">
    <p class="kicker">${leg.kicker}</p>
    <h1>${leg.title}</h1>
    <p class="place">${leg.place}</p>
    <p class="body">${leg.body}</p>
    ${facts ? `<dl class="facts">${facts}</dl>` : ""}
    ${choices}
    ${status}
  </div>`;

  rail.innerHTML = list.map((item, i) =>
    `<li><button class="stop ${i === index ? "on" : ""}" type="button" data-jump="${i}" ${i === index ? 'aria-current="step"' : ""}>${item.rail}</button></li>`
  ).join("");

  const open = WATCH.find((item) => item.id === watchId);
  watches.innerHTML = `<div class="chips">${WATCH.map((item) =>
    `<button class="chip ${item.tone} ${watchId === item.id ? "on" : ""}" type="button" data-watch="${item.id}" aria-pressed="${watchId === item.id}">${item.name}<span class="tag">${item.label}</span></button>`
  ).join("")}</div>${open ? `<div class="panel"><header><h2>${open.name}</h2><button class="ghost" type="button" data-close>Close</button></header><p>${open.body}</p></div>` : ""}`;
}

function read() {
  const span = track.offsetHeight - innerHeight;
  const top = -track.getBoundingClientRect().top;
  progress = span <= 0 ? 0 : Math.min(1, Math.max(0, top / span));
  paint();
}

function jump(to) {
  const list = legs();
  const span = track.offsetHeight - innerHeight;
  const top = track.offsetTop + span * (to / (list.length - 1));
  scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}

document.addEventListener("click", (event) => {
  const routeBtn = event.target.closest("[data-route]");
  if (routeBtn) {
    route = routeBtn.dataset.route;
    paint();
    return;
  }
  const watchBtn = event.target.closest("[data-watch]");
  if (watchBtn) {
    watchId = watchId === watchBtn.dataset.watch ? null : watchBtn.dataset.watch;
    paint();
    return;
  }
  if (event.target.closest("[data-close]")) {
    watchId = null;
    paint();
    return;
  }
  const jumpBtn = event.target.closest("[data-jump]");
  if (jumpBtn) jump(Number(jumpBtn.dataset.jump));
});

let frame = 0;
addEventListener("scroll", () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(read);
}, { passive: true });
addEventListener("resize", read);
mountFrames();
read();
