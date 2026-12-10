// Lar krystallmodellen ved siden av Epley-filmen følge filmen.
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
    scene.setAttribute("viewBox", "20 35 560 415");
    // Øyet vises slik det ser ut i filmen (sett fra hodeenden, ansiktet opp-ned),
    // så pilene peker mot samme side som i filmen. Dreining 180° endrer ikke
    // retningen på vridningen, bare hvor den vises.
    document.getElementById("em-eye")?.setAttribute("transform", "translate(482 235) rotate(180) scale(1.35)");
    if (degEl) pip.appendChild(degEl);
    pip.appendChild(scene);
  }
  const showPip = (on: boolean) => pip?.classList.toggle("on", on);
  // Modellen legges inni selve filmrammen, så den aldri stikker utenfor kantene.
  // Når filmen byttes (høyre/venstre), flyttes den samme modellen inn i den nye rammen.
  const placePip = () => {
    const wrap = document.querySelector<HTMLElement>(".vcover-wrap[data-model='epley']");
    if (pip && wrap && pip.parentElement !== wrap) wrap.insertBefore(pip, wrap.querySelector(".vcover"));
  };
  placePip();
  let current = -1;
  let side = 0;

  const stepAt = (cues: number[], t: number) => {
    let n = 0;
    cues.forEach((c, i) => { if (t >= c) n = i; });
    return n;
  };

  const sync = (video: HTMLVideoElement) => {
    const wrap = video.closest<HTMLElement>(".vcover-wrap[data-model='epley']");
    if (!wrap) return;
    const sd = Number(wrap.dataset.side) || 1;
    if (sd !== side) {
      side = sd; current = -1; model.side(sd);
      const deg = document.querySelector<HTMLElement>(".em-deg");
      if (deg) deg.hidden = true;
      showPip(false);
    }
    if (!wrap.classList.contains("is-playing")) { showPip(false); return; } // forsidebildet styrer ikke modellen
    const cues = (wrap.dataset.cues ?? "").split(",").map(Number);
    const n = stepAt(cues, video.currentTime);
    // Modellen vises i filmen mens man ligger (steg 2–4), ikke når man sitter.
    showPip(n >= 1 && n <= 3);
    if (n === current) return;
    // Vinkelen for steget vises også ved modellen.
    const deg = document.querySelector<HTMLElement>(".em-deg");
    const text = (wrap.dataset.degs ?? "").split("|")[n] ?? "";
    if (deg) { deg.textContent = text; deg.hidden = !text; }
    if (n === current + 1 && n >= 1) model.go(n - 1);
    else { model.reset(); if (n >= 1) model.go(n - 1); }
    current = n;
  };

  ["timeupdate", "seeked", "play", "loadedmetadata"].forEach((type) => {
    document.addEventListener(type, (event) => {
      if (event.target instanceof HTMLVideoElement) sync(event.target);
    }, true);
  });
  // Ny film (bytte høyre/venstre) skal starte modellen på nytt med riktig side.
  const media = document.querySelectorAll(".film-stack .exv-media, .film-stack .media-main");
  const mo = new MutationObserver(() => {
    placePip();
    const v = document.querySelector<HTMLVideoElement>(".vcover-wrap[data-model='epley'] video");
    if (v) sync(v);
  });
  media.forEach((m) => mo.observe(m, { childList: true }));
}
