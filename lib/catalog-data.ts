// Startcatalogus (seed) en vaste content. ALLE PRIJZEN ZIJN DEMOPRIJZEN.
// In de database aanpasbaar via /admin; dit bestand wordt alleen gebruikt bij een lege database.
import type { Material, Shape, Texture } from "./types";

export const COLLECTIONS = [
  { slug: "wonen", name: "Wonen", intro: "Persoonlijke accenten voor je huis, van voordeur tot woonkamer." },
  { slug: "keuken-tafelen", name: "Keuken & tafelen", intro: "Planken en onderzetters waar je graag aan tafel voor gaat zitten." },
  { slug: "bruiloft-events", name: "Bruiloft & events", intro: "Details die jullie dag net even persoonlijker maken." },
  { slug: "persoonlijke-cadeaus", name: "Persoonlijke cadeaus", intro: "Kleine cadeaus met een groot verhaal." },
  { slug: "baby-gezin", name: "Baby & gezin", intro: "Voor nieuwe namen, eerste mijlpalen en het hele gezin." },
  { slug: "huisdieren", name: "Huisdieren", intro: "Omdat zij er ook gewoon bij horen." },
  { slug: "seizoenen", name: "Seizoenen", intro: "Kerst, Valentijn en de momenten daartussen." },
  { slug: "zakelijk", name: "Zakelijk", intro: "Relatiegeschenken, bordjes en awards met jullie eigen stijl." },
] as const;

export const OCCASIONS = [
  { slug: "verjaardag", name: "Verjaardag", title: "Gepersonaliseerde verjaardagscadeaus", intro: "Een cadeau met hun naam erop vergeten ze niet snel." },
  { slug: "bruiloft", name: "Bruiloft", title: "Persoonlijke bruiloftsdecoratie en cadeaus", intro: "Van welkomstbord tot ringdoosje: details die bij jullie verhaal passen." },
  { slug: "geboorte", name: "Geboorte", title: "Geboortecadeaus met naam", intro: "Leg de eerste naam, datum en gewicht vast in iets dat blijft." },
  { slug: "housewarming", name: "Housewarming", title: "Housewarming cadeaus met naam", intro: "Voor een nieuw adres dat meteen als thuis voelt." },
  { slug: "jubileum", name: "Jubileum", title: "Jubileumcadeaus", intro: "Jaren samen of jaren in dienst, persoonlijk gevierd." },
  { slug: "kerst", name: "Kerst", title: "Persoonlijke kerstcadeaus en -hangers", intro: "Een kersthanger met naam wordt elk jaar weer even bijzonder." },
  { slug: "valentijn", name: "Valentijn", title: "Valentijnscadeaus met naam", intro: "Klein gebaar, persoonlijk gemaakt." },
  { slug: "moederdag", name: "Moederdag", title: "Moederdagcadeaus met naam", intro: "Voor de persoon die alles onthoudt." },
  { slug: "vaderdag", name: "Vaderdag", title: "Vaderdagcadeaus met naam", intro: "Iets wat hij echt gaat gebruiken." },
  { slug: "zakelijk", name: "Zakelijk", title: "Unieke relatiegeschenken", intro: "Relatiegeschenken die niet in een la verdwijnen." },
] as const;

export const RECIPIENTS = [
  { slug: "partner", name: "Partner" },
  { slug: "ouders", name: "(Groot)ouders" },
  { slug: "baby", name: "Baby & kind" },
  { slug: "vriend", name: "Vriend(in)" },
  { slug: "gezin", name: "Het hele gezin" },
  { slug: "huisdier", name: "Huisdier" },
  { slug: "collega", name: "Collega of klant" },
  { slug: "zelf", name: "Mezelf" },
] as const;

export const STYLES = [
  { slug: "minimalistisch", name: "Minimalistisch" },
  { slug: "klassiek", name: "Klassiek" },
  { slug: "natuurlijk", name: "Natuurlijk" },
  { slug: "speels", name: "Speels" },
] as const;

/** SEO-landingspagina's rond zoekintenties. Filter = shop-queryparameters. */
export const LANDINGS = [
  { slug: "gepersonaliseerde-cadeaus", title: "Gepersonaliseerde cadeaus", h1: "Gepersonaliseerde cadeaus", intro: "Een naam, een datum of een zin die alleen jullie begrijpen. Kies een product en maak het in een paar minuten helemaal van hen.", filter: {} },
  { slug: "houten-cadeaus-met-naam", title: "Houten cadeaus met naam", h1: "Houten cadeaus met naam", intro: "Warm hout, jouw tekst. Van sleutelhanger tot familiebord.", filter: { materiaal: "eiken" } },
  { slug: "gegraveerde-borrelplank", title: "Gegraveerde borrelplank met naam", h1: "Gegraveerde borrelplanken", intro: "Een borrelplank met naam of datum maakt van elke borrel een klein feestje.", filter: { type: "plank" } },
  { slug: "unieke-relatiegeschenken", title: "Unieke relatiegeschenken met logo", h1: "Unieke relatiegeschenken", intro: "Met jullie logo of de naam van de ontvanger. Ook in kleine series, met staffelkorting.", filter: { collectie: "zakelijk" } },
  { slug: "persoonlijke-bruiloftsdecoratie", title: "Persoonlijke bruiloftsdecoratie", h1: "Persoonlijke bruiloftsdecoratie", intro: "Welkomstborden, tafelnamen en tafelnummers in jullie eigen stijl.", filter: { gelegenheid: "bruiloft" } },
] as const;

export interface SeedMaterial extends Omit<Material, "id"> { surchargeNote?: string }

export const SEED_MATERIALS: SeedMaterial[] = [
  { slug: "eiken", name: "Massief eiken", texture: "wood", colorHex: "#C9A57A", engraveHex: "#3B2616", thicknessMm: 18, canCut: false, approved: true, description: "Stevig, warm en met een levendige nerf. Elk stuk is net anders.", care: "Afnemen met een vochtige doek. Af en toe behandelen met houtolie." },
  { slug: "walnoot", name: "Walnoot", texture: "wood", colorHex: "#7A5638", engraveHex: "#24160D", thicknessMm: 18, canCut: false, approved: true, description: "Diep, chocoladebruin hout met een rijke uitstraling.", care: "Afnemen met een vochtige doek. Niet in de vaatwasser." },
  { slug: "berken-multiplex", name: "Berken multiplex", texture: "plywood", colorHex: "#E3CBA3", engraveHex: "#5A3A1F", thicknessMm: 4, canCut: true, approved: true, description: "Licht, strak en veelzijdig. Mooi voor wanddecoratie en bordjes.", care: "Droog afstoffen. Niet geschikt voor buiten." },
  { slug: "bamboe", name: "Bamboe", texture: "bamboo", colorHex: "#DCBB84", engraveHex: "#4A2E14", thicknessMm: 12, canCut: false, approved: true, description: "Licht en stevig, met een fijne lijnstructuur.", care: "Met de hand afwassen en goed laten drogen." },
  { slug: "leisteen", name: "Leisteen", texture: "slate", colorHex: "#3B3E41", engraveHex: "#CDCFD0", thicknessMm: 5, canCut: false, approved: true, description: "Natuursteen met een stoere, matte uitstraling. Gravure wordt lichtgrijs.", care: "Afnemen met een vochtige doek." },
  { slug: "kurk", name: "Kurk", texture: "cork", colorHex: "#BC8D5C", engraveHex: "#4A2C17", thicknessMm: 4, canCut: true, approved: true, description: "Zacht, licht en natuurlijk.", care: "Droog afnemen." },
  { slug: "leer-cognac", name: "Leer cognac", texture: "leather", colorHex: "#8A5230", engraveHex: "#3A1E0E", thicknessMm: 1.6, canCut: true, approved: true, description: "Soepel leer dat mooier wordt met de tijd.", care: "Af en toe behandelen met lederbalsem." },
  { slug: "acryl-zwart", name: "Mat zwart acryl", texture: "acrylic", colorHex: "#1F2022", engraveHex: "#D8D8D4", thicknessMm: 3, canCut: true, approved: true, description: "Strak en grafisch. Gravure wordt zacht lichtgrijs.", care: "Afnemen met een zachte, vochtige doek. Geen schuurmiddelen." },
  { slug: "aluminium-antraciet", name: "Geanodiseerd aluminium", texture: "metal", colorHex: "#2E3035", engraveHex: "#E9E9E6", thicknessMm: 1, canCut: false, approved: true, description: "Licht, krasbestendig en strak. Gravure wordt helder zilver.", care: "Afnemen met een zachte doek." },
  { slug: "mdf-naturel", name: "MDF naturel", texture: "mdf", colorHex: "#A98259", engraveHex: "#3E2614", thicknessMm: 3, canCut: true, approved: true, description: "Egaal en betaalbaar. Ideaal voor tafeldecoratie en grotere aantallen.", care: "Droog houden en afstoffen." },
];

interface SeedProduct {
  slug: string;
  name: string;
  short: string;
  description: string;
  collection: string;
  productType: string;
  occasions: string[];
  recipients: string[];
  styles: string[];
  shape: Shape;
  basePriceCents: number;
  personalizable?: boolean;
  productionDays: number;
  maxChars: number;
  maxElements?: number;
  care?: string;
  restrictions?: string;
  requiresFoodContact?: boolean;
  requiresChildSafety?: boolean;
  weightGrams: number;
  sampleText: string;
  sampleSubText?: string;
  featured?: boolean;
  sizes: { label: string; w: number; h: number; ew: number; eh: number; delta?: number }[];
  materials: [string, number][];
}

export const SEED_PRODUCTS: SeedProduct[] = [
  // Wonen
  { slug: "houten-naambord-voordeur", name: "Naambord voor de voordeur", short: "Jullie naam, het eerste wat gasten zien.", description: "Een tijdloos naambord dat jullie huis direct persoonlijk maakt. Kies je hout, typ jullie naam en zie meteen hoe het wordt.", collection: "wonen", productType: "bord", occasions: ["housewarming", "bruiloft"], recipients: ["gezin", "partner", "ouders"], styles: ["minimalistisch", "natuurlijk"], shape: "rounded", basePriceCents: 4495, productionDays: 4, maxChars: 40, weightGrams: 900, sampleText: "Familie Jansen", sampleSubText: "WELKOM", featured: true, restrictions: "Voor overdekt gebruik buiten of binnen. Niet in direct regenwater.", sizes: [{ label: "30 × 12 cm", w: 300, h: 120, ew: 270, eh: 95 }, { label: "40 × 15 cm", w: 400, h: 150, ew: 370, eh: 120, delta: 1500 }], materials: [["eiken", 0], ["walnoot", 800], ["leisteen", 0]] },
  { slug: "huisnummerbord", name: "Huisnummerbord", short: "Je huisnummer met straatnaam, strak vormgegeven.", description: "Een huisnummer dat bij je huis past. Met of zonder straatnaam.", collection: "wonen", productType: "bord", occasions: ["housewarming"], recipients: ["gezin", "zelf"], styles: ["minimalistisch"], shape: "rounded", basePriceCents: 3495, productionDays: 4, maxChars: 30, weightGrams: 700, sampleText: "12", sampleSubText: "LINDELAAN", sizes: [{ label: "20 × 20 cm", w: 200, h: 200, ew: 170, eh: 170 }], materials: [["leisteen", 0], ["eiken", 500], ["aluminium-antraciet", 1000]] },
  { slug: "wanddecoratie-quote", name: "Wanddecoratie met eigen quote", short: "Jullie eigen zin, mooi aan de muur.", description: "Een lijfspreuk, songtekst of iets wat alleen jullie begrijpen. Strak gegraveerd op licht hout.", collection: "wonen", productType: "wanddecoratie", occasions: ["housewarming", "bruiloft", "jubileum"], recipients: ["partner", "gezin", "zelf"], styles: ["minimalistisch", "klassiek"], shape: "rect", basePriceCents: 4995, productionDays: 5, maxChars: 80, weightGrams: 800, sampleText: "Thuis is", sampleSubText: "WAAR ONS VERHAAL BEGINT", featured: true, sizes: [{ label: "30 × 21 cm", w: 300, h: 210, ew: 260, eh: 170 }, { label: "40 × 30 cm", w: 400, h: 300, ew: 360, eh: 260, delta: 2000 }], materials: [["berken-multiplex", 0], ["eiken", 2000]] },
  { slug: "geometrische-wandkunst", name: "Geometrische wandkunst", short: "Grafische vorm, persoonlijke boodschap.", description: "Een zeshoekig wandobject met jullie naam of jaartal. Mooi los of in een groepje.", collection: "wonen", productType: "wanddecoratie", occasions: ["housewarming"], recipients: ["gezin", "zelf"], styles: ["minimalistisch", "speels"], shape: "hexagon", basePriceCents: 3495, productionDays: 5, maxChars: 30, weightGrams: 400, sampleText: "Ons nest", sampleSubText: "EST. 2026", sizes: [{ label: "30 × 26 cm", w: 300, h: 260, ew: 190, eh: 170 }], materials: [["berken-multiplex", 0], ["mdf-naturel", -500]] },
  { slug: "fotogravure-hout", name: "Fotogravure op hout", short: "Je favoriete foto, voor altijd in hout.", description: "Upload een foto en wij maken er een warme houten herinnering van. De preview laat zien hoe je foto wordt.", collection: "wonen", productType: "fotoproduct", occasions: ["verjaardag", "moederdag", "vaderdag", "jubileum"], recipients: ["ouders", "partner", "vriend"], styles: ["natuurlijk", "klassiek"], shape: "rect", basePriceCents: 3995, productionDays: 5, maxChars: 30, weightGrams: 500, sampleText: "Zomer '26", featured: true, sizes: [{ label: "20 × 15 cm", w: 200, h: 150, ew: 184, eh: 134 }, { label: "30 × 21 cm", w: 300, h: 210, ew: 280, eh: 190, delta: 1500 }], materials: [["berken-multiplex", 0], ["eiken", 1500]] },
  // Keuken & tafelen
  { slug: "serveerplank-met-naam", name: "Serveerplank met naam", short: "Voor wie graag uitpakt aan tafel.", description: "Een stevige plank met greep, gegraveerd met naam, datum of een tekst. Klaar om op tafel te zetten.", collection: "keuken-tafelen", productType: "plank", occasions: ["housewarming", "bruiloft", "vaderdag", "moederdag"], recipients: ["partner", "ouders", "gezin"], styles: ["natuurlijk", "klassiek"], shape: "board", basePriceCents: 4995, productionDays: 4, maxChars: 40, requiresFoodContact: true, weightGrams: 1300, sampleText: "Bon appétit", sampleSubText: "FAMILIE DE VRIES", featured: true, care: "Met de hand afwassen, niet in de vaatwasser. Regelmatig invetten met spijsolie.", sizes: [{ label: "22 × 36 cm", w: 220, h: 360, ew: 170, eh: 220 }], materials: [["eiken", 0], ["walnoot", 1000], ["bamboe", -1000]] },
  { slug: "gegraveerde-borrelplank", name: "Borrelplank met naam", short: "Elke borrel een beetje feestelijker.", description: "Een royale borrelplank met jullie naam of een datum. Het cadeau dat bij elke borrel terugkomt.", collection: "keuken-tafelen", productType: "plank", occasions: ["housewarming", "bruiloft", "jubileum", "vaderdag", "zakelijk"], recipients: ["partner", "vriend", "ouders", "collega"], styles: ["natuurlijk", "minimalistisch"], shape: "rounded", basePriceCents: 5995, productionDays: 4, maxChars: 40, requiresFoodContact: true, weightGrams: 1600, sampleText: "Proost!", sampleSubText: "SANNE & JORIS · 2026", featured: true, care: "Met de hand afwassen, niet in de vaatwasser. Regelmatig invetten met spijsolie.", sizes: [{ label: "42 × 22 cm", w: 420, h: 220, ew: 340, eh: 150 }], materials: [["eiken", 0], ["walnoot", 1200]] },
  { slug: "snijplank-bamboe", name: "Snijplank met tekst", short: "Licht, stevig en persoonlijk.", description: "Een lichte bamboe snijplank met jouw tekst in een hoek of in het midden.", collection: "keuken-tafelen", productType: "plank", occasions: ["housewarming", "moederdag", "verjaardag"], recipients: ["vriend", "ouders", "zelf"], styles: ["natuurlijk", "speels"], shape: "rounded", basePriceCents: 2995, productionDays: 3, maxChars: 30, requiresFoodContact: true, weightGrams: 700, sampleText: "Kookt met liefde", care: "Met de hand afwassen en goed laten drogen.", sizes: [{ label: "30 × 20 cm", w: 300, h: 200, ew: 240, eh: 150 }], materials: [["bamboe", 0]] },
  { slug: "leisteen-onderzetters", name: "Leisteen onderzetters (set van 4)", short: "Stoer, strak en met jullie initialen.", description: "Vier ronde onderzetters van natuursteen. Gravure in zacht lichtgrijs, met viltjes aan de onderkant.", collection: "keuken-tafelen", productType: "onderzetter", occasions: ["housewarming", "bruiloft", "vaderdag"], recipients: ["partner", "vriend", "collega"], styles: ["minimalistisch"], shape: "circle", basePriceCents: 2995, productionDays: 3, maxChars: 20, weightGrams: 600, sampleText: "S & J", sampleSubText: "THUIS", sizes: [{ label: "Ø 10 cm", w: 100, h: 100, ew: 66, eh: 66 }], materials: [["leisteen", 0]] },
  { slug: "kurk-onderzetters", name: "Kurken onderzetters (set van 6)", short: "Licht en zacht, met een persoonlijk detail.", description: "Zes onderzetters van kurk, allemaal met hetzelfde ontwerp.", collection: "keuken-tafelen", productType: "onderzetter", occasions: ["housewarming", "verjaardag"], recipients: ["vriend", "gezin"], styles: ["natuurlijk", "speels"], shape: "circle", basePriceCents: 1995, productionDays: 3, maxChars: 20, weightGrams: 150, sampleText: "Cheers", sizes: [{ label: "Ø 9,5 cm", w: 95, h: 95, ew: 62, eh: 62 }], materials: [["kurk", 0]] },
  { slug: "receptgravure", name: "Receptgravure", short: "Oma's recept, voor altijd bewaard.", description: "Leg een familierecept vast in hout. Een herinnering die gewoon in de keuken hoort.", collection: "keuken-tafelen", productType: "wanddecoratie", occasions: ["moederdag", "verjaardag", "jubileum"], recipients: ["ouders", "gezin"], styles: ["klassiek", "natuurlijk"], shape: "rect", basePriceCents: 3995, productionDays: 5, maxChars: 200, maxElements: 12, weightGrams: 600, sampleText: "Oma's appeltaart", sampleSubText: "SINDS 1968", sizes: [{ label: "30 × 21 cm", w: 300, h: 210, ew: 260, eh: 170 }], materials: [["berken-multiplex", 0], ["eiken", 1800]] },
  // Bruiloft & events
  { slug: "welkomstbord-bruiloft", name: "Welkomstbord bruiloft", short: "Het eerste wat jullie gasten zien.", description: "Een groot, elegant welkomstbord met jullie namen en datum. Na de bruiloft een mooie herinnering thuis.", collection: "bruiloft-events", productType: "bord", occasions: ["bruiloft"], recipients: ["partner"], styles: ["klassiek", "minimalistisch"], shape: "arch", basePriceCents: 6995, productionDays: 7, maxChars: 60, weightGrams: 1200, sampleText: "Welkom", sampleSubText: "SANNE & JORIS", featured: true, sizes: [{ label: "30 × 42 cm", w: 300, h: 420, ew: 240, eh: 230 }], materials: [["berken-multiplex", 0], ["acryl-zwart", 1500]] },
  { slug: "tafelnamen", name: "Tafelnaamkaartjes (per stuk)", short: "Ieder z'n plek, mooi gemarkeerd.", description: "Tafelnaamkaartjes die gasten graag mee naar huis nemen. Bestel er meerdere; namen kun je per kaartje aanpassen in de winkelwagen.", collection: "bruiloft-events", productType: "tafeldecoratie", occasions: ["bruiloft", "jubileum", "zakelijk"], recipients: ["partner"], styles: ["minimalistisch", "klassiek"], shape: "rounded", basePriceCents: 395, productionDays: 5, maxChars: 24, weightGrams: 20, sampleText: "Emma", sizes: [{ label: "9 × 4 cm", w: 90, h: 40, ew: 80, eh: 30 }], materials: [["berken-multiplex", 0], ["leisteen", 200], ["acryl-zwart", 100]] },
  { slug: "tafelnummer", name: "Tafelnummer", short: "Duidelijk, stijlvol en herbruikbaar.", description: "Een tafelnummer in boogvorm, staand op tafel.", collection: "bruiloft-events", productType: "tafeldecoratie", occasions: ["bruiloft", "zakelijk"], recipients: ["partner", "collega"], styles: ["minimalistisch", "klassiek"], shape: "arch", basePriceCents: 795, productionDays: 5, maxChars: 20, weightGrams: 80, sampleText: "7", sampleSubText: "TAFEL", sizes: [{ label: "12 × 18 cm", w: 120, h: 180, ew: 90, eh: 110 }], materials: [["berken-multiplex", 0], ["eiken", 600], ["acryl-zwart", 200]] },
  { slug: "ringdoosje", name: "Ringdoosje met namen", short: "Voor het mooiste moment van de dag.", description: "Een houten ringdoosje met jullie namen en trouwdatum op de deksel.", collection: "bruiloft-events", productType: "doos", occasions: ["bruiloft", "valentijn"], recipients: ["partner"], styles: ["klassiek", "natuurlijk"], shape: "rounded", basePriceCents: 3495, productionDays: 6, maxChars: 30, weightGrams: 200, sampleText: "S & J", sampleSubText: "12.06.2026", sizes: [{ label: "9 × 9 cm", w: 90, h: 90, ew: 70, eh: 70 }], materials: [["walnoot", 0], ["eiken", 0]] },
  // Persoonlijke cadeaus
  { slug: "sleutelhanger-met-naam", name: "Sleutelhanger met naam", short: "Klein cadeau, elke dag in de hand.", description: "Een sleutelhanger met naam, initialen of een kort berichtje.", collection: "persoonlijke-cadeaus", productType: "accessoire", occasions: ["verjaardag", "valentijn", "vaderdag", "moederdag"], recipients: ["partner", "vriend", "ouders", "zelf"], styles: ["minimalistisch", "speels"], shape: "tag", basePriceCents: 1295, productionDays: 3, maxChars: 16, weightGrams: 20, sampleText: "Max", featured: true, sizes: [{ label: "4 × 7 cm", w: 40, h: 70, ew: 32, eh: 40 }], materials: [["leer-cognac", 0], ["eiken", 0], ["aluminium-antraciet", 300]] },
  { slug: "boekenlegger-leer", name: "Leren boekenlegger", short: "Voor wie altijd een boek bij zich heeft.", description: "Een soepele leren boekenlegger met naam of een korte quote.", collection: "persoonlijke-cadeaus", productType: "accessoire", occasions: ["verjaardag", "moederdag"], recipients: ["vriend", "ouders", "zelf"], styles: ["klassiek", "minimalistisch"], shape: "tag", basePriceCents: 1495, productionDays: 3, maxChars: 20, weightGrams: 15, sampleText: "Lara", sizes: [{ label: "5 × 16 cm", w: 50, h: 160, ew: 40, eh: 110 }], materials: [["leer-cognac", 0]] },
  { slug: "herinneringsdoos", name: "Herinneringsdoos", short: "Een plek voor alles wat je wilt bewaren.", description: "Een houten doos met gegraveerde deksel voor kaartjes, foto's en kleine schatten.", collection: "persoonlijke-cadeaus", productType: "doos", occasions: ["geboorte", "bruiloft", "jubileum"], recipients: ["baby", "partner", "gezin"], styles: ["klassiek", "natuurlijk"], shape: "rounded", basePriceCents: 5995, productionDays: 6, maxChars: 40, weightGrams: 1100, sampleText: "Onze herinneringen", sizes: [{ label: "30 × 20 cm", w: 300, h: 200, ew: 250, eh: 150 }], materials: [["eiken", 0], ["walnoot", 1200]] },
  { slug: "houten-ansichtkaart", name: "Houten ansichtkaart", short: "Een kaart die ze niet weggooien.", description: "Een dunne houten kaart met jouw boodschap. Past in een normale envelop van A6-formaat.", collection: "persoonlijke-cadeaus", productType: "kaart", occasions: ["verjaardag", "valentijn", "moederdag", "vaderdag", "kerst"], recipients: ["vriend", "partner", "ouders"], styles: ["speels", "natuurlijk"], shape: "rounded", basePriceCents: 995, productionDays: 3, maxChars: 60, weightGrams: 30, sampleText: "Fijne dag!", sampleSubText: "LIEFS, MARIEKE", sizes: [{ label: "A6 · 14,8 × 10,5 cm", w: 148, h: 105, ew: 130, eh: 88 }], materials: [["berken-multiplex", 0]] },
  // Baby & gezin
  { slug: "geboortebord", name: "Geboortebord", short: "Naam, datum en gewicht, voor altijd vastgelegd.", description: "Een geboortebord dat eerst aan de deur hangt en daarna in de kinderkamer. Decoratief, geen speelgoed.", collection: "baby-gezin", productType: "bord", occasions: ["geboorte"], recipients: ["baby", "gezin"], styles: ["speels", "natuurlijk", "minimalistisch"], shape: "rounded", basePriceCents: 3995, productionDays: 4, maxChars: 50, weightGrams: 500, sampleText: "Noor", sampleSubText: "03.11.2026 · 3240 GRAM", featured: true, restrictions: "Decoratie, geen speelgoed. Buiten bereik van jonge kinderen ophangen.", sizes: [{ label: "25 × 18 cm", w: 250, h: 180, ew: 220, eh: 140 }], materials: [["berken-multiplex", 0], ["eiken", 1500]] },
  { slug: "deurbordje-kinderkamer", name: "Deurbordje kinderkamer", short: "Een eigen naam op de eigen deur.", description: "Een vrolijk huisvormig bordje voor de kinderkamer. Decoratief, geen speelgoed.", collection: "baby-gezin", productType: "bord", occasions: ["geboorte", "verjaardag"], recipients: ["baby"], styles: ["speels"], shape: "house", basePriceCents: 2495, productionDays: 4, maxChars: 20, weightGrams: 200, sampleText: "Noor", restrictions: "Decoratie, geen speelgoed.", sizes: [{ label: "16 × 18 cm", w: 160, h: 180, ew: 130, eh: 90 }], materials: [["berken-multiplex", 0]] },
  { slug: "familiebord", name: "Familiebord", short: "Alle namen samen op één bord.", description: "Een bord met de namen van het hele gezin, het jaartal of jullie eigen huisregel.", collection: "baby-gezin", productType: "bord", occasions: ["housewarming", "moederdag", "vaderdag", "jubileum"], recipients: ["gezin", "ouders"], styles: ["natuurlijk", "klassiek"], shape: "rect", basePriceCents: 5495, productionDays: 5, maxChars: 80, weightGrams: 1000, sampleText: "Familie de Vries", sampleSubText: "SINDS 2012", sizes: [{ label: "40 × 20 cm", w: 400, h: 200, ew: 360, eh: 160 }], materials: [["eiken", 0], ["walnoot", 1200], ["berken-multiplex", -1500]] },
  // Huisdieren
  { slug: "huisdierpenning", name: "Huisdierpenning", short: "Naam en telefoonnummer, altijd bij de hand.", description: "Een lichte, krasbestendige penning voor aan de halsband.", collection: "huisdieren", productType: "accessoire", occasions: ["verjaardag"], recipients: ["huisdier"], styles: ["minimalistisch", "speels"], shape: "circle", basePriceCents: 1495, productionDays: 3, maxChars: 28, weightGrams: 10, sampleText: "Bobbie", sampleSubText: "BEL MIJ", sizes: [{ label: "Ø 3 cm", w: 30, h: 30, ew: 22, eh: 22 }], materials: [["aluminium-antraciet", 0]] },
  { slug: "naambord-huisdier", name: "Naambordje huisdier", short: "Voor boven de mand of bij het voerplekje.", description: "Een naambordje voor je hond of kat, met optioneel pootje of hartje.", collection: "huisdieren", productType: "bord", occasions: ["verjaardag"], recipients: ["huisdier"], styles: ["speels", "natuurlijk"], shape: "rounded", basePriceCents: 2495, productionDays: 4, maxChars: 24, weightGrams: 300, sampleText: "Bobbie", sizes: [{ label: "20 × 8 cm", w: 200, h: 80, ew: 180, eh: 60 }], materials: [["berken-multiplex", 0], ["leisteen", 500]] },
  // Seizoenen
  { slug: "kersthanger-met-naam", name: "Kersthanger met naam", short: "Elk jaar weer even bijzonder.", description: "Een houten kersthanger met naam en jaartal. Leuk voor het hele gezin, ook als cadeau.", collection: "seizoenen", productType: "decoratie", occasions: ["kerst"], recipients: ["gezin", "baby", "vriend"], styles: ["klassiek", "speels"], shape: "ornament", basePriceCents: 795, productionDays: 3, maxChars: 20, weightGrams: 20, sampleText: "Noor", sampleSubText: "2026", featured: true, sizes: [{ label: "8 × 9 cm", w: 80, h: 90, ew: 56, eh: 50 }], materials: [["berken-multiplex", 0], ["eiken", 300]] },
  { slug: "hartje-valentijn", name: "Houten hartje", short: "Een klein gebaar met een groot gevoel.", description: "Een hartvormig cadeautje met initialen of een korte boodschap.", collection: "seizoenen", productType: "decoratie", occasions: ["valentijn", "moederdag", "bruiloft"], recipients: ["partner", "ouders"], styles: ["speels", "klassiek"], shape: "heart", basePriceCents: 1495, productionDays: 3, maxChars: 20, weightGrams: 40, sampleText: "J + S", sizes: [{ label: "9 × 8 cm", w: 90, h: 80, ew: 50, eh: 30 }], materials: [["eiken", 0], ["walnoot", 300], ["leer-cognac", 0]] },
  // Zakelijk
  { slug: "logobord", name: "Logobord", short: "Jullie logo, stijlvol aan de muur.", description: "Een representatief bord met jullie logo voor de entree, balie of vergaderruimte. Upload je logo in de studio.", collection: "zakelijk", productType: "bord", occasions: ["zakelijk"], recipients: ["collega"], styles: ["minimalistisch"], shape: "rect", basePriceCents: 8995, productionDays: 7, maxChars: 40, weightGrams: 1500, sampleText: "Studio Noord", sampleSubText: "ARCHITECTUUR", sizes: [{ label: "40 × 25 cm", w: 400, h: 250, ew: 360, eh: 210 }], materials: [["eiken", 0], ["acryl-zwart", 0], ["aluminium-antraciet", 1500]] },
  { slug: "qr-code-bordje", name: "QR-code bordje", short: "Menukaart, wifi of review, met één scan.", description: "Een tafelbordje voor horeca en retail. Upload je eigen QR-code als afbeelding; wij controleren de scanbaarheid voor productie.", collection: "zakelijk", productType: "bord", occasions: ["zakelijk"], recipients: ["collega"], styles: ["minimalistisch"], shape: "rounded", basePriceCents: 1995, productionDays: 4, maxChars: 30, weightGrams: 120, sampleText: "Scan & bestel", sizes: [{ label: "12 × 15 cm", w: 120, h: 150, ew: 100, eh: 130 }], materials: [["acryl-zwart", 0], ["eiken", 500]] },
  { slug: "naamplaatje-bureau", name: "Naamplaatje", short: "Voor bureau, deur of balie.", description: "Een strak naamplaatje met naam en functie.", collection: "zakelijk", productType: "bord", occasions: ["zakelijk"], recipients: ["collega"], styles: ["minimalistisch"], shape: "rounded", basePriceCents: 1995, productionDays: 4, maxChars: 40, weightGrams: 80, sampleText: "Linda Bakker", sampleSubText: "OFFICE MANAGER", sizes: [{ label: "15 × 4 cm", w: 150, h: 40, ew: 140, eh: 32 }], materials: [["aluminium-antraciet", 0], ["acryl-zwart", 0], ["eiken", 0]] },
  { slug: "award-op-maat", name: "Award op maat", short: "Voor wie het verdient.", description: "Een staande award voor medewerkers, teams of evenementen. Met logo, naam en reden.", collection: "zakelijk", productType: "award", occasions: ["zakelijk", "jubileum"], recipients: ["collega"], styles: ["klassiek", "minimalistisch"], shape: "arch", basePriceCents: 3995, productionDays: 6, maxChars: 60, weightGrams: 400, sampleText: "Topper", sampleSubText: "VAN HET JAAR", sizes: [{ label: "15 × 22 cm", w: 150, h: 220, ew: 120, eh: 130 }], materials: [["acryl-zwart", 0], ["eiken", 0]] },
];

export const SEED_DISCOUNTS = [
  { code: "WELKOM10", type: "pct" as const, value: 10, minOrderCents: 2500, maxUses: null as number | null },
  { code: "DEMO5", type: "fixed" as const, value: 500, minOrderCents: 2000, maxUses: 100 },
];

export const DEFAULT_SETTINGS = {
  vatRate: 0.21,
  includedElements: 3,
  extraElementCents: 200,
  imageUploadCents: 500,
  giftWrapCents: 395,
  tiers: [
    { minQty: 10, pct: 5 },
    { minQty: 25, pct: 10 },
    { minQty: 50, pct: 15 },
  ],
  shippingMethods: [
    { id: "standaard", label: "Standaard bezorging", description: "PostNL of DHL, 1–2 werkdagen na verzending", priceCents: 495, freeFromCents: 5000, extraDays: 1 },
    { id: "brievenbus", label: "Brievenbuspakje", description: "Voor kleine producten, 1–2 werkdagen na verzending", priceCents: 395, freeFromCents: null, extraDays: 1 },
    { id: "afhalen", label: "Afhalen in de studio", description: "Op afspraak (adres volgt in de bevestiging)", priceCents: 0, freeFromCents: null, extraDays: 0 },
  ],
};

export type SeedTexture = Texture;
