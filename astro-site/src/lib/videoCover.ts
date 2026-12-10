// Forsidebilde («cover») for øvelsesfilmer — variant A6, valgt av Marie 2026-12-10.
//
// Forsiden er et lyst stillbilde fra selve filmen (filmen vises fra et gitt
// sekund, standard 8 s, der manøveren er godt i gang), med en mørk skygge
// nederst, tittel og info til venstre og avspillingsknappen med logoens
// prikkring nederst til høyre. Slik står bildet av øvelsen fritt.
// Tidligere viste nettleseren første bilde i filmen, midt i en inntoning
// fra hvitt — derfor så det utvasket ut.
// Klikket (start fra 0 s) og tilpasning til filmens format håndteres av et
// lite felles skript i Layout.astro, og stilen ligger i global.css.

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

import { videoGuideSvg, videoGuideAttrs } from "./videoGuides";

// Logoens prikkring: prikkene minker rundt sirkelen, marine → lyseblå → fersken.
const DOT_RING = `<svg class="vcover-ring" viewBox="0 0 150 150" aria-hidden="true"><circle cx="64.2" cy="13.9" r="7.2" fill="#1e4c96"/><circle cx="76.7" cy="13.0" r="7.0" fill="#1e4c96"/><circle cx="89.2" cy="14.6" r="6.8" fill="#1e4c96"/><circle cx="101.0" cy="18.7" r="6.5" fill="#2a63ad"/><circle cx="111.8" cy="25.1" r="6.3" fill="#2a63ad"/><circle cx="121.1" cy="33.5" r="6.1" fill="#2a63ad"/><circle cx="128.5" cy="43.6" r="5.9" fill="#3a7cc2"/><circle cx="133.7" cy="55.0" r="5.6" fill="#3a7cc2"/><circle cx="136.5" cy="67.2" r="5.4" fill="#3a7cc2"/><circle cx="136.8" cy="79.8" r="5.2" fill="#5296d1"/><circle cx="134.6" cy="92.1" r="5.0" fill="#5296d1"/><circle cx="129.9" cy="103.7" r="4.7" fill="#5296d1"/><circle cx="123.0" cy="114.2" r="4.5" fill="#6fb0dd"/><circle cx="114.2" cy="123.0" r="4.3" fill="#6fb0dd"/><circle cx="103.7" cy="129.9" r="4.1" fill="#8cc6e6"/><circle cx="92.1" cy="134.6" r="3.8" fill="#8cc6e6"/><circle cx="79.8" cy="136.8" r="3.6" fill="#8cc6e6"/><circle cx="67.2" cy="136.5" r="3.4" fill="#a9d6ec"/><circle cx="55.0" cy="133.7" r="3.2" fill="#a9d6ec"/><circle cx="43.6" cy="128.5" r="2.9" fill="#a9d6ec"/><circle cx="33.5" cy="121.1" r="2.7" fill="#e9c9b0"/><circle cx="25.1" cy="111.8" r="2.5" fill="#e9c9b0"/><circle cx="18.7" cy="101.0" r="2.3" fill="#e9c9b0"/><circle cx="14.6" cy="89.2" r="2.0" fill="#f0d6c0"/><circle cx="13.0" cy="76.7" r="1.8" fill="#f0d6c0"/><circle cx="13.9" cy="64.2" r="1.6" fill="#f0d6c0"/></svg>`;

// Forsidebilde-sekund per øvelse (slug), valgt av Marie ut fra filmene.
// Brukes når feltet «Forsidebilde fra filmen (sekund)» i Sanity er tomt.
// Feltet kan overstyre dette når Studio er deployet med det nye feltet.
const POSTER_TIMES: Record<string, number> = {
  "barbecue-rull-hoyre": 3, // hodet 90° mot høyre
  "barbecue-rull-venstre": 3, // hodet 90° mot venstre
};

export function posterTimeFor(slug?: string | null, fromSanity?: number | null): number | undefined {
  if (typeof fromSanity === "number" && fromSanity >= 0) return fromSanity;
  return slug ? POSTER_TIMES[slug] : undefined;
}

export interface VideoCoverOptions {
  src: string;
  slug?: string | null; // øvelsens slug — gir vinkellinjer hvis øvelsen har det (videoGuides.ts)
  title: string;
  side?: string; // f.eks. «Høyre side»
  meta?: string; // f.eks. «5 steg · ca. 1 min»
  kicker?: string;
  posterTime?: number; // sekundet i filmen som vises som forsidebilde
  extraClass?: string;
}

export function videoWithCoverHtml(opts: VideoCoverOptions): string {
  const kicker = opts.kicker ?? "Film av øvelsen";
  const posterTime = opts.posterTime ?? 8;
  const label = `Spill av film: ${opts.title}${opts.side ? `, ${opts.side.toLowerCase()}` : ""}`;
  const info = [opts.side, opts.meta].filter(Boolean).join(" · ");
  return `<div class="vcover-wrap${opts.extraClass ? ` ${esc(opts.extraClass)}` : ""}"${videoGuideAttrs(opts.slug)}>`
    + `<video class="vcover-video" src="${esc(opts.src)}#t=${posterTime}" playsinline preload="metadata"></video>`
    + videoGuideSvg(opts.slug)
    + `<button type="button" class="vcover" aria-label="${esc(label)}">`
    + `<span class="vcover-shade" aria-hidden="true"></span>`
    + `<span class="vcover-bottom">`
    + `<span class="vcover-text"><span class="vcover-brand">Krystallsykehjelpen</span><span class="vcover-kicker">${esc(kicker)}</span><span class="vcover-title">${esc(opts.title)}</span>`
    + (info ? `<span class="vcover-meta">${esc(info)}</span>` : "")
    + `</span>`
    + `<span class="vcover-btn" aria-hidden="true">${DOT_RING}<span class="vcover-play"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span></span>`
    + `</span></button></div>`;
}

// «4 steg · 3 min» ut fra feltene som finnes på øvelsen.
export function exerciseMeta(stepCount?: string | number | null, duration?: string | null): string {
  const parts: string[] = [];
  // «6» → «6 steg», men «6 trinn» / «5 sett» beholdes som de er.
  if (stepCount) parts.push(/^\d+$/.test(String(stepCount).trim()) ? `${stepCount} steg` : String(stepCount));
  // «Ca. 6 minutter» → «ca. 6 min», så linjen holder seg kort.
  if (duration) parts.push(String(duration).replace(/^Ca\./, "ca.").replace(/\s*minutt(er)?\b/i, " min"));
  return parts.join(" · ");
}
