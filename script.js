"use strict"; // Zapne přísný režim JavaScriptu, který odhaluje některé chyby.

const STARTING_CREDITS = 1000; // Počáteční virtuální zůstatek pro novou návštěvu.
const HISTORY_COLLAPSED_COUNT = 6; // Kolik posledních tahů se ukáže před rozbalením.
const JACKPOT_STATS_KEY = "lucky-lab.jackpot-stats.v1"; // Klíč, pod kterým se jackpotové statistiky uloží v localStorage.
const JACKPOT_REWARD_EVERY = 3; // Kolik jackpotů je potřeba k získání bonusu.
const JACKPOT_REWARD = 300; // Počet bonusových LC za splněný milník.
const SECRET_CODE_TIMEOUT = 1800; // Nejdelší přestávka v milisekundách mezi číslicemi tajného kódu.
const SECRET_WORD_TIMEOUT = 2400; // Nejdelší přestávka mezi písmeny tajného slova LUCKY.
const HORROR_EFFECT_DURATION = 2300; // Délka intenzivního jumpscare a rozpadové animace po nebezpečném výsledku.
const HORROR_DEATH_DURATION = 5550; // Nechá nejdřív doběhnout jumpscare a potom celý rozpad automatu.
const HORROR_ENTER_TRANSITION_DURATION = 3700; // Délka temného přechodu při vstupu do hororu.
const HORROR_EXIT_TRANSITION_DURATION = 2900; // Délka záchranného přechodu při návratu do běžného režimu.
const CLASSIC_GLITCH_FIRST_MIN_DELAY = 18000; // Nejkratší čekání na první jemné rušení v klasickém režimu.
const CLASSIC_GLITCH_FIRST_MAX_DELAY = 30000; // Nejdelší čekání na první jemné rušení v klasickém režimu.
const CLASSIC_GLITCH_MIN_DELAY = 35000; // Nejkratší prodleva mezi dalšími tajemnými výpadky.
const CLASSIC_GLITCH_MAX_DELAY = 60000; // Nejdelší prodleva mezi dalšími tajemnými výpadky.
const CLASSIC_GLITCH_DURATION = 780; // Délka nejkratšího nenápadného bliknutí do hororového signálu.
const CLASSIC_GLITCH_RETRY_DELAY = 9000; // Odklad rušení, pokud jeho plánovaný okamžik překryje jiná animace.
const CLASSIC_GLITCH_STAGE_TWO_AFTER = 45000; // Čas hraní, po kterém se signál začne objevovat častěji.
const CLASSIC_GLITCH_STAGE_THREE_AFTER = 105000; // Čas hraní, po kterém se výpadky stanou výraznějšími.
const CLASSIC_GLITCH_STAGE_FOUR_AFTER = 150000; // Od dvou a půl minuty přidá nejhustší poruchy obrazu.
const CLASSIC_HORROR_CHANCE_START_AFTER = 45000; // Náhodný přechod může začít až po úvodní klidné fázi.
const CLASSIC_HORROR_CHANCE_MAX_AFTER = 180000; // Po třech minutách dosáhne šance na event svého maxima.
const CLASSIC_HORROR_CHANCE_INITIAL = .015; // Při začátku eskalace dává každé události malou šanci na přechod.
const CLASSIC_HORROR_CHANCE_MAX = .12; // Udržuje přechod vzácný i při dlouhém hraní.
const CLASSIC_HORROR_BREACH_DURATION = 2400; // Délka posledního výpadku před automatickým přechodem do hororu.
const CLASSIC_EVENT_CODES = { "4441": 1, "4442": 2, "4443": 3, "4445": 4 }; // Kódy 4441 až 4443 a 4445 ručně spustí jednotlivé stupně poruch.
const WIN_ANIMATION_DURATIONS = { reducedMotion: 700, pair: 3400, triple: 3600, diamonds: 5200, jackpot: 6500, horrorJackpot: 8800, demonJackpot: 13600 }; // Ukončí i démonický jackpot ve chvíli, kdy společně dohasnou jeho vrstvy.
const SECRET_SPIN_RESULTS = { // Předem určené výsledky dostupné skrytou klávesovou kombinací.
  "1": ["cherry", "cherry", "star"], // Kód 7771 vynutí dvojici stejných symbolů.
  "2": ["cherry", "cherry", "cherry"], // Kód 7772 vynutí tři stejné běžné symboly.
  "3": ["diamond", "diamond", "diamond"], // Kód 7773 vynutí tři diamanty.
  "4": ["seven", "seven", "seven"], // Kód 7774 vynutí hlavní jackpot se třemi sedmičkami.
}; // Uzavírá nabídku tajných výsledků.
const HORROR_SECRET_SPIN_RESULTS = { // Stejné číselné kódy mají ve strašidelném režimu tematické symboly.
  "1": ["skull", "skull", "ghost"], // Kód 7771 v hororu vynutí dvojici lebek.
  "2": ["ghost", "ghost", "ghost"], // Kód 7772 v hororu vynutí tři duchy.
  "3": ["eye", "eye", "eye"], // Kód 7773 v hororu vynutí tři prokletá oka.
  "4": ["reaper", "reaper", "reaper"], // Kód 7774 v hororu vynutí tři smrtky a hlavní jackpot.
}; // Uzavírá nabídku strašidelných výsledků.
const HORROR_SPECIAL_SPIN_RESULTS = { // Tajné kódy 6661 až 6669 vynutí konkrétní hororové kombinace.
  "6661": ["skull", "skull", "skull"], // Tři lebky spustí kletbu a odeberou polovinu zůstatku.
  "6662": ["ghost", "ghost", "ghost"], // Tři duchové vyvolají výherní seanci s dvacetinásobkem sázky.
  "6663": ["eye", "eye", "eye"], // Tři prokletá oka odeberou čtvrtinu zůstatku.
  "6664": ["tombstone", "tombstone", "tombstone"], // Tři náhrobky znamenají smrt a ztrátu všech kreditů.
  "6665": ["bat", "bat", "bat"], // Tři netopýři vyvolají krvavý měsíc s patnáctinásobkem sázky.
  "6666": ["eye", "eye", "skull"], // Dvě oči a lebka sešlou zrcadlovou kletbu se ztrátou pětiny.
  "6667": ["seven", "seven", "seven"], // Tři sedmičky vyplatí hororový jackpot.
  "6668": ["reaper", "reaper", "reaper"], // Tři smrtky vyplatí hlavní hororový jackpot.
  "6669": ["demon", "demon", "demon"], // Tři démoni vyplatí nový stonásobný hororový jackpot.
}; // Uzavírá seznam tajných hororových kombinací.
const ULTIMATE_SHOWCASE_STEPS = [ // Kód 000 provede jasně popsanou ukázku všech hlavních výsledků automatu.
  { code: null, results: ["cherry", "seven", "diamond"], horror: false, kind: "loss", duration: 700, description: "KLASIKA · PROHRA — tři různé symboly, bez výhry." }, // Ukáže běžnou klasickou prohru.
  { code: "7771", results: ["cherry", "cherry", "star"], horror: false, kind: "pair", duration: 3550, description: "KLASIKA · DVOJICE — dvě třešně, drobná výherní animace." }, // Ukáže malou výhru za dva stejné symboly.
  { code: "7772", results: ["cherry", "cherry", "cherry"], horror: false, kind: "triple", duration: 3750, description: "KLASIKA · TROJICE — tři třešně, zlatá oslava výhry." }, // Ukáže klasickou trojici a její zlaté konfety.
  { code: "7773", results: ["diamond", "diamond", "diamond"], horror: false, kind: "diamonds", duration: 5350, description: "KLASIKA · DIAMANTY — tři kameny, modrá krystalová animace." }, // Ukáže speciální diamantovou výhru.
  { code: "7774", results: ["seven", "seven", "seven"], horror: false, kind: "jackpot", duration: 6650, description: "KLASIKA · JACKPOT — tři sedmičky, velká zlatá oslava." }, // Ukáže hlavní klasický jackpot.
  { code: "6661", results: ["skull", "skull", "skull"], horror: true, kind: "horror-curse", duration: 2450, description: "KLETBA LEBKY — tři lebky seberou polovinu zůstatku." }, // Ukáže kletbu lebky po samostatném přechodu do hororu.
  { code: null, results: ["skull", "ghost", "bat"], horror: true, kind: "loss", duration: 700, description: "HOROR · PROHRA — nesourodé symboly, temná proherní hláška." }, // Ukáže běžnou prohru v režimu 666.
  { code: "7771", results: ["skull", "skull", "ghost"], horror: true, kind: "pair", duration: 3550, description: "HOROR · DVOJICE — dvě lebky, menší výhra v temném stylu." }, // Ukáže hororovou dvojici.
  { code: "7772", results: ["ghost", "ghost", "ghost"], horror: true, kind: "triple", duration: 3750, description: "SEANCE DUCHŮ — tři přízraky a výhra dvacetinásobku sázky." }, // Ukáže výherní seanci duchů.
  { code: "7773", results: ["eye", "eye", "eye"], horror: true, kind: "horror-curse", duration: 2450, description: "ZLÉ OKO — tři oči spustí kletbu a odeberou čtvrtinu kreditu." }, // Ukáže kletbu tří očí.
  { code: "7774", results: ["reaper", "reaper", "reaper"], horror: true, kind: "jackpot", duration: 8950, description: "ŽNĚ SMRTI — tři smrtky, hororový jackpot a temná oslava." }, // Ukáže hororový jackpot smrtky.
  { code: "6662", results: ["ghost", "ghost", "ghost"], horror: true, kind: "triple", duration: 3750, description: "KÓD 6662 · DUCHOVÉ — zvláštní tajný tah se seancí a výhrou." }, // Ukáže samostatný kód výhry duchů.
  { code: "6663", results: ["eye", "eye", "eye"], horror: true, kind: "horror-curse", duration: 2450, description: "KÓD 6663 · OKO — tajný tah vyvolá kletbu tří očí." }, // Ukáže samostatný kód kletby oka.
  { code: "6665", results: ["bat", "bat", "bat"], horror: true, kind: "triple", duration: 3750, description: "KRVAVÝ MĚSÍC — tři netopýři, výhra patnáctinásobku sázky." }, // Ukáže výhru krvavého měsíce.
  { code: "6666", results: ["eye", "eye", "skull"], horror: true, kind: "horror-curse", duration: 2450, description: "ZRCADLOVÁ KLETBA — dvě oči a lebka vezmou pětinu kreditu." }, // Ukáže kombinovanou zrcadlovou kletbu.
  { code: "6667", results: ["seven", "seven", "seven"], horror: true, kind: "jackpot", duration: 8950, description: "PROKLETÉ SEDMIČKY — hororový jackpot s temnými sedmičkami." }, // Ukáže hororový jackpot sedmiček.
  { code: "6668", results: ["reaper", "reaper", "reaper"], horror: true, kind: "jackpot", duration: 8950, description: "KÓD 6668 · SMRTKA — tajný tah otevře hororový jackpot." }, // Ukáže druhý samostatný kód jackpotu smrtky.
  { code: "6669", results: ["demon", "demon", "demon"], horror: true, kind: "jackpot", duration: 13600, description: "DÉMONŮV JACKPOT — tři démoni, stonásobná výhra a ultimátní animace." }, // Ukáže největší démonický jackpot a čeká přesně na dohasnutí jeho vrstev.
  { code: "6664", results: ["tombstone", "tombstone", "tombstone"], horror: true, kind: "horror-death", duration: 5700, description: "SMRT A ROZPAD — náhrobky přivolají smrtku a rozbijí automat." }, // Jako poslední ukáže smrtící animaci i rozpad skříně.
]; // Uzavírá posloupnost všech předváděných výsledků.
const CLASSIC_SHOWCASE_EVENTS = [ // Kód 000 nejdřív přehraje všechny rušivé eventy v pevném pořadí.
  { stage: 1, variant: "classic-signal-glitch--whisper", duration: 780, description: "TICHÝ SIGNÁL — na zlatém automatu se mihne slabá stopa 666." }, // Ukáže první nenápadné zašeptání temného režimu.
  { stage: 1, variant: "classic-signal-glitch--reel-skip", duration: 780, description: "PŘESKOČENÍ VÁLCE — obraz rámu krátce škubne, výsledek kola se nemění." }, // Ukáže krátký výpadek rámu bez zásahu do hry.
  { stage: 1, variant: "classic-signal-glitch--lever-shadow", duration: 780, description: "STÍN PÁKY — pákou jako by pohnulo něco neviditelného." }, // Ukáže samovolné cuknutí páky.
  { stage: 1, variant: "classic-signal-glitch--lamp-flicker", duration: 780, description: "PORUCHA SVĚTEL — kontrolky probliknou studenou barvou." }, // Ukáže první světelnou závadu.
  { stage: 2, variant: "classic-signal-glitch--split", duration: 1100, description: "ROZDVOJENÝ OBRAZ — rámeček válců se na okamžik rozjede." }, // Ukáže druhý stupeň poruchy rámečku.
  { stage: 2, variant: "classic-signal-glitch--scan", duration: 1100, description: "CHYBA ČÍSLIC — číslo nad válci se barevně rozmaže a vrátí." }, // Ukáže zdvojení kasinového čísla.
  { stage: 2, variant: "classic-signal-glitch--reel-ghost", duration: 1100, description: "PŘÍZRAK VE VÁLCI — přes prostřední symbol probleskne šestka." }, // Ukáže falešný symbol bez změny skutečného výsledku.
  { stage: 2, variant: "classic-signal-glitch--signal-message", duration: 1100, description: "ZPRÁVA ZE SIGNÁLU — čelo automatu na okamžik vypíše SIGNÁL?" }, // Ukáže krátkou tajemnou zprávu.
  { stage: 3, variant: "classic-signal-glitch--fracture", duration: 1500, description: "PRASKLINA OBRAZU — kolem skříně se objeví temný záblesk." }, // Ukáže třetí stupeň rozpadání obrazu.
  { stage: 3, variant: "classic-signal-glitch--echo", duration: 1500, description: "ČÍSELNÁ OZVĚNA — číslice 777 se krátce zdvojí." }, // Ukáže výraznější ozvěnu čísla.
  { stage: 3, variant: "classic-signal-glitch--blackout", duration: 1500, description: "KRÁTKÝ BLACKOUT — spodní zlatý panel několikrát pohltí tma." }, // Ukáže krátké zhasnutí herního panelu.
  { stage: 3, variant: "classic-signal-glitch--phantom-message", duration: 1500, description: "VZKAZ Z TMY — na automatu probleskne NEJSI TU SÁM." }, // Ukáže přízračnou větu na čele skříně.
  { stage: 3, variant: "classic-signal-glitch--cabinet-shift", duration: 1500, description: "POHYB SKŘÍNĚ — automat se sám nepatrně posune." }, // Ukáže samovolný pohyb kabinetu.
  { stage: 4, variant: "classic-signal-glitch--blackout", duration: 1900, description: "SILNÝ BLACKOUT — temnota na chvíli pohltí celý zlatý panel." }, // Ukáže zesílený blackout posledního stupně.
  { stage: 4, variant: "classic-signal-glitch--phantom-message", duration: 1900, description: "POSLEDNÍ VZKAZ — přízračné varování se vrátí v silnější podobě." }, // Ukáže zesílenou zprávu před průlomem.
  { stage: 4, variant: "classic-signal-glitch--cabinet-shift", duration: 1900, description: "OTŘES SKŘÍNĚ — automat se prudceji zachvěje." }, // Ukáže silnější pohyb kabinetu.
  { stage: 4, variant: "classic-signal-glitch--reel-ghost", duration: 1900, description: "DUCH VÁLCE — šestka zůstane přes válcem o chvíli déle." }, // Ukáže zesílený falešný symbol.
  { stage: 4, variant: "classic-signal-glitch--blackout", duration: 1900, compound: true, description: "SOUČASNÁ PORUCHA — zhasnou světla, cukne páka a číslice se rozdvojí." }, // Ukáže několik závad současně.
]; // Uzavírá pevný seznam všech klasických poruchových eventů.
let secretCodeBuffer = ""; // Dočasně ukládá právě zadávané číslice tajného kódu.
let secretCodeTimer = 0; // Uchovává časovač, který po prodlevě zapomene nedokončený kód.
let secretWordBuffer = ""; // Dočasně ukládá písmena tajného slova.
let secretWordTimer = 0; // Uchovává časovač, který po prodlevě zapomene nedokončené slovo.
let horrorEffectTimer = 0; // Uchovává časovač pro vypnutí jednorázové hororové animace.
let horrorTransitionTimer = 0; // Uchovává časovač pro dohrání přechodu mezi herními režimy.
let horrorSecretSpinTimer = 0; // Uchovává odložený spin, pokud kód 666x zároveň zapíná hororový režim.
let ultimateShowcaseRunning = false; // Zamkne běžné ovládání, dokud automaticky běží celý test.
let ultimateShowcaseKeyDispatch = false; // Rozliší klávesy odeslané samotným testem od ručního vstupu.
let classicGlitchTimer = 0; // Uchovává časovač dalšího vzácného klasického rušení.
let classicGlitchClearTimer = 0; // Uchovává časovač, který po bliknutí odstraní jeho vizuální třídu.
let classicHorrorTriggerTimer = 0; // Uchovává odpočet závěrečného automatického přechodu do režimu 666.
let classicSessionStartedAt = Date.now(); // Začíná počítat aktivní klasické hraní pro postupné sílení událostí.
let classicSessionPausedAt = document.visibilityState === "visible" ? 0 : Date.now(); // Zapamatuje začátek skryté karty už při načtení stránky.
let classicSessionPausedDuration = 0; // Odečítá dobu, kdy byla stránka skrytá, z eskalace událostí.
const symbols = ["cherry", "seven", "diamond", "clover", "star", "crown"]; // Seznam běžných symbolů, ze kterého se náhodně losuje.
const horrorSymbols = ["skull", "ghost", "bat", "eye", "tombstone", "reaper", "demon", "seven"]; // Tajemná sada ikon včetně démona a zlověstné sedmičky.
const symbolNames = { // Přístupné české názvy přiřazené jednotlivým symbolům.
  cherry: "třešně", // Český název symbolu třešní.
  seven: "sedmička", // Český název symbolu sedmičky.
  diamond: "diamant", // Český název symbolu diamantu.
  clover: "čtyřlístek", // Český název symbolu čtyřlístku.
  star: "hvězda", // Český název symbolu hvězdy.
  crown: "koruna", // Český název symbolu koruny.
  skull: "lebka", // Přístupný český název hororového symbolu lebky.
  ghost: "duch", // Přístupný český název hororového symbolu ducha.
  bat: "netopýr", // Přístupný český název hororového symbolu netopýra.
  eye: "prokleté oko", // Přístupný český název hororového symbolu oka.
  tombstone: "náhrobek", // Přístupný český název hororového symbolu náhrobku.
  reaper: "smrtka", // Přístupný český název hlavního symbolu smrtky.
  demon: "démon", // Přístupný český název červené démonické tváře.
}; // Uzavírá objekt symbolNames.

function loadJackpotStats() { // Načte statistiky jackpotů z úložiště prohlížeče a ověří, že jsou platné.
  try { // Začíná blok, jehož chyby se zachytí níže.
    const saved = JSON.parse(window.localStorage.getItem(JACKPOT_STATS_KEY) || "null"); // Načtený JSON objekt s uloženými statistikami.
    if (!saved || typeof saved !== "object") return { jackpots: 0, jackpotCredits: 0, bestJackpot: 0 }; // Ověří podmínku v závorkách; při pravdivém výsledku provede následující příkaz nebo blok.
    return { // Začíná objekt s ověřenými statistikami jackpotů, který funkce vrátí.
      jackpots: Number.isSafeInteger(saved.jackpots) && saved.jackpots > 0 ? saved.jackpots : 0, // Trvalý počet získaných jackpotů.
      jackpotCredits: Number.isSafeInteger(saved.jackpotCredits) && saved.jackpotCredits > 0 ? saved.jackpotCredits : 0, // Součet kreditů vyplacených za jackpoty a bonusy.
      bestJackpot: Number.isSafeInteger(saved.bestJackpot) && saved.bestJackpot > 0 ? saved.bestJackpot : 0, // Nejvyšší jednotlivá výplata jackpotu.
    }; // Uzavírá objekt vracený funkcí.
  } catch (error) { // Zachytí případnou chybu při práci s úložištěm do proměnné error.
    return { jackpots: 0, jackpotCredits: 0, bestJackpot: 0 }; // Vrací hodnotu { jackpots: 0, jackpotCredits: 0, bestJackpot: 0 } zpět do místa, odkud byla funkce zavolána.
  } // Uzavírá obslužný blok zachycené chyby.
} // Uzavírá funkci loadJackpotStats.

const savedJackpotStats = loadJackpotStats(); // Hodnoty jackpotů načtené z předchozích návštěv.

const state = { // Proměnné popisující aktuální hru a dlouhodobé jackpoty.
  credits: STARTING_CREDITS, // Počet dostupných virtuálních kreditů.
  wins: 0, // Počet výher v aktuální návštěvě.
  games: 0, // Počet odehraných kol v aktuální návštěvě.
  history: [], // Seznam výsledků od nejnovějšího.
  showFullHistory: false, // Zda je seznam rozbalený.
  isSpinning: false, // Zda jsou válce právě v pohybu.
  horrorMode: false, // Zda se používají hororové symboly a nebezpečná pravidla.
  horrorDead: false, // Zda smrtka ukončila hru a čeká se na tajný návratový kód.
  jackpots: savedJackpotStats.jackpots, // Trvalý počet získaných jackpotů.
  jackpotCredits: savedJackpotStats.jackpotCredits, // Součet kreditů vyplacených za jackpoty a bonusy.
  bestJackpot: savedJackpotStats.bestJackpot, // Nejvyšší jednotlivá výplata jackpotu.
}; // Uzavírá objekt state.

const elements = { // Odkazy na HTML prvky, které kód mění.
  brandTagline: document.getElementById("brandTagline"), // Podtitulek loga se mění podle aktivního světa.
  onlineLabel: document.getElementById("onlineLabel"), // Text aktuální nálady v horní liště.
  heroEyebrowText: document.getElementById("heroEyebrowText"), // Malý úvodní nadpis podle režimu.
  heroTitle: document.getElementById("heroTitle"), // Hlavní úvodní nadpis stránky.
  heroDescription: document.getElementById("heroDescription"), // Úvodní popis hry podle světa.
  heroLink: document.getElementById("heroLink"), // Odkaz na automat se změněným textem.
  ticketKicker: document.getElementById("ticketKicker"), // Horní text jackpotové kartičky.
  ticketHeadline: document.getElementById("ticketHeadline"), // Hlavní nápis jackpotové kartičky.
  ticketOrbitNumber: document.getElementById("ticketOrbitNumber"), // Číslice v kulatém ornamentu jackpotové kartičky.
  ticketValue: document.getElementById("ticketValue"), // Výše možné výplaty na kartičce.
  gameKicker: document.getElementById("gameKicker"), // Malý nadpis herní plochy.
  gameTitle: document.getElementById("gameTitle"), // Název herního automatu nad skříní.
  machineTopTitle: document.getElementById("machineTopTitle"), // Nápis na horním čele automatu.
  machineDecorationNumber: document.getElementById("machineDecorationNumber"), // Velké ozdobné číslo nad válci.
  machineBrandFirst: document.getElementById("machineBrandFirst"), // První část malého štítku značky automatu.
  machineBrandNumber: document.getElementById("machineBrandNumber"), // Číslo na štítku značky automatu.
  machineBrandLast: document.getElementById("machineBrandLast"), // Poslední část malého štítku značky automatu.
  machineBaseText: document.getElementById("machineBaseText"), // Varovný nápis na podstavci skříně.
  lowerPanelNumber: document.getElementById("lowerPanelNumber"), // Odkaz na velké číslo ozdobného spodního medailonu.
  machineLowerLeft: document.getElementById("machineLowerLeft"), // Text levé spodní rytiny, který se mění podle režimu.
  machineLowerRight: document.getElementById("machineLowerRight"), // Text pravé spodní rytiny, který se mění podle režimu.
  balance: document.getElementById("balance"), // Odkaz na prvek se zůstatkem.
  wins: document.getElementById("wins"), // Počet výher v aktuální návštěvě.
  games: document.getElementById("games"), // Počet odehraných kol v aktuální návštěvě.
  jackpotCount: document.getElementById("jackpotCount"), // Odkaz na počítadlo jackpotů.
  jackpotProgressText: document.getElementById("jackpotProgressText"), // Odkaz na údaj o postupu k bonusu.
  jackpotPayout: document.getElementById("jackpotPayout"), // Odkaz na souhrnnou výplatu a rekord.
  jackpotProgressBar: document.getElementById("jackpotProgressBar"), // Odkaz na vyplňovanou část lišty postupu.
  jackpotProgressTrack: document.querySelector(".jackpot-progress-track"), // Odkaz na přístupný prvek lišty postupu.
  machineStatus: document.getElementById("machineStatus"), // Odkaz na stavový štítek automatu.
  machineStatusText: document.getElementById("machineStatusText"), // Odkaz na text stavu automatu.
  spinButton: document.getElementById("spinButton"), // Odkaz na tlačítko roztočení.
  lever: document.getElementById("lever"), // Odkaz na páku.
  bet: document.getElementById("bet"), // Odkaz na výběr sázky.
  result: document.getElementById("result"), // Odkaz na zprávu pod automatem.
  reels: [ // Odkazy na tři válce.
    document.getElementById("reel1"), // Načte DOM prvek válce číslo 1 a uloží na něj odkaz.
    document.getElementById("reel2"), // Načte DOM prvek válce číslo 2 a uloží na něj odkaz.
    document.getElementById("reel3"), // Načte DOM prvek válce číslo 3 a uloží na něj odkaz.
  ], // Uzavírá seznam odkazů na všechny tři válce.
  history: document.getElementById("historyList"), // Seznam výsledků od nejnovějšího.
  historyToggle: document.getElementById("historyToggle"), // Odkaz na tlačítko rozbalení historie.
  historyCount: document.getElementById("historyCount"), // Odkaz na počet tahů u historie.
  resetButton: document.getElementById("resetButton"), // Odkaz na tlačítko nové hry.
  resetOverlay: document.getElementById("resetOverlay"), // Odkaz na potvrzovací dialog nové hry.
  cancelReset: document.getElementById("cancelReset"), // Odkaz na tlačítko zrušení resetu.
  confirmReset: document.getElementById("confirmReset"), // Odkaz na tlačítko potvrzení resetu.
  winFx: document.getElementById("winFx"), // Odkaz na vrstvu výherní animace.
  winFxKicker: document.getElementById("winFxKicker"), // Odkaz na menší horní nápis výhry.
  winFxTitle: document.getElementById("winFxTitle"), // Odkaz na hlavní nápis výhry.
  winFxAmount: document.getElementById("winFxAmount"), // Odkaz na text výplatní částky.
  winFxCoins: document.getElementById("winFxCoins"), // Odkaz na vrstvu mincí a krystalů.
  confetti: document.getElementById("confetti-container"), // Odkaz na vrstvu konfet.
}; // Uzavírá objekt elements.

function setHorrorCopy(isHorror) { // Přepne viditelné popisky celé stránky podle zvoleného herního světa.
  elements.brandTagline.textContent = isHorror ? "BEZ CESTY ZPĚT" : "VEGAS AFTER DARK"; // Promění drobný podtitulek značky.
  elements.onlineLabel.textContent = isHorror ? "NĚCO JE UVNITŘ" : "HRA PRÁVĚ BĚŽÍ"; // Vymění běžný stav hry za varování.
  elements.heroEyebrowText.textContent = isHorror ? "SIGNÁL SE ROZPADÁ" : "ZLATÁ ÉRA LAS VEGAS"; // Změní úvodní náladový štítek.
  elements.heroTitle.innerHTML = isHorror ? "Tma si tě<br /><em>našla.</em>" : "Štěstí má<br /><em>svůj styl.</em>"; // Vymění úvodní titulek a zachová jeho dvouřádkový vzhled.
  elements.heroDescription.textContent = isHorror ? "Tenhle automat měl být dávno vypnutý. Každý tah probouzí něco, co zůstalo uvnitř." : "Roztoč válce, chyť správnou kombinaci a nech se na chvíli unést atmosférou nočního Vegas."; // Přepíše úvodní pozvánku do odpovídající atmosféry.
  elements.heroLink.innerHTML = isHorror ? "HLEDEJ ZPÁTEČNÍ CESTU <span aria-hidden=\"true\">↓</span>" : "VYRAZIT KE HRACÍMU STOLU <span aria-hidden=\"true\">↓</span>"; // Zachová funkční odkaz a změní jeho popisek.
  elements.ticketKicker.textContent = isHorror ? "POSLEDNÍ VÝSTRAHA" : "ČEKÁ NA TEBE"; // Změní popisek virtuálního lístku.
  elements.ticketHeadline.textContent = isHorror ? "666" : "JACKPOT"; // Nahradí jackpotové slovo znakem vstupu do hororu.
  elements.ticketOrbitNumber.textContent = isHorror ? "666" : "777"; // Sjednotí ozdobné číslo s aktuálním světem.
  elements.ticketValue.textContent = isHorror ? "démoni až 100×" : "až 20× sázky"; // Ukáže nejvyšší tematickou výplatu odpovídající aktivním pravidlům.
  elements.gameKicker.textContent = isHorror ? "MÍSTO POSLEDNÍHO TAHU" : "HLAVNÍ ATRAKCE"; // Vymění nenápadný nadpis herní sekce.
  elements.gameTitle.innerHTML = isHorror ? "Prokletý automat <span>№ 666</span>" : "Lucky Slots <span>№ 777</span>"; // Pojmenuje automat podle aktivního režimu.
  elements.machineTopTitle.innerHTML = isHorror ? "<span>✦</span> NEODVRACEJ OČI <span>✦</span>" : "<span>✦</span> LUCKY JACKPOT <span>✦</span>"; // Promění hlavní ceduli na skříni ve varování.
  elements.machineDecorationNumber.textContent = isHorror ? "666" : "777"; // Přepne velké číslo přímo nad válci.
  elements.machineBrandFirst.textContent = isHorror ? "DARK" : "LUCKY"; // Vymění první řádek malého štítku automatu.
  elements.machineBrandNumber.textContent = isHorror ? "666" : "777"; // Přepne číslo na štítku automatu.
  elements.machineBrandLast.textContent = isHorror ? "ROOM" : "VEGAS"; // Uzavře novou značku automatu.
  elements.machineBaseText.textContent = isHorror ? "NEJSI TU SÁM" : "POCTIVÁ VIRTUÁLNÍ ZÁBAVA"; // Nahradí běžný slogan varováním na podstavci.
  elements.lowerPanelNumber.textContent = isHorror ? "666" : "777"; // Přepne ryté číslo medailonu podle aktivního herního světa.
  elements.machineLowerLeft.textContent = isHorror ? "BEZ NÁVRATU" : "VEGAS, NEVADA"; // Změní levou spodní rytinu na tematický nápis.
  elements.machineLowerRight.textContent = isHorror ? "NO EXIT" : "HIGH LIMIT"; // Změní pravou spodní rytinu na varování nebo kasino označení.
} // Uzavírá přepnutí textů mezi klasickým a hororovým světem.

const numberFormat = new Intl.NumberFormat("cs-CZ"); // Formátovač čísel pro české oddělování tisíců.
let winFxTimer; // ID časovače, který ukončuje výherní animaci.

function clearClassicGlitchEffect() { // Okamžitě uklidí právě probíhající klasické rušení.
  window.clearTimeout(classicGlitchClearTimer); // Zruší časovač, který by jinak později znovu měnil třídu stránky.
  classicGlitchClearTimer = 0; // Označí, že už neběží časovaný konec rušení.
  document.body.classList.remove("classic-signal-glitch", "classic-signal-stage-1", "classic-signal-stage-2", "classic-signal-stage-3", "classic-signal-stage-4", "classic-signal-glitch--whisper", "classic-signal-glitch--reel-skip", "classic-signal-glitch--lever-shadow", "classic-signal-glitch--lamp-flicker", "classic-signal-glitch--split", "classic-signal-glitch--scan", "classic-signal-glitch--reel-ghost", "classic-signal-glitch--signal-message", "classic-signal-glitch--fracture", "classic-signal-glitch--echo", "classic-signal-glitch--blackout", "classic-signal-glitch--phantom-message", "classic-signal-glitch--cabinet-shift", "classic-signal-glitch--compound", "classic-signal-glitch--breach"); // Vrátí automat do čistého stavu bez zbytkového bliknutí.
} // Uzavírá okamžité odstranění vizuálního rušení.

function stopClassicGlitch() { // Zastaví plánovaný signál při vstupu do jiného herního dění.
  window.clearTimeout(classicGlitchTimer); // Zruší další naplánovaný okamžik rušení.
  classicGlitchTimer = 0; // Označí, že žádné další rušení není naplánované.
  window.clearTimeout(classicHorrorTriggerTimer); // Zruší závěrečný automatický přechod, pokud se režim právě mění.
  classicHorrorTriggerTimer = 0; // Označí, že není čekající automatický přechod.
  clearClassicGlitchEffect(); // Odstraní také případné právě probíhající bliknutí.
} // Uzavírá úplné zastavení klasického rušení.

function getClassicSessionElapsed() { // Vrací aktivní čas klasického hraní bez doby, kdy byla stránka skrytá.
  const hiddenTime = classicSessionPausedAt ? Date.now() - classicSessionPausedAt : 0; // Odečte také právě probíhající skrytí stránky.
  return Math.max(0, Date.now() - classicSessionStartedAt - classicSessionPausedDuration - hiddenTime); // Nedovolí, aby skrytá karta zvyšovala stupeň strašidelných událostí.
} // Uzavírá výpočet aktivního času klasické hry.

function getClassicGlitchStage() { // Vybere stupeň poruch podle délky aktivního hraní.
  const elapsed = getClassicSessionElapsed(); // Zjistí, jak dlouho hráč skutečně sleduje klasickou hru.
  if (elapsed >= CLASSIC_GLITCH_STAGE_FOUR_AFTER) return 4; // V závěrečné půlminutě spojí nejvýraznější druhy rušení.
  if (elapsed >= CLASSIC_GLITCH_STAGE_THREE_AFTER) return 3; // Po 105 sekundách spustí nejvýraznější předzvěsti.
  if (elapsed >= CLASSIC_GLITCH_STAGE_TWO_AFTER) return 2; // Po 45 sekundách přidá častější a pestřejší výpadky.
  return 1; // Na začátku ponechá jen občasné nenápadné bliknutí.
} // Uzavírá výběr stupně událostí.

function getClassicHorrorChance() { // Vypočítá náhodnou šanci na přechod podle délky aktivního hraní.
  const elapsed = getClassicSessionElapsed(); // Změří čas hraní bez skryté karty.
  if (elapsed < CLASSIC_HORROR_CHANCE_START_AFTER) return 0; // Během úvodní fáze zůstane automat bezpečně v klasickém režimu.
  const progress = Math.min(1, (elapsed - CLASSIC_HORROR_CHANCE_START_AFTER) / (CLASSIC_HORROR_CHANCE_MAX_AFTER - CLASSIC_HORROR_CHANCE_START_AFTER)); // Plynule zvyšuje pravděpodobnost od začátku k jejímu stropu.
  return CLASSIC_HORROR_CHANCE_INITIAL + (CLASSIC_HORROR_CHANCE_MAX - CLASSIC_HORROR_CHANCE_INITIAL) * progress; // Vrátí šanci mezi 1,5 a 12 procenty pro jeden event.
} // Uzavírá výpočet náhodného přechodu do hororu.

function resetClassicEscalation() { // Vrátí postupné strašení na začátek nové klasické návštěvy.
  stopClassicGlitch(); // Odstraní staré časovače i rozehraný výpadek.
  classicSessionStartedAt = Date.now(); // Začne počítat novou klidnou fázi od nuly.
  classicSessionPausedAt = document.visibilityState === "visible" ? 0 : Date.now(); // Zachová správné měření i při skryté kartě.
  classicSessionPausedDuration = 0; // Vymaže skryté prodlevy předchozí návštěvy.
} // Uzavírá reset eskalace.

function cancelClassicHorrorBreach() { // Zruší závěrečný přechod, když hráč stránku skryje nebo otevře reset.
  if (!classicHorrorTriggerTimer) return; // Nezasahuje do běžných drobných výpadků.
  window.clearTimeout(classicHorrorTriggerTimer); // Zastaví odpočet do automatického přepnutí režimu.
  classicHorrorTriggerTimer = 0; // Označí, že konečný přechod byl přerušen.
  clearClassicGlitchEffect(); // Odstraní varovné blikání i jeho speciální třídy.
  elements.machineStatusText.textContent = "PŘIPRAVENO KE HŘE"; // Vrátí stav automatu do běžného klidového popisku.
  elements.machineStatus.dataset.state = "ready"; // Vrátí stavovému štítku standardní vzhled.
  setMessage("Signál na okamžik utichl.", "ready"); // Potvrdí, že poslední výpadek přestal.
  setControlsDisabled(false); // Znovu povolí hru, pokud ji závěrečné varování na chvíli zamklo.
} // Uzavírá zrušení závěrečného přechodu.

function startClassicHorrorBreach(showcase = false) { // Přehraje poslední silnou závadu a potom automaticky otevře režim 666.
  if (classicHorrorTriggerTimer) return; // Nedovolí ručnímu ani automatickému kódu založit dva přechody současně.
  window.clearTimeout(classicGlitchTimer); // Zastaví běžný plán událostí, aby nepřekryl závěrečné varování.
  classicGlitchTimer = 0; // Označí, že běžná událost už nečeká.
  if (!canShowClassicGlitch(showcase)) { // Počká na klidný okamžik, pokud právě běží kolo nebo výherní animace.
    classicHorrorTriggerTimer = window.setTimeout(function () { // Zkusí závěrečný přechod znovu po krátké prodlevě.
      classicHorrorTriggerTimer = 0; // Označí konec bezpečnostní prodlevy.
      startClassicHorrorBreach(); // Zopakuje kontrolu, až doběhne právě probíhající herní scéna.
    }, CLASSIC_GLITCH_RETRY_DELAY); // Nechá hru doběhnout před automatickým přepnutím.
    return; // Nespustí finální přechod přes aktivní herní scénu.
  } // Uzavírá odložení závěrečné závady.
  document.body.classList.add("classic-signal-glitch", "classic-signal-stage-3", "classic-signal-glitch--breach"); // Rozběhne nejvýraznější varovný výpadek.
  elements.machineStatusText.textContent = showcase ? "UDÁLOST · PRŮLOM DO 666" : "SIGNÁL PŘEBÍRÁ STROJ"; // Při ukázce pojmenuje průlom, jinak oznámí ztrátu kontroly.
  elements.machineStatus.dataset.state = "spinning"; // Rozbliká stavovou kontrolku jako při posledním výpadku.
  if (!showcase) setMessage("Obraz se láme. Něco se probouzí uvnitř…", "loss"); // Při ukázce ponechá předem zobrazený popis události.
  setControlsDisabled(true); // Zamkne tah jen během poslední krátké přechodové závady.
  classicHorrorTriggerTimer = window.setTimeout(function () { // Po varovném výpadku skutečně přepne automat do hororu.
    classicHorrorTriggerTimer = 0; // Označí konec odpočtu před spuštěním změny režimu.
    activateHorrorMode(); // Otevře běžný hororový režim se všemi jeho pravidly a možností návratu 911.
  }, CLASSIC_HORROR_BREACH_DURATION); // Nechá předzvěst doznít dvě sekundy a čtyři desetiny.
} // Uzavírá automatické probuzení hororového režimu.

function playClassicGlitch(stage, forcedVariant = null, forceCompound = false, showcase = false) { // Spustí náhodnou nebo ukázkou určenou poruchu odpovídající stupni eskalace.
  if (!canShowClassicGlitch(showcase)) return false; // Nezasáhne do roztočení, výhry, přechodu ani režimu 666.
  window.clearTimeout(classicGlitchTimer); // Zruší naplánovaný výpadek, aby se dvě události nepřekrývaly.
  classicGlitchTimer = 0; // Označí, že nový plánovaný výpadek zatím nečeká.
  clearClassicGlitchEffect(); // Odstraní starou animaci ještě před spuštěním nové.
  const variants = stage === 1 ? ["classic-signal-glitch--whisper", "classic-signal-glitch--reel-skip", "classic-signal-glitch--lever-shadow", "classic-signal-glitch--lamp-flicker"] : stage === 2 ? ["classic-signal-glitch--split", "classic-signal-glitch--scan", "classic-signal-glitch--reel-ghost", "classic-signal-glitch--signal-message"] : stage === 3 ? ["classic-signal-glitch--fracture", "classic-signal-glitch--echo", "classic-signal-glitch--blackout", "classic-signal-glitch--phantom-message", "classic-signal-glitch--cabinet-shift"] : ["classic-signal-glitch--blackout", "classic-signal-glitch--phantom-message", "classic-signal-glitch--cabinet-shift", "classic-signal-glitch--reel-ghost"]; // Vybere z širší nabídky různých událostí pro každý stupeň.
  const variant = forcedVariant || variants[Math.floor(Math.random() * variants.length)]; // Ukázka použije popsaný efekt, běžná hra zachová náhodnou obměnu.
  const compound = forceCompound || (stage >= 3 && Math.random() < .38); // Ukázka vynutí souběh, běžná hra jej ve vyšších stupních občas přidá.
  const duration = stage === 1 ? CLASSIC_GLITCH_DURATION : stage === 2 ? 1100 : stage === 3 ? 1500 : 1900; // Prodlužuje poruchy postupně podle jejich síly.
  document.body.classList.add("classic-signal-glitch", "classic-signal-stage-" + stage, variant); // Na krátkou dobu přidá odpovídající poruchový vzhled.
  if (compound) document.body.classList.add("classic-signal-glitch--compound"); // Občas přidá světelný záchvěv a stín páky současně.
  classicGlitchClearTimer = window.setTimeout(function () { // Naplánuje bezpečné odstranění všech dočasných vizuálních tříd.
    clearClassicGlitchEffect(); // Vrátí automat do běžného vzhledu bez zbytkového artefaktu.
    if (!showcase) scheduleClassicGlitch(); // Běžná událost naplánuje další signál, ukázka zachová své pevné pořadí.
  }, duration); // Ukončí i nejsilnější běžný efekt nejpozději po jedné a půl sekundě.
  return true; // Potvrdí, že se porucha skutečně spustila.
} // Uzavírá přehrání jedné poruchové události.

function canShowClassicGlitch(allowShowcase = false) { // Ověří, že je klidná chvíle pro krátký výpadek signálu.
  return !state.horrorMode && !state.horrorDead && !state.isSpinning && (!ultimateShowcaseRunning || allowShowcase) && document.visibilityState === "visible" && elements.resetOverlay.hidden && !elements.winFx.classList.contains("show") && !document.body.classList.contains("classic-signal-glitch") && !document.body.classList.contains("horror-transition-in") && !document.body.classList.contains("horror-transition-out") && !document.body.classList.contains("horror-curse-effect") && !document.body.classList.contains("horror-death-effect"); // Povolí efekt jen ve viditelné a klidné klasické hře nebo v řízené ukázce.
} // Uzavírá kontrolu bezpečného okamžiku pro rušení.

function scheduleClassicGlitch(delay = null) { // Naplánuje další diskrétní bliknutí jen pro klasický režim.
  window.clearTimeout(classicGlitchTimer); // Zabrání tomu, aby se omylem nahromadilo více čekajících rušení.
  classicGlitchTimer = 0; // Uvolní označení před vytvořením nového časovače.
  if (state.horrorMode || state.horrorDead || ultimateShowcaseRunning || document.visibilityState !== "visible") return; // Plánuje signál jen ve viditelné klasické hře mimo automatickou ukázku.
  const stage = getClassicGlitchStage(); // Zjistí, jak výrazné mají být další závady podle délky hraní.
  const stageMinDelay = stage === 1 ? CLASSIC_GLITCH_MIN_DELAY : stage === 2 ? 22000 : stage === 3 ? 13000 : 8000; // Zkracuje čekání po každém stupni eskalace.
  const stageMaxDelay = stage === 1 ? CLASSIC_GLITCH_MAX_DELAY : stage === 2 ? 34000 : stage === 3 ? 22000 : 14000; // V poslední fázi dovolí poruchám přicházet každých osm až čtrnáct sekund.
  const nextDelay = delay === null ? stageMinDelay + Math.random() * (stageMaxDelay - stageMinDelay) : delay; // Zvolí prodlevu podle stupně nebo bezpečný odklad.
  classicGlitchTimer = window.setTimeout(function () { // Po náhodném čase znovu ověří, zda je automat v klidu.
    classicGlitchTimer = 0; // Označí, že čekající časovač právě doběhl.
    if (!canShowClassicGlitch()) { // Odloží signál, pokud mezitím začala hra, výhra nebo přechod.
      scheduleClassicGlitch(CLASSIC_GLITCH_RETRY_DELAY); // Zkusí to znovu až po odeznění rušivého dění.
      return; // Neukáže efekt ve chvíli, kdy by překážel jiné scéně.
    } // Uzavírá odložení rušení během jiné animace.
    const horrorChance = getClassicHorrorChance(); // Zjistí, zda už mohou začít náhodné pokusy o přechod.
    if (Math.random() < horrorChance) { // Každý klidný event losuje přechod samostatně, bez pevně daného času.
      startClassicHorrorBreach(); // Při úspěšném losu spustí závěrečné varování a otevře režim 666.
      return; // Zabrání souběžnému spuštění běžné poruchy.
    } // Uzavírá náhodný hod o přechod do hororu.
    playClassicGlitch(stage); // Pustí jednu náhodnou událost odpovídající aktuálnímu stupni.
  }, nextDelay); // Nastaví čas dalšího nenápadného signálu.
} // Uzavírá plánovač klasického rušení.

function formatCredits(amount) { // Formátuje počet kreditů podle českých zvyklostí.
  return numberFormat.format(amount); // Vrací hodnotu numberFormat.format(amount) zpět do místa, odkud byla funkce zavolána.
} // Uzavírá funkci formatCredits.

function saveJackpotStats() { // Uloží počet jackpotů, jejich souhrnnou výplatu a rekord.
  try { // Začíná blok, jehož chyby se zachytí níže.
    window.localStorage.setItem(JACKPOT_STATS_KEY, JSON.stringify({ // Čte nebo zapisuje dlouhodobá data v prohlížeči.
      jackpots: state.jackpots, // Trvalý počet získaných jackpotů.
      jackpotCredits: state.jackpotCredits, // Součet kreditů vyplacených za jackpoty a bonusy.
      bestJackpot: state.bestJackpot, // Nejvyšší jednotlivá výplata jackpotu.
    })); // Uzavírá vnořený blok kódu.
  } catch (error) { // Zachytí případnou chybu při práci s úložištěm do proměnné error.

  } // Uzavírá obslužný blok zachycené chyby.
} // Uzavírá funkci saveJackpotStats.

function updateJackpotStats() { // Překreslí počet jackpotů, postup k bonusu i rekordní výplatu.
  const progress = state.jackpots % JACKPOT_REWARD_EVERY; // Počet jackpotů od posledního bonusu.
  elements.jackpotCount.textContent = formatCredits(state.jackpots); // Změní text, který se zobrazí uživateli.
  elements.jackpotProgressText.textContent = progress + " / " + JACKPOT_REWARD_EVERY + " → +" + formatCredits(JACKPOT_REWARD) + " LC"; // Změní text, který se zobrazí uživateli.
  elements.jackpotPayout.textContent = "Celkem " + formatCredits(state.jackpotCredits) + " · rekord " + formatCredits(state.bestJackpot) + " LC"; // Změní text, který se zobrazí uživateli.
  elements.jackpotProgressBar.style.width = progress / JACKPOT_REWARD_EVERY * 100 + "%"; // Změní vzhled prvku přímo z JavaScriptu.
  elements.jackpotProgressTrack.setAttribute("aria-valuenow", String(progress)); // Nastaví atribut HTML prvku, často pro přístupnost.
  elements.jackpotProgressTrack.setAttribute("aria-valuetext", progress + " ze " + JACKPOT_REWARD_EVERY + " jackpotů k bonusu " + formatCredits(JACKPOT_REWARD) + " LC"); // Nastaví atribut HTML prvku, často pro přístupnost.
} // Uzavírá funkci updateJackpotStats.

function updateStats() { // Aktualizuje zůstatek, výhry, kola a dlouhodobé jackpotové statistiky.
  elements.balance.innerHTML = formatCredits(state.credits) + " <small>LC</small>"; // Vloží HTML obsah, zde SVG symbol na válec.
  elements.wins.textContent = String(state.wins); // Změní text, který se zobrazí uživateli.
  elements.games.textContent = String(state.games); // Změní text, který se zobrazí uživateli.
  updateJackpotStats(); // Volá funkci updateJackpotStats, aby provedla příslušnou část logiky.
  const gameWord = state.games === 1 ? " KOLO" : state.games >= 2 && state.games <= 4 ? " KOLA" : " KOL"; // Správný český tvar slova kolo pro počet her.
  elements.historyCount.textContent = state.games + gameWord; // Změní text, který se zobrazí uživateli.
} // Uzavírá funkci updateStats.

function randomSymbol() { // Náhodně vybere jeden ze symbolů automatu.
  const pool = state.horrorMode ? horrorSymbols : symbols; // Vybere běžnou nebo strašidelnou sadu podle aktivního režimu.
  return pool[Math.floor(Math.random() * pool.length)]; // Náhodně vybere symbol z aktuální sady.
} // Uzavírá funkci randomSymbol.

function showSymbol(reel, symbol, index) { // Vykreslí SVG symbol na zvolený válec a nastaví mu čtečkou čitelný název.
  reel.innerHTML = // Vloží HTML obsah, zde SVG symbol na válec.
    '<div class="reel-symbol"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + // Pokračuje ve spojení textu nebo výpočtu na dalším řádku.
    symbol + // Pokračuje ve spojení textu nebo výpočtu na dalším řádku.
    '"></use></svg></div>'; // Dokončuje HTML řetězec s obalem SVG, který se vloží do zobrazení válce.
  reel.setAttribute("aria-label", "Válec " + (index + 1) + ": " + symbolNames[symbol]); // Nastaví atribut HTML prvku, často pro přístupnost.
} // Uzavírá funkci showSymbol.

function setMessage(message, stateName) { // Změní text hlášení a jeho stav, podle kterého CSS vybere barvu.
  elements.result.dataset.state = stateName; // Uloží stav do datového atributu, podle kterého CSS přepne vzhled.
  elements.result.querySelector(".message-text").textContent = message; // Změní text, který se zobrazí uživateli.
} // Uzavírá funkci setMessage.

function renderHistory() { // Znovu sestaví historii včetně barevných štítků a přepínače zobrazení.
  elements.history.replaceChildren(); // Vymaže předchozí obsah prvku.

  if (state.history.length === 0) { // Ověří, zda historie neobsahuje žádný tah.
    state.showFullHistory = false; // Po nové hře znovu nastaví historii do sbaleného zobrazení.
    elements.historyToggle.hidden = true; // Skryje nebo zobrazí prvek uživatelského rozhraní.
    elements.historyToggle.setAttribute("aria-expanded", "false"); // Nastaví atribut HTML prvku, často pro přístupnost.
    const empty = document.createElement("li"); // Prázdná položka se zprávou, že zatím nejsou žádné výsledky.
    empty.className = "empty-history"; // Přiřadí prvku CSS třídu, která určí jeho vzhled.
    empty.innerHTML = '<span aria-hidden="true">◌</span><span>Po první hře se tu objeví tvůj přehled.</span>'; // Vloží HTML obsah, zde SVG symbol na válec.
    elements.history.append(empty); // Připojí nově sestavený prvek do stránky.
    return; // Ukončí vykreslování, protože historie je prázdná a už byla zobrazena zpráva.
  } // Uzavírá větev podmínky if.

  const visibleHistory = state.showFullHistory // Buď celá historie, nebo posledních šest záznamů.
    ? state.history // Vybírá hodnotu podle podmínky ternárního výrazu.
    : state.history.slice(0, HISTORY_COLLAPSED_COUNT); // Vybírá hodnotu podle podmínky ternárního výrazu.

  visibleHistory.forEach(function (entry) { // Spustí následující funkci pro každý prvek seznamu.
    const tier = ["pair", "triple", "diamonds", "jackpot", "loss", "horror-curse", "horror-death"].includes(entry.kind) // Typ výsledku použitý pro barvu a štítek.
      ? entry.kind // Vybírá hodnotu podle podmínky ternárního výrazu.
      : entry.won ? "pair" : "loss"; // Vybírá hodnotu podle podmínky ternárního výrazu.
    const badgeLabels = { // Text štítku pro každý druh výhry nebo prohry.
      pair: "DVOJICE", // Definuje položku pair v právě sestavovaném objektu.
      triple: "TŘI STEJNÉ", // Definuje položku triple v právě sestavovaném objektu.
      diamonds: "DIAMANTY", // Definuje položku diamonds v právě sestavovaném objektu.
      jackpot: entry.bonus > 0 ? "JACKPOT + BONUS" : "JACKPOT", // Definuje položku jackpot v právě sestavovaném objektu.
      loss: "NEVÝHRA", // Definuje běžný štítek pro neúspěšný tah.
      "horror-curse": "KLETBA", // Zvýrazní tah, ve kterém kletba vzala polovinu zůstatku.
      "horror-death": "SMRT", // Zvýrazní tah, ve kterém automat vynuloval celý zůstatek.
    }; // Uzavírá objekt badgeLabels.
    const row = document.createElement("li"); // Nový řádek historie.
    row.className = "history-entry history-entry--" + tier; // Přiřadí prvku CSS třídu, která určí jeho vzhled.
    const detail = document.createElement("span"); // Obal textového názvu a času tahu.
    detail.className = "history-detail"; // Přiřadí prvku CSS třídu, která určí jeho vzhled.
    const title = document.createElement("strong"); // Název kombinace v historii.
    title.textContent = entry.title; // Změní text, který se zobrazí uživateli.
    const heading = document.createElement("span"); // Řádek s názvem kombinace a štítkem.
    heading.className = "history-heading"; // Přiřadí prvku CSS třídu, která určí jeho vzhled.
    const badge = document.createElement("span"); // Barevný štítek druhu výsledku.
    badge.className = "history-badge"; // Přiřadí prvku CSS třídu, která určí jeho vzhled.
    badge.textContent = badgeLabels[tier]; // Změní text, který se zobrazí uživateli.
    heading.append(title, badge); // Připojí nově sestavený prvek do stránky.
    const time = document.createElement("small"); // Čas tahu a výše vsazených LC.
    time.textContent = entry.time + " · sázka " + formatCredits(entry.bet) + " LC"; // Změní text, který se zobrazí uživateli.
    detail.append(heading, time); // Připojí nově sestavený prvek do stránky.
    const amount = document.createElement("span"); // Čistý zisk nebo ztráta zobrazená v historii.
    amount.className = "history-amount"; // Přiřadí prvku CSS třídu, která určí jeho vzhled.
    amount.textContent = entry.won ? "+" + formatCredits(entry.net) + " LC" : entry.kind === "horror-curse" || entry.kind === "horror-death" ? "−" + formatCredits(Math.abs(entry.net)) + " LC" : "−" + formatCredits(entry.bet) + " LC"; // U kleteb a smrti ukáže i celý zvláštní postih, u běžné prohry pouze vsazenou částku.
    row.append(detail, amount); // Připojí nově sestavený prvek do stránky.
    elements.history.append(row); // Připojí nově sestavený prvek do stránky.
  }); // Uzavírá callback procházející položky seznamu.

  elements.historyToggle.hidden = state.history.length <= HISTORY_COLLAPSED_COUNT; // Skryje nebo zobrazí prvek uživatelského rozhraní.
  elements.historyToggle.setAttribute("aria-expanded", String(state.showFullHistory)); // Nastaví atribut HTML prvku, často pro přístupnost.
  elements.historyToggle.textContent = state.showFullHistory // Změní text, který se zobrazí uživateli.
    ? "ZOBRAZIT JEN POSLEDNÍ TAHY" // Vybírá hodnotu podle podmínky ternárního výrazu.
    : "ZOBRAZIT CELOU HISTORII · " + formatCredits(state.history.length); // Vybírá hodnotu podle podmínky ternárního výrazu.
} // Uzavírá funkci renderHistory.

function addHistory(entry) { // Přidá výsledek na začátek historie a aktualizuje seznam.
  state.history.unshift(entry); // Vloží právě odehraný výsledek na začátek historie, aby byl nejnovější nahoře.
  renderHistory(); // Volá funkci renderHistory, aby provedla příslušnou část logiky.
} // Uzavírá funkci addHistory.

function showConfetti(tier) { // Vytvoří barevné konfety podle typu výhry a po chvíli je odstraní.
  const palettes = { // Sady barev pro konfety různých výher.
    triple: ["#f5ca72", "#d65b43", "#fff1ce", "#d49b3d"], // Definuje položku triple v právě sestavovaném objektu.
    diamonds: ["#b8f7ff", "#42d5ed", "#efffff", "#4d8dff", "#8ce7cf"], // Definuje položku diamonds v právě sestavovaném objektu.
    jackpot: ["#ffe27a", "#d84148", "#fff8dc", "#ffad35", "#f4cf77"], // Definuje barvy konfety při jackpotu.
    clover: ["#74d33e", "#36a94d", "#b4ed73", "#e0ffd0"], // Definuje svěží zelené barvy pro tajnou spršku čtyřlístků.
  }; // Uzavírá objekt palettes.
  const horrorPalette = ["#ad1a3d", "#d95775", "#77d5b2", "#24101b", "#e7d8d2"]; // Krvavé a přízračné barvy pro výherní efekt v hororu.
  const colors = state.horrorMode ? horrorPalette : palettes[tier] || palettes.triple; // Zvolí temné barvy v hororu a klasickou paletu ve Vegas.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Zda prohlížeč požaduje omezení animací.
  const count = reducedMotion ? 12 : tier === "jackpot" ? 92 : tier === "diamonds" ? 58 : tier === "clover" ? 42 : tier === "triple" ? 28 : 20; // Zjemní hustotu spršky, aby výsledek nezakryl automat ani historii.
  elements.confetti.replaceChildren(); // Vymaže předchozí obsah prvku.

  for (let index = 0; index < count; index += 1) { // Opakuje příkazy pro každou položku nebo částici.
    const piece = document.createElement("span"); // Jedna konfeta vložená do stránky.
    piece.className = tier === "clover" ? "confetti confetti--clover" : state.horrorMode ? "confetti confetti--horror" : "confetti"; // Zvolí čtyřlístek, hororový střep nebo klasickou konfetu.
    if (tier === "clover") piece.textContent = "🍀"; // Zobrazí místo obdélníkové konfety zelený symbol čtyřlístku.
    piece.style.left = Math.random() * 100 + "%"; // Změní vzhled prvku přímo z JavaScriptu.
    piece.style.setProperty("--confetti-color", colors[Math.floor(Math.random() * colors.length)]); // Nastaví CSS proměnnou, kterou použije animace částice.
    const fallDuration = reducedMotion ? 0.7 : 2 + Math.random(); // Zkrátí cestu konfet a respektuje nastavení omezeného pohybu.
    const fallDelay = reducedMotion ? 0 : Math.random() * 0.35; // Rozloží konfety jen do krátké vlny místo dlouhého doznívání.
    piece.style.setProperty("--fall-duration", fallDuration + "s"); // Nastaví délku pádu konkrétní konfety.
    piece.style.setProperty("--fall-delay", fallDelay + "s"); // Nastaví krátké zpoždění jejího startu.
    elements.confetti.append(piece); // Připojí nově sestavený prvek do stránky.
    window.setTimeout(function () { // Naplánuje jednorázové pokračování po dané prodlevě.
      piece.remove(); // Odstraní dočasnou částici z HTML po skončení její animace.
    }, (fallDuration + fallDelay) * 1000 + 250); // Odstraní konfetu krátce po jejím doletu, aby nezůstávala v DOM.
  } // Uzavírá cyklus for.
} // Uzavírá funkci showConfetti.

function clearWinAnimation() { // Zastaví časovač animace a vymaže její částice i CSS třídy.
  window.clearTimeout(winFxTimer); // Zruší předchozí časovač, aby se stará výherní animace nepřekrývala s novou.
  document.body.classList.remove("horror-jackpot"); // Odstraní krátké tematické zvýraznění po dohrání jackpotu.
  document.body.classList.remove("horror-demon-jackpot"); // Zastaví otřesy automatu po doznění největší démonické výhry.
  elements.winFx.classList.remove("show", "win-fx--pair", "win-fx--triple", "win-fx--diamonds", "win-fx--jackpot", "win-fx--horror-jackpot", "win-fx--demon-jackpot"); // Odebere předchozí styly běžné i démonické výhry.
  elements.winFxCoins.replaceChildren(); // Vymaže předchozí obsah prvku.
} // Uzavírá funkci clearWinAnimation.

function showWinAnimation(amount, tier, winTitle = "") { // Vybere nápis, částice a délku animace podle výherní kombinace.
  clearClassicGlitchEffect(); // Nedovolí, aby krátký signál zůstal vidět pod právě začínající výherní scénou.
  clearWinAnimation(); // Volá funkci clearWinAnimation, aby provedla příslušnou část logiky.
  void elements.winFx.offsetWidth; // Vynutí přepočet rozložení stránky, aby šla stejná CSS animace spustit znovu.

  const messages = { // Nápisy pro jednotlivé druhy výher.
    pair: { kicker: "ŠTĚSTÍ SE USMÁLO", title: "PĚKNÝ ZÁSAH!" }, // Definuje položku pair v právě sestavovaném objektu.
    triple: { kicker: "SKVĚLÁ KOMBINACE", title: "TŘI STEJNÉ!" }, // Definuje položku triple v právě sestavovaném objektu.
    diamonds: { kicker: "TŘI ZÁŘIVÉ KAMENY", title: "DIAMANTY!" }, // Definuje položku diamonds v právě sestavovaném objektu.
    jackpot: { kicker: "HLAVNÍ JACKPOT", title: "JACKPOT!" }, // Definuje položku jackpot v právě sestavovaném objektu.
  }; // Uzavírá objekt messages.
  const horrorJackpot = state.horrorMode && tier === "jackpot"; // Rozliší temný jackpot od slavnostního kasinového jackpotu.
  const demonJackpot = horrorJackpot && winTitle === "Démonův jackpot"; // Vyhradí ještě silnější finální efekt pro tři stejné démony.
  if (horrorJackpot) document.body.classList.add("horror-jackpot"); // Zabarví i zprávu pod automatem, dokud běží hororový jackpot.
  if (demonJackpot) document.body.classList.add("horror-demon-jackpot"); // Rozechvěje celý kabinet a jeho otevřený strojní vnitřek.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Zda prohlížeč požaduje omezení animací.
  const message = messages[tier] || messages.pair; // Nápisy zvolené pro právě padlou výhru.
  elements.winFxKicker.textContent = demonJackpot ? "BRÁNA PODSVĚTÍ OTEVŘENA" : horrorJackpot ? "TEMNOTA TI ZAPLATILA" : message.kicker; // Odliší příchod démona od ostatních temných jackpotů.
  elements.winFxTitle.textContent = demonJackpot ? "DÉMON SE PROBUDIL!" : horrorJackpot ? (winTitle || "PROKLETÝ JACKPOT").toUpperCase() + "!" : message.title; // Zobrazí démonické probuzení, jiný temný jackpot nebo běžný titulek.
  elements.winFxAmount.textContent = "VÝPLATA +" + formatCredits(amount) + " LC"; // Změní text, který se zobrazí uživateli.
  elements.winFx.classList.add("win-fx--" + tier); // Přidá CSS třídu, která spustí příslušný vzhled nebo animaci.
  if (horrorJackpot) elements.winFx.classList.add("win-fx--horror-jackpot"); // Přepne pozadí a pečeť na unikátní temný efekt.
  if (demonJackpot) elements.winFx.classList.add("win-fx--demon-jackpot"); // Spustí finální démonickou pečeť, výboj a probuzení tváře.

  const particleCount = reducedMotion ? 8 : demonJackpot ? 180 : horrorJackpot ? 110 : { pair: 12, triple: 22, diamonds: 38, jackpot: 72 }[tier] || 12; // Zachová sílu vzácných výher a zklidní běžné trojice.

  for (let index = 0; index < particleCount; index += 1) { // Opakuje příkazy pro každou položku nebo částici.
    const particle = document.createElement("span"); // Jedna padající mince nebo jeden krystal.
    const isCrystal = tier === "diamonds"; // Určuje, zda částicí bude krystal místo mince.
    particle.className = demonJackpot ? "win-demon-ember" : horrorJackpot ? "win-rune" : isCrystal ? "win-crystal" : "win-coin"; // Oddělí žhavé démonické úlomky od obvyklých run, krystalů a mincí.
    if (horrorJackpot && !demonJackpot) particle.textContent = index % 3 === 0 ? "666" : index % 3 === 1 ? "✦" : "ᚷ"; // Střídá číslo, hvězdu a runu jen u ostatních temných jackpotů.
    else if (!isCrystal) particle.textContent = "LC"; // Přidá označení kreditů jen běžným mincím.
    particle.style.left = Math.random() * 100 + "%"; // Změní vzhled prvku přímo z JavaScriptu.
    particle.style.setProperty("--coin-size", (demonJackpot ? 7 : tier === "jackpot" ? 18 : tier === "diamonds" ? 15 : 13) + Math.random() * (demonJackpot ? 16 : tier === "jackpot" ? 14 : tier === "diamonds" ? 11 : 9) + "px"); // Zmenší běžné mince a krystaly, ale ponechá ohnivé střepy drobné.
    particle.style.setProperty("--coin-duration", (demonJackpot ? 8.5 : horrorJackpot ? 5.8 : tier === "jackpot" ? 2.4 : 1.8) + Math.random() * (demonJackpot ? 3 : horrorJackpot ? 1.4 : 0.8) + "s"); // Zkrátí běžný déšť a zachová dlouhé dohasínání hororového finále.
    particle.style.setProperty("--coin-delay", Math.random() * (demonJackpot ? 2 : horrorJackpot ? 1.2 : tier === "jackpot" ? 0.65 : 0.3) + "s"); // Srovná nástup částic do svižnějších vln.
    particle.style.setProperty("--coin-drift", Math.round(Math.random() * (demonJackpot ? 620 : horrorJackpot ? 460 : tier === "jackpot" ? 260 : 180) - (demonJackpot ? 310 : horrorJackpot ? 230 : tier === "jackpot" ? 130 : 90)) + "px"); // Rozptýlí démonické úlomky po celé ploše obrazovky.
    elements.winFxCoins.append(particle); // Připojí nově sestavený prvek do stránky.
  } // Uzavírá cyklus for.

  elements.winFx.classList.add("show"); // Přidá CSS třídu, která spustí příslušný vzhled nebo animaci.
  winFxTimer = window.setTimeout(function () { // Naplánuje jednorázové pokračování po dané prodlevě.
    clearWinAnimation(); // Volá funkci clearWinAnimation, aby provedla příslušnou část logiky.
  }, reducedMotion ? WIN_ANIMATION_DURATIONS.reducedMotion : demonJackpot ? WIN_ANIMATION_DURATIONS.demonJackpot : horrorJackpot ? WIN_ANIMATION_DURATIONS.horrorJackpot : WIN_ANIMATION_DURATIONS[tier] || WIN_ANIMATION_DURATIONS.pair); // Nechá démonické probuzení doznít déle než ostatní temné výhry.
} // Uzavírá funkci showWinAnimation.

function openReset() { // Otevře dialog, ve kterém hráč potvrdí novou návštěvu.
  if (state.isSpinning) return; // Zabrání spuštění dalšího kola, dokud se válce točí.
  cancelClassicHorrorBreach(); // Zruší závěrečný přechod, pokud hráč otevře reset během posledního varování.
  stopClassicGlitch(); // Zastaví tajemný signál, aby se nepřekrýval s potvrzovacím dialogem.
  elements.resetOverlay.hidden = false; // Skryje nebo zobrazí prvek uživatelského rozhraní.
  elements.resetOverlay.classList.add("show"); // Přidá CSS třídu, která spustí příslušný vzhled nebo animaci.
  window.setTimeout(function () { // Naplánuje jednorázové pokračování po dané prodlevě.
    elements.cancelReset.focus(); // Přesune fokus klávesnice na tento ovládací prvek.
  }, 30); // Uzavírá callback časovače setTimeout.
} // Uzavírá funkci openReset.

function closeReset() { // Zavře dialog a vrátí fokus na tlačítko nové hry.
  elements.resetOverlay.classList.remove("show"); // Odebere CSS třídu a vypne její vzhled nebo animaci.
  elements.resetOverlay.hidden = true; // Skryje nebo zobrazí prvek uživatelského rozhraní.
  elements.resetButton.focus(); // Přesune fokus klávesnice na tento ovládací prvek.
  scheduleClassicGlitch(); // Po zavření dialogu znovu zařadí případný signál, pokud je klasický režim klidný.
} // Uzavírá funkci closeReset.

function startNewSession() { // Resetuje kredit, počet kol a historii této návštěvy, ale ponechá trvalé jackpoty.
  state.credits = STARTING_CREDITS; // Vrátí kreditní zůstatek na výchozí hodnotu pro novou hru.
  state.wins = 0; // Vynuluje počet výher při zahájení nové hry.
  state.games = 0; // Vynuluje počet odehraných kol při zahájení nové hry.
  state.history = []; // Vymaže historii výsledků pro novou hru.
  state.showFullHistory = false; // Po nové hře znovu nastaví historii do sbaleného zobrazení.
  state.horrorMode = false; // Nová návštěva vždy začíná v běžném režimu automatu.
  state.horrorDead = false; // Nová návštěva odstraní případný stav smrti.
  resetClassicEscalation(); // Nová hra začne znovu první klidnou fází tajemných událostí.
  setControlsDisabled(false); // Odemkne válce a sázku, pokud nová hra navazuje na stav smrti.
  document.body.classList.remove("horror-mode", "horror-dead", "horror-curse-effect", "horror-death-effect", "horror-transition-in", "horror-transition-out"); // Vrátí vzhled stránky do normálu.
  window.clearTimeout(horrorEffectTimer); // Zastaví případnou animaci z předchozí návštěvy.
  window.clearTimeout(horrorTransitionTimer); // Zruší nedokončený přechod režimu při nové hře.
  window.clearTimeout(horrorSecretSpinTimer); // Zruší čekající tajný spin při zahájení nové hry.

  elements.reels.forEach(function (reel, index) { // Spustí následující funkci pro každý prvek seznamu.
    reel.classList.remove("win", "spinning", "stopped"); // Odebere CSS třídu a vypne její vzhled nebo animaci.
    showSymbol(reel, ["cherry", "seven", "diamond"][index], index); // Volá funkci showSymbol, aby provedla příslušnou část logiky.
  }); // Uzavírá callback procházející položky seznamu.

  clearClassicGlitchEffect(); // Před roztočením sejme případné bliknutí z čela automatu.
  clearWinAnimation(); // Volá funkci clearWinAnimation, aby provedla příslušnou část logiky.
  elements.confetti.replaceChildren(); // Vymaže předchozí obsah prvku.
  elements.machineStatusText.textContent = "PŘIPRAVENO KE HŘE"; // Změní text, který se zobrazí uživateli.
  elements.machineStatus.dataset.state = "ready"; // Uloží stav do datového atributu, podle kterého CSS přepne vzhled.
  setMessage("Nová návštěva začíná. Hodně štěstí!", "ready"); // Volá funkci setMessage, aby provedla příslušnou část logiky.
  updateStats(); // Volá funkci updateStats, aby provedla příslušnou část logiky.
  renderHistory(); // Volá funkci renderHistory, aby provedla příslušnou část logiky.
  closeReset(); // Volá funkci closeReset, aby provedla příslušnou část logiky.
} // Uzavírá funkci startNewSession.

function pullLever() { // Přidá páce třídu pro zatažení a po 520 ms ji odstraní.
  elements.lever.classList.remove("pulled"); // Odebere CSS třídu a vypne její vzhled nebo animaci.
  void elements.lever.offsetWidth; // Vynutí přepočet rozložení stránky, aby šla stejná CSS animace spustit znovu.
  elements.lever.classList.add("pulled"); // Přidá CSS třídu, která spustí příslušný vzhled nebo animaci.
  window.setTimeout(function () { // Naplánuje jednorázové pokračování po dané prodlevě.
    elements.lever.classList.remove("pulled"); // Odebere CSS třídu a vypne její vzhled nebo animaci.
  }, 520); // Uzavírá callback časovače setTimeout.
} // Uzavírá funkci pullLever.

function setControlsDisabled(disabled) { // Vypne běžné ovládání kola a po smrti zamkne samotné hraní.
  const spinLocked = disabled || state.horrorDead || ultimateShowcaseRunning; // Při animaci, smrti nebo testu nelze spustit další roztočení.
  elements.spinButton.disabled = spinLocked; // Zamkne tlačítko roztočení, pokud se válce točí nebo hráč zemřel.
  elements.lever.disabled = spinLocked; // Zamkne páku, pokud se válce točí nebo hráč zemřel.
  elements.bet.disabled = spinLocked; // Zamkne volbu sázky, pokud se válce točí nebo hráč zemřel.
  elements.resetButton.disabled = disabled || ultimateShowcaseRunning; // Během testu nedovolí přerušit běžící posloupnost resetem.
} // Uzavírá funkci setControlsDisabled.

function payoutFor(results, bet) { // Rozpozná výherní kombinaci a vrátí částku, název a typ výhry.
  const allMatch = results.every(function (symbol) { // Výsledek kontroly, zda jsou všechny symboly shodné.
    return symbol === results[0]; // Vrací hodnotu symbol === results[0] zpět do místa, odkud byla funkce zavolána.
  }); // Uzavírá vnořený blok kódu.

  if (allMatch && state.horrorMode && results[0] === "skull") return { amount: 0, title: "Kletba lebky", kind: "horror-curse", penalty: 0.5 }; // Tři lebky seberou polovinu hráčova zůstatku.
  if (allMatch && state.horrorMode && results[0] === "eye") return { amount: 0, title: "Zlé oko", kind: "horror-curse", penalty: 0.25 }; // Tři oka proklejí čtvrtinu hráčova zůstatku.
  if (allMatch && state.horrorMode && results[0] === "tombstone") return { amount: 0, title: "Náhrobek smrti", kind: "horror-death" }; // Tři náhrobky okamžitě vynulují všechny kredity.
  if (allMatch && state.horrorMode && results[0] === "ghost") return { amount: bet * 20, title: "Seance duchů", kind: "triple" }; // Tři duchové vyplatí dvacetinásobek sázky.
  if (allMatch && state.horrorMode && results[0] === "bat") return { amount: bet * 15, title: "Krvavý měsíc", kind: "triple" }; // Tři netopýři vyplatí patnáctinásobek sázky.
  if (allMatch && state.horrorMode && (results[0] === "reaper" || results[0] === "seven")) return { amount: bet * 50, title: results[0] === "reaper" ? "Žně smrti" : "Prokleté sedmičky", kind: "jackpot" }; // Trojice smrtky nebo sedmiček vyplatí padesátinásobný hororový jackpot.
  if (allMatch && state.horrorMode && results[0] === "demon") return { amount: bet * 100, title: "Démonův jackpot", kind: "jackpot" }; // Tři stejné démonické tváře vyplatí stonásobný hororový jackpot.
  if (!allMatch && state.horrorMode && results.filter(function (symbol) { return symbol === "eye"; }).length === 2 && results.includes("skull")) return { amount: 0, title: "Zrcadlová kletba", kind: "horror-curse", penalty: 0.2 }; // Dvě oči a jedna lebka odeberou pětinu zůstatku.
  if (allMatch && results[0] === "seven") return { amount: bet * 20, title: "Hlavní jackpot", kind: "jackpot" }; // Tři sedmičky dají hlavní jackpot v běžném režimu.
  if (allMatch && results[0] === "diamond") return { amount: bet * 8, title: "Tři diamanty", kind: "diamonds" }; // Vybere výherní větev podle výsledné kombinace.
  if (allMatch) return { amount: bet * 5, title: "Tři stejné symboly", kind: "triple" }; // Vybere výherní větev podle výsledné kombinace.

  const hasPair = // Výsledek kontroly, zda se alespoň dva symboly shodují.
    results[0] === results[1] || // Porovná symboly na válcích 1 a 2, aby zjistil jejich shodu.
    results[0] === results[2] || // Porovná symboly na válcích 1 a 3, aby zjistil jejich shodu.
    results[1] === results[2]; // Porovná symboly na válcích 2 a 3, aby zjistil jejich shodu.

  if (hasPair) return { amount: Math.round(bet * (state.horrorMode ? 2 : 1.5)), title: "Dva stejné symboly", kind: "pair" }; // V hororu zvýší výplatu za dvojici na dvojnásobek sázky.
  return { amount: 0, title: "Bez výhry", kind: "loss" }; // Vrací hodnotu { amount: 0, title: "Bez výhry", kind: "loss" } zpět do místa, odkud byla funkce zavolána.
} // Uzavírá funkci payoutFor.

function finishGame(results, bet, secretOutcome = false) { // Vyhodnotí výhru, náhodné hororové riziko, animace a záznam tahu.
  const payout = payoutFor(results, bet); // Zjistí běžnou výhru nebo hororový jackpot za tři smrtky.
  const winningSymbols = new Set(); // Uchovává indexy válců, které patří do výherní kombinace.
  let horrorRisk = { kind: "none", loss: 0 }; // Připraví prázdný výsledek rizika pro běžný i hororový režim.

  if (payout.kind === "triple" || payout.kind === "diamonds" || payout.kind === "jackpot" || payout.kind === "horror-curse" || payout.kind === "horror-death") { // Zvýrazní všechny válce u výhry i speciální kletby nebo smrti.
    results.forEach(function (_, index) { winningSymbols.add(index); }); // Označí každý válec jako součást trojice.
  } else if (payout.kind === "pair") { // U dvojice zvýrazní pouze dva shodné válce.
    if (results[0] === results[1]) { // Ověří, zda souhlasí první a druhý válec.
      winningSymbols.add(0); // Označí první válec jako výherní.
      winningSymbols.add(1); // Označí druhý válec jako výherní.
    } else if (results[0] === results[2]) { // Jinak zkontroluje shodu prvního a třetího válce.
      winningSymbols.add(0); // Označí první válec jako výherní.
      winningSymbols.add(2); // Označí třetí válec jako výherní.
    } else { // Poslední možností je shoda druhého a třetího válce.
      winningSymbols.add(1); // Označí druhý válec jako výherní.
      winningSymbols.add(2); // Označí třetí válec jako výherní.
    } // Uzavírá hledání dvou shodných symbolů.
  } // Uzavírá rozhodnutí, které válce tvoří výhru.

  elements.reels.forEach(function (reel, index) { // Aktualizuje zvýraznění všech tří válců.
    reel.classList.remove("win"); // Nejdříve odstraní případné zvýraznění z předchozího kola.
    if (winningSymbols.has(index)) reel.classList.add("win"); // Přidá výherní vzhled jen válcům patřícím do kombinace.
  }); // Uzavírá úpravu vzhledu válců.

  if (payout.amount > 0) { // Zpracuje výherní kombinaci a její výplatu.
    let jackpotBonus = 0; // Připraví případnou odměnu za dosažení každého třetího jackpotu.
    if (payout.kind === "jackpot") { // Aktualizuje dlouhodobé statistiky při jackpotu.
      state.jackpots += 1; // Zvýší celkový počet získaných jackpotů.
      state.bestJackpot = Math.max(state.bestJackpot, payout.amount); // Uloží vyšší rekord, pokud aktuální výplata dosavadní překoná.
      if (state.jackpots % JACKPOT_REWARD_EVERY === 0) jackpotBonus = JACKPOT_REWARD; // Přidělí milníkový bonus po každých třech jackpotech.
      state.jackpotCredits += payout.amount + jackpotBonus; // Přičte jackpot i jeho bonus do dlouhodobého součtu.
      saveJackpotStats(); // Uloží upravené jackpotové statistiky do prohlížeče.
    } // Uzavírá aktualizaci statistik jackpotu.

    state.credits += payout.amount; // Přičte výherní částku hráči ještě před hororovým rizikem.
    state.credits += jackpotBonus; // Přičte případný bonus za jackpotový milník.
    state.wins += 1; // Zapíše výherní kombinaci do počtu výher.
    const totalPayout = payout.amount + jackpotBonus; // Spočítá celkovou odměnu včetně bonusu.
    horrorRisk = secretOutcome ? { kind: "none", loss: 0 } : resolveHorrorRisk(); // Tajné kódy ukážou přesný výsledek, ostatní hororová kola dál losují riziko.
    const net = totalPayout - bet - horrorRisk.loss; // Vypočítá čistý dopad tahu po sázce a případném hororovém postihu.
    const historyKind = horrorRisk.kind === "death" ? "horror-death" : horrorRisk.kind === "curse" ? "horror-curse" : payout.kind; // Zvolí odpovídající historii pro běžnou výhru, kletbu nebo smrt.
    const historyTitle = horrorRisk.kind === "death" ? "SMRT PO VÝHŘE: " + payout.title : horrorRisk.kind === "curse" ? "KLETBA PO VÝHŘE: " + payout.title : payout.title; // Přidá do historie jasný popis hororového zásahu.

    if (horrorRisk.kind === "death") { // Smrt přeruší výherní oslavu a ukáže nejtvrdší hororový efekt.
      clearWinAnimation(); // Odstraní běžný výherní nápis, aby ho nepřekryla smrt.
      triggerHorrorEffect("death"); // Zatřese automatem a přehraje krvavý záblesk.
      setMessage("SMRTKA SI TĚ VZALA. Zůstatek je 0 LC. Zadej 911 pro záchranu.", "loss"); // Vysvětlí smrt a nouzový návrat.
    } else { // Bez smrti se zobrazí běžná výherní animace a případná kletba.
      showWinAnimation(totalPayout, payout.kind, payout.title); // Přehraje tematickou animaci včetně názvu hororového jackpotu.
      if (horrorRisk.kind !== "curse" && payout.title !== "Tři stejné symboly" && state.horrorMode && payout.kind === "triple") { // Pojmenuje zvláštní výherní trojice jako seanci nebo krvavý měsíc.
        setMessage(payout.title + "! Výhra " + formatCredits(totalPayout) + " LC.", "win"); // Vypíše název a odměnu strašidelné trojice.
        showConfetti("diamonds"); // Přidá studeně modré světelné částice k nadpřirozené výhře.
      } else if (horrorRisk.kind === "curse") { // Kletba ponechá výhru, ale vezme polovinu aktuálního zůstatku.
        triggerHorrorEffect("curse"); // Zatřese automatem a rozsvítí krvavou atmosféru.
        setMessage("Výhra " + formatCredits(totalPayout) + " LC — kletba ti vzala polovinu zůstatku (" + formatCredits(horrorRisk.loss) + " LC).", "loss"); // Zobrazí výhru i přesnou výši následné ztráty.
      } else if (payout.kind === "jackpot") { // Ukáže zprávu pro jackpot bez hororového postihu.
        setMessage(state.horrorMode ? payout.title.toUpperCase() + "! " + (jackpotBonus > 0 ? "BONUS " + formatCredits(jackpotBonus) + " LC!" : "Výhra " + formatCredits(payout.amount) + " LC!") : jackpotBonus > 0 ? "JACKPOT + BONUS " + formatCredits(jackpotBonus) + " LC!" : "Tři sedmičky! Výhra " + formatCredits(payout.amount) + " LC!", "jackpot"); // Ukáže konkrétní název hororového jackpotu nebo původní kasinovou hlášku.
        showConfetti("jackpot"); // Spustí zlaté konfety pro velký jackpot.
      } else if (payout.kind === "triple") { // Ukáže zprávu pro tři stejné symboly.
        setMessage("Tři stejné symboly! Skvělá výhra " + formatCredits(payout.amount) + " LC.", "win"); // Vypíše částku vyhranou za trojici.
        showConfetti("triple"); // Spustí zlatavé konfety pro trojici.
      } else if (payout.kind === "diamonds") { // Ukáže zprávu pro diamantový jackpot.
        setMessage("Tři diamanty! Zářivá výhra " + formatCredits(payout.amount) + " LC.", "win"); // Vypíše částku vyhranou za diamanty.
        showConfetti("diamonds"); // Spustí modré krystalové konfety.
      } else { // Zbývá běžná výhra za dvojici.
        setMessage("Pěkný zásah! Výplata " + formatCredits(payout.amount) + " LC.", "win"); // Vypíše výplatu za dva stejné symboly.
      } // Uzavírá výběr zprávy pro výhru.
    } // Uzavírá výherní větev včetně hororového rizika.

    addHistory({ // Přidá tento tah na začátek seznamu historie.
      title: historyTitle, // Zobrazí název kombinace nebo informaci o kletbě či smrti.
      kind: historyKind, // Určí barvu a štítek položky historie.
      bonus: jackpotBonus, // Uchová bonus přiznaný za jackpotový milník.
      time: new Intl.DateTimeFormat("cs-CZ", { hour: "2-digit", minute: "2-digit" }).format(new Date()), // Přidá aktuální čas v českém formátu.
      bet: bet, // Uloží výši sázky v tomto kole.
      net: net, // Uloží skutečnou čistou změnu kreditů po všech efektech.
      won: horrorRisk.kind !== "death", // Smrt označí jako prohru, i když před ní padla výherní kombinace.
    }); // Uzavírá záznam výherního tahu.
  } else { // Zpracuje běžnou prohru nebo speciální hororovou kombinaci.
    if (payout.kind === "horror-death") { // Tři náhrobky způsobí smrt bez dalšího náhodného hodu.
      const lostCredits = state.credits; // Uloží zůstatek, který smrtka hráči vezme.
      state.credits = 0; // Vynuluje veškeré kredity.
      state.horrorDead = true; // Zamkne další tah až do záchranného kódu 911.
      document.body.classList.add("horror-dead"); // Ponechá automat po smrti vyhaslý.
      horrorRisk = { kind: "death", loss: lostCredits }; // Zapíše smrt jako zvláštní hororové riziko.
    } else if (payout.kind === "horror-curse") { // Tři lebky nebo oči spustí svou konkrétní kletbu.
      const creditsBeforeCurse = state.credits; // Zapamatuje si zůstatek po odečtení sázky.
      state.credits = Math.floor(creditsBeforeCurse * (1 - payout.penalty)); // Ponechá hráči polovinu nebo tři čtvrtiny kreditů.
      horrorRisk = { kind: "curse", loss: creditsBeforeCurse - state.credits }; // Uloží přesnou částku odebranou kletbou.
    } else { // U běžné prohry se stále losuje náhodná kletba nebo smrt.
      horrorRisk = secretOutcome ? { kind: "none", loss: 0 } : resolveHorrorRisk(); // Obyčejná prohra může přinést riziko, tajná kombinace zůstane přesná.
    } // Uzavírá výběr pevné nebo náhodné hororové události.
    const historyKind = horrorRisk.kind === "death" ? "horror-death" : horrorRisk.kind === "curse" ? "horror-curse" : "loss"; // Zvolí odpovídající typ záznamu.
    const historyTitle = horrorRisk.kind === "death" ? "SMRT: " + payout.title : horrorRisk.kind === "curse" ? "KLETBA: " + payout.title : payout.title; // Zapíše kletbu nebo smrt čitelně do historie.
    const net = state.horrorMode ? -bet - horrorRisk.loss : 0; // V hororu započítá sázku i zvláštní ztrátu.

    if (horrorRisk.kind === "death") { // Smrtící výsledek ukončí možnost dalšího tahu.
      triggerHorrorEffect("death"); // Spustí nejsilnější zatřesení a krvavý záblesk.
      setMessage("SMRTKA SI TĚ VZALA. Zůstatek je 0 LC. Zadej 911 pro záchranu.", "loss"); // Vysvětlí ztrátu všech kreditů a cestu zpět.
    } else if (horrorRisk.kind === "curse") { // Kletba odebere část zůstatku a přehraje její vlastní animaci.
      triggerHorrorEffect("curse"); // Spustí krátké zatřesení automatu.
      const curseName = payout.kind === "horror-curse" ? payout.title : "Kletba"; // Pojmenuje lebku, oko či zrcadlo, jinak náhodné prokletí.
      const share = payout.penalty === 0.25 ? "čtvrtinu" : payout.penalty === 0.2 ? "pětinu" : "polovinu"; // Rozliší ztrátu čtvrtiny, pětiny nebo poloviny.
      setMessage(curseName + " ti vzala " + share + " zůstatku (" + formatCredits(horrorRisk.loss) + " LC). Zpět: 911.", "loss"); // Ukáže přesnou ztrátu i návratový kód.
    } else if (state.horrorMode) { // Běžná hororová prohra ponechá temnou náladu.
      setMessage("Válce minuly. Temnota čeká na další tah.", "loss"); // Zobrazí zlověstnou zprávu pro neúspěšné kolo.
    } else { // Mimo hororový režim zůstane původní proherní zpráva.
      setMessage("Tentokrát bez výhry. Každý tah přináší novou šanci.", "loss"); // Vypíše standardní informaci o prohře.
    } // Uzavírá výběr zprávy pro prohru.

    addHistory({ // Přidá běžnou prohru nebo hororový postih do historie.
      title: historyTitle, // Zobrazí běžnou prohru, kletbu nebo smrt.
      kind: historyKind, // Určí barvu a štítek v seznamu.
      time: new Intl.DateTimeFormat("cs-CZ", { hour: "2-digit", minute: "2-digit" }).format(new Date()), // Přidá aktuální čas v českém formátu.
      bet: bet, // Uloží výši sázky v tomto kole.
      net: net, // Uloží čistou ztrátu kreditů v hororovém režimu.
      won: false, // Označí tento tah jako prohru.
    }); // Uzavírá záznam prohraného tahu.
  } // Uzavírá rozdělení na výhru a prohru.

  updateStats(); // Obnoví zůstatek i počítadla po vyhodnocení tahu.
  if (state.horrorDead) { // Zobrazí stav ukončené hororové hry.
    elements.machineStatusText.textContent = "SMRTKA SI TĚ VZALA"; // Oznámí, že hráč v hororovém režimu zemřel.
    elements.machineStatus.dataset.state = "horror-dead"; // Předá CSS informaci, že další tah je zamčený.
  } else if (state.horrorMode) { // Zachová zlověstný stav, dokud se hráč nevrátí kódem 911.
    elements.machineStatusText.textContent = "TEMNOTA ČEKÁ"; // Zobrazí trvalý stav hororového automatu.
    elements.machineStatus.dataset.state = "horror"; // Zachová strašidelný vzhled stavového štítku.
  } else { // V běžném režimu vrátí stav automatu na připraveno.
    elements.machineStatusText.textContent = "PŘIPRAVENO KE HŘE"; // Oznámí, že automat může začít další kolo.
    elements.machineStatus.dataset.state = "ready"; // Vrátí původní barvu stavového štítku.
  } // Uzavírá výběr konečného stavu automatu.
  state.isSpinning = false; // Ukončí stav animace válců.
  setControlsDisabled(ultimateShowcaseRunning || document.body.classList.contains("horror-curse-effect") || document.body.classList.contains("horror-death-effect")); // Ponechá ovládání zamčené během ukázky, kletby, jumpscare i smrti.
} // Uzavírá funkci finishGame.
async function spin(forcedResults = null, secretOutcome = false) { // Ověří sázku, strhne kredit a asynchronně roztočí všechny tři válce.
  if (!Array.isArray(forcedResults)) forcedResults = null; // Klikací událost z běžného ovládání se nepovažuje za vynucený výsledek.
  if (state.isSpinning || state.horrorDead || !elements.resetOverlay.hidden || document.body.classList.contains("classic-signal-glitch--breach")) return; // Zabrání kolu během točení, smrti, dialogu nebo poslední závady.

  const bet = Number(elements.bet.value); // Výše sázky pro právě hrané kolo.
  if (!Number.isFinite(bet) || bet <= 0) { // Ověří podmínku v závorkách; při pravdivém výsledku provede následující příkaz nebo blok.
    setMessage("Vyber platnou výši sázky.", "warning"); // Volá funkci setMessage, aby provedla příslušnou část logiky.
    return; // Ukončí kolo, protože vybraná sázka nemá platnou hodnotu.
  } // Uzavírá větev podmínky if.

  if (state.credits < bet) { // Zabrání sázce, na kterou hráč nemá dost kreditů.
    setMessage("Na tuto sázku už nemáš dost virtuálních kreditů.", "warning"); // Volá funkci setMessage, aby provedla příslušnou část logiky.
    return; // Ukončí kolo, protože zůstatek nestačí na zvolenou sázku.
  } // Uzavírá větev podmínky if.

  clearClassicGlitchEffect(); // Před roztočením sejme případné bliknutí z čela automatu.
  clearWinAnimation(); // Volá funkci clearWinAnimation, aby provedla příslušnou část logiky.
  elements.confetti.replaceChildren(); // Vymaže předchozí obsah prvku.
  pullLever(); // Volá funkci pullLever, aby provedla příslušnou část logiky.
  state.isSpinning = true; // Označí automat jako právě roztočený, aby nešlo spustit další kolo.
  setControlsDisabled(true); // Volá funkci setControlsDisabled, aby provedla příslušnou část logiky.
  elements.reels.forEach(function (reel) { // Spustí následující funkci pro každý prvek seznamu.
    reel.classList.remove("win", "stopped"); // Odebere CSS třídu a vypne její vzhled nebo animaci.
    reel.classList.add("spinning"); // Přidá CSS třídu, která spustí příslušný vzhled nebo animaci.
  }); // Uzavírá callback procházející položky seznamu.

  state.credits -= bet; // Odečte vsazené kredity od zůstatku před roztočením válců.
  state.games += 1; // Započítá právě zahájené kolo.
  updateStats(); // Volá funkci updateStats, aby provedla příslušnou část logiky.
  if (!ultimateShowcaseRunning) setMessage("Válce se roztáčejí. Držíme palce…", "spinning"); // Při ukázce ponechá popis aktuálního scénáře viditelný i během tahu.
  if (!ultimateShowcaseRunning) elements.machineStatusText.textContent = "VÁLCE SE TOČÍ"; // Při běžném kole ukáže stav válců, během ukázky zachová její pořadové číslo.
  elements.machineStatus.dataset.state = "spinning"; // Uloží stav do datového atributu, podle kterého CSS přepne vzhled.

  const results = forcedResults || [randomSymbol(), randomSymbol(), randomSymbol()]; // Použije tajný předem určený výsledek, jinak vylosuje tři náhodné symboly.
  const durations = [980, 1450, 1920]; // Prodlevy před zastavením jednotlivých válců.

  await Promise.all(elements.reels.map(function (reel, index) { // Vytvoří nový seznam převedením každé položky.
    return new Promise(function (resolve) { // Vytvoří příslib dokončení jednoho válce; funkce resolve jej splní po zastavení.
      const interval = window.setInterval(function () { // ID časovače rychlého střídání symbolů na válci.
        showSymbol(reel, randomSymbol(), index); // Volá funkci showSymbol, aby provedla příslušnou část logiky.
      }, 85); // Uzavírá callback časovače setInterval.
      window.setTimeout(function () { // Naplánuje jednorázové pokračování po dané prodlevě.
        window.clearInterval(interval); // Zastaví pravidelné přepínání symbolů po doběhnutí válce.
        reel.classList.remove("spinning"); // Odebere CSS třídu a vypne její vzhled nebo animaci.
        reel.classList.add("stopped"); // Přidá CSS třídu, která spustí příslušný vzhled nebo animaci.
        showSymbol(reel, results[index], index); // Volá funkci showSymbol, aby provedla příslušnou část logiky.
        resolve(); // Volá funkci resolve, aby provedla příslušnou část logiky.
      }, durations[index]); // Uzavírá callback časovače setTimeout.
    }); // Uzavírá vnořený blok kódu.
  })); // Uzavírá vnořený blok kódu.

  finishGame(results, bet, secretOutcome); // Předá informaci, zda výsledek pochází z tajného kódu.
} // Uzavírá funkci spin.

function activateHorrorMode() { // Otevře hororový svět dramatickým přechodem a přepne symboly i pravidla.
  if (state.horrorMode) return; // Zabrání opětovnému vstupu do již aktivního režimu.
  stopClassicGlitch(); // Vypne klasický signál při skutečném vstupu do režimu 666.
  window.clearTimeout(horrorTransitionTimer); // Zruší případný přechod, který ještě dobíhá.
  state.horrorMode = true; // Zapne hororová pravidla pro následující tahy.
  state.horrorDead = false; // Zajistí, že nový vstup nezačne ve stavu smrti.
  setHorrorCopy(true); // Promění názvy, varování i nápisy automatu ještě před vstupní animací.
  document.body.classList.remove("horror-transition-out", "horror-dead", "horror-curse-effect", "horror-death-effect"); // Odstraní staré světelné a smrtící stavy.
  document.body.classList.add("horror-mode", "horror-transition-in"); // Přidá temný vzhled a spustí dlouhý vstupní přechod.
  elements.reels.forEach(function (reel, index) { // Projde všechny válce a odhalí na nich hororové symboly.
    showSymbol(reel, randomSymbol(), index); // Vybere lebku, ducha, sedmičku nebo jiný symbol z temné sady.
  }); // Uzavírá přípravu hororových válců.
  elements.machineStatusText.textContent = "NĚCO SE PROBUDILO"; // Zobrazí první varování během přechodu.
  elements.machineStatus.dataset.state = "horror"; // Přepne stavový štítek do krvavého hororového vzhledu.
  if (!ultimateShowcaseRunning) setMessage("20 % šance na kletbu, 4 % na smrt. Duchové 20×, netopýři 15×, sedmičky a smrtka 50×, tři démoni 100×. Zpět: 911.", "loss"); // Při běžném vstupu vysvětlí rizika; ukázka ponechá svůj popis přechodu.
  setControlsDisabled(true); // Během vstupní animace zabrání spuštění tahu pod přechodovou vrstvou.
  updateStats(); // Obnoví údaje po vstupu do hororu.
  horrorTransitionTimer = window.setTimeout(function () { // Nechá temný přechod několik sekund doznít.
    document.body.classList.remove("horror-transition-in"); // Odkryje plně rozsvícenou hororovou podobu automatu.
    setControlsDisabled(ultimateShowcaseRunning); // Odemkne běžnou hru, ale ovládání ponechá zamčené při ukázce 000.
    horrorTransitionTimer = 0; // Označí konec vstupního přechodu.
  }, HORROR_ENTER_TRANSITION_DURATION); // Nastaví délku děsivého vstupního přechodu.
} // Uzavírá funkci vstupu do hororového režimu.

function leaveHorrorMode() { // Vrátí hráče z hororu záchranným přechodem po zadání 911.
  if (!state.horrorMode) return; // Neudělá nic, pokud hororový režim není zapnutý.
  window.clearTimeout(horrorTransitionTimer); // Zastaví předchozí přechod před spuštěním záchranného světla.
  window.clearTimeout(horrorEffectTimer); // Zastaví záblesk nebo třes, který právě probíhá.
  window.clearTimeout(horrorSecretSpinTimer); // Zruší odložený tajný spin před návratem do běžného režimu.
  const wasDead = state.horrorDead; // Zapamatuje si, zda musí návrat hráče zachránit.
  state.horrorMode = false; // Vypne hororová pravidla a vrátí běžnou sadu symbolů.
  state.horrorDead = false; // Odemkne další hru po úniku ze smrti.
  document.body.classList.remove("horror-mode", "horror-dead", "horror-curse-effect", "horror-death-effect", "horror-transition-in"); // Odebere temné barvy a smrtící efekty.
  document.body.classList.add("horror-transition-out"); // Spustí odlišný přechod z temnoty do záchranného světla.
  if (wasDead) state.credits = STARTING_CREDITS; // Po smrti obnoví startovní kredity, aby hráč nebyl uvězněn na nule.
  elements.reels.forEach(function (reel, index) { // Změní všechny válce zpět na běžné symboly automatu.
    showSymbol(reel, symbols[index], index); // Obnoví výchozí třešně, sedmičku a diamant.
  }); // Uzavírá obnovu běžných válců.
  elements.machineStatusText.textContent = "ZÁCHRANNÉ SVĚTLO"; // Zobrazí světelný stav během návratu.
  elements.machineStatus.dataset.state = "ready"; // Připraví původní vzhled stavového štítku.
  setMessage(wasDead ? "Záchranné světlo tě vrátilo. Máš nové startovní kredity." : "Unikl jsi z temnoty. Výhra zůstává na účtu.", "ready"); // Popíše únik a případnou záchranu zůstatku.
  updateStats(); // Aktualizuje zobrazený zůstatek po návratu.
  setControlsDisabled(true); // Počká se spuštěním dalšího kola na dokončení únikového přechodu.
  horrorTransitionTimer = window.setTimeout(function () { // Nechá záchranný záblesk dohrát před běžnou hrou.
    document.body.classList.remove("horror-transition-out"); // Vrátí stránku do čistého běžného vzhledu.
    setHorrorCopy(false); // Vrátí kasinové nápisy až ve chvíli, kdy se záchranné světlo zavře.
    elements.machineStatusText.textContent = "PŘIPRAVENO KE HŘE"; // Obnoví standardní text připraveného automatu.
    setControlsDisabled(ultimateShowcaseRunning); // Po návratu odemkne běžnou hru, ale nepřeruší právě běžící ukázku.
    horrorTransitionTimer = 0; // Označí konec výstupního přechodu.
    resetClassicEscalation(); // Po návratu z hororu začne nová klasická eskalace od začátku.
    scheduleClassicGlitch(CLASSIC_GLITCH_FIRST_MIN_DELAY + Math.random() * (CLASSIC_GLITCH_FIRST_MAX_DELAY - CLASSIC_GLITCH_FIRST_MIN_DELAY)); // Nechá automat po návratu chvíli klidný.
  }, HORROR_EXIT_TRANSITION_DURATION); // Nastaví dobu trvání návratové animace.
} // Uzavírá funkci návratu z hororového režimu.
function triggerHorrorEffect(kind) { // Spustí krátké zatřesení a krvavý záblesk podle nebezpečné události.
  const className = kind === "death" ? "horror-death-effect" : "horror-curse-effect"; // Zvolí silnější animaci pro smrt nebo slabší pro kletbu.
  const effectDuration = kind === "death" ? HORROR_DEATH_DURATION : HORROR_EFFECT_DURATION; // Pro smrt vyhradí delší čas na rozpad celého stroje.
  document.body.classList.remove("horror-curse-effect", "horror-death-effect"); // Odstraní předchozí efekt, aby šel nový spustit znovu.
  void document.body.offsetWidth; // Přepočítá rozložení, aby se opakovaná animace znovu přehrála.
  document.body.classList.add(className); // Spustí CSS animaci hororové události.
  setControlsDisabled(true); // Zabrání dalšímu tahu, dokud přes obrazovku běží jumpscare.
  window.clearTimeout(horrorEffectTimer); // Zruší případný starší časovač animace.
  horrorEffectTimer = window.setTimeout(function () { // Naplánuje odebrání dočasného efektu po jeho dohrání.
    document.body.classList.remove(className); // Odebere pouze krátkodobou třesoucí nebo zábleskovou třídu.
    setControlsDisabled(ultimateShowcaseRunning); // Po jumpscare odemkne běžnou hru, ale zachová zámek ukázky.
    horrorEffectTimer = 0; // Uloží, že už neběží žádná časovaná hororová animace.
  }, effectDuration); // Nastaví délku kletby nebo kompletního smrtícího rozpadu.
} // Uzavírá funkci hororových efektů.

function resolveHorrorRisk() { // Náhodně rozhodne, zda si temnota vezme část zůstatku nebo celý život.
  if (!state.horrorMode) return { kind: "none", loss: 0 }; // V běžném režimu zůstává hra bez hororových postihů.
  const dangerRoll = Math.random(); // Vylosuje nebezpečí pro právě dokončené kolo.
  if (dangerRoll < 0.04) { // Čtyři procenta kol končí smrtí a ztrátou všech kreditů.
    const lostCredits = state.credits; // Uloží částku, kterou hráč před smrtí ještě měl.
    state.credits = 0; // Vynuluje celý zůstatek jako definitivní hororovou prohru.
    state.horrorDead = true; // Zamkne další spin, dokud hráč nezadá kód 911 nebo nezačne novou hru.
    document.body.classList.add("horror-dead"); // Ztmaví automat a ponechá na něm stopu po smrti.
    return { kind: "death", loss: lostCredits }; // Vrátí informaci o smrti a výši ztracených kreditů.
  } // Uzavírá větev smrtícího výsledku.
  if (dangerRoll < 0.24) { // Dalších dvacet procent kol končí kletbou, která vezme polovinu zůstatku.
    const creditsBeforeCurse = state.credits; // Zapamatuje celkový zůstatek včetně právě vyplacené výhry.
    state.credits = Math.floor(creditsBeforeCurse / 2); // Ponechá hráči jen polovinu kreditů.
    return { kind: "curse", loss: creditsBeforeCurse - state.credits }; // Vrátí informaci o kletbě a odebrané částce.
  } // Uzavírá větev kletby.
  return { kind: "none", loss: 0 }; // Ve zbývajících případech neudělí žádný zvláštní postih.
} // Uzavírá funkci losování hororového rizika.

function dispatchShowcaseCode(code) { // Odešle číslice přes stejné klávesové rozpoznávání, které používají hráči.
  ultimateShowcaseKeyDispatch = true; // Povolí internímu testu zadat další tajný kód během zamknutého průletu.
  try { // Zajistí, že se interní příznak vypne i při chybě odeslání události.
    for (const key of code) { // Postupně projde jednotlivé číslice vybraného kódu.
      document.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true, cancelable: true })); // Předá číslici běžnému posluchači kláves.
    } // Uzavírá odesílání všech číslic.
  } finally { // Po každém kódu vrátí ochranu ručního vstupu.
    ultimateShowcaseKeyDispatch = false; // Znovu zablokuje tajné kódy zadávané uživatelem během testu.
  } // Uzavírá zajištění interního příznaku.
} // Uzavírá funkci dispatchShowcaseCode.

function waitForShowcaseCondition(condition, label, timeout = 10000) { // Počká na dokončení tahu nebo přechodu s časovým limitem.
  return new Promise(function (resolve, reject) { // Vrátí příslib, který skončí po splnění podmínky nebo chybě.
    const startedAt = Date.now(); // Zapamatuje okamžik začátku čekání.
    const poll = function () { // Opakovaně kontroluje, zda se sledovaný herní stav změnil.
      if (condition()) { // Ověří, zda už nastala očekávaná událost.
        resolve(); // Ukončí čekání úspěšně.
        return; // Zastaví další kontrolu.
      } // Uzavírá kontrolu splněné podmínky.
      if (Date.now() - startedAt >= timeout) { // Ověří, zda hra nepřekročila přidělený čas.
        reject(new Error("Vypršel čas při čekání na " + label + ".")); // Nahlásí srozumitelné místo případného zaseknutí.
        return; // Zastaví další kontrolu.
      } // Uzavírá kontrolu časového limitu.
      window.setTimeout(poll, 50); // Znovu zkontroluje stav po krátké prodlevě.
    }; // Uzavírá funkci jedné kontroly.
    poll(); // Provede první kontrolu bez zbytečného čekání.
  }); // Uzavírá vrácený příslib.
} // Uzavírá funkci waitForShowcaseCondition.

async function runUltimateShowcase() { // Kód 000 provede popsanou ukázku všech hlavních výsledků a záchranu přes 911.
  if (ultimateShowcaseRunning) return; // Zabrání souběžnému spuštění druhého průletu.
  ultimateShowcaseRunning = true; // Zamkne tlačítka, páku, sázku i reset po dobu testu.
  stopClassicGlitch(); // Udrží automatickou ukázku čistou a bez náhodného rušení.
  const originalBet = elements.bet.value; // Zapamatuje hráčovu sázku, aby ji po ukázce vrátil.
  let startingGames = state.games; // Připraví kontrolní počitadlo odehraných tahů.
  let startingHistory = state.history.length; // Připraví kontrolní počet záznamů historie.
  let startingJackpots = state.jackpots; // Připraví kontrolní počet trvalých jackpotů.
  setControlsDisabled(true); // Viditelně uzamkne ovládání během automatické sekvence.
  try { // Obalí celý průlet, aby se při chybě hra mohla bezpečně odemknout.
    if (document.body.classList.contains("horror-curse-effect") || document.body.classList.contains("horror-death-effect")) { // Nezačne další scénu přes nedokončený strašidelný efekt.
      await waitForShowcaseCondition(function () { return !document.body.classList.contains("horror-curse-effect") && !document.body.classList.contains("horror-death-effect"); }, "dokončení předchozího hororového efektu", HORROR_DEATH_DURATION + 1500); // Nechá starý jumpscare nebo kletbu bezpečně doznít.
    } // Uzavírá kontrolu předchozího efektu.
    if (state.horrorMode) { // Nejdřív vrátí případný předchozí horor do klasického režimu.
      dispatchShowcaseCode("911"); // Použije skutečný nouzový kód včetně záchrany po smrti.
      await waitForShowcaseCondition(function () { return !state.horrorMode && !document.body.classList.contains("horror-transition-out"); }, "návratu do klasického režimu", HORROR_EXIT_TRANSITION_DURATION + 2000); // Počká na dokončení návratové animace.
    } // Uzavírá přípravu klasického režimu.
    clearWinAnimation(); // Odstraní případnou starou výherní scénu před začátkem testu.
    elements.confetti.replaceChildren(); // Vyčistí zbylé konfety z předchozí hry.
    elements.bet.value = "10"; // Nastaví malou pevnou sázku pro srovnatelné výsledky.
    state.credits = STARTING_CREDITS; // Připraví stejný virtuální zůstatek pro každý spuštěný test.
    updateStats(); // Zobrazí připravený zůstatek ještě před prvním kolem.
    startingGames = state.games; // Uloží výchozí počet kol po přípravě.
    startingHistory = state.history.length; // Uloží výchozí délku historie po přípravě.
    startingJackpots = state.jackpots; // Uloží výchozí jackpoty po přípravě.
    const showcaseTotal = CLASSIC_SHOWCASE_EVENTS.length + ULTIMATE_SHOWCASE_STEPS.length + 2; // Započítá poruchy, herní výsledky, průlom do hororu i závěrečný návrat.
    setMessage("UKÁZKA 000 · uvidíš všechny klasické eventy a výsledky, potom průlom do 666, hororové výhry, kletby, smrt i návrat.", "spinning"); // Vysvětlí celý rozsah ukázky ještě před první scénou.
    elements.machineStatusText.textContent = "UKÁZKA 00 / " + showcaseTotal; // Ukáže celkový počet pojmenovaných kroků celé přehlídky.
    elements.machineStatus.dataset.state = "spinning"; // Zvýrazní stav automatu během přípravného oznámení.
    await new Promise(function (resolve) { window.setTimeout(resolve, 900); }); // Nechá hráče přečíst úvodní informaci.
    for (let index = 0; index < CLASSIC_SHOWCASE_EVENTS.length; index += 1) { // Před koly přehraje každou klasickou poruchu jednotlivě a ve stejném pořadí.
      const event = CLASSIC_SHOWCASE_EVENTS[index]; // Načte právě předváděnou poruchu automatu.
      const eventNumber = String(index + 1).padStart(2, "0"); // Připraví její dvouciferné pořadové číslo.
      const progress = eventNumber + " / " + showcaseTotal; // Sjednotí číslování všech poruch, kol a přechodů.
      setMessage("EVENT " + progress + " · " + event.description, "spinning"); // Předem vysvětlí, co přesně se na automatu projeví.
      elements.machineStatusText.textContent = "EVENT " + progress; // Zobrazí číslo i krátký typ události přímo na automatu.
      elements.machineStatus.dataset.state = "spinning"; // Zvýrazní stav automatu během ohlášení události.
      await new Promise(function (resolve) { window.setTimeout(resolve, 850); }); // Nechá hráče přečíst popis před vizuálním efektem.
      if (!playClassicGlitch(event.stage, event.variant, event.compound === true, true)) throw new Error("Event " + eventNumber + " se nepodařilo spustit."); // Spustí přesně popsanou poruchu bez náhodné změny.
      await waitForShowcaseCondition(function () { return !document.body.classList.contains("classic-signal-glitch"); }, "doznění eventu " + eventNumber, event.duration + 1500); // Počká, až se efekt sám odstraní a vrátí čistý automat.
    } // Uzavírá pevný průchod všemi klasickými eventy.
    for (let index = 0; index < ULTIMATE_SHOWCASE_STEPS.length; index += 1) { // Provede jednotlivé výherní, proherní a hororové scénáře ve stanoveném pořadí.
      const step = ULTIMATE_SHOWCASE_STEPS[index]; // Načte právě testovanou výherní nebo proherní kombinaci.
      if (step.horror && !state.horrorMode) { // Přepne režim teprve po dokončení všech klasických výsledků.
        const breachNumber = String(CLASSIC_SHOWCASE_EVENTS.length + index + 1).padStart(2, "0"); // Zařadí průlom za klasické výsledky a před první hororovou scénu.
        const breachProgress = breachNumber + " / " + showcaseTotal; // Zařadí přechod do společného pořadí celé ukázky.
        setMessage("EVENT " + breachProgress + " · PRŮLOM DO 666 — po klasických výhrách a prohrách poslední porucha otevře hororový režim.", "spinning"); // Vysvětlí, proč se automat právě přepíná do 666.
        elements.machineStatusText.textContent = "EVENT " + breachProgress; // Ponechá pořadí průlomu přímo na štítku automatu.
        elements.machineStatus.dataset.state = "spinning"; // Označí probíhající přechod na stavovém štítku.
        await new Promise(function (resolve) { window.setTimeout(resolve, 850); }); // Nechá hráče přečíst varování před posledním zábleskem.
        startClassicHorrorBreach(true); // Použije skutečnou animaci závěrečné závady a následný přechod do 666.
        await waitForShowcaseCondition(function () { return state.horrorMode && !document.body.classList.contains("horror-transition-in") && !document.body.classList.contains("classic-signal-glitch--breach"); }, "průlomu do režimu 666", CLASSIC_HORROR_BREACH_DURATION + HORROR_ENTER_TRANSITION_DURATION + 2000); // Počká na dohrání poslední poruchy i vstupní hororové animace.
      } // Uzavírá přechod mezi klasickými a hororovými výsledky.
      const previousGames = state.games; // Zapamatuje počet kol před právě spouštěným scénářem.
      const stepNumber = String(index + 1).padStart(2, "0"); // Připraví místní pořadí výsledku v seznamu scénářů.
      const progress = String(CLASSIC_SHOWCASE_EVENTS.length + index + (step.horror ? 2 : 1)).padStart(2, "0") + " / " + showcaseTotal; // Zařadí výsledek do pořadí za eventy a případný přechod do hororu.
      const stepCode = step.code ? "KÓD " + step.code : "PŘEDEM DANÝ VÝSLEDEK"; // Pojmenuje tajný kód nebo pevnou ukázkovou prohru.
      setMessage("UKÁZKA " + progress + " · " + stepCode + " · " + step.description, "spinning"); // Dopředu řekne, co právě automat předvede.
      elements.machineStatusText.textContent = "UKÁZKA " + progress; // Zobrazí stejný postup i na štítku automatu.
      elements.machineStatus.dataset.state = step.horror ? "horror" : "spinning"; // Barevně označí režim scénáře před jeho spuštěním.
      await new Promise(function (resolve) { window.setTimeout(resolve, 850); }); // Nechá krátký titulek přečíst před roztočením válců.
      if (step.code) dispatchShowcaseCode(step.code); // Tajné kódy ověří přes skutečný klávesový vstup.
      else await spin(step.results, true); // Dvě čisté prohry ověří stejný výpočetní a historický průchod jako tajné tahy.
      await waitForShowcaseCondition(function () { return state.games === previousGames + 1 && !state.isSpinning; }, "dokončení scénáře " + (index + 1), 12000); // Počká na zastavení válců a zápis do historie.
      const actualSymbols = elements.reels.map(function (reel) { return reel.getAttribute("aria-label"); }); // Přečte přístupné názvy symbolů z každého válce.
      const expectedSymbols = step.results.map(function (symbol, symbolIndex) { return "Válec " + (symbolIndex + 1) + ": " + symbolNames[symbol]; }); // Připraví názvy, které měly na válcích skutečně padnout.
      const symbolsMatch = expectedSymbols.every(function (expected, symbolIndex) { return actualSymbols[symbolIndex] === expected; }); // Porovná skutečné a očekávané symboly na všech válcích.
      if (!symbolsMatch) throw new Error("Scénář " + (index + 1) + " zobrazil jiné symboly."); // Zastaví průlet, pokud se některý válec nezastavil správně.
      if (state.history.length !== startingHistory + index + 1 || state.history[0].kind !== step.kind) throw new Error("Scénář " + (index + 1) + " se nesprávně zapsal do historie."); // Ověří počet záznamů i kategorii výsledku.
      if (state.horrorMode !== step.horror || state.horrorDead !== (step.kind === "horror-death")) throw new Error("Scénář " + (index + 1) + " skončil v nesprávném režimu."); // Ověří přepnutí režimu a závěrečný stav smrti.
      if (step.kind !== "horror-death") { // Během závěrečné smrti ponechá status automatu jeho vlastní animaci.
        elements.machineStatusText.textContent = "UKÁZKA " + progress; // Ponechá celkové pořadí ukázky viditelné i po běžném výsledku.
        elements.machineStatus.dataset.state = step.horror ? "horror" : "ready"; // Zachová barvu štítku podle právě aktivního režimu.
      } // Uzavírá aktualizaci postupu.
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Zohlední nastavení omezeného pohybu u oslav.
      const animationWait = step.kind === "horror-death" ? HORROR_DEATH_DURATION + 180 : reducedMotion ? 850 : step.duration; // Počká na celou smrtící animaci i běžné oslavy.
      await new Promise(function (resolve) { window.setTimeout(resolve, animationWait); }); // Nechá viditelně dohrát každý výsledek.
    } // Uzavírá průchod seznamem scénářů.
    if (state.games - startingGames !== ULTIMATE_SHOWCASE_STEPS.length) throw new Error("Počet odehraných kol nesouhlasí s plánem."); // Ověří souhrnné počitadlo všech scénářů.
    if (state.jackpots - startingJackpots !== 5) throw new Error("Některý z pěti plánovaných jackpotů se nezapočítal."); // Ověří klasické i hororové jackpotové statistiky.
    setMessage("ZÁVĚR UKÁZKY · smrt je zažehnána kódem 911 a automat se vrátí do klasiky.", "spinning"); // Oznámí poslední záchrannou scénu před jejím spuštěním.
    elements.machineStatusText.textContent = "NÁVRAT " + String(showcaseTotal).padStart(2, "0") + " / " + showcaseTotal + " · 911"; // Pojmenuje závěrečný krok i jeho pořadí na štítku automatu.
    await new Promise(function (resolve) { window.setTimeout(resolve, 850); }); // Nechá hráče všimnout si, že následuje návrat.
    dispatchShowcaseCode("911"); // Po smrti použije stejný záchranný kód jako hráč.
    await waitForShowcaseCondition(function () { return !state.horrorMode && !state.horrorDead && !document.body.classList.contains("horror-transition-out"); }, "záchrany po smrti a návratu 911", HORROR_EXIT_TRANSITION_DURATION + 2000); // Počká na dokončení návratové animace.
    if (state.credits !== STARTING_CREDITS || document.body.classList.contains("horror-death-effect") || document.body.classList.contains("horror-dead")) throw new Error("Závěrečný návrat po smrti neobnovil čistý klasický stav."); // Ověří záchranné kredity i odstranění zbytkové červené scény.
    setMessage("UKÁZKA 000 HOTOVO · prošly všechny klasické eventy, výhry, prohry, kletby, smrt i návrat 911.", "ready"); // Potvrdí dokončení poruchových eventů i všech herních scén.
    elements.machineStatusText.textContent = "UKÁZKA HOTOVÁ"; // Ponechá na automatu viditelný stav dokončené přehlídky.
    elements.machineStatus.dataset.state = "ready"; // Vrátí stavový štítek do klidného kasinového vzhledu.
  } catch (error) { // Zachytí nepovedený výsledek, časový limit nebo nesoulad historie.
    if (state.isSpinning) await waitForShowcaseCondition(function () { return !state.isSpinning; }, "bezpečného zastavení válců", 12000).catch(function () {}); // Nechá případný tah skončit před obnovou ovládání.
    if (state.horrorMode && !state.isSpinning) { // Při chybě se pokusí vrátit hráče ze strašidelného režimu.
      dispatchShowcaseCode("911"); // Použije bezpečný návratový kód i při nedokončeném testu.
      await waitForShowcaseCondition(function () { return !state.horrorMode && !document.body.classList.contains("horror-transition-out"); }, "bezpečného návratu po chybě", HORROR_EXIT_TRANSITION_DURATION + 2000).catch(function () {}); // Počká na návrat, pokud se přechod podaří.
    } // Uzavírá pokus o bezpečný návrat.
    setMessage("UKÁZKA 000 PŘERUŠENA · " + error.message, "warning"); // Popíše konkrétní důvod, proč ukázka nedoběhla.
    elements.machineStatusText.textContent = "UKÁZKA PŘERUŠENA"; // Označí stav přerušené přehlídky.
    elements.machineStatus.dataset.state = "ready"; // Obnoví neutrální stavový štítek.
  } finally { // Vrátí hráčovu sázku a běžné ovládání po úspěchu i chybě.
    elements.bet.value = originalBet; // Obnoví sázku vybranou před testem.
    ultimateShowcaseRunning = false; // Uvolní ochranu automatické sekvence.
    setControlsDisabled(false); // Znovu povolí ovládání podle aktuálního stavu hry.
    scheduleClassicGlitch(); // Teprve po skončení celé ukázky znovu povolí běžné náhodné signály.
  } // Uzavírá závěrečné odemknutí hry.
} // Uzavírá funkci runUltimateShowcase.

function handleSecretCode(event) { // Rozpozná skryté číselné kódy i tajné slovo z klávesnice.
  const target = event.target; // Zjistí prvek, do kterého uživatel právě píše nebo který ovládá.
  const isTyping = target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA"].includes(target.tagName)); // Ověří, zda klávesy patří do textového pole, kde má přednost psaný obsah.
  if ((ultimateShowcaseRunning && !ultimateShowcaseKeyDispatch) || state.isSpinning || document.body.classList.contains("horror-transition-in") || document.body.classList.contains("horror-transition-out") || !elements.resetOverlay.hidden || isTyping || event.ctrlKey || event.altKey || event.metaKey) { // Ignoruje ruční kódy během testu, hry, přechodu, dialogu nebo psaní.
    secretCodeBuffer = ""; // Zahodí rozpracovaný číselný kód, aby se později nespustil omylem.
    secretWordBuffer = ""; // Zahodí rozpracované tajné slovo.
    window.clearTimeout(secretCodeTimer); // Zastaví časovač pro zapomenutí předchozích číslic.
    window.clearTimeout(secretWordTimer); // Zastaví časovač pro zapomenutí předchozích písmen.
    return; // Ukončí kontrolu, protože tajné kombinace teď nelze přijmout.
  } // Uzavírá ochrannou podmínku funkce.
  if (event.repeat) return; // Ignoruje opakování klávesy při jejím dlouhém podržení.
  if (/^[a-z]$/i.test(event.key)) { // Rozpozná písmeno a začne skládat tajné slovo.
    secretCodeBuffer = ""; // Písmeno přeruší případně rozpracovaný číselný kód.
    window.clearTimeout(secretCodeTimer); // Zruší odpočet číslic, které už nepatří k aktuálnímu zadávání.
    secretWordBuffer = (secretWordBuffer + event.key.toUpperCase()).slice(-5); // Přidá velké písmeno a uchová posledních pět znaků.
    window.clearTimeout(secretWordTimer); // Zruší předchozí odpočet tajného slova.
    if (target instanceof HTMLSelectElement && "LUCKY".startsWith(secretWordBuffer)) event.preventDefault(); // Zabrání výběru možnosti sázky při částečném tajném slovu.
    secretWordTimer = window.setTimeout(function () { // Naplánuje zapomenutí nedokončeného slova.
      secretWordBuffer = ""; // Vymaže písmena, pokud hráč včas nedokončí slovo.
    }, SECRET_WORD_TIMEOUT); // Nastaví dobu, po které se nedokončené slovo zahodí.
    if (secretWordBuffer.endsWith("LUCKY")) { // Ověří, zda posledních pět písmen tvoří tajné slovo.
      secretWordBuffer = ""; // Vymaže slovo, aby se efekt nespouštěl znovu bez nového zadání.
      window.clearTimeout(secretWordTimer); // Zastaví odpočet již dokončeného slova.
      showConfetti("clover"); // Spustí zelenou spršku čtyřlístků bez změny kreditů nebo výsledku hry.
    } // Uzavírá kontrolu tajného slova LUCKY.
    return; // Ukončí zpracování písmena, aby se nemíchalo s číselnými kódy.
  } // Uzavírá větev pro písmena tajného slova.
  secretWordBuffer = ""; // Číslice nebo jiná klávesa přeruší rozpracované tajné slovo.
  window.clearTimeout(secretWordTimer); // Zastaví odpočet písmen, která už nepatří k aktuálnímu zadávání.
  if (!/^[0-9]$/.test(event.key)) { // Zjistí, zda stisknutá klávesa není jedna číslice.
    secretCodeBuffer = ""; // Nečíselná klávesa přeruší zadávání číselného kódu.
    window.clearTimeout(secretCodeTimer); // Zastaví časovač pro právě zrušenou sekvenci.
    return; // Ukončí kontrolu, protože se netiskla číslice.
  } // Uzavírá kontrolu vstupu pro nečíselné klávesy.
  secretCodeBuffer = (secretCodeBuffer + event.key).slice(-4); // Připojí číslici a uchová jen poslední čtyři znaky potřebné pro kód.
  if (target instanceof HTMLSelectElement && ["000", "4441", "4442", "4443", "4444", "4445", "666", "6661", "6662", "6663", "6664", "6665", "6666", "6667", "6668", "6669", "911", "7771", "7772", "7773", "7774"].some(function (code) { return code.startsWith(secretCodeBuffer); })) event.preventDefault(); // Při psaní části tajného čísla zabrání změně vybrané sázky.
  window.clearTimeout(secretCodeTimer); // Zruší předchozí odpočet, protože byla stisknuta další číslice.
  secretCodeTimer = window.setTimeout(function () { // Naplánuje zapomenutí kódu, pokud hráč včas nedokončí zadávání.
    const shouldEnterHorror = secretCodeBuffer === "666" && !state.horrorMode; // Ověří, zda samotné 666 nebylo dokončeno bez další číslice.
    secretCodeBuffer = ""; // Vymaže nedokončenou sekvenci po krátké nečinnosti.
    if (shouldEnterHorror) activateHorrorMode(); // Zapne horor až poté, co je jasné, že hráč nezadává kód 6661 až 6669.
  }, SECRET_CODE_TIMEOUT); // Nastaví dobu, po které se nedokončený tajný kód zahodí.
  if (secretCodeBuffer === "666" && !state.horrorMode) { // Nechá otevřenou možnost pokračovat rovnou k jedné z kombinací 6661 až 6669.
    return; // Počká na čtvrtou číslici nebo na vypršení času pro samotný vstupní kód.
  } // Uzavírá čekání po samostatném kódu 666.
  if (secretCodeBuffer === "911" && state.horrorMode) { // Rozpozná nouzový kód pro návrat z hororu.
    secretCodeBuffer = ""; // Vymaže kód, aby se návrat nespustil při dalších číslicích.
    window.clearTimeout(secretCodeTimer); // Zastaví odpočet již dokončeného kódu.
    leaveHorrorMode(); // Vrátí stránku do běžného režimu a případně zachrání zůstatek po smrti.
    return; // Ukončí kontrolu po návratu z hororu.
  } // Uzavírá větev kódu 911.
  if (secretCodeBuffer === "000") { // Rozpozná jediný univerzální kód pro celou komentovanou ukázku.
    secretCodeBuffer = ""; // Vymaže testovací kód před začátkem automatické sekvence.
    window.clearTimeout(secretCodeTimer); // Zastaví časovač již dokončeného kódu.
    runUltimateShowcase(); // Spustí popsané výhry, prohry, kletby, smrt a návrat přes 911.
    return; // Ukončí zpracování dokončeného testovacího kódu.
  } // Uzavírá větev univerzálního kódu 000.
  if (CLASSIC_EVENT_CODES[secretCodeBuffer] || secretCodeBuffer === "4444") { // Rozpozná kódy pro ruční přehrání událostí nebo závěrečný přechod.
    const eventCode = secretCodeBuffer; // Zapamatuje úplný kód před vymazáním vstupní sekvence.
    secretCodeBuffer = ""; // Vymaže kód, aby se událost nespustila opakovaně bez nového zadání.
    window.clearTimeout(secretCodeTimer); // Zastaví odpočet již dokončeného tajného kódu.
    if (state.horrorMode) { // Umožní tyto ukázkové kódy pouze v klasickém režimu.
      setMessage("Kódy poruch fungují pouze v klasickém režimu.", "warning"); // Vysvětlí, proč se v hororu žádná klasická závada nespustila.
      return; // Zachová právě aktivní hororový režim.
    } // Uzavírá kontrolu aktivního režimu.
    if (eventCode === "4444") { // Vybere kód závěrečného přechodu do režimu 666.
      startClassicHorrorBreach(); // Spustí poslední závadu a po ní automaticky přepne režim.
      return; // Ukončí zpracování závěrečného kódu.
    } // Uzavírá kód automatického přechodu.
    if (!playClassicGlitch(CLASSIC_EVENT_CODES[eventCode])) setMessage("Počkej, až automat dokončí právě probíhající animaci.", "warning"); // Přehraje stupeň události, nebo vysvětlí, proč je nutné počkat.
    return; // Ukončí zpracování kódu poruchy.
  } // Uzavírá ruční kódy událostí.
  if (HORROR_SPECIAL_SPIN_RESULTS[secretCodeBuffer]) { // Rozpozná jednu z přesných strašidelných kombinací 6661 až 6669.
    const horrorResults = HORROR_SPECIAL_SPIN_RESULTS[secretCodeBuffer]; // Načte symboly přiřazené zadanému kódu 666x.
    secretCodeBuffer = ""; // Vymaže kód, aby nešel spustit znovu bez nového zadání.
    window.clearTimeout(secretCodeTimer); // Zastaví odpočet již dokončeného tajného kódu.
    window.clearTimeout(horrorSecretSpinTimer); // Nahradí případný starší odložený hororový spin.
    if (!state.horrorMode) { // Při zadání 666x z klasického režimu nejprve otevře hororový automat.
      activateHorrorMode(); // Spustí temný přechod a přepne pravidla i symboly.
      horrorSecretSpinTimer = window.setTimeout(function () { // Počká, dokud se celý přechod bezpečně nedokončí.
        horrorSecretSpinTimer = 0; // Označí konec čekajícího tajného tahu.
        if (state.horrorMode && !state.horrorDead) spin(horrorResults, true); // Provede požadovanou kombinaci, jen pokud horor stále běží.
      }, HORROR_ENTER_TRANSITION_DURATION + 40); // Zařadí tah těsně za konec vstupní animace.
    } else { // V již aktivním hororu může kód okamžitě spustit svou kombinaci.
      spin(horrorResults, true); // Roztočí přesnou kletbu, smrt nebo výhru bez náhodného rizika navíc.
    } // Uzavírá volbu přímého nebo odloženého tahu.
    return; // Ukončí zpracování, protože speciální hororový kód už provedl svůj tah.
  } // Uzavírá kontrolu tajných hororových výsledků.
  const outcome = secretCodeBuffer[3]; // Zapamatuje poslední číslici, která určuje požadovaný výsledek.
  const resultTable = state.horrorMode ? HORROR_SECRET_SPIN_RESULTS : SECRET_SPIN_RESULTS; // Zvolí běžné nebo hororové výsledky pro stejné tajné kódy.
  if (!secretCodeBuffer.startsWith("777") || !resultTable[outcome]) return; // Spouští jen sekvenci 777 následovanou číslicí 1 až 4.
  const forcedResults = resultTable[outcome]; // Vybere symboly přiřazené poslední číslici kódu.
  secretCodeBuffer = ""; // Vymaže kód, aby stejná sekvence nešla spustit opakovaně bez nového zadání.
  window.clearTimeout(secretCodeTimer); // Zastaví odpočet pro již dokončený kód.
  spin(forcedResults, true); // Spustí přesný tajný výsledek včetně běžné animace a zápisu do historie.
} // Uzavírá funkci rozpoznávání tajných kombinací.
elements.spinButton.addEventListener("click", spin); // Připojí funkci k události tlačítka nebo klávesnice.
elements.lever.addEventListener("click", spin); // Připojí funkci k události tlačítka nebo klávesnice.
elements.resetButton.addEventListener("click", openReset); // Připojí funkci k události tlačítka nebo klávesnice.
elements.cancelReset.addEventListener("click", closeReset); // Připojí funkci k události tlačítka nebo klávesnice.
elements.confirmReset.addEventListener("click", startNewSession); // Připojí funkci k události tlačítka nebo klávesnice.
elements.historyToggle.addEventListener("click", function () { // Připojí funkci k události tlačítka nebo klávesnice.
  state.showFullHistory = !state.showFullHistory; // Přepne historii mezi zkráceným a úplným seznamem výsledků.
  renderHistory(); // Volá funkci renderHistory, aby provedla příslušnou část logiky.
}); // Uzavírá callback obsluhy události.

elements.resetOverlay.addEventListener("click", function (event) { // Připojí funkci k události tlačítka nebo klávesnice.
  if (event.target === elements.resetOverlay) closeReset(); // Ověří podmínku v závorkách; při pravdivém výsledku provede následující příkaz nebo blok.
}); // Uzavírá callback obsluhy události.

document.addEventListener("keydown", function (event) { // Připojí funkci k události tlačítka nebo klávesnice.
  handleSecretCode(event); // Před běžnými klávesovými zkratkami zkontroluje skrytou herní kombinaci.
  if (!elements.resetOverlay.hidden) { // Ověří podmínku v závorkách; při pravdivém výsledku provede následující příkaz nebo blok.
    if (event.key === "Escape") closeReset(); // Ověří podmínku v závorkách; při pravdivém výsledku provede následující příkaz nebo blok.
    if (event.key === "Tab" && event.shiftKey && document.activeElement === elements.cancelReset) { // Ověří podmínku v závorkách; při pravdivém výsledku provede následující příkaz nebo blok.
      event.preventDefault(); // Zabrání výchozí akci prohlížeče, aby šlo bezpečně řídit fokus v dialogu.
      elements.confirmReset.focus(); // Přesune fokus klávesnice na tento ovládací prvek.
    } else if (event.key === "Tab" && !event.shiftKey && document.activeElement === elements.confirmReset) { // Zkouší další možnost, pokud předchozí podmínka neplatila.
      event.preventDefault(); // Zabrání výchozí akci prohlížeče, aby šlo bezpečně řídit fokus v dialogu.
      elements.cancelReset.focus(); // Přesune fokus klávesnice na tento ovládací prvek.
    } // Uzavírá větev podmínky if.
  } // Uzavírá větev podmínky if.
}); // Uzavírá callback obsluhy události.

document.addEventListener("visibilitychange", function () { // Sleduje, zda je herní stránka právě viditelná.
  if (document.visibilityState === "visible") { // Obnoví čas a události pouze po návratu na viditelnou stránku.
    if (classicSessionPausedAt) classicSessionPausedDuration += Date.now() - classicSessionPausedAt; // Přičte dobu skryté karty k pauze místo hraní.
    classicSessionPausedAt = 0; // Ukončí měření současného skrytí stránky.
    scheduleClassicGlitch(CLASSIC_GLITCH_FIRST_MIN_DELAY); // Po návratu do okna nechá automat chvíli klidný.
  } else { // Pozastaví čas i závěrečné varování, když hráč stránku opustí.
    if (!classicSessionPausedAt) classicSessionPausedAt = Date.now(); // Zapamatuje začátek skrytí stránky jen jednou.
    cancelClassicHorrorBreach(); // Zruší závěrečný odpočet, aby režim nepřepnul na pozadí.
    stopClassicGlitch(); // Zastaví časovače na kartě, kterou už hráč nevidí.
  } // Uzavírá pozastavení nebo obnovení aktivní hry.
}); // Uzavírá obnovu jemného rušení podle viditelnosti stránky.

updateStats(); // Volá funkci updateStats, aby provedla příslušnou část logiky.
renderHistory(); // Volá funkci renderHistory, aby provedla příslušnou část logiky.
scheduleClassicGlitch(CLASSIC_GLITCH_FIRST_MIN_DELAY + Math.random() * (CLASSIC_GLITCH_FIRST_MAX_DELAY - CLASSIC_GLITCH_FIRST_MIN_DELAY)); // Po prvním krátkém čekání spustí plánování vzácného signálu.
