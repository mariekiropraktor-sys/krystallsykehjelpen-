// Lar krystallmodellen følge filmen: Epley (bakre buegang) og BBQ-rull
// (horisontal buegang). Det finnes én modell per side; den flyttes inn i den
// filmen som spilles, og bytter type og side etter filmens data-attributter.
// Filmrammen (.vcover-wrap) har data-cues (når hvert steg starter), data-side
// og data-model="epley" — se src/lib/videoGuides.ts. Filmsteg 1 (snu hodet)
// er sittende; steg 2–5 tilsvarer modellens fire steg i Epleys manøver.
import { initEarModel } from "./earModel";

if (document.getElementById("em-root")) {
  const model = initEarModel();
  // Modellen (buegangen og øyet) legges inne i filmen, i det tomme feltet over
  // benken. Teksten om hva som skjer blir stående under/ved siden av filmen.
  const pip = document.querySelector<HTMLElement>(".em-pip");
  const scene = document.getElementById("em-scene");
  const degEl = document.querySelector<HTMLElement>(".em-deg");
  if (pip && scene) {
    // Tettere utsnitt: buegangen og øyet side om side, uten det lille hodeikonet
    // (hodet ser man i filmen).
    // Oppsett etter Maries skisse: buegangen til venstre og øyet til høyre på
    // samme linje, med «Dette skjer i øret» og «Dette skjer i øyet» på én rad over.
    // Merkelappene tegnes i samme SVG, så de alltid står riktig i forhold til tegningen.
    const L = (window as any).__emLayout ?? 1;
    const eyeEl = document.getElementById("em-eye");
    const NS = "http://www.w3.org/2000/svg";
    const pill = (x: number, y: number, text: string) => {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "em-pill");
      const w = text.length * 14 + 40;
      const r = document.createElementNS(NS, "rect");
      Object.entries({ x: x - w / 2, y: y - 24, width: w, height: 48, rx: 24 }).forEach(([k, v]) => r.setAttribute(k, String(v)));
      const t = document.createElementNS(NS, "text");
      Object.entries({ x, y: y + 9, "text-anchor": "middle" }).forEach(([k, v]) => t.setAttribute(k, String(v)));
      t.textContent = text;
      g.append(r, t);
      scene.appendChild(g);
    };
    if (L === 1) {
      // Som Maries Canva-skisse: tittel rett over buegangen, merkelapp rett under øyet.
      scene.setAttribute("viewBox", "-10 -45 740 495");
      eyeEl?.setAttribute("transform", "translate(565 200) scale(1.7)");
      pill(240, -12, "Dette skjer i øret");
      pill(565, 285, "Dette skjer i øyet");
    } else {
      scene.setAttribute("viewBox", "-10 -45 740 495");
      eyeEl?.setAttribute("transform", "translate(565 240) scale(1.7)");
      pill(240, -12, "Dette skjer i øret");
      pill(565, -12, "Dette skjer i øyet");
    }
    if (degEl) pip.appendChild(degEl);
    pip.appendChild(scene);
  }
  const showPip = (on: boolean) => pip?.classList.toggle("on", on);
  // Modellen legges inni selve filmrammen, så den aldri stikker utenfor kantene.
  // Når filmen byttes (høyre/venstre), flyttes den samme modellen inn i den nye rammen.
  const placePip = (wrap?: HTMLElement | null) => {
    wrap = wrap ?? document.querySelector<HTMLElement>(".vcover-wrap[data-model]");
    if (pip && wrap && pip.parentElement !== wrap) wrap.insertBefore(pip, wrap.querySelector(".vcover"));
  };
  placePip();
  let current = -1;
  let side = 0;
  let kind = "";

  const stepAt = (cues: number[], t: number) => {
    let n = 0;
    cues.forEach((c, i) => { if (t >= c) n = i; });
    return n;
  };

  const sync = (video: HTMLVideoElement) => {
    const wrap = video.closest<HTMLElement>(".vcover-wrap[data-model]");
    if (!wrap) return;
    const sd = Number(wrap.dataset.side) || 1;
    const kd = (wrap.dataset.model ?? "epley") + (wrap.dataset.seq ? `:${wrap.dataset.seq}` : "");
    if (wrap.classList.contains("is-playing")) placePip(wrap);
    if (sd !== side || kd !== kind) {
      if (pip?.parentElement !== wrap && !wrap.classList.contains("is-playing")) return; // en annen film på siden eier modellen nå
      side = sd; kind = kd; current = -1; model.kind(kd.split(":")[0], wrap.dataset.seq); model.side(sd);
      const deg = document.querySelector<HTMLElement>(".em-deg");
      if (deg) deg.hidden = true;
      showPip(false);
    }
    if (!wrap.classList.contains("is-playing")) { showPip(false); return; } // forsidebildet styrer ikke modellen
    const cues = (wrap.dataset.cues ?? "").split(",").map(Number);
    const n = stepAt(cues, video.currentTime);
    // Modellen vises i filmen mens man ligger, ikke når man sitter
    // (første og siste steg er sittende/start).
    showPip(n >= 1 && n <= cues.length - 2);
    if (n === current) return;
    // Vinkelen for steget vises også ved modellen.
    const deg = document.querySelector<HTMLElement>(".em-deg");
    const text = (wrap.dataset.degs ?? "").split("|")[n] ?? "";
    if (deg) { deg.textContent = text; deg.hidden = !text; }
    // Pila over øyet peker samme vei som hodet snus i filmen (Maries ønske):
    // steg 2 mot behandlet side, steg 3–4 mot motsatt side.
    // BBQ: først mot syk side, deretter alltid videre mot frisk side.
    if (kd === "hc:gufoni") model.eyeDir(n >= 1 ? -sd : 0); // Gufoni: alltid mot frisk side
    else if (kd.startsWith("hc")) model.eyeDir(n === 1 ? sd : n >= 2 ? -sd : 0);
    else model.eyeDir(n === 1 ? sd : n === 2 || n === 3 ? -sd : 0);
    const moves = (wrap.dataset.moves ?? "").split(",").filter(Boolean).map(Number);
    if (n === current + 1 && n >= 1) model.go(n - 1, moves[n - 1]);
    else { model.reset(); if (n >= 1) model.go(n - 1, moves[n - 1]); }
    current = n;
  };

  ["timeupdate", "seeked", "play", "loadedmetadata"].forEach((type) => {
    document.addEventListener(type, (event) => {
      if (event.target instanceof HTMLVideoElement) sync(event.target);
    }, true);
  });
  // Ny film (bytte høyre/venstre) skal starte modellen på nytt med riktig side.
  const media = document.querySelectorAll(".film-stack .exv-media, .film-stack .media-main");
  const mo = new MutationObserver((records) => {
    // Filmen ble byttet: legg modellen inn i den nye rammen hvis den forsvant med den gamle.
    records.forEach((r) => {
      if (pip && !pip.isConnected) placePip((r.target as HTMLElement).querySelector<HTMLElement>(".vcover-wrap[data-model]"));
    });
    const v = document.querySelector<HTMLVideoElement>(".vcover-wrap.is-playing[data-model] video");
    if (v) sync(v);
  });
  media.forEach((m) => mo.observe(m, { childList: true }));
}
