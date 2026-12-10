// Forsidebilde («cover») for øvelsesfilmer.
//
// Uten eget forsidebilde viste nettleseren et bilde fra starten av filmen,
// der filmen fortsatt toner inn fra hvitt — derfor så det utvasket ut.
// I stedet legger vi et designet kort (logo, øvelsesnavn, side, steg/varighet
// og avspillingsknapp) over filmen. Filmen får kontroller og starter først
// når man trykker. Klikket og tilpasning til filmens format håndteres av et
// lite felles skript i Layout.astro, og stilen ligger i global.css.

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export interface VideoCoverOptions {
  src: string;
  title: string;
  side?: string; // f.eks. «Høyre side»
  meta?: string; // f.eks. «4 steg · ca. 3 min»
  kicker?: string;
  extraClass?: string;
}

export function videoWithCoverHtml(opts: VideoCoverOptions): string {
  const kicker = opts.kicker ?? "Film av øvelsen";
  const label = `Spill av film: ${opts.title}${opts.side ? `, ${opts.side.toLowerCase()}` : ""}`;
  return `<div class="vcover-wrap${opts.extraClass ? ` ${esc(opts.extraClass)}` : ""}">`
    + `<video class="vcover-video" src="${esc(opts.src)}" playsinline preload="metadata"></video>`
    + `<button type="button" class="vcover" aria-label="${esc(label)}">`
    + `<span class="vcover-top"><img class="vcover-logo" src="/logo/krystallsykehjelpen-logo-96.webp" alt="" width="40" height="40" /><span class="vcover-brand">Krystallsykehjelpen</span></span>`
    + `<span class="vcover-mid"><span class="vcover-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span></span>`
    + `<span class="vcover-text"><span class="vcover-kicker">${esc(kicker)}</span><span class="vcover-title">${esc(opts.title)}</span>`
    + (opts.side ? `<span class="vcover-side">${esc(opts.side)}</span>` : "")
    + (opts.meta ? `<span class="vcover-meta">${esc(opts.meta)}</span>` : "")
    + `</span></button></div>`;
}

// «4 steg · ca. 3 min» ut fra feltene som finnes på øvelsen.
export function exerciseMeta(stepCount?: string | number | null, duration?: string | null): string {
  const parts: string[] = [];
  if (stepCount) parts.push(/steg/i.test(String(stepCount)) ? String(stepCount) : `${stepCount} steg`);
  if (duration) parts.push(String(duration));
  return parts.join(" · ");
}
