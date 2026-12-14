// Delt navigasjonsdata for Header.astro (menypanelets fire faner) og
// Footer.astro, slik at lenketekst/URL aldri kommer ut av synk mellom de to.
//
// "Utvalgte former for svimmelhet →" og de publiserte diagnosesidene (utenom
// krystallsyke, som står fast) hentes dynamisk fra Sanity — se
// getNavigationTabs() nederst. navigationTabs under er kun den statiske
// grunnstrukturen/fallback.

import { svimmelhetPreviewClient } from "../lib/svimmelhetPreviewClient";

export const BOOKING_URL =
  "https://psno-patient-platform-fe.svc.pasientsky.no/embedded/planner/booking?serviceProviderId=54907264-049e-11eb-8fc8-26c6f94d64b7";

export type NavItem =
  | {
      kind: "link";
      label: string;
      href: string;
      description?: string;
      enabled?: boolean; // default true — sett false for lenker til sider som ikke finnes ennå
      sub?: boolean; // true = vises innrykket som underpunkt (diagnoser under «Utvalgte former for svimmelhet»)
    }
  | { kind: "divider" };

export interface NavTab {
  label: string;
  items: NavItem[];
}

export const navigationTabs: NavTab[] = [
  {
    // Egen fane for krystallsyke – sidens hovedtema. Undersidene står i
    // leserens rekkefølge (symptomer → behandling); legg nye inn på riktig plass.
    label: "Krystallsyke",
    items: [
      { kind: "link", label: "Om krystallsyke (BPPV) →", href: "/svimmelhet/krystallsyke/" },
      { kind: "link", label: "Symptomer", href: "/svimmelhet/krystallsyke/symptomer/", sub: true },
      { kind: "link", label: "Hva skjer i øret", href: "/svimmelhet/krystallsyke/hva-skjer-i-oret/", sub: true },
      { kind: "link", label: "Buegangene", href: "/svimmelhet/krystallsyke/buegangene/", sub: true },
      { kind: "link", label: "Undersøkelse", href: "/svimmelhet/krystallsyke/undersokelse/", sub: true },
      { kind: "link", label: "Behandling av krystallsyke", href: "/svimmelhet/krystallsyke/behandling/", sub: true },
    ],
  },
  {
    label: "Svimmelhet",
    items: [
      { kind: "link", label: "Utvalgte former for svimmelhet →", href: "/svimmelhet/", enabled: false },
    ],
  },
  {
    label: "Hjelp deg selv",
    items: [
      { kind: "link", label: "Krystallsykehjelpen hjemme", href: "/hjemme/", description: "Veiledet selvhjelp for krystallsyke" },
      // Øvelsesbiblioteket med gruppene som underpunkter. Beskrivelsen under
      // hver gruppe (øvelsesnavnene) fylles inn fra Sanity i
      // getNavigationTabs() — tekstene her er bare reserve hvis Sanity svikter.
      { kind: "link", label: "Øvelsesbibliotek →", href: "/ovelsesbibliotek/" },
      { kind: "link", label: "Bakre buegang", href: "/ovelsesbibliotek/bakre-buegang/", sub: true, description: "Epley-manøver, Semont-manøver" },
      { kind: "link", label: "Horisontal buegang", href: "/ovelsesbibliotek/horisontale-buegang/", sub: true, description: "Barbecue-rull (Lempert), Gufoni-manøver" },
      { kind: "link", label: "Øvre buegang", href: "/ovelsesbibliotek/ovre-buegang/", sub: true, description: "Dyp hodehenging (Yacovino-manøver)" },
      { kind: "link", label: "Vestibulær rehabilitering", href: "/ovelsesbibliotek/vestibular-rehab/", sub: true, description: "Brandt-Daroff-øvelser, Cawthorne-Cooksey balanseprogram, Blikkstabiliseringsøvelser, Visuell tilvenning" },
      { kind: "link", label: "Balansetrening og råd", href: "/ovelsesbibliotek/balanse-rad/", sub: true, description: "Balansetrening stående, Gradvis eksponering, Gode vaner, Fallforebygging" },
    ],
  },
  {
    label: "Få behandling",
    items: [
      { kind: "link", label: "Time på klinikken", href: "/priser/#klinikk", description: "Fetsund, Garderbakken 1" },
      { kind: "link", label: "Videokonsultasjon", href: "/tjenester/videokonsultasjon/", description: "Vurdering og veiledning hjemmefra" },
      { kind: "link", label: "Hjemmebesøk", href: "/tjenester/hjemmebesok/", description: "Ved akutt krystallsyke, kveld og helg" },
    ],
  },
  {
    label: "Om",
    items: [
      { kind: "link", label: "Møt Marie", href: "/mott-marie/" },
      { kind: "link", label: "Om Krystallsykehjelpen", href: "/om-krystallsykehjelpen/" },
      { kind: "link", label: "Kontakt", href: "/kontakt/" },
    ],
  },
];

// Egne sider som står for seg selv i menyen, under de fire fanene (ikke inni
// noen fane). Undersider matcher forelderen: /blogg/* → Artikler.
export const topLevelLinks: { label: string; href: string }[] = [
  { label: "Priser", href: "/priser/" },
  { label: "Finn behandler", href: "/finn-behandler/" },
  { label: "Artikler", href: "/blogg/" },
  { label: "Spørsmål og svar", href: "/faq/" },
];

// Bygger navigasjonsfanene dynamisk: slår på "Utvalgte former for svimmelhet →"
// kun når svimmelhetPage er publisert med visible:true, og setter inn
// publiserte diagnosesider (utenom krystallsyke, som har egen fane) rett
// etter hub-lenken, sortert på order.
// Bruker svimmelhetPreviewClient, så upubliserte utkast også dukker opp i
// menyen lokalt når SANITY_PREVIEW_DRAFTS+SANITY_READ_TOKEN er satt — se
// den filen. En faktisk build ser alltid kun publiserte dokumenter.
export async function getNavigationTabs(): Promise<NavTab[]> {
  const tabs = navigationTabs.map((tab) => ({ ...tab, items: [...tab.items] }));
  await addExerciseNames(tabs);
  const svimmelhetTab = tabs.find((t) => t.label === "Svimmelhet");
  if (!svimmelhetTab) return tabs;

  try {
    const [svimmelhetVisible, extraDiagnoses] = await Promise.all([
      svimmelhetPreviewClient.fetch(`*[_id == "svimmelhetPage" && visible == true][0]._id`),
      svimmelhetPreviewClient.fetch(
        `*[_type == "diagnosisPage" && defined(slug.current) && hasOwnPage != true] | order(order asc){ title, "slug": slug.current }`,
      ),
    ]);

    svimmelhetTab.items = svimmelhetTab.items.map((item) =>
      item.kind === "link" && item.href === "/svimmelhet/" ? { ...item, enabled: Boolean(svimmelhetVisible) } : item,
    );

    const hubIndex = svimmelhetTab.items.findIndex(
      (item) => item.kind === "link" && item.href === "/svimmelhet/",
    );
    const insertAt = hubIndex === -1 ? svimmelhetTab.items.length : hubIndex + 1;
    const newItems: NavItem[] = extraDiagnoses.map((d) => ({
      kind: "link" as const,
      label: d.title,
      href: `/svimmelhet/${d.slug}/`,
      sub: true,
    }));
    svimmelhetTab.items.splice(insertAt, 0, ...newItems);
  } catch (error) {
    console.warn("[navigation] Kunne ikke hente svimmelhet-data fra Sanity:", error);
  }

  return tabs;
}


// Statiske øvelsessider som ikke er Sanity-dokumenter, per gruppe-slug.
const STATIC_EXERCISE_NAMES: Record<string, string[]> = {
  "vestibular-rehab": ["Visuell tilvenning"],
};

// Fyller beskrivelsen under hver øvelsesgruppe i «Hjelp deg selv» med navnene
// på de publiserte øvelsene, så menyen alltid viser hva som finnes. Høyre- og
// venstre-varianter slås sammen til ett navn («Epley-manøver – høyre» →
// «Epley-manøver»). Feiler Sanity, beholdes reservetekstene over.
async function addExerciseNames(tabs: NavTab[]) {
  const tab = tabs.find((t) => t.label === "Hjelp deg selv");
  if (!tab) return;
  try {
    const exercises: { title: string; group: string }[] = await svimmelhetPreviewClient.fetch(
      `*[_type == "exercise" && defined(slug.current)] | order(order asc){
        title, "group": coalesce(category->slug.current, habitueringSeksjon)
      }`,
    );
    const names: Record<string, string[]> = {};
    for (const ex of exercises) {
      if (!ex.group || !ex.title) continue;
      const name = ex.title.replace(/\s+[–-]\s+(høyre|venstre)$/i, "").trim();
      (names[ex.group] ??= []).includes(name) || names[ex.group].push(name);
    }
    for (const [group, extra] of Object.entries(STATIC_EXERCISE_NAMES)) {
      for (const n of extra) (names[group] ??= []).includes(n) || names[group].push(n);
    }
    tab.items = tab.items.map((item) => {
      if (item.kind !== "link" || !item.sub) return item;
      const group = item.href.match(/^\/ovelsesbibliotek\/([^/]+)\/$/)?.[1];
      const list = group ? names[group] : undefined;
      return list?.length ? { ...item, description: list.join(", ") } : item;
    });
  } catch (error) {
    console.warn("[navigation] Kunne ikke hente øvelsesnavn fra Sanity:", error);
  }
}
