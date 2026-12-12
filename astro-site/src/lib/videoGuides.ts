// Vinkellinjer som tegnes rett på personen i øvelsesfilmene.
//
// Data per øvelse (slug): når hvert steg starter i filmen (sekunder) og hvor
// hodet er i bildet mens steget holdes, i filmens egne piksler (720 × 1280).
// Linjene legges som en SVG oppå filmen (ikke brent inn), og et lite felles
// skript i Layout.astro slår på riktig steg ut fra filmens tid.
//
// Vinkler er i grader i bildeplanet: 0 = rett opp i bildet, positiv = med
// klokka (mot høyre i bildet). Pasientens høyre er til høyre i bildet både
// når hun sitter (filmet bakfra) og når hun ligger (filmet fra hodeenden).
// Tidspunktene og posisjonene er målt fra filmene 2026-12-10.

type Overlay =
  // Sittende, sett bakfra: ring over hodet med vridning til siden.
  | { kind: "ring"; cx: number; cy: number; rx: number; ry: number; turn: number; label: string; note?: string }
  // Liggende: stiplet referanselinje (ref) og hel linje (ang), bue og vinkeltall.
  // from: hvis satt, sveiper linjen fra denne vinkelen (viser en dreining).
  | { kind: "angle"; cx: number; cy: number; ref: number; ang: number; from?: number; arcFrom?: number; label: string; prevLabel?: string; note?: string; len?: number }
  // Skive som bygger videre på en tidligere dreining: svak bue for det som
  // allerede er gjort (from → mid) og tydelig bue for det nye (mid → to).
  | { kind: "dial"; cx: number; cy: number; r: number; from: number; mid: number; to: number; prevLabel: string; label: string; note?: string };

interface GuideStep {
  t: number; // når steget starter (sekunder)
  deg?: string; // kort vinkeltekst som også vises ved modellen av øret
  overlay?: Overlay;
}

// Én sammenhengende vinkelmåler gjennom hele liggende del av manøveren:
// pilen og buen følger filmens tid og glir rolig fra vinkel til vinkel,
// slik krystallene beveger seg sammenhengende i buegangen.
interface Track {
  cx: number; cy: number; // dreiepunkt (hodet) i filmens piksler
  ref: number; // stiplet referanselinje: hodet rett frem langs kroppen
  start: number; // der buen og den faste streken starter
  keys: [number, number][]; // [sekund i filmen, pilens vinkel]
  from: number; to: number; // når måleren vises
  len?: number; // lengden på strekene (piksler), standard 270
  ar?: number; // buens radius, standard 150
  abs?: boolean; // tallet viser alltid vinkelen fra streken (BBQ-rull), uten «45°»-startbildet
  lab?: number; // retning (grader) der tallet står fast, standard = streken (ref)
}

interface VideoGuide {
  steps: GuideStep[];
  track?: Track;
  duration: number;
  // Krystallmodellen i filmen følger stegene: "epley" = bakre buegang,
  // "hc" = horisontal buegang (BBQ-rull).
  model?: "epley" | "hc";
  seq?: "gufoni"; // annen rekkefølge av stillinger i modellen enn BBQ-rull
  moves?: number[]; // hvor lenge hver bevegelse i modellen varer (sekunder), steg 1, 2, …
  side?: 1 | -1; // 1 = høyre, -1 = venstre (for modellen)
}

const GUIDES: Record<string, VideoGuide> = {
  "epley-hoyre": {
    duration: 39.1,
    model: "epley",
    side: 1,
    steps: [
      { t: 0, deg: "Hodet 45° mot høyre", overlay: { kind: "ring", cx: 368, cy: 175, rx: 115, ry: 32, turn: 45, label: "45°" } },
      { t: 2.9, deg: "45° mot høyre, 30° bakover" },
      { t: 13.4, deg: "90° mot venstre" },
      { t: 23.7, deg: "135° mot venstre" },
      { t: 34.9, deg: "Sitt rolig" },
    ],
    // Én fast hvit strek = hodet rett frem (nesa mot taket). Pilen peker alltid dit
    // hodet er snudd: 45° mot høyre → 45° mot venstre (90° vridning) → 135° mot
    // venstre når hun ruller over (nesa skrått ned). Buen ligger mellom strekene.
    track: { cx: 400, cy: 975, ref: -6, start: -6, from: 4.3, to: 34.9,
      keys: [[4.3, 39], [13.4, 39], [15.9, -51], [23.7, -51], [27.2, -141]] },
  },
  "epley-venstre": {
    duration: 34.5,
    model: "epley",
    side: -1,
    steps: [
      { t: 0, deg: "Hodet 45° mot venstre", overlay: { kind: "ring", cx: 296, cy: 250, rx: 115, ry: 32, turn: -45, label: "45°" } },
      { t: 3.1, deg: "45° mot venstre, 30° bakover" },
      { t: 11.8, deg: "90° mot høyre" },
      { t: 19.5, deg: "135° mot høyre" },
      { t: 30.5, deg: "Sitt rolig" },
    ],
    track: { cx: 248, cy: 980, ref: 13, start: 13, from: 4.5, to: 30.5,
      keys: [[4.5, -32], [11.8, -32], [14.3, 58], [19.5, 58], [23, 148]] },
  },
  // BBQ-rull: steg 0 = før start, 1–5 = de fem stillingene, 6 = sitt opp.
  // Tidspunktene er når bevegelsen starter i filmen (målt 2026-12-12).
  // Måleren: hel strek = nesa rett opp, pilen = der nesa peker (hodet sett
  // ovenfra), tallet = hvor mye hodet er dreid fra rett opp.
  "barbecue-rull-hoyre": {
    duration: 42.9,
    model: "hc",
    side: 1,
    moves: [1.5, 2.8, 2.5, 7.9, 5.2],
    steps: [
      { t: 0 },
      { t: 0.3, deg: "Hodet 90° mot høyre" },
      { t: 6.7, deg: "Hodet rett opp" },
      { t: 13.9, deg: "90° mot venstre" },
      { t: 19.2, deg: "Rull over på magen" },
      { t: 31.3, deg: "Rull over på høyre side" },
      { t: 38.6, deg: "Sitt rolig opp" },
    ],
    track: { cx: 360, cy: 940, ref: 0, start: 0, from: 0.8, to: 38.6, len: 150, ar: 105, abs: true,
      keys: [[0.8, 90], [6.7, 90], [9.5, 0], [13.9, 0], [16.4, -90], [19.2, -90], [27.1, -180], [31.3, -180], [36.5, -270]] },
  },
  "barbecue-rull-venstre": {
    duration: 46.8,
    model: "hc",
    side: -1,
    moves: [3.0, 3.8, 2.5, 10.6, 5.1],
    steps: [
      { t: 0 },
      { t: 1.5, deg: "Hodet 90° mot venstre" },
      { t: 8.4, deg: "Hodet rett opp" },
      { t: 13.3, deg: "90° mot høyre" },
      { t: 20.4, deg: "Rull over på magen" },
      { t: 34.0, deg: "Rull over på venstre side" },
      { t: 43.3, deg: "Sitt rolig opp" },
    ],
    track: { cx: 360, cy: 940, ref: 0, start: 0, from: 4.5, to: 43.3, len: 150, ar: 105, abs: true,
      keys: [[4.5, -90], [8.4, -90], [12.2, 0], [13.3, 0], [15.8, 90], [20.4, 90], [31, 180], [34, 180], [39.1, 270]] },
  },
  // Gufoni (horisontal buegang): sitt → legg deg raskt på frisk side → nesa 45°
  // mot gulvet → sitt opp. Måleren bruker samme tenkning som BBQ-rull (hodet sett
  // fra issen): hel strek = nesa rett fram når du ligger på siden, pila = nesa
  // 45° ned mot gulvet. Målt fra filmene 2026-12-12.
  "gufoni-hoyre": {
    duration: 20.1,
    model: "hc",
    seq: "gufoni",
    side: 1,
    moves: [2.2, 1.5],
    steps: [
      { t: 0 },
      { t: 2.4, deg: "Ligg på venstre side" },
      { t: 8.3, deg: "Nesa 45° mot gulvet" },
      { t: 15.6, deg: "Sitt rolig opp" },
    ],
    track: { cx: 612, cy: 612, ref: -90, start: -90, from: 4.6, to: 15.6, len: 150, ar: 105, abs: true, lab: 180,
      keys: [[4.6, -90], [8.3, -90], [9.8, -135]] },
  },
  "gufoni-venstre": {
    duration: 20.1,
    model: "hc",
    seq: "gufoni",
    side: -1,
    moves: [2.2, 1.5],
    steps: [
      { t: 0 },
      { t: 2.4, deg: "Ligg på høyre side" },
      { t: 8.3, deg: "Nesa 45° mot gulvet" },
      { t: 15.6, deg: "Sitt rolig opp" },
    ],
    track: { cx: 96, cy: 612, ref: 90, start: 90, from: 4.6, to: 15.6, len: 150, ar: 105, abs: true, lab: 180,
      keys: [[4.6, 90], [8.3, 90], [9.8, 135]] },
  },
  // Brandt-Daroff: bare vinkelen (nesa 45° opp når du ligger på siden). Ingen
  // krystallmodell: øvelsen gjøres til begge sider og er ikke knyttet til ett øre.
  "brandt-daroff": {
    duration: 27.0,
    steps: [
      { t: 0 },
      { t: 3.0, overlay: { kind: "angle", cx: 565, cy: 470, ref: -90, ang: -45, label: "45°", len: 170 } },
      { t: 9.8 },
      { t: 16.6, overlay: { kind: "angle", cx: 375, cy: 555, ref: 90, ang: 45, label: "45°", len: 170 } },
      { t: 22.6 },
    ],
  },
};

// Hvor lenge etter at steget starter linjene kommer (selve bevegelsen skjer først).
const SETTLE = 1.4;
const W = 720;
const H = 1280;

const rad = (a: number) => (a * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
const f = (n: number) => n.toFixed(0);

function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${f(x0)} ${f(y0)} A${r} ${r} 0 ${large} ${a1 > a0 ? 1 : 0} ${f(x1)} ${f(y1)}`;
}

function label(x: number, y: number, text: string): string {
  const w = 30 * text.length + 26;
  return `<g class="vg-lab" transform="translate(${f(x)} ${f(y)})"><rect x="${f(-w / 2)}" y="-29" width="${f(w)}" height="58" rx="29"/><text text-anchor="middle" y="12">${text}</text></g>`;
}

function note(text: string): string {
  const w = Math.round(15.5 * text.length) + 36;
  return `<g class="vg-note" transform="translate(${W / 2} 92)"><rect x="${f(-w / 2)}" y="-23" width="${w}" height="46" rx="23"/><text text-anchor="middle" y="8">${text}</text></g>`;
}

function dialSvg(o: Extract<Overlay, { kind: "dial" }>): string {
  const { cx, cy, r } = o;
  const [px, py] = pt(cx, cy, r - 30, (o.from + o.mid) / 2);
  const [lx, ly] = pt(cx, cy, r + 50, (o.mid + o.to) / 2);
  return `<circle class="vg-face" cx="${cx}" cy="${cy}" r="${r}"/>`
    + `<path class="vg-ln vg-ref" d="M${cx} ${cy - r + 14} L${cx} ${cy - r - 14}"/>`
    + `<path class="vg-arc vg-prev" d="${arc(cx, cy, r, o.from, o.mid)}"/>`
    + `<path class="vg-arc vg-draw" d="${arc(cx, cy, r, o.mid, o.to)}"/>`
    // hodet sett ovenfra, med nesa som pil, dreid til sluttvinkelen
    + `<g transform="rotate(${o.to} ${cx} ${cy})"><ellipse class="vg-head" cx="${cx}" cy="${cy}" rx="34" ry="40"/><path class="vg-nose" d="M${cx - 14} ${cy - 36} L${cx} ${cy - 64} L${cx + 14} ${cy - 36} Z"/></g>`
    + `<text class="vg-prevtxt" x="${f(px)}" y="${f(py + 10)}" text-anchor="middle">${o.prevLabel}</text>`
    + label(lx, ly, o.label)
    + (o.note ? note(o.note) : "");
}

function overlaySvg(o: Overlay): string {
  if (o.kind === "dial") return dialSvg(o);
  if (o.kind === "ring") {
    const a = rad(o.turn);
    const ex = o.cx + o.rx * Math.sin(a);
    const ey = o.cy - o.ry * Math.cos(a);
    const sweep = o.turn > 0 ? 1 : 0;
    return `<ellipse class="vg-ring" cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}"/>`
      + `<path class="vg-ln vg-ref" d="M${o.cx} ${o.cy} L${o.cx} ${o.cy - o.ry}"/>`
      + `<path class="vg-arc vg-draw" d="M${o.cx} ${o.cy - o.ry} A${o.rx} ${o.ry} 0 0 ${sweep} ${f(ex)} ${f(ey)}"/>`
      + `<path class="vg-ln vg-draw" d="M${o.cx} ${o.cy} L${f(ex)} ${f(ey)}"/>`
      + `<circle class="vg-dot" cx="${o.cx}" cy="${o.cy}" r="7"/>`
      + label(o.cx + (o.turn > 0 ? 1 : -1) * (o.rx + 50), o.cy - o.ry - 10, o.label)
      + (o.note ? note(o.note) : "");
  }
  const L = o.len ?? 270;
  const [rx, ry] = pt(o.cx, o.cy, L, o.ref);
  const [ax, ay] = pt(o.cx, o.cy, L, o.ang);
  const start = o.arcFrom ?? o.from ?? o.ref;
  const mid = (start + o.ang) / 2;
  const [lx, ly] = pt(o.cx, o.cy, o.len ? L + 50 : 215, mid);
  let s = `<path class="vg-ln vg-ref" d="M${o.cx} ${o.cy} L${f(rx)} ${f(ry)}"/>`;
  if (o.from !== undefined) {
    const [gx, gy] = pt(o.cx, o.cy, L, o.from);
    s += `<path class="vg-ln vg-ghost" d="M${o.cx} ${o.cy} L${f(gx)} ${f(gy)}"/>`
      + `<g class="vg-sweep" style="transform-origin:${o.cx}px ${o.cy}px;--vg-from:${o.from - o.ang}deg"><path class="vg-ln" d="M${o.cx} ${o.cy} L${f(ax)} ${f(ay)}"/></g>`;
  } else {
    s += `<path class="vg-ln vg-draw" d="M${o.cx} ${o.cy} L${f(ax)} ${f(ay)}"/>`;
  }
  const AR = o.len ? Math.round(L * 0.62) : 150;
  if (o.from !== undefined) {
    // Buen vokser i takt med pilen: fra det som allerede er gjort (start → from) til ny vinkel.
    const total = (Math.abs(o.ang - start) * Math.PI * AR) / 180;
    const pre = (Math.abs(o.from - start) * Math.PI * AR) / 180;
    s += `<path class="vg-arc vg-grow" style="--vg-len:${f(total)};--vg-pre:${f(pre)}" d="${arc(o.cx, o.cy, AR, start, o.ang)}"/>`;
  } else {
    s += `<path class="vg-arc vg-draw" d="${arc(o.cx, o.cy, AR, start, o.ang)}"/>`;
  }
  if (o.prevLabel && o.from !== undefined) {
    const [qx, qy] = pt(o.cx, o.cy, 215, (start + o.from) / 2);
    s += `<g class="vg-prevlab">${label(qx, qy, o.prevLabel)}</g>`;
    s = `<g class="vg-slow">${s}`; // lukkes under: rolig, gradvis bevegelse mens man ruller over
  }
  s += `<circle class="vg-dot" cx="${o.cx}" cy="${o.cy}" r="7"/>`
    + label(lx, ly, o.label)
    + (o.note ? note(o.note) : "");
  return o.prevLabel && o.from !== undefined ? `${s}</g>` : s;
}

// SVG-laget som legges oppå filmen, eller tom streng hvis øvelsen ikke har linjer.
export function videoGuideSvg(slug?: string | null): string {
  const g = slug ? GUIDES[slug] : undefined;
  if (!g) return "";
  const groups = g.steps
    .map((st, i) => {
      if (!st.overlay) return "";
      const from = st.t + (i === 0 ? 0.8 : SETTLE);
      const to = g.steps[i + 1]?.t ?? g.duration;
      return `<g class="vg-step" data-from="${from}" data-to="${to}">${overlaySvg(st.overlay)}</g>`;
    })
    .join("");
  return `<svg class="vg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${groups}${g.track ? trackSvg(g.track) : ""}</svg>`;
}

// Startbildet av måleren (pilen på 45°). Skriptet i Layout.astro flytter pil,
// bue og tall etter filmens tid; arc()/pt() finnes i samme form der.
function trackSvg(tr: Track): string {
  const { cx, cy, ref, start } = tr;
  const L = tr.len ?? 270, AR = tr.ar ?? 150;
  const a0 = tr.keys[0][1];
  const [rx, ry] = pt(cx, cy, L, ref);
  const [px, py] = pt(cx, cy, L, start);
  const [qx, qy] = pt(cx, cy, L, tr.abs ? a0 : start);
  const lr = L - (270 - 215) * (L / 270);
  // BBQ: tallet står fast over enden av den hele streken (buen går aldri der).
  const [lx, ly] = tr.abs ? pt(cx, cy, L + 52, tr.lab ?? ref) : pt(cx, cy, lr, (ref + start) / 2);
  const keys = tr.keys.map(([t, a]) => `${t}:${a}`).join(",");
  const first = tr.abs ? `${Math.abs(a0 - start)}°` : "45°";
  return `<g class="vg-track${tr.abs ? " vg-abs" : ""}" data-from="${tr.from}" data-to="${tr.to}" data-cx="${cx}" data-cy="${cy}" data-ref="${ref}" data-start="${start}" data-len="${L}" data-ar="${AR}"${tr.abs ? ' data-abs="1"' : ""} data-keys="${keys}">`
    + `<path class="vg-ln vg-ref" d="M${cx} ${cy} L${f(rx)} ${f(ry)}"/>`
    + `<path class="vg-arc vg-first" d="${tr.abs ? "" : arc(cx, cy, AR, ref, start)}"/>`
    + `<path class="vg-ln vg-origin" d="M${cx} ${cy} L${f(px)} ${f(py)}"/>`
    + `<path class="vg-arc vg-main" d="${tr.abs ? arc(cx, cy, AR, start, a0) : ""}"/>`
    + `<path class="vg-ln vg-pointer" d="M${cx} ${cy} L${f(qx)} ${f(qy)}"/>`
    + `<circle class="vg-dot" cx="${cx}" cy="${cy}" r="7"/>`
    + `<g class="vg-lab vg-tlab" transform="translate(${f(lx)} ${f(ly)})"><rect x="-60" y="-29" width="120" height="58" rx="29"/><text text-anchor="middle" y="12">${first}</text></g>`
    + `</g>`;
}

// Data-attributter til filmrammen: tidspunktene for stegene og hvilken modell
// (om noen) som skal følge filmen. Leses av src/scripts/filmModelSync.ts.
export function videoGuideAttrs(slug?: string | null): string {
  const g = slug ? GUIDES[slug] : undefined;
  if (!g?.model) return "";
  return ` data-model="${g.model}" data-side="${g.side ?? 1}" data-cues="${g.steps.map((st) => st.t).join(",")}" data-degs="${g.steps.map((st) => st.deg ?? "").join("|")}"${g.moves ? ` data-moves="${g.moves.join(",")}"` : ""}${g.seq ? ` data-seq="${g.seq}"` : ""}`;
}

export function hasEarModel(slug?: string | null): boolean {
  return Boolean(slug && GUIDES[slug]?.model);
}
