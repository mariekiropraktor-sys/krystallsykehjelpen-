// Krystallmodellen fra /svimmelhet/krystallsyke/hva-skjer-i-oret/ som HTML,
// til bruk ved siden av Epley-filmen. Hentet fra siden 2026-12-10 med
// id-ene prefikset «em-». Knappene og forstørrelsene er med (skriptet trenger
// dem), men skjules med CSS. Skriptet: src/scripts/earModel.ts. Stil: src/styles/earModel.css.
export const EAR_MODEL_HTML = `<div class="em" id="em-root">  <div class="c">
    <span class="eyebrow">Interaktiv modell</span>
    <h2>Se krystallene bevege seg</h2>
    <p class="narrow">Modellen viser bakre buegang i <span class="lr" data-r="høyre" data-l="venstre">høyre</span> øre, der krystallsyke oftest sitter. Sammenlign et friskt øre med krystallsyke, se hvordan krystallene havner i buegangen, og kjør Epleys manøver for å føre dem hjem igjen.</p>

    <div class="toolbar">
      <div class="tgroup"><span class="tlabel">Øre</span>
        <div class="seg" role="group" aria-label="Velg øre">
          <button type="button" id="em-bNormal" aria-pressed="false">Friskt øre</button>
          <button type="button" id="em-bBppv" aria-pressed="true">Krystallsyke</button>
          <button type="button" id="em-bCupu" aria-pressed="false">Kupulolitiasis</button>
        </div></div>
      <div class="tgroup"><span class="tlabel">Side</span>
        <div class="seg" role="group" aria-label="Velg side">
          <button type="button" id="em-bRight" aria-pressed="true">Høyre øre</button>
          <button type="button" id="em-bLeft" aria-pressed="false">Venstre øre</button>
        </div></div>
    </div>
    <div class="model">
      <div class="stage">
        <svg id="em-scene" viewBox="0 0 572 470" role="img" aria-label="Modell av bakre buegang med ampulle, cupula og utriculus">
          <!-- hodeindikator (nesa peker fremover, mot utriculus) -->
          <g id="em-head" transform="translate(500 56) rotate(0)">
            <circle r="26" fill="var(--sky)" stroke="var(--navy)" stroke-width="2.5"/>
            <path d="M-25 -5 l-10 5 l10 5" fill="var(--sky)" stroke="var(--navy)" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="-12" cy="-8" r="2.8" fill="var(--navy)"/>
            <path d="M8 -4 q6 4 0 10" fill="none" stroke="var(--navy)" stroke-width="2"/>
          </g>
          <text x="500" y="106" text-anchor="middle" class="svgl" id="em-headLab">Sitter</text>
          <!-- øyet: nystagmus styres av krystallenes bevegelse -->
          <defs><clipPath id="em-lid"><path d="M-42 0 Q0 -27 42 0 Q0 27 -42 0 Z"/></clipPath></defs>
          <g id="em-eye" transform="translate(500 180) scale(1.2)">
            <path d="M-42 0 Q0 -27 42 0 Q0 27 -42 0 Z" fill="var(--white)" stroke="var(--navy)" stroke-width="2.5"/>
            <g clip-path="url(#em-lid)"><g id="em-iris2"><circle r="14" fill="var(--accent)"/><g id="em-spokes" stroke="var(--sky)" stroke-width="1.1" stroke-opacity=".75"></g><circle r="5.5" fill="var(--navy)"/><path d="M0 -14 V-6" stroke="var(--white)" stroke-width="3" stroke-linecap="round"/><circle cy="-10.5" r="2.4" fill="var(--white)"/></g></g>
            <g id="em-fastArrow" opacity="0"><path d="M0 -24 V-40 M-5 -34 L0 -41 L5 -34" fill="none" stroke="var(--turkis)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
            <text x="-47" y="4" text-anchor="end" class="svgl" style="font-size:10px">H</text>
            <text x="46" y="4" text-anchor="start" class="svgl" style="font-size:10px">V</text>
            <g id="em-rotArrow" opacity="0"><path d="M30 -16 A34 34 0 0 0 -30 -16 M-30 -16 l1 -9 M-30 -16 l8 -3" fill="none" stroke="var(--navy2)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
          </g>
          <text x="500" y="226" text-anchor="middle" class="svgl">Øyet, sett forfra</text>
          <text x="500" y="242" text-anchor="middle" class="svgs" style="font-size:10.5px;font-weight:500" id="em-eyeLab">Rolig</text>
          <text x="500" y="256" text-anchor="middle" class="svgs" style="font-size:10.5px;font-weight:500" id="em-eyeLab2"></text>

          <g class="svgm">
            <path d="M28 404 v40" stroke="var(--muted)" stroke-width="2"/>
            <path d="M22 438 l6 9 l6 -9" fill="none" stroke="var(--muted)" stroke-width="2"/>
            <text x="40" y="432">Tyngdekraft</text>
          </g>

          <g id="em-canal" transform="translate(240 240) rotate(0)">
            <!-- felles skank, opp mot øvre buegang -->
            <path d="M-90.1 -63.1 L-80 -158" fill="none" stroke="var(--navy)" stroke-width="30" stroke-linecap="round" opacity=".22"/>
            <path d="M-90.1 -63.1 L-80 -158" fill="none" stroke="var(--ivory)" stroke-width="25" stroke-linecap="round" opacity=".55"/>
            <!-- beinkanal med perilymfe -->
            <path class="arc" d="M-90.1 63.1 A110 110 0 1 0 -90.1 -63.1" stroke="var(--navy)" stroke-width="32"/>
            <path class="arc" d="M-90.1 63.1 A110 110 0 1 0 -90.1 -63.1" stroke="var(--ivory)" stroke-width="27"/>
            <!-- hinnegang med endolymfe -->
            <path class="arc" d="M-90.1 63.1 A110 110 0 1 0 -90.1 -63.1 L-106 -40 M-90.1 63.1 L-106 40" stroke="var(--navy2)" stroke-width="14"/>
            <path class="arc" d="M-90.1 63.1 A110 110 0 1 0 -90.1 -63.1 L-106 -40 M-90.1 63.1 L-106 40" stroke="var(--sky)" stroke-width="10"/>
            <g class="flow"><path class="arc" d="M-90.1 63.1 A110 110 0 1 0 -90.1 -63.1" stroke="var(--turkis)" stroke-width="3"/></g>
            <!-- utriculus med macula og otokonier -->
            <ellipse cx="-124" cy="0" rx="36" ry="54" fill="var(--ivory)" stroke="var(--navy)" stroke-width="3"/>
            <ellipse cx="-124" cy="0" rx="28" ry="46" fill="var(--sky)" stroke="var(--navy2)" stroke-width="2"/>
            <path d="M-148 16 Q-130 50 -103 34" fill="none" stroke="var(--navy2)" stroke-width="7" stroke-linecap="round"/>
            <g id="em-oto"></g>
            <!-- ampulle med crista og cupula, ved ampulleenden av buegangen -->
            <g transform="rotate(125) translate(110 0)">
              <ellipse rx="24" ry="27" fill="var(--ivory)" stroke="var(--navy)" stroke-width="3"/>
              <ellipse rx="16" ry="20" fill="var(--sky)" stroke="var(--navy2)" stroke-width="2"/>
              <path d="M17 -9 Q5 0 17 9 Z" fill="var(--navy2)"/>
              <path id="em-cupula" fill="var(--turkis)" fill-opacity=".55" stroke="var(--navy2)" stroke-width="1.5"/>
            </g>
            <path id="em-track" d="M-90.1 63.1 A110 110 0 1 0 -90.1 -63.1 L-106 -40 Q-140 -4 -126 30" fill="none"/>
            <g id="em-crys"></g>
          </g>
          <g id="em-labels" class="svgl"></g>
        </svg>
        <div class="live" aria-live="polite">
          <span class="livelab" id="em-stTitle">Hva skjer når du legger deg ned</span>
          <p id="em-liveTxt">Trykk på en knapp under for å starte.</p>
          <p class="status"><span>Øyet</span> <span id="em-eyeTxt">Rolige. Ingen nystagmus.</span></p>
          <div hidden>
            <ol class="steps" id="em-stepsDH">
            <li data-s="1"><span class="dot"></span><span><b>Hodet endrer stilling.</b> Buegangen snus med hodet.</span></li>
            <li data-s="2"><span class="dot"></span><span><b>Krystallene ruller</b> etter et par sekunder, bort fra ampullen og mot det nye laveste punktet.</span></li>
            <li data-s="3"><span class="dot"></span><span><b>Væsken dras med og bøyer cupula.</b> Sansecellene sender beskjed om at hodet snurrer. Du blir svimmel, og øynene rykker.</span></li>
            <li data-s="4"><span class="dot"></span><span><b>Krystallene ligger stille.</b> Cupula retter seg opp igjen, og svimmelheten gir seg.</span></li>
          </ol>
            <ol class="steps" id="em-stepsEp" hidden>
            <li data-s="1"><span class="dot"></span><span><b>Hodet bakover, vridd mot <span class="lr" data-r="høyre" data-l="venstre">høyre</span>.</b> Krystallene ruller bort fra ampullen.</span></li>
            <li data-s="2"><span class="dot"></span><span><b>Hodet vris over mot <span class="lr" data-r="venstre" data-l="høyre">venstre</span>.</b> Krystallene ruller videre rundt buegangen.</span></li>
            <li data-s="3"><span class="dot"></span><span><b>Rull over på <span class="lr" data-r="venstre" data-l="høyre">venstre</span> side, nesa mot gulvet.</b> Krystallene når felles skank og faller ut i utriculus.</span></li>
            <li data-s="4"><span class="dot"></span><span><b>Sett deg opp.</b> Krystallene ligger i utriculus, der de ikke gir svimmelhet.</span></li>
          </ol>
            <ol class="steps" id="em-stepsN" hidden>
            <li data-s="1"><span class="dot"></span><span><b>Hodet beveger seg.</b> Buegangen følger med.</span></li>
            <li data-s="2"><span class="dot"></span><span><b>Væsken henger litt etter</b> og bøyer cupula kort, bare mens hodet er i bevegelse.</span></li>
            <li data-s="3"><span class="dot"></span><span><b>Øynene holder blikket stødig</b> ved å bevege seg motsatt av hodet. Det er en normal refleks.</span></li>
            <li data-s="4"><span class="dot"></span><span><b>Hodet står stille, cupula retter seg opp.</b> Krystallene ligger fast på macula. Ingen svimmelhet.</span></li>
          </ol>
            <ol class="steps" id="em-stepsC" hidden>
            <li data-s="1"><span class="dot"></span><span><b>Hodet endrer stilling.</b> Buegangen snus med hodet.</span></li>
            <li data-s="2"><span class="dot"></span><span><b>Krystallene sitter fast på cupula</b> og gjør den tung.</span></li>
            <li data-s="3"><span class="dot"></span><span><b>Tyngdekraften bøyer cupula med en gang.</b> Svimmelhet og nystagmus starter uten forsinkelse.</span></li>
            <li data-s="4"><span class="dot"></span><span><b>Det varer så lenge du ligger</b> i samme stilling, og gir seg først når du setter deg opp.</span></li>
          </ol>
            <ol class="steps" id="em-stepsUp" hidden>
              <li data-s="1"><span class="dot"></span><span><b>Du setter deg opp.</b> Buegangen snus tilbake med hodet.</span></li>
              <li data-s="2"><span class="dot"></span><span><b>Krystallene ruller tilbake</b> mot ampullen, nå i motsatt retning.</span></li>
              <li data-s="3"><span class="dot"></span><span><b>Væsken bøyer cupula motsatt vei.</b> Mange kjenner en kortere og svakere svimmelhet, og øynene rykker nedover, vridd mot det andre øret.</span></li>
              <li data-s="4"><span class="dot"></span><span><b>Krystallene ligger igjen nederst ved ampullen.</b> De er klare til å gi svimmelhet neste gang du legger deg ned.</span></li>
            </ol>
            <ol class="steps" id="em-stepsCu" hidden>
              <li data-s="1"><span class="dot"></span><span><b>Du setter deg opp.</b> Buegangen snus tilbake med hodet.</span></li>
              <li data-s="2"><span class="dot"></span><span><b>Tyngdekraften slipper taket i cupula,</b> og den retter seg opp igjen.</span></li>
              <li data-s="3"><span class="dot"></span><span><b>Svimmelheten og nystagmus stopper</b> nesten med en gang. Krystallene sitter fortsatt fast på cupula.</span></li>
            </ol>
            <ol class="steps" id="em-stepsO" hidden>
            <li data-s="1"><span class="dot"></span><span><b>Krystaller løsner fra macula</b> i utriculus, ofte uten kjent årsak.</span></li>
            <li data-s="2"><span class="dot"></span><span><b>Når du ligger, flyter de mot åpningen</b> til felles skank, som da vender nedover.</span></li>
            <li data-s="3"><span class="dot"></span><span><b>De faller inn i bakre buegang</b> og ruller til det laveste punktet. Ampullen kommer de ikke inn i, fordi cupula stenger.</span></li>
            <li data-s="4"><span class="dot"></span><span><b>Når du setter deg opp, ruller de ned mot ampullen.</b> Nå ligger de klare til å gi svimmelhet neste gang du legger deg ned.</span></li>
          </ol>
          </div>
        </div>

        <div class="controls" role="group" aria-label="Velg stilling">
          <button class="chip" id="em-bSit" aria-pressed="true" type="button">Sett deg opp</button>
          <button class="chip" id="em-bLie" aria-pressed="false" type="button">Legg deg ned</button>
          <button class="chip" id="em-bEpley" aria-pressed="false" type="button">Kjør Epleys manøver</button>
          <button class="chip" id="em-bOrigin" aria-pressed="false" type="button" hidden>Se hvordan krystallsyke oppstår</button>
          <button class="chip quiet" id="em-bReset" type="button">Start på nytt</button>
        </div>
        <p class="caption">Forenklet modell av <span class="lr" data-r="høyre" data-l="venstre">høyre</span> øre sett fra siden, ikke i riktig målestokk. H og V ved øyet viser pasientens høyre og venstre side. Stillingene i Epleys manøver er tilnærmet, og animasjonen går raskere enn i virkeligheten.</p>
      </div>
    </div>
    <div class="zooms">
        <div class="panel">
          <h3 class="ph">Inni utriculus</h3>
          <svg viewBox="0 0 260 150" class="zoom uz" id="em-uz" aria-hidden="true">
            <rect x="0" y="0" width="260" height="150" rx="14" fill="var(--sky)"/>
            <g id="em-uzCells"></g>
            <rect x="14" y="78" width="232" height="22" rx="6" fill="var(--turkis)" fill-opacity=".38" stroke="var(--navy2)" stroke-width="1.2"/>
            <g id="em-uzOto"></g>
            <text x="130" y="142" text-anchor="middle" class="svgs">Macula med sanseceller</text>
            <text x="250" y="94" text-anchor="end" class="svgs" style="font-size:10.5px">Geléhinne</text>
            <text x="12" y="22" class="svgs">Otokonier (krystaller)</text>
          </svg>
          <p class="zcap" id="em-uzTxt">Krystallene ligger festet i en geléhinne over sansecellene. Når du heller på hodet, glir hinnen litt, og sansecellene merker det.</p>
        </div>
        <div class="panel">
          <h3 class="ph">Inni ampullen</h3>
          <svg viewBox="0 0 260 150" class="zoom" aria-hidden="true">
            <path d="M0 40 H70 Q130 0 190 40 H260 V110 H190 Q130 150 70 110 H0 Z" fill="var(--sky)" stroke="var(--navy2)" stroke-width="2"/>
            <path d="M88 116 Q130 86 172 116 Z" fill="var(--navy2)"/>
            <g id="em-cilia" stroke="var(--navy)" stroke-width="1.6" stroke-linecap="round"></g>
            <path id="em-zcup" fill="var(--turkis)" fill-opacity=".45" stroke="var(--navy2)" stroke-width="1.5"/>
            <g id="em-zdots"></g>
            <g class="zflow" stroke="var(--turkis)" stroke-width="2.5" fill="none" stroke-linecap="round">
              <path id="em-zarrow" d="M20 75 h36 m-8 -6 l8 6 l-8 6"/>
            </g>
            <text x="6" y="140" class="svgs">← Utriculus</text>
            <text x="254" y="140" text-anchor="end" class="svgs">Buegangen →</text>
            <text x="130" y="134" text-anchor="middle" class="svgs">Crista</text>
            <text x="130" y="26" text-anchor="middle" class="svgs">Cupula</text>
          </svg>
          <p class="zcap" id="em-zTxt">Cupula står rett. Sansecellene sender et jevnt hvilesignal.</p>
        </div>
    </div>
    <details class="legendbox">
      <summary>Delene i modellen</summary>
      <dl class="legend">
          <div><dt>Utriculus</dt><dd>Sekken der krystallene hører hjemme. Her ligger de fast i en geléhinne over sansecellene.</dd></div>
          <div><dt>Macula og otokonier</dt><dd>Sansefeltet i utriculus (mørk stripe) med krystallene oppå. Merker tyngdekraft og når hodet heller.</dd></div>
          <div><dt>Bakre buegang</dt><dd>En ring av bein (lys) med en tynn hinnegang inni (blå), fylt med væske som heter endolymfe.</dd></div>
          <div><dt>Ampulle</dt><dd>Utvidelsen i enden av buegangen, der den går inn i utriculus.</dd></div>
          <div><dt>Crista og cupula</dt><dd>Crista er en liten kam med sanseceller. Over den står cupula, en gelé som stenger buegangen som en svingdør.</dd></div>
          <div><dt>Felles skank</dt><dd>Den andre enden av buegangen, som den deler med øvre buegang. Det er her krystallene går ut ved Epleys manøver.</dd></div>
        </dl>
    </details>
  </div></div>`;
