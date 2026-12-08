/* ============================================================================
 * PROXIMA HORIZON - data.js
 * Static content: skills, traits, names, stars, planet classes,
 * complication pool and mission templates.
 * Environment-agnostic (browser window or Node global).
 * ==========================================================================*/
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.DB = api;
})(typeof self !== "undefined" ? self : globalThis, function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Skills & departments                                                */
  /* ------------------------------------------------------------------ */
  const SKILLS = {
    SCI: { name: "Science",     dept: "Science",     color: "#57b6ff", icon: "🔬" },
    ENG: { name: "Engineering", dept: "Engineering", color: "#ffb347", icon: "🛠" },
    SEC: { name: "Security",    dept: "Security",    color: "#ff5a5a", icon: "🛡" },
    MED: { name: "Medicine",    dept: "Medical",     color: "#4fe0a8", icon: "⚕" },
    DIP: { name: "Diplomacy",   dept: "Diplomatic",  color: "#c792ff", icon: "🕊" },
  };
  const SKILL_KEYS = Object.keys(SKILLS);

  /* ------------------------------------------------------------------ */
  /* Traits (STO duty-officer style)                                     */
  /* cond: tags a check must have for the bonus; null = always           */
  /* ------------------------------------------------------------------ */
  const TRAITS = [
    { id: "logical",   name: "Logical",     desc: "+1 Science",                                   mods: [{ skill: "SCI", amt: 1, cond: null }] },
    { id: "tinkerer",  name: "Tinkerer",    desc: "+1 Engineering",                               mods: [{ skill: "ENG", amt: 1, cond: null }] },
    { id: "martial",   name: "Martial",     desc: "+1 Security",                                  mods: [{ skill: "SEC", amt: 1, cond: null }] },
    { id: "empath",    name: "Empathic",    desc: "+1 Diplomacy",                                 mods: [{ skill: "DIP", amt: 1, cond: null }] },
    { id: "surgeon",   name: "Surgeon",     desc: "+1 Medicine",                                  mods: [{ skill: "MED", amt: 1, cond: null }] },
    { id: "curious",   name: "Curious",     desc: "+1 Science on the unknown",                    mods: [{ skill: "SCI", amt: 1, cond: ["unknown", "alien"] }] },
    { id: "xenophile", name: "Xenophile",   desc: "+1 to checks involving alien life",            mods: [{ any: true, amt: 1, cond: ["alien"] }] },
    { id: "cautious",  name: "Cautious",    desc: "+1 to checks involving hazards",               mods: [{ any: true, amt: 1, cond: ["hazard"] }] },
    { id: "daredevil", name: "Daredevil",   desc: "+1 Security on hazards",                       mods: [{ skill: "SEC", amt: 1, cond: ["hazard"] }] },
    { id: "resilient", name: "Resilient",   desc: "Half personal injury risk",                    special: "resilient" },
    { id: "lucky",     name: "Lucky",       desc: "Once per mission, the team rerolls a 1",       special: "lucky" },
    { id: "veteran",   name: "Veteran",     desc: "+1 experience per mission",                    special: "veteran" },
    { id: "scholar",   name: "Scholar",     desc: "Survey data gains increased",                  special: "scholar" },
    { id: "fieldmedic",name: "Field Medic", desc: "+1 Medicine during complications",             mods: [{ skill: "MED", amt: 1, cond: ["complication"] }] },
  ];

  /* ------------------------------------------------------------------ */
  /* Specialisations: offered as a level-up choice, never rolled at      */
  /* creation. These are the reason to level a particular officer rather */
  /* than any officer -- conditional edges, not another flat +1.         */
  /* `dept` restricts an option to that department; omit for anyone.     */
  /* ------------------------------------------------------------------ */
  const SPECIALISATIONS = [
    { id: "spec_exobiologist", name: "Exobiologist", dept: "SCI",
      desc: "+2 Science against anything alive.",
      mods: [{ skill: "SCI", amt: 2, cond: ["alien", "bio"] }] },
    { id: "spec_analyst", name: "Pattern Analyst", dept: "SCI",
      desc: "+2 Science on the unknown.",
      mods: [{ skill: "SCI", amt: 2, cond: ["unknown"] }] },
    { id: "spec_saboteur", name: "Saboteur", dept: "ENG",
      desc: "+2 Engineering when something has to be broken open.",
      mods: [{ skill: "ENG", amt: 2, cond: ["hazard", "machine"] }] },
    { id: "spec_jury_rigger", name: "Jury-Rigger", dept: "ENG",
      desc: "+2 Engineering once a complication has already gone wrong.",
      mods: [{ skill: "ENG", amt: 2, cond: ["complication"] }] },
    { id: "spec_pointman", name: "Point", dept: "SEC",
      desc: "+2 Security in a hazard.",
      mods: [{ skill: "SEC", amt: 2, cond: ["hazard"] }] },
    { id: "spec_breacher", name: "Breacher", dept: "SEC",
      desc: "+1 to everything when the situation turns physical.",
      mods: [{ any: true, amt: 1, cond: ["hazard", "combat"] }] },
    { id: "spec_trauma", name: "Trauma Specialist", dept: "MED",
      desc: "+2 Medicine mid-complication.",
      mods: [{ skill: "MED", amt: 2, cond: ["complication"] }] },
    { id: "spec_xenomed", name: "Xenomedic", dept: "MED",
      desc: "+2 Medicine on alien biology.",
      mods: [{ skill: "MED", amt: 2, cond: ["alien", "bio"] }] },
    { id: "spec_negotiator", name: "Negotiator", dept: "DIP",
      desc: "+2 Diplomacy with anyone who talks back.",
      mods: [{ skill: "DIP", amt: 2, cond: ["alien", "social"] }] },
    { id: "spec_quartermaster", name: "Quartermaster", dept: "DIP",
      desc: "+1 to everything on a first contact.",
      mods: [{ any: true, amt: 1, cond: ["alien"] }] },
    { id: "spec_generalist", name: "Generalist",
      desc: "+1 to every skill, always.",
      mods: [{ any: true, amt: 1, cond: null }] },
    { id: "spec_steady", name: "Steady Hands",
      desc: "+1 to everything under hazard conditions.",
      mods: [{ any: true, amt: 1, cond: ["hazard"] }] },
  ];

  /* ------------------------------------------------------------------ */
  /* Barks: one short line, spoken by the officer who acted, shown next  */
  /* to the die. Register is dry and irritable -- professionals having a  */
  /* bad day, not quips. Keyed trigger -> department, so a security       */
  /* officer and a medic do not sound the same.                          */
  /* ------------------------------------------------------------------ */
  const BARKS = {
    crit: {
      SCI: ["That is going in the paper.", "Textbook. Somebody write this down.", "I was right. Again."],
      ENG: ["Held. Told you it would hold.", "That is how you do it.", "Do not touch anything. It is perfect."],
      SEC: ["Clear.", "That is what I am for.", "Easy. Next."],
      MED: ["Nobody bleeds today.", "Stable. All of it.", "Good. Now stay still."],
      DIP: ["They liked that.", "Told you talking works.", "We are welcome here now."],
    },
    fumble: {
      SCI: ["That should not have happened.", "The model was wrong. I was wrong.", "Nobody log that."],
      ENG: ["It was fine on the bench.", "That is not what that does.", "Right. Doing it the hard way."],
      SEC: ["Move. Now.", "That went badly.", "I had it. I did not have it."],
      MED: ["Hold still. Hold still.", "That is a lot of blood.", "Do not look at it."],
      DIP: ["That was the wrong word.", "They are not smiling any more.", "We are leaving. Slowly."],
    },
    injury: {
      SCI: ["I can still work.", "It is fine. It is data.", "Later. Not now."],
      ENG: ["Walk it off.", "Still got the good hand.", "Do not tell the doctor."],
      SEC: ["I have had worse.", "Still standing.", "Not the first time."],
      MED: ["Physician, heal thyself. Very funny.", "I know what it is. Keep moving.", "It looks worse than it is."],
      DIP: ["This is undignified.", "Nobody mentions this in the report.", "I am fine. I am not fine."],
    },
    levelup: {
      SCI: ["I have been reading.", "Better instruments this time.", "I know more than I did."],
      ENG: ["Learned that the hard way.", "Will not make that mistake twice.", "Getting good at this."],
      SEC: ["Sharper now.", "Ready.", "Better than last time."],
      MED: ["Fewer surprises now.", "I have seen it before now.", "Steadier hands."],
      DIP: ["I understand them better.", "Different approach this time.", "Learning the grammar."],
    },
    firstMission: {
      SCI: ["First one. Do not embarrass yourself.", "Right. Instruments up."],
      ENG: ["Let us see what breaks.", "Kit check. Again."],
      SEC: ["Standard formation. Eyes open.", "First one out. Fine."],
      MED: ["Everyone comes back. That is the job.", "Med kit is stocked. Go."],
      DIP: ["Say nothing until I say it.", "Smile. Mean it."],
    },
    disaster: {
      SCI: ["We should not have come here.", "I want that on the record."],
      ENG: ["Nothing left to fix.", "That is it. That is everything."],
      SEC: ["Everyone out. Now.", "Get them up. Get them out."],
      MED: ["Triage. Move.", "I need them on the ship. Now."],
      DIP: ["There is nothing left to say.", "We got that badly wrong."],
    },
    rescue: {
      SCI: ["Pack the samples. We are going.", "Data first. Then run."],
      ENG: ["Beam-out is hot. Go.", "I am last. Move."],
      SEC: ["Everybody on me. Go go go.", "Covering. Move past me."],
      MED: ["Carry him. I have got her.", "Nobody stays. Nobody."],
      DIP: ["We apologise. Later. From orbit.", "Withdraw. Politely."],
    },
  };

  /* Bond lines, spoken when a bonded pair is on the same away team. */
  const BOND_BARKS = [
    "{a} and {b} do not need to discuss it any more.",
    "{a} moves; {b} is already covering the angle.",
    "{b} hands {a} the tool before {a} asks for it.",
    "{a} and {b} split the work without a word.",
    "They have done this together enough times now.",
  ];

  /* ------------------------------------------------------------------ */
  /* Name pools                                                          */
  /* ------------------------------------------------------------------ */
  const FIRST_NAMES = [
    "Amara","Yuki","Dmitri","Zara","Elias","Ines","Tariq","Mei","Jonas","Aisha",
    "Ravi","Lena","Mateo","Nadia","Kofi","Sofia","Anders","Priya","Marcus","Hana",
    "Owen","Leila","Viktor","Chinwe","Rafael","Anya","Tomas","Fatima","Eero","Bianca",
    "Samir","Ingrid","Dae-jung","Rosa","Kenji","Amelia","Bashir","Clara","Idris","Noa",
    "Pavel","Sanne","Adaeze","Lucien","Mira","Tendai","Yara","Stellan","Odessa","Ramin"
  ];
  const LAST_NAMES = [
    "Reyes","Okafor","Lindqvist","Petrov","Nakamura","Haddad","Kowalski","Osei","Moreau","Varga",
    "Silva","Adeyemi","Fischer","Tanaka","Novak","Ibarra","Mbeki","Larsen","Kapoor","Steiner",
    "Diallo","Voss","Marchetti","Onyema","Berg","Castillo","Nilsen","Farouk","Serrano","Weber",
    "Aaltonen","Duarte","Haugen","Iversen","Katsaros","Marek","Nyholm","Quintero","Rahal","Sobol",
    "Tekin","Umeh","Vidal","Wolff","Xiong","Yamashita","Zielinski","Andrade","Barros","Costa"
  ];
  const RANKS = ["Ensign", "Lieutenant", "Lt. Commander", "Commander"];

  /* Nearby stars - humanity's new neighbourhood */
  const STARS = [
    "Proxima Centauri", "Alpha Centauri", "Barnard's Star", "Wolf 359", "Lalande 21185",
    "Sirius", "Epsilon Eridani", "Tau Ceti", "Gliese 581", "Gliese 667 C",
    "Kepler-442", "Kepler-452", "TRAPPIST-1", "Ross 128", "Procyon", "61 Cygni",
    "Epsilon Indi", "Lacaille 9352", "Groombridge 34", "Teegarden's Star"
  ];
  const ROMAN = ["II", "III", "IV", "V", "VI", "VII"];

  /* ------------------------------------------------------------------ */
  /* Planet classes                                                      */
  /* ------------------------------------------------------------------ */
  const PLANET_CLASSES = {
    M: { label: "Class M — Terrestrial", hue: [150, 210], grav: [0.7, 1.3], atmo: ["Nitrogen-oxygen", "Nitrogen-oxygen, humid", "Thin oxygen-argon"], temp: [-20, 38] },
    L: { label: "Class L — Marginal",    hue: [30, 55],   grav: [0.6, 1.1], atmo: ["Thin oxygen-nitrogen", "CO₂ scrublands", "Low-oxygen, dust"], temp: [-45, 22] },
    K: { label: "Class K — Desert",      hue: [15, 40],   grav: [0.5, 1.2], atmo: ["Thin CO₂", "Arid nitrogen", "Trace oxygen, alkali dust"], temp: [-10, 65] },
    D: { label: "Class D — Rock/Ice",    hue: [220, 260], grav: [0.2, 0.7], atmo: ["Trace neon", "Frozen nitrogen exosphere", "Essentially vacuum"], temp: [-220, -80] },
    J: { label: "Class J — Gas moon",    hue: [260, 320], grav: [0.4, 0.9], atmo: ["Methane haze", "Ammonia sulfide bands", "Hydrogen outgassing"], temp: [-160, -40] },
  };

  /* ------------------------------------------------------------------ */
  /* Shared complication pool (triggered by failed checks)               */
  /* ------------------------------------------------------------------ */
  const COMPS = {
    structure: {
      title: "Collapse",
      tags: ["hazard", "complication"],
      skill: "SEC", mod: 0,
      text: [
        "The structure answers your intrusion with a groan — and then the ceiling lets go. It comes down to reflexes and discipline.",
        "A support strut, old as the hills and twice as stubborn, chooses this moment to give up. The team has seconds to react."
      ],
      s: { text: ["The team scatters clear in practiced order. Dust settles. Nobody is hurt."], fx: { score: 3 } },
      f: { text: ["Debris comes down across the passage before anyone can shout a warning."], fx: { inj: 0.6 } },
    },
    energy: {
      title: "Discharge",
      tags: ["hazard", "complication"],
      skill: "ENG", mod: 0,
      text: [
        "Dormant capacitors wake with a vengeance. Arcs crawl across the deck, hunting for ground. Someone has to shunt the surge.",
        "A capacitor bank, holding its breath for centuries, exhales. The team needs to ground the charge — now."
      ],
      s: { text: ["A hastily rigged shunt drinks the surge. The air smells of ozone, but everyone is standing."], fx: { score: 3 } },
      f: { text: ["The arc jumps the gap with a crack the suit mics clip flat. The safeties trip an instant too late."], fx: { inj: 0.6 } },
    },
    bio: {
      title: "Spore Burst",
      tags: ["bio", "complication"],
      skill: "MED", mod: 0,
      text: [
        "Something in the undergrowth detonates into a cloud of glittering spores. Filters clog. The medic's tricorder screams.",
        "The ground cover ripples — and exhales. A pollen wave rolls over the team, and suit alarms light up red."
      ],
      s: { text: ["Counter-agent mist, quick and textbook. The spores slide off sealed suits, harmless."], fx: { score: 3 } },
      f: { text: ["A seal gives somewhere down the line and the spore load gets inside it. The reaction is immediate and ugly."], fx: { inj: 0.5 } },
    },
    hazard: {
      title: "Crevasse",
      tags: ["hazard", "complication"],
      skill: "SEC", mod: 0,
      text: [
        "The crust was a lie. A sheet of compacted crust collapses into a hidden fissure, and the team is sliding toward the edge.",
        "Ground that read as solid gives way like rotten ice. A black crevasse yawns open under the team's feet."
      ],
      s: { text: ["Anchor lines bite. The team hauls itself back onto honest ground, hearts hammering."], fx: { score: 3 } },
      f: { text: ["The line snaps taut over the lip — hard — and the belay takes the whole weight at once."], fx: { inj: 0.55 } },
    },
    predator: {
      title: "Ambush",
      tags: ["hazard", "alien", "complication"],
      skill: "SEC", mod: 1,
      text: [
        "The ambush is perfect, patient, and entirely silent — until it isn't. Something with too many joints is among the team.",
        "The ridge line was watching. It unfolds from the rocks, all muscle and mandible, and it is fast."
      ],
      s: { text: ["A wall of stun-fire, disciplined and loud. The predator decides the meal is not worth it."], fx: { score: 4 } },
      f: { text: ["It comes in low and rakes across the line before phaser fire drives it shrieking into the dark."], fx: { inj: 0.7 } },
    },
    storm: {
      title: "Storm Front",
      tags: ["hazard", "complication"],
      skill: "SCI", mod: 0,
      text: [
        "The sky turns the color of a bruise. A storm cell the size of a continent is bearing down, and the shuttle window is closing.",
        "Instruments howl. A pressure wavefront is rolling across the plain toward the team — fast."
      ],
      s: { text: ["The science officer reads the front like a map and threads the team through its weakest seam."], fx: { score: 3 } },
      f: { text: ["The storm front closes over the party in the open, well short of shelter."], fx: { inj: 0.4, score: -2 } },
    },
  };

  /* ------------------------------------------------------------------ */
  /* Mission templates                                                   */
  /* Node spec formats:                                                  */
  /*  story:  {title, text:[], hint}                                     */
  /*  check:  {title, text:[], skill, mod, tags, hint,                   */
  /*           s:{text:[],fx}, f:{text:[],fx,comp}}                      */
  /*  choice: {title, text:[], hint, options:[{label,desc,skill,mod,     */
  /*           tags,deadly,s:{text:[],fx},f:{text:[],fx,comp}}]}         */
  /*  end:    {rating, title, text:[], fx}                               */
  /* fx: {score,data,art,inj,sev}                                        */
  /* ------------------------------------------------------------------ */
  const TEMPLATES = {

    /* ============================ RUINS ============================ */
    ruins: {
      name: "Silent Cities",
      teaser: "Geometric structures on a world where nothing should have ever built them.",
      classes: ["M", "L", "K"],
      twistChance: 0.55,
      intros: [
        [
          "Long-range survey of {star} flagged something impossible on {planet}: geometry. Straight lines. Right angles. A grid of structures sprawls across the northern continent, dead and silent under a patient sky.",
          "If the readings are right, this is the first unambiguous evidence that someone else was here before us. The Admiralty's orders are short and heavy: land, survey, document. Bring back proof — and bring back the team."
        ],
        [
          "{planet} has been circling {star} for five billion years, and for most of that time nobody noticed the scars. From orbit they are subtle: a delta too regular, a ridge too straight. On the ground, they are ruins. Streets. Towers. A city.",
          "No life signs. No power. No answers. The Corps wants a full survey of the largest complex. Whatever is down there has waited this long — it can wait a little longer for a careful team."
        ],
      ],
      arrivals: [
        { title: "Descent",
          hint: "Orbital mapping shows most ground-level entrances collapsed or sealed.",
          text: [
            "The shuttle sets down in a plaza of fused glass. The city towers around the team, windowless and patient. The silence has texture here — it feels less like absence and more like held breath.",
            "Dust, two meters of it, over stone that was old when Earth was young. The team moves out from the shuttle in a loose diamond, boots printing the first marks this plaza has known in a very long time."
          ] },
        { title: "The Long Street",
          hint: "Structural alloys are unknown; several sections show stress damage.",
          text: [
            "The main avenue runs arrow-straight toward the city's heart. The buildings lean together overhead like conspirators. Every doorway is a question.",
            "Ash-grey boulevards, monuments worn to suggestions. The team's lights push the dark back a few meters at a time. The city does not seem to mind."
          ] },
      ],
      mids: [
        { type: "choice", title: "The Sealed Gate",
          hint: "The central complex is ringed by a sealed perimeter wall.",
          text: [
            "A wall, forty meters of seamless alloy, bars the way into the central complex. A single gate sits at its base — sealed, unmarked, and thoroughly uninterested in visitors.",
            "The perimeter wall of the inner district is intact — the only structure here that is. A gate of dark alloy stands shut, its mechanism buried somewhere behind the panels."
          ],
          options: [
            { label: "Breach charges", desc: "Blow the gate. Fast, loud, final.", skill: "SEC", mod: -1, tags: ["hazard"],
              s: { text: ["The shaped charge peels the gate open like fruit. The way is clear, and the echoes roll for a long time."], fx: { score: 8 } },
              f: { text: ["The blast brings down the lintel and half the facade along with the gate."], fx: { score: -2 }, comp: "structure" } },
            { label: "Rewire the mechanism", desc: "Coax the old lock awake.", skill: "ENG", mod: 0, tags: [],
              s: { text: ["Current finds a path that hasn't carried it in millennia. The gate considers, then slides aside with a sound like a sigh."], fx: { score: 10 } },
              f: { text: ["The mechanism wakes grudgingly, sparks — and dies again, fused solid."], fx: { score: -2 }, comp: "energy" } },
            { label: "Survey for a breach", desc: "Map the wall for a weaker point.", skill: "SCI", mod: 0, tags: [],
              s: { text: ["Six hundred meters east: a subsidence crack, just wide enough. Patience pays."], fx: { score: 8 } },
              f: { text: ["Hours of scanning turn up nothing but blisters and a long detour."], fx: { score: -4 } } },
          ] },
        { type: "check", title: "Dormant Grid", skill: "ENG", mod: 1, tags: [],
          hint: "Residual neutrino flux suggests dormant power systems beneath the complex.",
          text: [
            "Beneath a plaza of concentric rings, the team finds a distribution hub — conduits like arteries, all dark. With the right nudge, the whole district might light up for the first time in eons.",
            "A substation, intact. The conduits run everywhere from here, a nervous system waiting for a pulse. Restoring it would illuminate everything — and anything that runs on power."
          ],
          s: { text: ["The engineer coaxes a reaction cell awake, then another. Light blooms down the avenues in waves, and the city stands revealed — magnificent, empty, mapped."], fx: { score: 10, data: 2 } },
          f: { text: ["The grid takes the charge badly. Breakers that died millennia ago die again, louder this time, and the dark comes back twice as thick."], fx: { score: -2 }, comp: "energy" } },
        { type: "check", title: "Cartography of the Dead", skill: "SCI", mod: 0, tags: [],
          hint: "The city's layout follows no known planning logic — mapping it will take analysis.",
          text: [
            "The city refuses to make sense. Streets spiral where they should intersect. Tricorders fill with contradictions. Someone needs to find the pattern in it.",
            "Every map the team draws lies about the next street. The geometry here is deliberate and strange, and understanding it is the difference between a survey and a walk in circles."
          ],
          s: { text: ["There — the radial symmetry, rotated through a fourth axis no human city would bother with. The map assembles itself, and the shortest path to the heart of the city glows on the display."], fx: { score: 10, data: 1 } },
          f: { text: ["Two hours gone, three kilometers walked, and the team is back at the plaza with the fused glass. The city keeps its secrets."], fx: { score: -4 } } },
        { type: "check", title: "The Inscription Field", skill: "SCI", mod: 1, tags: ["unknown"],
          hint: "Repeating geometric inscriptions cover the lower courses — possibly a written language.",
          text: [
            "Every wall here carries the same field of carved glyphs, thousands of them, marching in columns. A language — or a warning label the size of a city block. The xeno-linguistics package is ready. Mostly.",
            "The inscriptions repeat with variations, like a chorus. Pattern-analysis churns. If this is writing, reading even a fragment would be the find of the century."
          ],
          s: { text: ["A recurring triad resolves: place, name, and — date. It's a memorial. The team is standing in someone's remembrance, and now some of it can be carried home."], fx: { score: 10, data: 3 } },
          f: { text: ["The patterns slip and slide and refuse to resolve. Whatever is written here will have to wait for a bigger computer and a longer day."], fx: { score: -2 } } },
      ],
      twists: [
        { story: { title: "The City Wakes",
            text: [
              "The lights were supposed to be dead. But deep in the complex, something has noticed the team's current in its veins. A shape unfolds from an alcove — articulated, purposeful, and very much awake. A guardian, doing its job across the grave of its masters."
            ] },
          check: { title: "Guardian", skill: "SEC", mod: 1, tags: ["alien", "hazard"],
            text: [
              "The automaton advances with the calm of absolute authority. Its limbs carry tools that might be for building — or for taking apart. The team has heartbeats to decide how this goes."
            ],
            s: { text: ["A stun-pattern, a flanking move, and the machine folds gracefully, its duty interrupted. The team stands over history's loneliest sentinel, breathing hard."], fx: { score: 10, art: 1 } },
            f: { text: ["It moves faster than anything that old should. Tools snap out like striking snakes."], fx: { score: -3 }, comp: "structure" } } },
        { story: { title: "Not Alone",
            text: [
              "The tricorder insists, then wavers, then insists again: life signs. Faint, deep, slow as winter. Something is down in the dark beneath the city, and it has been there a very, very long time."
            ] },
          check: { title: "The Deep Signal", skill: "SCI", mod: 1, tags: ["alien", "unknown"],
            text: [
              "The signal is biological and structured — a hibernation, or a message that thinks it's alive. Deciphering it from up here means pushing every sensor to its red line."
            ],
            s: { text: ["The signal resolves: a seed vault. Living, viable, waiting. The dead city kept one thing safe, and now it is in the survey log."], fx: { score: 12, data: 3, art: 1 } },
            f: { text: ["The signal collapses into noise the moment the sensors focus on it — as if it noticed being watched."], fx: { score: -3 } } } },
      ],
      climaxes: [
        { type: "choice", title: "The Archive",
          hint: "Orbital survey marks the central tower as the most intact structure — and the densest.",
          text: [
            "At the city's heart, a tower of black glass opens onto a vaulted hall. Tier on tier of crystalline lattice — storage, certainly. An archive. Everything this civilization chose to remember, in arm's reach.",
            "The central tower's doors stand open — the only open doors in the city. Inside: rank upon rank of data lattice, dark but intact. This is it. This is what the mission is for."
          ],
          options: [
            { label: "Systematic download", desc: "Interface carefully, take what can be read.", skill: "SCI", mod: 1, tags: ["unknown"],
              s: { text: ["The lattice answers a patient touch. Petabytes of the dead pour into the ship's cores — languages, star charts, histories. It will take decades to read it all."], fx: { score: 22, data: 5, art: 1 } },
              f: { text: ["The lattice rejects every handshake, and half the tiers crumble to powder at the first failed handshake."], fx: { score: -5 } } },
            { label: "Extract the core", desc: "Cut the primary lattice free and carry it out.", skill: "ENG", mod: 2, tags: ["hazard"], deadly: true,
              s: { text: ["A cradle-field, a precision cut, and the heart of the archive lifts free — intact, humming, alive with everything they knew."], fx: { score: 26, data: 4, art: 2 } },
              f: { text: ["The lattice fights extraction. Support fails. The hall comes down on the prize — and nearly on the team."], fx: { score: -6 }, comp: "structure" } },
            { label: "Broadcast a greeting", desc: "The archive may be listening. Say hello.", skill: "DIP", mod: 1, tags: ["unknown"],
              s: { text: ["For a long moment: nothing. Then the lattice kindles tier by tier, and a single tone answers — a handshake across a million years. The archive opens itself."], fx: { score: 24, data: 5 } },
              f: { text: ["The hall listens, unmoved. Whatever answered prayers here stopped a long time ago."], fx: { score: -4 } } },
          ] },
        { type: "choice", title: "The Vault",
          hint: "Seismic returns show a dense, shielded chamber at the lowest level.",
          text: [
            "Below everything, a vault: a sphere of alloy the survey lasers can't scratch, humming at the edge of hearing. Whatever they valued most, they locked it at the bottom of the world.",
            "The lowest level ends at a sphere the size of a shuttle, seamless and faintly warm. The builders' last secret. The survey will be judged by what the team does next."
          ],
          options: [
            { label: "Harmonic entry", desc: "Find the frequency that opens it.", skill: "SCI", mod: 1, tags: ["unknown"],
              s: { text: ["The sphere answers a chord in threes and parts like a flower. Inside: artifacts, catalogued and waiting — a museum curated for whoever came next."], fx: { score: 22, art: 3 } },
              f: { text: ["Every harmonic slides off. The sphere keeps its counsel."], fx: { score: -4 } } },
            { label: "Cut it open", desc: "Phasers on low, patience on high.", skill: "SEC", mod: 2, tags: ["hazard"], deadly: true,
              s: { text: ["Millimeter by millimeter, the beam writes a door. Inside, the builders' treasures lie untouched — and now, catalogued."], fx: { score: 24, art: 3 } },
              f: { text: ["The sphere was pressure-sealed for a reason. It vents — violently."], fx: { score: -6 }, comp: "hazard" } },
            { label: "Rig a counterfield", desc: "Null the seal's power source.", skill: "ENG", mod: 1, tags: [],
              s: { text: ["The counterfield drinks the seal's charge, and the sphere opens with quiet dignity. Its contents: instruments, samples, a legacy in boxes."], fx: { score: 22, art: 2, data: 2 } },
              f: { text: ["The field collapses, the seal resets, and the team's finest jury-rig becomes modern art on the floor."], fx: { score: -4 }, comp: "energy" } },
          ] },
      ],
      endings: {
        A: [
          { rating: "Outstanding", title: "The Dead Speak",
            text: ["The lift-off is quiet. Behind the team, the city settles back into its long patience — but the ship's holds are full of its voice. First proof: humanity is not the first. The survey of {planet} will be in every textbook."],
            fx: { score: 20 } },
          { rating: "Success", title: "Proof of Absence",
            text: ["The city shrinks below, patient as ever. The team brings back images, samples, and the certainty that someone built here and is gone. The Corps' historians will feast on this for years."],
            fx: { score: 16 } },
        ],
        B: [
          { rating: "Partial", title: "Fragments",
            text: ["The survey returns with fragments: scans, shards, questions. The city gave up little. Perhaps that is all it had left to give — or perhaps it is simply waiting for a better-prepared visit."],
            fx: { score: 6 } },
        ],
        C: [
          { rating: "Disaster", title: "The City Defends",
            text: ["The run for the shuttle is a blur of dust, alarms, and falling stone. The city tolerated the visitors until it didn't. {planet} keeps its secrets — and the Corps counts the cost of asking."],
            fx: { score: 0, inj: 0.5 } },
        ],
      },
    },

    /* ========================== DISTRESS =========================== */
    distress: {
      name: "Dying Echo",
      teaser: "A repeating distress call, automated and ancient, from the surface of a hostile world.",
      classes: ["K", "D", "L"],
      twistChance: 0.5,
      intros: [
        [
          "Three days out of {star}'s cometary cloud, the comms array caught it: a distress burst, cycling every ninety-one seconds. Not human encoding. Not entirely alien, either — as if designed to be readable by anyone.",
          "The source is on {planet}, a hard world of thin air and old craters. Something is down there that wanted to be found. Regulations and conscience agree: the ship investigates, and renders aid if aid remains to be given."
        ],
        [
          "The signal is polite, patient, and unchanging: coordinates, a hazard glyph, a simple repeating plea. It has been saying the same thing to an empty sky for — by the isotope drift — over two centuries.",
          "Whatever crashed on {planet} crashed hard. The beacon is still talking. Whether anyone is left to listen is what the away team is going down to learn."
        ],
      ],
      arrivals: [
        { title: "The Wreck",
          hint: "The hull is breached in several places; interior atmosphere is vented.",
          text: [
            "The ship — if it is a ship — lies in a glass-floored crater of its own making, broken-backed and half-buried. The beacon pulses from somewhere in the stern, steady as a heartbeat.",
            "Two hundred meters of dead hull, canted into the regolith. No markings match any registry, human or otherwise. The beacon's light winks from the wreck like a tired eye."
          ] },
        { title: "Crater of Glass",
          hint: "Impact fused the sand to glass; footing around the wreck is treacherous.",
          text: [
            "The crater's glass floor sings underfoot, slick and cracked. The wreck looms above the team, shedding slow flakes of itself onto the regolith.",
            "Impact turned this valley into a mirror. The team crosses it carefully, reflections walking beside them, toward the dark gash that was once a hull."
          ] },
      ],
      mids: [
        { type: "check", title: "Way Inside", skill: "ENG", mod: 0, tags: ["hazard"],
          hint: "Hull breaches offer entry, but the frame is unstable.",
          text: [
            "The obvious breach is a mouth of torn metal, and the deck beyond it shifts under weight. Getting a team inside without bringing the wreck down on them is an engineering problem.",
            "Every opening is a compromise between width and collapse risk. Someone needs to read the stress lines in the hull and pick the way in."
          ],
          s: { text: ["Shoring fields here, here, and here. The wreck groans but holds, and the team slips inside a ship that died before their grandparents were born."], fx: { score: 10 } },
          f: { text: ["The deck chooses this moment to finish collapsing."], fx: { score: -3 }, comp: "structure" } },
        { type: "check", title: "What Killed Them", skill: "SCI", mod: 1, tags: ["unknown"],
          hint: "Scorch patterns on the hull are inconsistent with impact damage alone.",
          text: [
            "The scorching is wrong. Impact burns outward; these burns crawl inward, along conduits, deliberate as arson. Something happened to this ship before it ever hit the ground.",
            "The damage tells a story if you know how to listen: systems died in sequence, from the outside in. Whatever befell this crew, it came looking for them."
          ],
          s: { text: ["The pattern resolves: a boarding action, or something like one. The team flags the blackened sections, logs it all, and steps a little more carefully."], fx: { score: 10, data: 2 } },
          f: { text: ["The evidence contradicts itself at every turn. Whatever happened here, the wreck isn't saying — yet."], fx: { score: -3 } } },
        { type: "check", title: "Toxic Galleries", skill: "MED", mod: 0, tags: ["bio", "hazard"],
          hint: "Interior compartments hold residual coolant vapor — neurotoxic.",
          text: [
            "Coolant vapor pools in the low corridors, sweet-smelling and patient. Suit filters weren't rated for whatever this is. Getting the team through means reading the hazard like a physician.",
            "The medic's scanner paints the corridors in shades of poison. There is a path through — a moving window of dilution and airflow — if someone can plot it."
          ],
          s: { text: ["Masks resealed, exposure clocked to the second, and the team threads the toxic galleries without a single alarm. Textbook."], fx: { score: 10 } },
          f: { text: ["A filter alarm chirps — then two more. The vapor found someone."], fx: { score: -3 }, comp: "bio" } },
        { type: "choice", title: "The Flight Recorder",
          hint: "The beacon's carrier wave hides a second signal — likely a data recorder.",
          text: [
            "Beneath the beacon's patient plea, a second signal ticks: a flight recorder, still faithful after two centuries, still holding the last words of the dead. Retrieving it will not be simple.",
            "The recorder is wedged in a collapsed frame, still broadcasting to nobody. The last testimony of whoever flew this ship. It deserves to be heard."
          ],
          options: [
            { label: "Cut it free", desc: "Precision cutting around a live device.", skill: "ENG", mod: 0, tags: [],
              s: { text: ["The recorder comes away in the engineer's hands, warm to the glove, still ticking. Its dead crew finally has a witness."], fx: { score: 12, data: 3 } },
              f: { text: ["The frame shifts under the cutter. The recorder survives. Barely. So does the team."], fx: { score: -2 }, comp: "structure" } },
            { label: "Interface in place", desc: "Download without touching anything.", skill: "SCI", mod: 1, tags: ["unknown"],
              s: { text: ["The handshake protocol, two hundred years dead, still works. The recorder empties its memory into the tricorder: every second of the fall."], fx: { score: 12, data: 4 } },
              f: { text: ["The archive is fragmented, corrupted by centuries of radiation. What comes out is noise with ghosts in it."], fx: { score: -2 } } },
          ] },
      ],
      twists: [
        { story: { title: "Stasis",
            text: [
              "The medic stops dead. Behind a sealed bulkhead, a faint rhythm: one heartbeat per minute. A stasis capsule, power trickling from the beacon itself. Someone aboard this ship is — after two centuries — still alive."
            ] },
          check: { title: "The Sleeper", skill: "MED", mod: 1, tags: ["alien"],
            text: [
              "The capsule's occupant is humanoid, frail, and deep in a sleep that was meant to last a rescue-window, not an epoch. Waking them safely is a medical procedure with no textbook."
            ],
            s: { text: ["Slowly, carefully, the sleeper is coaxed across two centuries into the present. Eyes open — and the first words between our species are spoken in a whisper."], fx: { score: 16, data: 2, art: 1 } },
            f: { text: ["The capsule's systems fight the revival. The sleeper stabilizes — barely — but remains lost in the deep of stasis."], fx: { score: -2 } } } },
        { story: { title: "The Trap",
            text: [
              "The science officer's voice is flat: 'The beacon's signal changed.' It changed the moment the team entered the wreck. This is not a distress call. It is a lure — and something on {planet} just heard it answer itself."
            ] },
          check: { title: "Ambush Protocol", skill: "SEC", mod: 1, tags: ["hazard", "alien"],
            text: [
              "Movement on the ridge line — machines, old and patient, converging on the wreck from the dust fields. The team has minutes to pick ground and get ready."
            ],
            s: { text: ["Chosen ground, overlapping fields of fire. The machines walk into it and the walk costs them everything. The ridge is quiet again."], fx: { score: 12, art: 1 } },
            f: { text: ["They come from the blind side, fast and many-limbed."], fx: { score: -4 }, comp: "predator" } } },
      ],
      climaxes: [
        { type: "choice", title: "The Reactor's Heart",
          hint: "The wreck's reactor is in a slow, centuries-old failure cascade.",
          text: [
            "Deep in the stern, the reactor still smolders — a failure in slow motion, building toward a finale that could arrive today or in another century. The crater glass sings with its vibration. Leaving it means a hazard forever; the beacon's data core is fused to its housing.",
            "The engineering scanner has been quietly panicking since the team came aboard: the reactor is dying by degrees, and the data core — everything this ship knew — is bolted to it."
          ],
          options: [
            { label: "Stabilize the reactor", desc: "Shunt, vent, and save the whole stern.", skill: "ENG", mod: 2, tags: ["hazard"], deadly: true,
              s: { text: ["Valves older than nations answer new hands. The cascade halts, the hum steadies, and the wreck becomes a monument instead of a bomb. The data core comes free, intact."], fx: { score: 26, data: 5 } },
              f: { text: ["The containment field answers the attempt by failing completely."], fx: { score: -6 }, comp: "energy" } },
            { label: "Copy and run", desc: "Strip the data fast, leave the physics alone.", skill: "SCI", mod: 1, tags: [],
              s: { text: ["A full-spectrum dump, ninety seconds, no arguments with the reactor. The team leaves with everything portable and a healthy distance."], fx: { score: 18, data: 4 } },
              f: { text: ["Halfway through the dump, the reactor hiccups. The team leaves with fragments and running footsteps."], fx: { score: -4 } } },
            { label: "Scuttle charge", desc: "Put the wreck down safely, forever.", skill: "SEC", mod: 0, tags: ["hazard"],
              s: { text: ["A shaped burn, precisely placed. The wreck folds in on itself with something like relief. The beacon falls silent at last — its duty done."], fx: { score: 14, data: 1 } },
              f: { text: ["The charge takes the stern, the data core, and nearly the shuttle window."], fx: { score: -5 }, comp: "structure" } },
          ] },
      ],
      endings: {
        A: [
          { rating: "Outstanding", title: "Answered",
            text: ["Two hundred years the beacon called into the dark. Today, someone finally answered. The recorder's testimony and the survivor's story — if there was one — will rewrite what humanity knows of this arm of the galaxy."],
            fx: { score: 20 } },
          { rating: "Success", title: "Salvage and Grace",
            text: ["The wreck recedes below, its watch ended. The team carries away its memory, its message, and the sobering knowledge that someone else sailed these stars — and fell."],
            fx: { score: 15 } },
        ],
        B: [
          { rating: "Partial", title: "Echoes Only",
            text: ["The beacon falls silent behind the shuttle. The wreck gave up fragments and kept its deepest secrets. Somewhere below, two centuries of patience continue without an audience."],
            fx: { score: 6 } },
        ],
        C: [
          { rating: "Disaster", title: "The Wreck Claims Its Due",
            text: ["The extraction is chaos — fire, falling structure, a mad dash across the glass. The beacon is still calling as the shuttle clears the ridge. It will have to keep calling. The Corps does not leave teams in places like this."],
            fx: { score: 0, inj: 0.5 } },
        ],
      },
    },

    /* ============================ BIO ============================== */
    bio: {
      name: "Strange Harvest",
      teaser: "Orbital scans show organized, continent-scale biological activity. Nothing this complex should be alive down there.",
      classes: ["M", "L"],
      twistChance: 0.5,
      intros: [
        [
          "{planet} reads as a garden world — too much of one. The vegetation moves in waves, coordinated across thousands of kilometers, as if the continent itself were breathing. The Corps wants samples, readings, and an answer to one question: is it one organism, or many?",
          "The biosphere is rich, alien, and utterly unstudied. Whatever is growing down there, it is the largest living thing humanity has ever met. Land gently."
        ],
        [
          "The night side of {planet} glows. Bioluminescence in vast, shifting patterns — mandalas the size of seas. It is beautiful. It is organized. And in the experience of every xenobiologist on staff, organized light means organized intent.",
          "Orders: a ground team, a sample manifest, and strict contamination protocol. The survey of {star}'s strangest world begins at the forest's edge."
        ],
      ],
      arrivals: [
        { title: "The Forest's Edge",
          hint: "Airborne particulate levels are high — filtration and medical monitoring advised.",
          text: [
            "The tree-line — if they are trees — stands three hundred meters tall, swaying in windless air. The ground cover glitters and retracts from boot-falls. The whole forest seems aware of the team's arrival.",
            "Under the canopy, the light is green and golden and alive. Every surface is covered in something that grows, and everything that grows leans, very slightly, toward the visitors."
          ] },
        { title: "River of Light",
          hint: "The bioluminescent patterns intensify around the team's position.",
          text: [
            "A river of liquid light winds through the forest — algae, or blood, or something with no name yet. The team's instruments fill faster than their understanding.",
            "The clearing the shuttle found is gone — overgrown in the hours since landing. The forest is not hostile. It is interested. Somehow, that is worse."
          ] },
      ],
      mids: [
        { type: "check", title: "The Spore Fields", skill: "MED", mod: 0, tags: ["bio", "hazard"],
          hint: "Spore density spikes seasonally — the landing window coincides with a bloom.",
          text: [
            "Between the team and the sample site lies a kilometer of bloom: spore pods the size of helmets, trembling, ready. The medic's readouts paint the air itself as a hazard.",
            "The field glitters with spore sacs. One wrong vibration and the air becomes soup. Crossing it is a medical operation as much as a hike."
          ],
          s: { text: ["Sealed, misted with counter-agent, moving in the wind's own rhythm — the team crosses the bloom without triggering a single pod."], fx: { score: 10 } },
          f: { text: ["A pod detonates. Then its neighbors."], fx: { score: -3 }, comp: "bio" } },
        { type: "check", title: "Migration", skill: "SCI", mod: 0, tags: ["alien"],
          hint: "Large herd movements detected across the plains, direction: the landing zone.",
          text: [
            "The herd moves like weather: ten thousand grazer-analogues, each the size of a shuttle, flowing across the plain. The sample site is directly in their path. Timing the crossing is everything.",
            "Ground-shake, distant at first. The herd is coming through, and the survey schedule is about to be revised by several thousand tons of alien biology."
          ],
          s: { text: ["The science officer reads the herd's rhythm like a tide table. The team crosses in the gap between waves, dry-shod."], fx: { score: 10, data: 1 } },
          f: { text: ["The herd does not part for strangers. The team rides out the passage clinging to a rock spire while the world thunders past."], fx: { score: -4 } } },
        { type: "choice", title: "The Sample Site",
          hint: "The target organism shows defensive responses to approach.",
          text: [
            "The mother-node rises from the forest floor — a cathedral of translucent pulp, veined with light, the largest single organism in known space. The sample manifest says: take core tissue. The node, pulse quickening, appears to disagree.",
            "At the center of the grove, the node towers, luminous and vast. The Corps wants a core sample. The node's surface has begun to harden in plates, like a closing eye."
          ],
          options: [
            { label: "Surgical sampling", desc: "Read its biology, take a painless sliver.", skill: "SCI", mod: 1, tags: ["alien", "bio"],
              s: { text: ["There — a shedding layer, dead tissue the node was already discarding. The sample comes away clean, and the node's light ripples in what the science officer swears is relief."], fx: { score: 14, data: 3 } },
              f: { text: ["The node misreads the sampler as a parasite. The response is chemical, immediate, and everywhere."], fx: { score: -3 }, comp: "bio" } },
            { label: "Cut and run", desc: "Fast extraction, suppressant fire on tendrils.", skill: "SEC", mod: 0, tags: ["hazard", "alien"],
              s: { text: ["Two cuts, four seconds, one sprint. The node's tendrils grasp at empty air and suppressant foam. The sample container seals with a satisfying click."], fx: { score: 12, data: 2 } },
              f: { text: ["The tendrils are faster than the briefing suggested."], fx: { score: -4 }, comp: "bio" } },
          ] },
        { type: "check", title: "Symphony", skill: "SCI", mod: 1, tags: ["alien", "unknown"],
          hint: "The light patterns repeat in prime-numbered sequences.",
          text: [
            "The night-side glow is not random. Prime sequences, nested harmonics — the forest is transmitting, to itself or to the sky. Recording and parsing it could be the find of the survey.",
            "Every instrument agrees: the bioluminescence is structured. A language of light, spoken by a continent. Someone needs to listen properly."
          ],
          s: { text: ["The pattern repeats, varies, answers itself across a thousand kilometers. It's memory — the forest is remembering. The recording alone justifies the mission."], fx: { score: 12, data: 4 } },
          f: { text: ["The patterns scatter the moment the team focuses on them, like startled fish."], fx: { score: -2 } } },
      ],
      twists: [
        { story: { title: "One Breath",
            text: [
              "The sample results come back wrong — then wrong again, then impossible. Every cell, from every corner of the survey zone, shares one genome. The forest, the herds, the spores, the light: one organism. {planet} is not a world with life on it. It is a life with a world on it."
            ] },
          check: { title: "Hello, World", skill: "SCI", mod: 2, tags: ["alien", "unknown"],
            text: [
              "If it is one organism, and it is signaling, then the signals are meant for something. The team has a tricorder, a theory, and the attention of a planetary mind. Attempting contact is not in the manual."
            ],
            s: { text: ["A light-pattern, mirrored back in prime. A pause that lasts a heartbeat and an age. Then the entire forest answers — once, gently, like a hand laid on a shoulder. Contact."], fx: { score: 16, data: 5 } },
            f: { text: ["The theory collapses into noise and goosebumps. The forest goes dark, politely, like a host ending a visit."], fx: { score: -3 } } } },
        { story: { title: "Reaction",
            text: [
              "It starts as a cough — then the medic is shouting over the comm. The spores got through someone's seal hours ago, and the immune response is cascading. The team has minutes to become a field hospital."
            ] },
          check: { title: "Crisis", skill: "MED", mod: 1, tags: ["bio", "complication"],
            text: [
              "Alien spores, human lungs, no precedent. The medic works with shaking hands and a tricorder, improvising a treatment from first principles."
            ],
            s: { text: ["The antihistamine-cocktail gamble works. Breathing steadies. The medic sits back in the alien grass, grey-faced and grinning."], fx: { score: 12 } },
            f: { text: ["Stabilized — barely. The mission clock is now a medical clock, and it is ticking loud."], fx: { score: -4, inj: 0.7 } } } },
      ],
      climaxes: [
        { type: "choice", title: "The Heart-Grove",
          hint: "All major root-lines converge on a single point — the organism's core.",
          text: [
            "Every root-line on the survey map converges here: a grove where the light is brightest and the air hums. The core of the organism — brain, heart, or both. The Corps' final objective, and the most dangerous ground on the planet.",
            "The heart-grove. The light here is thick enough to drink. Somewhere in that tangle of luminous pulp is the answer to what this world is. The final sample — or the final conversation."
          ],
          options: [
            { label: "Communion protocol", desc: "Attempt structured contact, light to light.", skill: "DIP", mod: 2, tags: ["alien", "unknown"],
              s: { text: ["Pattern, mirror, variation — a conversation in slow light. It learns the team's rhythm; the team learns its scale. When the shuttle lifts, the whole night side glows in farewell. Or warning. The linguists will argue for years."], fx: { score: 28, data: 6 } },
              f: { text: ["The grove brightens, considers, and withdraws. The signals flatten into static. The moment — if there was one — is gone."], fx: { score: -5 } } },
            { label: "Core biopsy", desc: "Take the deep sample. Fast and clinical.", skill: "MED", mod: 1, tags: ["bio", "hazard"], deadly: true,
              s: { text: ["The medic finds the rhythm of the organism's pulses and cuts between heartbeats. The core tissue glows in its container — the single most valuable biological sample in human history."], fx: { score: 24, data: 4, art: 1 } },
              f: { text: ["The organism's immune response arrives like a tide."], fx: { score: -6 }, comp: "bio" } },
            { label: "Observe only", desc: "Record everything. Touch nothing.", skill: "SCI", mod: 0, tags: ["alien"],
              s: { text: ["Three hours of the most valuable sensor data ever gathered. The grove performs — there is no other word — for the recorders. Prime directives feel suddenly wise."], fx: { score: 16, data: 3 } },
              f: { text: ["The grove dims as the team watches, retreating from attention. The recordings show a miracle, fading, at a distance."], fx: { score: -2 } } },
          ] },
      ],
      endings: {
        A: [
          { rating: "Outstanding", title: "The Living World",
            text: ["The ship pulls away from {planet} with its holds full of light. Below, a continent-sized mind — if mind is the word — continues its long meditation. Humanity came, looked, and was seen looking. The xenobiologists are already fighting over the data."],
            fx: { score: 20 } },
          { rating: "Success", title: "Harvest",
            text: ["Samples secured, protocols intact, team breathing. The strange harvest is in: tissue, light-recordings, and the certainty that life here is larger, older, and stranger than anyone guessed."],
            fx: { score: 15 } },
        ],
        B: [
          { rating: "Partial", title: "Surface Scratches",
            text: ["The survey returns with samples and more questions than it left with. The living world keeps its deeper patterns to itself. It will still be there — growing, glowing — for the next team."],
            fx: { score: 6 } },
        ],
        C: [
          { rating: "Disaster", title: "Rejection",
            text: ["The extraction is a sprint through a forest that has decided the visitors are a disease. The shuttle clears the canopy trailing spores and alarm klaxons. {planet} is beautiful, alive — and closed, for now."],
            fx: { score: 0, inj: 0.6 } },
        ],
      },
    },

    /* ========================== CONTACT ============================ */
    contact: {
      name: "First Words",
      teaser: "A pre-industrial civilization, observed from orbit. The Corps' first contact protocols have never been tested.",
      classes: ["M"],
      twistChance: 0.5,
      intros: [
        [
          "The telescopes found the smoke first — cook-fires, then cities of brick and bronze along the river coasts of {planet}. A pre-industrial civilization: the first living, speaking aliens humanity has ever found. They farm, they trade, they war a little. They have never looked up and seen a starship.",
          "The Observation Protocol is strict: survey without contaminating. But the Corps also knows the truth — someday, somehow, someone will have to say hello. The away team's job is to learn enough to make that someday possible."
        ],
        [
          "{planet} is alive with voices. Radio: none. But the rivers carry sail-craft, the hills carry watch-fires, and the night carries singing. A bronze-age culture, rich and fractious, spread across the warm coasts.",
          "The mission: close observation, linguistic sampling, cultural assessment. Absolute non-interference. The team will walk among them unseen — that is the plan, anyway. Plans and first contact have a difficult history."
        ],
      ],
      arrivals: [
        { title: "The Hills Above the City",
          hint: "The locals maintain watch-fires on the high ground — approach routes are limited.",
          text: [
            "The city sprawls below, amber-lit and loud even from the hills — fifty thousand people going about an evening that has no idea what orbits above it. The team moves under a chameleon field, ghosts at the feast.",
            "Bronze, brick, and song. The team's concealment field hums as they look down on a city that has never imagined visitors. Every sensor drinks it in."
          ] },
        { title: "River Market",
          hint: "A major market day provides cover — and crowds.",
          text: [
            "The market roars in a dozen dialects. Under the shimmer of the concealment field, the team ghosts between stalls of grain, copper, and dyed cloth, recording everything.",
            "The team walks unseen through the busiest morning in this hemisphere's history. It is the best anthropology humanity has ever done, and it feels, the linguist whispers, like eavesdropping on a miracle."
          ] },
      ],
      mids: [
        { type: "check", title: "The Language Problem", skill: "SCI", mod: 1, tags: ["alien"],
          hint: "At least four major language families detected; no translation baseline exists.",
          text: [
            "Four language families, forty dialects, zero reference points. The universal translator chews and chews. Someone needs to build the baseline — grammar from gesture, meaning from trade.",
            "The linguistics package has six hours of market audio and a theory. Cracking even one dialect would open the whole culture like a book."
          ],
          s: { text: ["Trade-cant first — numbers, goods, greetings. By dusk the translator is whispering the market alive in the team's ears. The words for 'friend' and 'stranger', they note, are one consonant apart."], fx: { score: 12, data: 3 } },
          f: { text: ["The dialects braid and unbraid and refuse to resolve. The recordings are rich; the understanding will have to wait."], fx: { score: -3 } } },
        { type: "check", title: "Close Observation", skill: "SEC", mod: 0, tags: ["alien", "hazard"],
          hint: "Concealment fields are rated for six hours; crowds and animals may detect the team.",
          text: [
            "The concealment field hides the team from eyes — not from dogs, not from children, not from a potter who walks backward into the shimmer. Staying invisible in a living city takes constant, quiet professionalism.",
            "Six hours of field time, a city full of sharp eyes and sharper noses, and a concealment rig running hot. The security lead choreographs the team's every step."
          ],
          s: { text: ["Ghosts, start to finish. The team moves through the city like weather — felt, maybe, in a prickle on a potter's neck, but never seen."], fx: { score: 10, data: 2 } },
          f: { text: ["A temple guard's dog will not stop barking at the empty air. The withdrawal is fast and far too memorable."], fx: { score: -4 } } },
        { type: "choice", title: "The Dropped Tricorder",
          hint: "Any artifact left behind would violate the Observation Protocol — and could alter their culture.",
          text: [
            "Disaster in miniature: a tricorder, slipped from a pack, lying in the market dust. Around it, the crowd flows. A child has stopped. A child is reaching for it. The Observation Protocol's worst-case scenario, playing out in slow motion.",
            "It is a small thing, a tricorder. To a bronze-age mind it is a miracle-box. And it is lying in the open with a dozen locals converging on the strange shining object in the dust."
          ],
          options: [
            { label: "Walk in and take it", desc: "Drop concealment for seconds. Brazen, fast.", skill: "DIP", mod: 0, tags: ["alien"],
              s: { text: ["The stranger appears, smiles, picks up the strange object with an apologetic bow, and is gone before the crowd decides what it saw. A story, not a scripture. The diplomat read the crowd perfectly."], fx: { score: 12 } },
              f: { text: ["The child screams. The crowd turns. The 'stranger' barely makes the alley — and the city's priesthood has a new mystery to preach about."], fx: { score: -5 } } },
            { label: "Snatch it unseen", desc: "Precision timing under the field.", skill: "SEC", mod: 1, tags: ["alien"],
              s: { text: ["A gap in the crowd, two heartbeats wide. The tricorder vanishes from the dust like a magic trick in reverse. The child blinks, and forgets."], fx: { score: 12 } },
              f: { text: ["Fingers close on empty air — then the child is holding a miracle and shouting about it to the entire market."], fx: { score: -5 } } },
            { label: "Overload it remotely", desc: "Destroy the device. Loud, but deniable.", skill: "ENG", mod: 0, tags: ["hazard"],
              s: { text: ["The tricorder pops — a flash, a puff of smoke, a mundane little mystery. The crowd mutters about static and spirits, and moves on."], fx: { score: 8 } },
              f: { text: ["The overload is louder than spec. Much louder. The market empties screaming, and the watch-fires burn late tonight."], fx: { score: -6 } } },
          ] },
      ],
      twists: [
        { story: { title: "The Fever Camps",
            text: [
              "Beyond the city walls, the team finds the camps: hundreds of locals, quarantined and coughing. The medic's scanner doesn't need a translation to read it — a hemorrhagic fever, burning through the poorest quarter. Non-interference is the standing order. The standing order feels very heavy."
            ] },
          check: { title: "The Healer's Choice", skill: "MED", mod: 1, tags: ["alien", "bio"],
            text: [
              "The fever is a simple filovirus — trivial for the team's medkit, lethal here. A synthesized analog could be seeded into the wells as a 'mineral cure'. Untraceable. Unauthorized. The medic looks at the camps, and starts doing math."
            ],
            s: { text: ["Three wells, three doses, zero fingerprints. Within days the fever will gutter out, and the city will credit its gods. The Corps will never know. Some protocol violations are the mission."], fx: { score: 16, data: 2 } },
            f: { text: ["The analog won't synthesize cleanly — the local water chemistry fights it. The camps keep coughing. The team leaves with data, and a weight."], fx: { score: -4 } } } },
        { story: { title: "War Drums",
            text: [
              "The night fills with drums. A rival city-state's war-party, three hundred strong, is moving on the river — and the team's extraction window crosses their path. Worse: the observers' notes say this raid could burn the market city to its foundations."
            ] },
          check: { title: "Ghosts in the Dark", skill: "SEC", mod: 1, tags: ["alien", "hazard"],
            text: [
              "Getting to the extraction point means crossing a war-party's line of march, in the dark, unseen. One mistake and the team becomes a legend told around enemy fires."
            ],
            s: { text: ["The team slides through the war-party's pickets like smoke through a fence. Behind them, the drums fade. Ahead, the shuttle waits."], fx: { score: 12 } },
            f: { text: ["A sentry's torch passes within a meter of the shimmer. The alarm goes up — horns, torches, a hunt."], fx: { score: -4 }, comp: "predator" } } },
      ],
      climaxes: [
        { type: "choice", title: "The Astronomer",
          hint: "One local — a hilltop astronomer — has recorded the ship's transit lights. Twice.",
          text: [
            "The linguists found her in the recordings: an astronomer-priestess on the hill above the city, with charts of the moving stars. Charts that include, twice, the ship's running lights. She knows something is up there. The question that will define the mission: does anyone tell her she's right?",
            "Her observatory is a stone circle and a life of patience. Her charts are good — better than they should be. And there, in the margin, her ink has marked the ship's transits with a symbol the translator reads as 'the far travelers'. She has been waiting for someone to talk to."
          ],
          options: [
            { label: "First contact", desc: "Break the Protocol. Sit with her. Talk.", skill: "DIP", mod: 2, tags: ["alien"], deadly: true,
              s: { text: ["The diplomat steps out of the shimmer into firelight, open-handed. A long silence. Then the astronomer smiles like the dawn, and reaches for her charts. Humanity's first conversation with another people lasts until sunrise. History will argue about the Protocol. It will not argue about the charts she gave — or the star she named for the visitors."], fx: { score: 30, data: 5 } },
              f: { text: ["She does not scream. She does something worse: she kneels. The team withdraws in horror at what they've become in her eyes — gods, again. The contact file reads: 'contamination, severe.'"], fx: { score: -8 } } },
            { label: "Erase the records", desc: "Quietly swap her charts. Preserve the Protocol.", skill: "SEC", mod: 1, tags: ["alien"],
              s: { text: ["A sleepless night, a steady hand, and one page of her charts becomes subtly, plausibly wrong. She will doubt her eyes, not her cosmos. The Protocol holds. It feels like stealing a prayer."], fx: { score: 16, data: 2 } },
              f: { text: ["She returns to the circle mid-swap. The team vanishes — but she finds the moved charts, and her notes the next day burn with certainty."], fx: { score: -5 } } },
            { label: "Leave a gift", desc: "Correct one error in her charts. Anonymously.", skill: "SCI", mod: 1, tags: ["alien"],
              s: { text: ["One corrected orbit, inked in a hand that matches hers, left where she'll find it. A nudge, not a revelation. She will spend years checking it. The team likes to imagine her face when the numbers finally agree."], fx: { score: 20, data: 3 } },
              f: { text: ["The forgery is good, but her hand steadies mid-chart — she knows her own ink too well. Her notes now include the phrase 'the far travelers write.'"], fx: { score: -4 } } },
          ] },
      ],
      endings: {
        A: [
          { rating: "Outstanding", title: "The Far Travelers",
            text: ["The ship leaves {planet} with a language, a culture map, and a decision that will be debated for a century. Below, fifty thousand people live their lives — and one astronomer watches the sky a little more knowingly. Contact, when it comes for real, will be built on what this team did here."],
            fx: { score: 22 } },
          { rating: "Success", title: "Unseen",
            text: ["The survey closes its files on {planet}: languages sampled, culture mapped, Protocol intact. The locals' songs continue, uninterrupted. It is, the contact division agrees, exactly how it should go — and it still feels like leaving a party before introductions."],
            fx: { score: 16 } },
        ],
        B: [
          { rating: "Partial", title: "Footprints",
            text: ["The data is good. The contamination report is... not empty. Somewhere below, a storyteller is already embellishing the day the spirits walked in the market. The Corps logs it as a qualified success and schedules a follow-up in fifty years."],
            fx: { score: 6 } },
        ],
        C: [
          { rating: "Disaster", title: "Gods Again",
            text: ["The extraction is a nightmare of torches, horns, and a concealment field that chose the worst moment to die. The team escapes — but the city below is painting the visitors on temple walls. The contact division will spend a decade modeling the damage."],
            fx: { score: 0, inj: 0.4 } },
        ],
      },
    },

    /* ========================== ANOMALY ============================ */
    anomaly: {
      name: "Ghost Signal",
      teaser: "A signal with no source, repeating on no frequency, from a point in empty space.",
      classes: ["J", "D"],
      twistChance: 0.55,
      intros: [
        [
          "It does not broadcast on any band. It does not originate from any object. But every receiver in the system agrees: a signal, structured and patient, emanating from a point of empty space above {planet}. The physics division has used the word 'impossible' so often it has stopped meaning anything.",
          "The ship will hold orbit; the team will survey the anchor point on the surface below, where the signal is strongest. Somewhere between the rock and the sky, something is talking."
        ],
        [
          "The signal predates the ship's arrival — predates, by the red-shift of its carrier, the system itself. It has been repeating since before the local sun ignited. And last week, it changed.",
          "New orders, direct from the Corps: the signal's anchor point sits on {planet}. Put a team on the ground. Find what is transmitting. The phrase 'utmost caution' appears in the orders four times."
        ],
      ],
      arrivals: [
        { title: "The Anchor Point",
          hint: "Signal strength peaks at a featureless crater; local instruments behave erratically.",
          text: [
            "The crater is ordinary. That is the strangest thing about it. Ordinary rock, ordinary ice — and instruments that spin, stutter, and sing. The signal is a physical pressure here, felt in the teeth.",
            "At the anchor point, compasses lie and clocks argue. The team's boots crunch on frozen regolith while every sensor quietly loses its mind. The signal is close enough to touch."
          ] },
        { title: "Instrument Weather",
          hint: "Electromagnetic conditions at the site are unlike anything in the survey manual.",
          text: [
            "The landing party stands in the middle of a aurora that shouldn't exist, under a sky that the ship's telescope insists is empty. Every gauge is a rumor. The only honest instrument is the hair rising on the team's arms.",
            "The shuttle landed two kilometers out and refused to land closer, its navigation computer filing a formal objection. The team walks the rest, into weather made of mathematics."
          ] },
      ],
      mids: [
        { type: "check", title: "Triangulation", skill: "SCI", mod: 1, tags: ["unknown"],
          hint: "The signal appears to originate from several locations simultaneously.",
          text: [
            "The source is here. It is also three kilometers east, and overhead, and — one sensor insists — underneath the team's boots. Pinning it down is like catching smoke in a net. Someone has to out-think geometry.",
            "Every fix contradicts the last. The signal isn't coming from a place; it's coming from a condition. Mapping that condition will take the best science the team has."
          ],
          s: { text: ["The science officer stops plotting positions and starts plotting absences — and there it is: the signal avoids a single point. The eye of the storm. They mark it with a beacon, hands shaking."], fx: { score: 12, data: 3 } },
          f: { text: ["The readings fold in on themselves until the displays give up and show static. The signal, unbothered, continues."], fx: { score: -3 } } },
        { type: "check", title: "The Dying Probe", skill: "ENG", mod: 0, tags: [],
          hint: "The survey probe sent ahead has failed in ways its designers insist are impossible.",
          text: [
            "The advance probe sits in the frost, dead, its circuits fused in a spiral pattern that no failure mode explains. Salvaging its data — and hardening the team's own gear against whatever killed it — is now job one.",
            "The probe died beautifully: every circuit fused in the same elegant spiral. Whatever the signal does to technology, it does it with style. The engineer gets to work."
          ],
          s: { text: ["Faraday mesh, optical isolation, and a healthy respect for the unknown. The team's gear is hardened, and the probe's last telemetry is pried from its dead memory."], fx: { score: 10, data: 2 } },
          f: { text: ["The probe's memory core crumbles at a touch. And one by one, the team's backup displays begin to spiral."], fx: { score: -4 } } },
        { type: "choice", title: "Echoes",
          hint: "Crew near the anchor point report auditory hallucinations — voices, music, static.",
          text: [
            "The comm crackles — and for a moment, the team hears it: their own voices, from minutes ago, repeated back. Then other voices. The signal is not just repeating anymore. It is rehearsing.",
            "It starts with the medic laughing at a joke nobody made. Then everyone hears it: the signal has learned to wear sounds. Familiar ones. It is trying something on."
          ],
          options: [
            { label: "Answer it", desc: "Speak back. Establish a protocol.", skill: "DIP", mod: 1, tags: ["unknown", "alien"],
              s: { text: ["A greeting, sent in prime-numbered pulses. The echo stops. Then, perfectly, it answers — one pulse, two, three. It is not mimicking anymore. It is counting back."], fx: { score: 14, data: 3 } },
              f: { text: ["The echoes multiply, overlap, become a crowd, become noise. The team withdraws from the anchor point with their ears ringing."], fx: { score: -4 } } },
            { label: "Record everything", desc: "Stay silent. Analyze the pattern.", skill: "SCI", mod: 0, tags: ["unknown"],
              s: { text: ["Silence, and patience, and recorders wide open. The echo performs for an hour, and the linguists will spend a decade on what it revealed by accident."], fx: { score: 12, data: 4 } },
              f: { text: ["The echoes fade the moment the team commits to listening. The recordings hold forty minutes of almost-something."], fx: { score: -2 } } },
            { label: "Shut it out", desc: "Full EM shielding. Trust nothing.", skill: "SEC", mod: 0, tags: ["hazard"],
              s: { text: ["Helmets sealed, comms hardened, chatter forbidden. The signal batters the shields and finds no purchase. The team works in blessed silence."], fx: { score: 10 } },
              f: { text: ["The signal gets in anyway — through the bone, one crewman swears. Discipline frays at the edges."], fx: { score: -3 } } },
          ] },
      ],
      twists: [
        { story: { title: "It Knows the Names",
            text: [
              "The science officer goes very still. The signal's new variation — the one that started last week — is not random. Parsed against the ship's manifest, it matches. Crew names. All of them. In order. The signal is not broadcasting to the system. It is broadcasting to the ship."
            ] },
          check: { title: "Roll Call", skill: "SCI", mod: 2, tags: ["unknown", "alien"],
            text: [
              "It knows the crew's names. Working out how — and what it wants — means analyzing the signal's full depth, on the ground, at the anchor point, with the hair standing up on everyone's necks."
            ],
            s: { text: ["The answer is almost disappointing in its elegance: it read the ship's transponder, its database, its mail. It has been listening since humanity invented radio. The names are its way of saying: at last, someone close enough to talk to."], fx: { score: 16, data: 5 } },
            f: { text: ["The pattern resists every analysis — or worse, yields five analyses that all contradict. The names keep cycling. Patiently."], fx: { score: -4 } } } },
        { story: { title: "The Warning Buoy",
            text: [
              "The translation finally resolves, and the temperature in the landing shelter seems to drop ten degrees. The signal is not a greeting. It is a buoy. A marker. It is saying, over and over, in forty extinct languages: do not approach. Something is anchored here, and the signal is the fence around it."
            ] },
          check: { title: "Read the Fence", skill: "ENG", mod: 1, tags: ["unknown", "hazard"],
            text: [
              "If the signal is a fence, it has a power source, a mechanism, a design. Understanding the fence — without breaking it — is now the only job that matters."
            ],
            s: { text: ["The engineer maps the fence's architecture: self-repairing, solar-fed, built to outlast stars. And — this is the part that gets its own report — recently strained. Whatever it fences in has been pushing."], fx: { score: 14, data: 4 } },
            f: { text: ["The fence notices the attention. The signal shifts key, and every light in the shelter dims in sympathy."], fx: { score: -5 } } } },
      ],
      climaxes: [
        { type: "choice", title: "The Threshold",
          hint: "The signal's focal point is a spatial distortion — a door, or the idea of one.",
          text: [
            "At the eye of the storm, the team's beacons outline something that is not visible so much as unavoidable: a distortion, a fold, a threshold. The signal pours through it like light through a door ajar. Everything — the mission, the signal, the names — has led to this seam in the world.",
            "It is a door the size of a cathedral, made of folded space, and it is open the width of a hair. The signal streams through the gap. The ship is begging for data. The Corps' orders end here. What happens next is the team's call."
          ],
          options: [
            { label: "Send a probe through", desc: "Instrumented, tethered, expendable.", skill: "SCI", mod: 2, tags: ["unknown"], deadly: true,
              s: { text: ["The probe crosses the threshold and keeps transmitting. What it sends back will occupy every laboratory on Earth for a generation: another sky, another arrangement of physics — and structures. Vast, patient structures."], fx: { score: 30, data: 6, art: 1 } },
              f: { text: ["The tether goes taut, then slack. The probe is gone, and the threshold ripples, widened by a hair more. The team backs away very slowly."], fx: { score: -8 } } },
            { label: "Anchor a relay", desc: "Build a permanent listening post at the seam.", skill: "ENG", mod: 1, tags: [],
              s: { text: ["The relay anchors to bedrock and unfolds its ears. From now on, humanity will hear everything the signal says, the moment it says it. A telephone line to the unknown, installed by hand."], fx: { score: 22, data: 4 } },
              f: { text: ["The relay's field interacts with the threshold. For eleven seconds, the door is a window — and everyone sees what is on the other side before the relay burns out."], fx: { score: -5 } } },
            { label: "Withdraw and report", desc: "Some doors should wait for a bigger ship.", skill: "DIP", mod: 0, tags: [],
              s: { text: ["It takes more courage, the captain will write, to leave a door closed. The team plants a monitor buoy, takes its readings, and withdraws in good order. The signal pulses a farewell. Or a promise."], fx: { score: 16, data: 2 } },
              f: { text: ["Even retreat is not simple — the threshold's geometry turns a straight line into a maze. The team escapes with its data and its nerve, barely."], fx: { score: -3 } } },
          ] },
      ],
      endings: {
        A: [
          { rating: "Outstanding", title: "The Door Ajar",
            text: ["The ship leaves {planet} with data that physicists will call impossible before they call it revolutionary. Behind, at the anchor point, the signal continues — but it has changed again. The linguists swear the new variation is a single word, in a voice like static and starlight: 'soon.'"],
            fx: { score: 22 } },
          { rating: "Success", title: "Listening Post",
            text: ["The survey closes with instruments still humming. The signal's mystery is not solved — but it is now measured, monitored, and humanity's. The unknown, for the first time in history, has a forwarding address."],
            fx: { score: 16 } },
        ],
        B: [
          { rating: "Partial", title: "Static",
            text: ["The team returns with terabytes of contradiction. The signal continues, unread, unbothered. The Corps classifies the site, schedules a return, and quietly crosses 'routine' off the list of words used for this system."],
            fx: { score: 6 } },
        ],
        C: [
          { rating: "Disaster", title: "The Signal Answers",
            text: ["The extraction is a white-knuckle climb through instrument-blinding static while the signal rises to a crescendo that every crewmember hears, shielding be damned. It stops the moment the shuttle clears orbit. The silence it leaves behind is worse."],
            fx: { score: 0, inj: 0.5 } },
        ],
      },
    },

    /* ========================== HAZARD WORLD ======================= */
    hazard: {
      name: "Predator's Crown",
      teaser: "A rich biosphere — and an apex ecology that the probes describe only as 'efficient'.",
      classes: ["M", "L"],
      twistChance: 0.45,
      intros: [
        [
          "The survey probes lasted an average of nine hours on {planet}. Their final transmissions are studies in teeth. The biosphere is spectacular — and stacked, top to bottom, with predators that evolution has been perfecting for a billion uninterrupted years.",
          "The Corps still wants the survey: biomass, mineral scans, a navigation beacon for future ships. The orders include the sentence 'the away team will be armed', which in Corps language is practically screaming."
        ],
        [
          "Every food chain on {planet} is a ladder with something magnificent and horrible on the top rung. The probes called them 'efficient'. The xenobiologists used other words. The mineral wealth, meanwhile, is off the charts — which is why the Corps keeps sending probes.",
          "Mission: land at the beacon site, deploy the navigation package, survey the claims, leave. Estimated ground time: six hours. Estimated hostile contacts: yes."
        ],
      ],
      arrivals: [
        { title: "Hot Landing",
        hint: "The landing zone is in contested hunting territory.",
        text: [
          "The shuttle's perimeter alarm is screaming before the ramp finishes dropping. Something the size of a groundcar is circling the landing site, patient as a tax collector. Welcome to {planet}.",
          "The ramp drops on the most beautiful, murderous landscape the team has ever seen. Every sense says Eden. Every instrument says abattoir. The security lead starts issuing orders before her boots touch grass."
        ] },
        { title: "The Perimeter",
          hint: "Local fauna tests any new arrival within the first hour.",
          text: [
            "They come in the first hour, as the briefing promised: testers, prowlers, things with too many eyes assessing the newcomers' place in the order of things. The team establishes the perimeter with its back to the shuttle.",
            "The first hour on {planet} is an audition. The local fauna circles, tests, withdraws, reports. The team is being evaluated by professionals."
          ] },
      ],
      mids: [
        { type: "check", title: "Crossing the Ground", skill: "SEC", mod: 1, tags: ["hazard", "alien"],
          hint: "The beacon site is three kilometers from the only viable landing zone.",
          text: [
            "Three kilometers of tall grass, broken rock, and things that hunt in both. The beacon site sits on a ridge that everything in the valley can see. The team moves like prey that has decided to be difficult.",
            "Between the shuttle and the beacon site: open ground, ambush country. The security lead spaces the team, checks arcs, and starts walking. The grass watches."
          ],
          s: { text: ["Discipline wins. The team's formation never gives the valley's hunters a single opening worth the risk, and the ridge is reached intact."], fx: { score: 12 } },
          f: { text: ["The grass erupts at the halfway mark."], fx: { score: -3 }, comp: "predator" } },
        { type: "check", title: "Field Medicine", skill: "MED", mod: 0, tags: ["bio", "hazard"],
          hint: "Local microorganisms attack exposed tissue aggressively; suit integrity is critical.",
          text: [
            "A torn glove. A cracked seal. On {planet}, that's not an inconvenience — the local microfauna can strip exposed skin in minutes. The medic runs constant suit checks, and everyone suddenly understands why.",
            "The medic's scanner chirps constantly: spores, mites, things that swim in sweat. Keeping the team's suits sealed and their wounds clean is a full-time war."
          ],
          s: { text: ["Sealant, antiseptic, and relentless nagging. The team's suits hold, and the microscopic predators of {planet} go hungry."], fx: { score: 10 } },
          f: { text: ["The alarm comes too late for one suit."], fx: { score: -3 }, comp: "bio" } },
        { type: "choice", title: "The Nest",
          hint: "The beacon site overlooks a nesting ground of the apex species.",
          text: [
            "The beacon site is perfect: high, stable, commanding. It is also directly above a nest of the valley's apex predators — six tons of armored motherhood, currently absent. Deploying the beacon quietly, before she returns, is the entire mission now.",
            "The ridge is ideal. The ridge is also occupied: below the deployment point, a nest the size of a landing pad, ringed with bones. The eggs are warm. The mother is out. The clock is running."
          ],
          options: [
            { label: "Silent deployment", desc: "Quiet hands, soft footfalls, no sudden moves.", skill: "SEC", mod: 1, tags: ["hazard", "alien"],
              s: { text: ["The beacon unfolds like a flower in reverse — silent, smooth, done. The team is two valleys away before the mother's shadow crosses the ridge."], fx: { score: 14 } },
              f: { text: ["A servo whines. In the nest, an egg twitches. Then the ground shakes with something returning at speed."], fx: { score: -4 }, comp: "predator" } },
            { label: "Scent masking", desc: "Use the biosphere against itself.", skill: "SCI", mod: 1, tags: ["bio", "alien"],
              s: { text: ["The science officer synthesizes the smell of the mother's own territory markers. The team deploys the beacon wearing the scent of home. Nothing comes."], fx: { score: 14, data: 2 } },
              f: { text: ["The synthesized scent is close. Close, to a predator, is a lie — and the valley resents liars."], fx: { score: -4 }, comp: "predator" } },
          ] },
      ],
      twists: [
        { story: { title: "The Signal in the Noise",
            text: [
              "The science officer has been frowning at the same reading for an hour. The predators' coordination is too good — packs acting like single organisms across kilometers. And there, under the biological noise: a low, structured pulse. The valley is being conducted. Something is directing the hunt."
            ] },
          check: { title: "The Conductor", skill: "SCI", mod: 2, tags: ["alien", "unknown"],
            text: [
              "Triangulating the control pulse means climbing higher, exposing the team, and listening to a signal that makes every predator in the valley pause — and turn toward the sound of the team's own instruments."
            ],
            s: { text: ["The source: a crystalline outcrop on the far ridge, singing to the valley in ultralow frequencies. Not technology — biology. The valley is one organism's farm, and the predators are its shepherds. The survey log gains an appendix that will cause arguments for decades."], fx: { score: 16, data: 4 } },
            f: { text: ["The pulse stops the moment the team's sensors focus on it. Every predator in the valley stands very still. Then they all begin moving — toward the ridge."], fx: { score: -5 }, comp: "predator" } } },
        { story: { title: "The Wounded Alpha",
            text: [
              "The team finds it at the river: the valley's apex predator, the crown itself, dragging a shattered limb. It watches the team with eyes that have never once needed to be afraid. The medic takes one step forward before anyone can object."
            ] },
          check: { title: "An Act of Mercy", skill: "MED", mod: 2, tags: ["alien", "bio"],
            text: [
              "Treating a six-ton predator at arm's length: immobilize, set, seal, retreat. It is the most insane field medicine anyone on this team has ever attempted. The alpha watches, and does not move."
            ],
            s: { text: ["The bone knits under the field-cast. The alpha rises, towers, and looks at the team for a long moment. Then it turns and walks into the tall grass. That night, for the first time, nothing tests the perimeter."], fx: { score: 16, data: 2 } },
            f: { text: ["Pain makes prophets of philosophers and liars of doctors. The alpha lunges at the touch — and the team's medic learns the difference between a patient and a force of nature."], fx: { score: -5, inj: 0.8 } } } },
      ],
      climaxes: [
        { type: "choice", title: "The Beacon's Price",
          hint: "The deployed beacon is drawing attention from everything in the valley.",
          text: [
            "The beacon is up, calibrated, broadcasting — and acting like a dinner bell for every predator in the valley. The final task: defend the site through one calibration cycle, or find another way to finish the mission. The grass is moving. Everywhere.",
            "Calibration takes ninety minutes. The valley has decided the beacon is either a rival or a meal, and it is coming to find out which. The team has a ridge, a perimeter, and ninety minutes of increasingly poor odds."
          ],
          options: [
            { label: "Hold the ridge", desc: "Ninety minutes of perimeter defense.", skill: "SEC", mod: 2, tags: ["hazard", "alien"], deadly: true,
              s: { text: ["They come in waves, and the ridge holds. Stun-fire, flares, discipline, nerve. When the beacon pings 'calibrated', the team is still standing, and the valley has learned a new respect for the strange loud creatures."], fx: { score: 28, data: 2 } },
              f: { text: ["The third wave comes from underground."], fx: { score: -8 }, comp: "predator" } },
            { label: "Decoy and dash", desc: "Lure the valley away, finish calibration remotely.", skill: "ENG", mod: 1, tags: ["hazard"],
              s: { text: ["The decoy drone sings the beacon's song from three valleys away, and the hunt flows after it like water. Calibration completes in eerie, empty silence."], fx: { score: 20, data: 1 } },
              f: { text: ["The decoy works for six minutes. Then something very fast and very clever brings it down, and the valley comes back smarter."], fx: { score: -5 }, comp: "predator" } },
            { label: "Speak their language", desc: "Broadcast an apex-territory claim from the beacon.", skill: "SCI", mod: 1, tags: ["alien", "bio"],
              s: { text: ["The beacon bellows the synthesized roar of the valley's alpha — amplified, authoritative, final. The approaching hunt hesitates, recalculates, and melts back into the grass. The ridge now belongs to the loudest ghost on {planet}."], fx: { score: 24, data: 3 } },
              f: { text: ["The roar is a convincing imitation of a juvenile. Every adult in the valley interprets this as an invitation."], fx: { score: -6 }, comp: "predator" } },
          ] },
      ],
      endings: {
        A: [
          { rating: "Outstanding", title: "The Crown Acknowledges",
            text: ["The shuttle climbs away from {planet} with the beacon broadcasting clean behind it. The valley resumes its ancient business beneath a new star on its sky. The team's after-action report will be required reading for every survey crew that follows — the ones who listen will live."],
            fx: { score: 22 } },
          { rating: "Success", title: "Ninety Minutes",
            text: ["Beacon up, survey complete, team intact. {planet} keeps its crown — but it now shares the valley with a small, stubborn piece of human engineering, and the Corps' claim markers blink patiently in the dark."],
            fx: { score: 16 } },
        ],
        B: [
          { rating: "Partial", title: "Blood on the Grass",
            text: ["The beacon is up. That is what the report will lead with. It will mention, further down, the cost — the injuries, the abandoned gear, the extraction under fire. The valley keeps almost everything it had. Almost."],
            fx: { score: 6 } },
        ],
        C: [
          { rating: "Disaster", title: "Off the Menu, Barely",
            text: ["The shuttle lifts with its hull scored to the paint and the medical kit empty. The beacon's fate is unknown. {planet} remains what it has always been: magnificent, murderous, and entirely uninterested in being surveyed."],
            fx: { score: 0, inj: 0.7 } },
        ],
      },
    },

    /* ============================ MINING =========================== */
    mining: {
      name: "The Deep Vein",
      teaser: "Sensor returns show transuranic ore concentrations beyond anything in the home system.",
      classes: ["K", "D"],
      twistChance: 0.45,
      intros: [
        [
          "{planet} is ugly, airless, and priceless. The orbital assay reads like a miner's fever dream: transuranics, rare earths, helium-3 in the regolith. The Corps' charter is survey, not mining — but claims begin with proof, and proof means boots and drills.",
          "The team will descend the largest ore-bearing rift, take core samples, and certify the claim. The geology reports use the phrase 'structurally complex', which is geologist for 'the ground cannot be trusted'."
        ],
        [
          "The rift valley of {planet} cuts the northern hemisphere like a wound, and the wound is full of treasure. Assay probes glow with readings that made three separate analysts request recalibration of their instruments.",
          "Certification requires physical samples from depth. The rift is deep, old, and — the seismographs insist — not entirely finished moving. The Corps accepts the risk. The Corps always accepts the risk; the team is the one going down."
        ],
      ],
      arrivals: [
        { title: "The Rift",
          hint: "The rift walls are unstable; rockfall is frequent.",
          text: [
            "The rift swallows the team's lights without returning them. A kilometer down, the ore veins begin — glittering scars in the dark. The descent rig hums. Somewhere below, the planet ticks and pops like a cooling engine.",
            "Standing on the rift's edge: below, darkness and fortune. The winch operator checks the team's lines three times. Nobody minds."
          ] },
        { title: "Claim Marker One",
          hint: "Seismic activity in the rift is low but constant.",
          text: [
            "The first claim marker goes in at the rift's lip, its beacon blinking against the starfield. From here, the only way is down — into the rock, into the dark, into the richest ground humanity has ever stood on.",
            "The rift's mouth closes over the team like a throat. Radio contact becomes a thread. The ore readings, though — the ore readings are singing."
          ] },
      ],
      mids: [
        { type: "check", title: "The Descent", skill: "ENG", mod: 1, tags: ["hazard"],
          hint: "Winch and anchor work at depth; gravity anomalies complicate rigging.",
          text: [
            "The rift's throat narrows at three hundred meters — a chimney of rotten rock with a gravity anomaly that makes the rig's math lie. Getting the team and the drill down safely is rigging as an art form.",
            "The chimney is the crux: a vertical squeeze with anchors that keep finding fractures. The engineer studies the rock the way a duelist studies an opponent."
          ],
          s: { text: ["Anchors bite in the one seam of honest rock, and the team threads the chimney like mountaineers. The drill follows, centimeter by careful centimeter."], fx: { score: 12 } },
          f: { text: ["The anchor gives with a sound like a snapped bone."], fx: { score: -3 }, comp: "structure" } },
        { type: "check", title: "Assay", skill: "SCI", mod: 0, tags: [],
          hint: "Ore purity varies wildly with depth; the certification requires precise sampling.",
          text: [
            "The veins braid and fray — rich here, worthless a meter away. The certification depends on sampling the right rock, and the right rock is hiding in a kilometer of the wrong kind.",
            "Tricorder assays fill the air with numbers. The mother lode is here somewhere, braided through the dross. Finding the vein's heart is a science, literally."
          ],
          s: { text: ["The science officer reads the vein structure like tree rings and puts the drill bit within a handspan of the richest strike. The sample containers come up glowing — metaphorically, and then, concerningly, not entirely metaphorically."], fx: { score: 12, data: 2, art: 1 } },
          f: { text: ["Six hours of drilling yields three containers of geological disappointment. The good rock is down here somewhere, laughing."], fx: { score: -4 } } },
        { type: "choice", title: "The Old Borehole",
          hint: "There is a drilled shaft in the rift that predates the team's arrival. By a great deal.",
          text: [
            "The drill lights catch it at four hundred meters: a borehole. Smooth-walled, laser-cut, ancient. Someone mined this rift before — someone with better tools and a long head start. The shaft descends into the dark, perfectly round, perfectly unexplained.",
            "It is impossible and it is right there: a drilled shaft, old as the rift itself by the patina, cutting clean through rock the team's best drill chews at. The claim certification just became a first-contact footnote. The shaft goes down."
          ],
          options: [
            { label: "Study the shaft", desc: "Analyze the cutting pattern and residue.", skill: "SCI", mod: 1, tags: ["alien", "unknown"],
              s: { text: ["The cutting signature is coherent light — but the focusing geometry is like nothing in the database. Residue samples go into the lead-lined box. The Corps' xenotech division is about to have a very good decade."], fx: { score: 14, data: 3, art: 1 } },
              f: { text: ["The residue refuses every assay. The shaft keeps its secrets, and something about the readings makes the science officer order everyone back from the edge."], fx: { score: -4 } } },
            { label: "Descend the shaft", desc: "Their rigging points are still there.", skill: "SEC", mod: 1, tags: ["hazard", "alien"],
              s: { text: ["A hundred meters down the old shaft: a worked-out gallery, and in it, a cutter head abandoned mid-shift — alien, intact, and now in a sample bag. The find of the survey."], fx: { score: 16, art: 2 } },
              f: { text: ["The ancient rigging points were ancient. One of them picks this expedition to fail."], fx: { score: -4 }, comp: "structure" } },
            { label: "Map it with sonar", desc: "Stay out. Sound it out from the rim.", skill: "ENG", mod: 0, tags: [],
              s: { text: ["The sonar map assembles: galleries, shafts, a worked-out mine — and at the bottom, a sealed chamber the miners never opened. Or were never allowed to. The map alone is worth the descent."], fx: { score: 12, data: 2 } },
              f: { text: ["The sonar returns come back scrambled — too many voids, or voids in the wrong places. The map is a rumor."], fx: { score: -3 } } },
          ] },
      ],
      twists: [
        { story: { title: "Fossils",
            text: [
              "The drill core comes up wrong. The science officer holds it to the light, and the light shows her: the ore veins are not veins. They are structures — branching, ordered, mineralized. The rift's treasure is a fossil. Something vast grew here, or was built here, and the 'ore' is what it left behind."
            ] },
          check: { title: "Deep Time", skill: "SCI", mod: 2, tags: ["alien", "unknown"],
            text: [
              "Dating the structure pushes the instruments past their design limits and into speculation. If the numbers are right, the thing in the rock predates complex life on Earth. The claim certification is now the least interesting document on the planet."
            ],
            s: { text: ["The analysis holds: a silicate-based megastructure, biological in origin, extinct for three billion years. {planet} is not a mining claim. It is a graveyard — and the team is the first to know it."], fx: { score: 18, data: 5 } },
            f: { text: ["The structure defies dating, classification, and eventually description. The containers hold samples of something the database has no drawer for."], fx: { score: -4 } } } },
        { story: { title: "The Pocket",
            text: [
              "The seismograph's chatter spikes — then stops dead, which is worse. The engineer goes pale. The drill has undercut a gas pocket the size of a cathedral, pressurized for a million years, and the rock above it is a membrane getting thinner by the minute."
            ] },
          check: { title: "Under Pressure", skill: "ENG", mod: 1, tags: ["hazard", "complication"],
            text: [
              "Vent it gently or run. The membrane won't hold long enough to do both. The engineer lays charges with the tenderness of a surgeon while the rift holds its breath around the team."
            ],
            s: { text: ["The vent charge sighs the pocket empty through a drilled chimney — a million years of pressure, released like a held breath. The rift settles. The rig holds."], fx: { score: 14 } },
            f: { text: ["The membrane lets go before the vent is ready."], fx: { score: -5 }, comp: "structure" } } },
      ],
      climaxes: [
        { type: "choice", title: "The Mother Lode",
          hint: "The deepest reading is off every chart — the certification's final objective.",
          text: [
            "At the rift's floor, the instruments stop making sense: a single deposit, dense beyond calibration, glowing faintly with its own slow fire. The mother lode. Certifying it means sampling it, and sampling it means getting close to something that has been waiting in the dark for a very long time.",
            "The rift bottoms out in a cavern the probes never found, and the cavern is the treasure: a crystallized deposit the size of a building, warm to the instruments, humming at the edge of hearing. The certification sample is here. So is every instinct the team has, all saying: carefully."
          ],
          options: [
            { label: "Charge and extract", desc: "Precision blasting at depth.", skill: "ENG", mod: 2, tags: ["hazard"], deadly: true,
              s: { text: ["The charges fire in sequence, a whispered argument with the rock. The deposit calves a perfect sample mass — and the cavern, mercifully, holds. The containers are worth more than the ship."], fx: { score: 26, art: 3, data: 2 } },
              f: { text: ["The blast wave finds the fault the surveys missed. The cavern answers in kind."], fx: { score: -8 }, comp: "structure" } },
            { label: "Core sampling", desc: "Drill deep, take the heart of the vein.", skill: "SCI", mod: 1, tags: [],
              s: { text: ["The drill takes a core from the deposit's heart: perfect, stratified, priceless. The certification writes itself. The rift, mined or not, is now on every chart in the Corps."], fx: { score: 20, data: 3, art: 1 } },
              f: { text: ["The core shatters in the barrel — and the fragment that remains is whispering to the radiation alarms."], fx: { score: -4 } } },
            { label: "Certify from orbit", desc: "Take the readings and leave the mountain alone.", skill: "DIP", mod: 0, tags: [],
              s: { text: ["The team backs out with full scans and full containers from the upper veins. The mother lode stays untouched — a reserve, a mystery, a promise. The claim certifies on the strength of what the team chose not to touch."], fx: { score: 16, data: 1 } },
              f: { text: ["The withdrawal is hasty — the rift's ticking has become a rhythm nobody likes. Some upper samples are left behind in the climb."], fx: { score: -3 } } },
          ] },
      ],
      endings: {
        A: [
          { rating: "Outstanding", title: "The Claim of the Century",
            text: ["The shuttle clears the rift with its holds heavy and its crew heavier — the good kind of heavy, the kind that comes from containers of the richest ore ever certified. {planet}'s claim will fund the Corps for a decade. The team will never pay for a drink again."],
            fx: { score: 22 } },
          { rating: "Success", title: "Certified",
            text: ["Samples assayed, markers planted, claim certified. {planet} enters the Corps registry as a certified reserve — and the survey team enters the Corps' quiet hall of crews that got it done."],
            fx: { score: 16 } },
        ],
        B: [
          { rating: "Partial", title: "Assay: Incomplete",
            text: ["The claim files as 'probable, pending resurvey'. The rift kept its deepest riches and gave up enough to guarantee the Corps will be back. With a bigger drill. And a bigger team."],
            fx: { score: 6 } },
        ],
        C: [
          { rating: "Disaster", title: "The Rift Takes Its Toll",
            text: ["The climb out is a controlled catastrophe — failing anchors, falling rock, a drill abandoned to the dark. The team reaches orbit with torn suits and empty containers. The rift, indifferent, keeps its treasure."],
            fx: { score: 0, inj: 0.6 } },
        ],
      },
    },
  };

  /* ------------------------------------------------------------------ */
  /* Misc static text                                                    */
  /* ------------------------------------------------------------------ */
  const OUTCOME_ORDER = ["Disaster", "Failure", "Partial", "Success", "Outstanding"];
  const OUTCOME_COLORS = {
    Outstanding: "#ffd700",
    Success: "#4fe0a8",
    Partial: "#ffb347",
    Failure: "#ff5a5a",
    Disaster: "#ff2222",
  };

  const SHIP_NAMES = ["UES Meridian", "UES Pathfinder", "UES Odyssey", "UES Kepler", "UES Aurora", "UES Dauntless", "UES Copernicus", "UES Halcyon"];
  const CAPTAIN_NAMES = ["A. Reynes", "J. Okafor", "M. Lindqvist", "S. Petrov", "K. Nakamura", "R. Haddad"];

  /* ------------------------------------------------------------------ */
  /* Galaxy catalog: real star systems within ~50 light years of Sol.     */
  /* [name, RA (hours, J2000), Dec (deg, J2000), distance (ly), spectral] */
  /* Coordinates are approximate (game-grade, rounded from catalogs).     */
  /* Optional 6th element: fixed planet count.                            */
  /* ------------------------------------------------------------------ */
  const GALAXY = [
    ["Sol", 0, 0, 0, "G2V"],
    ["Proxima Centauri", 14.50, -62.68, 4.25, "M5.5V"],
    ["Alpha Centauri", 14.66, -60.83, 4.37, "G2V"],
    ["Barnard's Star", 17.96, 4.69, 5.96, "M4V"],
    ["Wolf 359", 10.94, 7.01, 7.86, "M6V"],
    ["Lalande 21185", 11.05, 35.97, 8.29, "M2V"],
    ["Sirius", 6.75, -16.72, 8.60, "A1V"],
    ["Luyten 726-8", 1.65, -17.95, 8.73, "M5.5V"],
    ["Ross 154", 18.83, -23.84, 9.69, "M3.5V"],
    ["Ross 248", 23.70, 44.18, 10.30, "M5.5V"],
    ["Epsilon Eridani", 3.55, -9.46, 10.48, "K2V"],
    ["Lacaille 9352", 23.10, -35.85, 10.72, "M1.5V"],
    ["Ross 128", 11.80, 0.81, 11.01, "M4V"],
    ["EZ Aquarii", 21.63, -15.30, 11.27, "M5V"],
    ["61 Cygni", 21.11, 38.75, 11.40, "K5V"],
    ["Procyon", 7.66, 5.22, 11.46, "F5IV"],
    ["Struve 2398", 18.71, 59.65, 11.49, "M3V"],
    ["Groombridge 34", 0.31, 44.02, 11.62, "M1.5V"],
    ["DX Cancri", 8.50, 26.75, 11.83, "M6.5V"],
    ["Epsilon Indi", 22.05, -56.79, 11.87, "K4.5V"],
    ["Tau Ceti", 1.73, -15.94, 11.91, "G8.5V"],
    ["Gliese 1061", 3.60, -44.52, 12.04, "M5.5V"],
    ["YZ Ceti", 1.21, -16.99, 12.13, "M4.5V"],
    ["Luyten's Star", 7.46, 5.23, 12.20, "M3.5V"],
    ["Teegarden's Star", 2.89, 16.88, 12.51, "M7V"],
    ["Kapteyn's Star", 5.19, -45.02, 12.78, "M1V"],
    ["Lacaille 8760", 21.29, -38.87, 12.87, "M0V"],
    ["Kruger 60", 22.47, 57.70, 13.05, "M3V"],
    ["Ross 614", 6.49, -2.81, 13.35, "M4.5V"],
    ["Wolf 1061", 16.51, -12.66, 14.05, "M3V"],
    ["van Maanen's Star", 0.83, 5.39, 14.07, "DZ8"],
    ["Gliese 1", 0.09, -37.35, 14.17, "M1.5V"],
    ["Wolf 424", 12.56, 9.02, 14.31, "M5.5V"],
    ["TZ Arietis", 2.00, 13.05, 14.58, "M4.5V"],
    ["Gliese 687", 17.61, 68.35, 14.77, "M3.5V"],
    ["LHS 292", 10.80, -11.34, 14.81, "M6.5V"],
    ["Gliese 674", 17.48, -46.90, 14.81, "M3V"],
    ["Gliese 1245", 19.89, 44.42, 14.81, "M5V"],
    ["Gliese 876", 22.88, -14.25, 15.23, "M4V"],
    ["Gliese 1002", 0.11, -7.40, 15.31, "M5.5V"],
    ["Gliese 832", 21.56, -49.02, 16.16, "M2V"],
    ["40 Eridani", 4.26, -7.65, 16.26, "K0.5V"],
    ["70 Ophiuchi", 18.09, 2.50, 16.59, "K0V"],
    ["Altair", 19.85, 8.87, 16.73, "A7V"],
    ["Gliese 445", 11.79, 78.68, 17.13, "M3.5V"],
    ["Gliese 229", 6.18, -21.90, 18.77, "M1V"],
    ["Sigma Draconis", 19.54, 69.66, 18.81, "K0V"],
    ["Gliese 752", 19.28, 44.52, 19.28, "M3V"],
    ["Eta Cassiopeiae", 0.82, 57.82, 19.42, "G3V"],
    ["36 Ophiuchi", 17.25, -26.60, 19.47, "K1V"],
    ["82 Eridani", 3.34, -43.07, 19.71, "G8V"],
    ["Delta Pavonis", 20.15, -66.18, 19.92, "G8IV"],
    ["Gliese 581", 15.33, -7.72, 20.21, "M3V"],
    ["Gliese 892", 21.23, 57.17, 21.34, "K3V"],
    ["Gliese 667 C", 17.31, -34.99, 23.62, "M1.5V"],
    ["Beta Hydri", 0.44, -77.25, 24.30, "G2IV"],
    ["107 Piscium", 1.71, 20.28, 24.36, "K1V"],
    ["Mu Cassiopeiae", 1.15, 54.92, 25.03, "G5V"],
    ["Vega", 18.62, 38.78, 25.04, "A0V"],
    ["Fomalhaut", 22.96, -29.62, 25.13, "A3V"],
    ["Chi Draconis", 18.35, 72.73, 26.28, "F7V"],
    ["Beta Canum Venaticorum", 12.56, 41.36, 27.53, "G0V"],
    ["61 Virginis", 13.31, -18.31, 27.88, "G7V"],
    ["Zeta Tucanae", 0.33, -64.87, 28.01, "F9V"],
    ["Gliese 433", 11.59, -32.43, 29.59, "M2V"],
    ["Gliese 357", 9.60, -21.42, 30.99, "M2.5V"],
    ["Gliese 436", 11.71, 26.70, 31.80, "M2.5V"],
    ["Alpha Mensae", 6.17, -74.75, 33.26, "G7V"],
    ["Gliese 86", 2.18, -50.83, 35.20, "K1V"],
    ["Zeta1 Reticuli", 3.30, -62.58, 39.16, "G3V"],
    ["TRAPPIST-1", 23.10, -5.04, 40.66, "M8V", 7],
    ["HD 40307", 5.91, -60.01, 41.78, "K2.5V"],
    ["Gliese 163", 3.84, -53.18, 49.00, "M3.5V"],

    /* ---- Outer frontier, 50-100 ly -------------------------------
       Real stars, deliberately WITHOUT a FIXED_SYSTEMS entry: genSystem()
       generates their planets procedurally from the real star name and
       spectral type. They carry no authored missions by design -- this
       half of the map is survey country, not story country. The 6th
       element caps the planet count so each stop stays short.
       Coordinates and distances from the NASA Exoplanet Archive
       (pscomppars) where the star hosts planets; otherwise catalogue
       positions for naked-eye stars. ---------------------------------*/
    ["51 Pegasi", 22.96, 20.77, 50.40, "G2IV", 2],
    ["HD 160691", 17.74, -51.83, 50.87, "G3IV", 3],
    ["Castor", 7.58, 31.89, 51.00, "A1V", 2],
    ["GJ 3929", 15.97, 35.41, 51.56, "M3.5V", 2],
    ["HD 190360", 20.06, 29.89, 52.21, "G7IV", 3],
    ["G 264-012", 21.78, 66.80, 52.21, "M4V", 2],
    ["GJ 676 A", 17.50, -51.64, 52.27, "M0V", 3],
    ["HD 113538", 13.08, -52.45, 53.10, "K9V", 2],
    ["GJ 143", 3.45, -63.50, 53.23, "K4.5V", 2],
    ["HD 128311", 14.60, 9.75, 53.26, "K0V", 2],
    ["Caph", 0.15, 59.15, 54.70, "F2III", 2],
    ["HD 7924", 1.37, 76.71, 55.42, "K0.5V", 3],
    ["rho Coronae Borealis", 16.02, 33.30, 56.97, "G0V", 3],
    ["HIP 38594", 7.90, -25.30, 58.02, "M0V", 2],
    ["HD 189567", 20.09, -67.32, 58.40, "G3V", 2],
    ["Zosma", 11.24, 20.52, 58.40, "A4V", 2],
    ["14 Herculis", 16.17, 43.82, 58.49, "K0V", 2],
    ["GJ 3998", 17.27, 11.06, 59.18, "M1V", 3],
    ["HD 99492", 11.45, 3.01, 59.37, "K2V", 2],
    ["Pi Mensae", 5.62, -80.46, 59.59, "G0V", 3],
    ["Sheratan", 1.91, 20.81, 59.60, "A5V", 2],
    ["Epsilon Reticuli", 4.27, -59.30, 59.60, "K2IV", 2],
    ["HIP 54373", 11.12, -19.29, 61.05, "K5V", 2],
    ["HD 216520", 22.79, 83.70, 63.77, "K2V", 2],
    ["Beta Pictoris", 5.79, -51.07, 64.40, "A6V", 3],
    ["HD 189733", 20.01, 22.71, 64.50, "K1.5V", 2],
    ["7 Canis Majoris", 6.61, -19.26, 64.61, "K1III", 2],
    ["LHS 1678", 4.55, -39.79, 64.83, "M2V", 3],
    ["Aldebaran", 4.60, 16.51, 65.30, "K5III", 2],
    ["HD 217107", 22.97, -2.40, 65.43, "G8V", 2],
    ["Hamal", 2.12, 23.46, 65.80, "K1III", 2],
    ["GJ 3293", 4.48, -25.17, 65.85, "M2.5V", 3],
    ["TOI-5789", 20.18, 16.19, 66.73, "K1V", 3],
    ["GJ 328", 8.92, 1.54, 66.95, "M0V", 2],
    ["HD 114783", 13.21, -2.26, 68.70, "K1V", 2],
    ["HD 215152", 22.72, -6.40, 70.44, "K3V", 3],
    ["LTT 3780", 10.31, -11.72, 71.69, "M3.5V", 2],
    ["HD 164922", 18.04, 26.31, 71.76, "G9V", 3],
    ["HD 63433", 7.83, 27.36, 73.07, "G5V", 3],
    ["GJ 3090", 1.36, -46.71, 73.30, "M2V", 2],
    ["TOI-270", 4.56, -51.96, 73.32, "M3V", 3],
    ["TOI-4336 A", 13.74, -40.34, 73.53, "M3.5V", 2],
    ["TOI-2267", 4.34, 84.90, 73.55, "M5V", 3],
    ["TOI-2134", 18.13, 39.07, 73.78, "K5V", 2],
    ["Alphecca", 15.58, 26.71, 75.00, "A0V", 2],
    ["Zubenelgenubi", 14.85, -16.04, 76.00, "A3IV", 2],
    ["HD 1461", 0.31, -8.05, 76.49, "G0V", 2],
    ["KOBE-1", 1.28, 25.33, 78.19, "K7V", 2],
    ["Regulus", 10.14, 11.97, 79.30, "B8IV", 2],
    ["HD 156668", 17.29, 29.23, 79.36, "K2V", 2],
    ["Merak", 11.03, 56.38, 79.70, "A1V", 2],
    ["TOI-1468", 1.11, 19.22, 80.69, "M3V", 2],
    ["Menkalinan", 5.99, 44.95, 81.10, "A1IV", 2],
    ["WD 1856+534", 18.96, 53.51, 81.50, "DA9", 1],
    ["TOI-771", 10.94, -72.99, 82.45, "M3V", 2],
    ["Alioth", 12.90, 55.96, 82.60, "A1IV", 2],
    ["HD 96700", 11.13, -30.18, 82.88, "G0V", 3],
    ["Mizar", 13.40, 54.92, 82.90, "A2V", 2],
    ["Phecda", 11.90, 53.70, 83.20, "A0V", 2],
    ["HIP 57274", 11.74, 30.96, 84.35, "K4V", 3],
    ["HD 60532", 7.57, -22.30, 84.71, "F6IV", 2],
    ["HD 134987", 15.22, -25.31, 85.39, "G5V", 2],
    ["HD 142", 0.11, -49.08, 85.41, "F7V", 3],
    ["HD 39194", 5.74, -70.14, 86.15, "K0V", 3],
    ["LP 791-18", 11.05, -16.41, 86.41, "M6V", 3],
    ["HD 134606", 15.25, -70.52, 87.38, "G5IV", 3],
    ["HD 181433", 19.42, -66.47, 87.66, "K3IV", 3],
    ["HD 158259", 17.42, 52.79, 88.22, "G0V", 3],
    ["TOI-776", 11.91, -37.55, 88.62, "M1V", 2],
    ["GJ 3473", 8.04, 3.34, 89.25, "M4V", 2],
    ["TOI-836", 15.01, -24.45, 89.70, "K0V", 2],
    ["HD 82943", 9.58, -12.13, 89.99, "G2V", 2],
    ["Algol", 3.14, 40.96, 90.00, "B8V", 2],
    ["GJ 3138", 2.15, -16.34, 92.86, "M0V", 3],
    ["GJ 3470", 7.98, 15.39, 96.00, "M1.5V", 2],
    ["GJ 9827", 23.45, -1.29, 96.74, "K7V", 3],
  ];

  /* ------------------------------------------------------------------ */
  /* Fixed systems: hand-authored planets for the inner frontier (≤15 ly).*/
  /* These stars always generate exactly these planets (deterministic).   */
  /* Each planet: {name, cls, grav, atmo, temp, hue, dayLen, mission}     */
  /*   cls: key of PLANET_CLASSES · mission: id of the authored mission   */
  /*   in js/missions.js (DB.AUTHORED_MISSIONS), or null for none.        */
  /* ------------------------------------------------------------------ */
  const FIXED_SYSTEMS = {
    "Proxima Centauri": [
      { name: "Proxima Centauri b", cls: "M", grav: "1.07", atmo: "Thin oxygen-argon", temp: -39, hue: 196, dayLen: 265, mission: "proxima-flare-clock" },
      { name: "Proxima Centauri c", cls: "K", grav: "0.82", atmo: "Thin CO₂", temp: -91, hue: 26, dayLen: 61, mission: "proxima-the-quarry" },
    ],
    "Barnard's Star": [
      { name: "Barnard's Star II", cls: "L", grav: "0.64", atmo: "Low-oxygen, dust", temp: -63, hue: 44, dayLen: 34, mission: "barnard-first-ark" },
    ],
    "Tau Ceti": [
      { name: "Tau Ceti e", cls: "M", grav: "1.12", atmo: "Nitrogen-oxygen, humid", temp: 24, hue: 178, dayLen: 41, mission: "tau-ceti-pelagic" },
      { name: "Tau Ceti IV", cls: "K", grav: "0.88", atmo: "Arid nitrogen", temp: 52, hue: 22, dayLen: 27, mission: "tau-ceti-the-aqueduct" },
    ],
    "Alpha Centauri": [
      { name: "Helike", cls: "M", grav: "0.96", atmo: "Nitrogen-oxygen", temp: 19, hue: 168, dayLen: 26, mission: "alpha-c-eden-clause" },
      { name: "Anthos", cls: "L", grav: "0.71", atmo: "Thin oxygen-nitrogen", temp: -12, hue: 41, dayLen: 33, mission: "alpha-c-the-pollen-road" },
    ],
    "Wolf 359": [
      { name: "Wolf 359 II", cls: "D", grav: "0.44", atmo: "Trace neon", temp: -158, hue: 236, dayLen: 47, mission: "wolf359-quiet-object" },
    ],
    "Lalande 21185": [
      { name: "Lalande 21185 II", cls: "K", grav: "0.95", atmo: "Arid nitrogen", temp: 31, hue: 24, dayLen: 29, mission: "lalande-reading-room" },
      { name: "Lalande 21185 III", cls: "D", grav: "0.38", atmo: "Essentially vacuum", temp: -121, hue: 244, dayLen: 52, mission: "lalande-the-slow-bell" },
    ],
    "Sirius": [
      { name: "Sirius II", cls: "D", grav: "0.58", atmo: "Essentially vacuum", temp: -97, hue: 228, dayLen: 39, mission: "sirius-glass-sea" },
    ],
    "Luyten 726-8": [
      { name: "Luyten 726-8 II", cls: "L", grav: "0.77", atmo: "Low-oxygen, dust", temp: -34, hue: 38, dayLen: 44, mission: "luyten726-shelter-sky" },
    ],
    "Ross 154": [
      { name: "Ross 154 II", cls: "D", grav: "0.52", atmo: "Frozen nitrogen exosphere", temp: -171, hue: 252, dayLen: 58, mission: "ross154-lightless-sea" },
    ],
    "Ross 248": [
      { name: "Ross 248 II", cls: "D", grav: "0.47", atmo: "Trace neon", temp: -149, hue: 231, dayLen: 36, mission: "ross248-wanderers-cairn" },
    ],
    "Epsilon Eridani": [
      { name: "Epsilon Eridani II", cls: "K", grav: "1.04", atmo: "Thin CO₂", temp: 44, hue: 19, dayLen: 23, mission: "eps-eri-nursery" },
      { name: "Epsilon Eridani III", cls: "L", grav: "0.69", atmo: "Thin oxygen-nitrogen", temp: -28, hue: 47, dayLen: 31, mission: "eps-eri-frost-weavers" },
    ],
    "Lacaille 9352": [
      { name: "Lacaille 9352 II", cls: "L", grav: "0.83", atmo: "CO₂ scrublands", temp: -8, hue: 34, dayLen: 38, mission: "lacaille9352-gardener" },
      { name: "Lacaille 9352 III", cls: "D", grav: "0.35", atmo: "Essentially vacuum", temp: -134, hue: 240, dayLen: 49, mission: "lacaille9352-tool-marks" },
    ],
    "Ross 128": [
      { name: "Ross 128 b", cls: "M", grav: "1.02", atmo: "Nitrogen-oxygen", temp: 9, hue: 184, dayLen: 35, mission: "ross128-watchers-post" },
    ],
    "EZ Aquarii": [
      { name: "EZ Aquarii II", cls: "K", grav: "0.91", atmo: "Arid nitrogen", temp: 26, hue: 21, dayLen: 22, mission: "ez-aquarii-three-suns" },
    ],
    "61 Cygni": [
      { name: "61 Cygni II", cls: "L", grav: "0.74", atmo: "Thin oxygen-nitrogen", temp: -35, hue: 38, dayLen: 29, mission: "61cygni-long-night-watch" },
      { name: "61 Cygni III", cls: "K", grav: "0.92", atmo: "Arid nitrogen", temp: 41, hue: 24, dayLen: 34, mission: "61cygni-the-sun-farm" },
    ],
    "Procyon": [
      { name: "Procyon II", cls: "K", grav: "0.88", atmo: "Thin CO₂", temp: 58, hue: 27, dayLen: 19, mission: "procyon-burrowers" },
    ],
    "Struve 2398": [
      { name: "Struve 2398 II", cls: "L", grav: "0.79", atmo: "Low-oxygen, dust", temp: -18, hue: 42, dayLen: 41, mission: "struve2398-fungal-towers" },
    ],
    "Groombridge 34": [
      { name: "Groombridge 34 II", cls: "D", grav: "0.41", atmo: "Frozen nitrogen exosphere", temp: -166, hue: 247, dayLen: 53, mission: "groombridge34-ice-remembers" },
    ],
    "DX Cancri": [
      { name: "DX Cancri II", cls: "L", grav: "0.68", atmo: "Thin oxygen-nitrogen", temp: -29, hue: 36, dayLen: 47, mission: "dx-cancri-the-dim" },
    ],
    "Epsilon Indi": [
      { name: "Epsilon Indi II", cls: "K", grav: "0.96", atmo: "Arid nitrogen", temp: 33, hue: 21, dayLen: 26, mission: "eps-indi-almost-sun" },
      { name: "Epsilon Indi III", cls: "L", grav: "0.62", atmo: "Low-oxygen, dust", temp: -38, hue: 49, dayLen: 37, mission: "eps-indi-the-long-furrow" },
    ],
    "Gliese 1061": [
      { name: "Gliese 1061 II", cls: "D", grav: "0.38", atmo: "Essentially vacuum", temp: -142, hue: 235, dayLen: 61, mission: "gliese1061-echo-vaults" },
    ],
    "YZ Ceti": [
      { name: "YZ Ceti b", cls: "K", grav: "1.05", atmo: "Trace oxygen, alkali dust", temp: 47, hue: 31, dayLen: 22, mission: "yz-ceti-resonance" },
      { name: "YZ Ceti c", cls: "L", grav: "0.71", atmo: "Thin oxygen-nitrogen", temp: -25, hue: 44, dayLen: 30, mission: "yz-ceti-the-understudy" },
    ],
    "Luyten's Star": [
      { name: "Luyten's Star b", cls: "M", grav: "0.97", atmo: "Nitrogen-oxygen", temp: 14, hue: 172, dayLen: 33, mission: "luytens-sirens-frequency" },
      { name: "Luyten's Star c", cls: "D", grav: "0.44", atmo: "Trace neon", temp: -151, hue: 239, dayLen: 45, mission: "luytens-the-black-ice" },
    ],
    "Teegarden's Star": [
      { name: "Teegarden's Star b", cls: "M", grav: "1.04", atmo: "Nitrogen-oxygen, humid", temp: 21, hue: 189, dayLen: 27, mission: "teegarden-first-garden" },
      { name: "Teegarden's Star c", cls: "L", grav: "0.66", atmo: "CO₂ scrublands", temp: -33, hue: 51, dayLen: 39, mission: "teegarden-rope-bridges" },
    ],
    "Kapteyn's Star": [
      { name: "Kapteyn's Star II", cls: "K", grav: "0.85", atmo: "Arid nitrogen", temp: 29, hue: 18, dayLen: 44, mission: "kapteyn-elders-tomb" },
    ],
    "Lacaille 8760": [
      { name: "Lacaille 8760 II", cls: "K", grav: "1.08", atmo: "Thin CO₂", temp: 55, hue: 33, dayLen: 21, mission: "lacaille8760-ember-mines" },
    ],
    "Kruger 60": [
      { name: "Kruger 60 II", cls: "L", grav: "0.73", atmo: "Low-oxygen, dust", temp: -21, hue: 46, dayLen: 36, mission: "kruger60-lighthouse" },
    ],
    "Ross 614": [
      { name: "Ross 614 II", cls: "L", grav: "0.81", atmo: "Thin oxygen-nitrogen", temp: -14, hue: 39, dayLen: 28, mission: "ross614-the-waking" },
    ],
    "Wolf 1061": [
      { name: "Wolf 1061 II", cls: "M", grav: "1.09", atmo: "Nitrogen-oxygen, humid", temp: 26, hue: 165, dayLen: 31, mission: "wolf1061-tide-pools" },
      { name: "Wolf 1061 III", cls: "K", grav: "0.77", atmo: "Arid nitrogen", temp: 43, hue: 28, dayLen: 40, mission: "wolf1061-the-caravanserai" },
    ],
    "van Maanen's Star": [
      { name: "van Maanen's Star II", cls: "D", grav: "0.49", atmo: "Essentially vacuum", temp: -188, hue: 241, dayLen: 55, mission: "vanmaanen-ash-library" },
    ],
    "Gliese 1": [
      { name: "Gliese 1 II", cls: "D", grav: "0.57", atmo: "Frozen nitrogen exosphere", temp: -173, hue: 255, dayLen: 48, mission: "gliese1-interloper" },
    ],
    "Wolf 424": [
      { name: "Wolf 424 II", cls: "K", grav: "0.93", atmo: "Trace oxygen, alkali dust", temp: 51, hue: 23, dayLen: 25, mission: "wolf424-lightning-fields" },
    ],
    "TZ Arietis": [
      { name: "TZ Arietis II", cls: "L", grav: "0.69", atmo: "CO₂ scrublands", temp: -11, hue: 34, dayLen: 42, mission: "tz-arietis-stillness" },
    ],
    "Gliese 687": [
      { name: "Gliese 687 II", cls: "J", grav: "0.55", atmo: "Methane haze", temp: -97, hue: 284, dayLen: 33, mission: "gliese687-aerostat-gardens" },
    ],
    "LHS 292": [
      { name: "LHS 292 II", cls: "L", grav: "0.76", atmo: "Thin oxygen-nitrogen", temp: -26, hue: 48, dayLen: 37, mission: "lhs292-scorched-chorus" },
    ],
    "Gliese 674": [
      { name: "Gliese 674 II", cls: "K", grav: "1.11", atmo: "Arid nitrogen", temp: 61, hue: 29, dayLen: 20, mission: "gliese674-the-kiln" },
    ],
    "Gliese 1245": [
      { name: "Gliese 1245 II", cls: "D", grav: "0.43", atmo: "Trace neon", temp: -155, hue: 233, dayLen: 50, mission: "gliese1245-three-body-waltz" },
    ],
    "Gliese 876": [
      { name: "Gliese 876 II", cls: "K", grav: "0.95", atmo: "Arid nitrogen", temp: 36, hue: 20, dayLen: 24, mission: "gliese876-cargo-line" },
      { name: "Gliese 876 III", cls: "D", grav: "0.40", atmo: "Trace neon", temp: -140, hue: 238, dayLen: 51, mission: "gliese876-the-consignment" },
    ],
    "Gliese 1002": [
      { name: "Gliese 1002 II", cls: "L", grav: "0.66", atmo: "Thin oxygen-nitrogen", temp: -31, hue: 40, dayLen: 46, mission: "gliese1002-aurora-kin" },
    ],
    "Gliese 832": [
      { name: "Gliese 832 b", cls: "M", grav: "1.18", atmo: "Nitrogen-oxygen, humid", temp: 27, hue: 156, dayLen: 30, mission: "gliese832-river-republic" },
      { name: "Gliese 832 c", cls: "K", grav: "0.74", atmo: "Thin CO₂", temp: 44, hue: 33, dayLen: 38, mission: "gliese832-the-dry-dock" },
    ],
    "40 Eridani": [
      { name: "40 Eridani II", cls: "K", grav: "1.02", atmo: "Arid nitrogen", temp: 49, hue: 17, dayLen: 27, mission: "40eridani-the-axioms" },
      { name: "40 Eridani III", cls: "L", grav: "0.68", atmo: "Low-oxygen, dust", temp: -19, hue: 45, dayLen: 35, mission: "40eridani-the-errata" },
    ],
    "70 Ophiuchi": [
      { name: "70 Ophiuchi II", cls: "M", grav: "1.01", atmo: "Nitrogen-oxygen", temp: 12, hue: 174, dayLen: 26, mission: "70ophiuchi-the-twinning" },
    ],
    "Altair": [
      { name: "Altair II", cls: "D", grav: "0.53", atmo: "Essentially vacuum", temp: -128, hue: 232, dayLen: 42, mission: "altair-foundry-belt" },
    ],
    "Gliese 445": [
      { name: "Gliese 445 II", cls: "K", grav: "0.89", atmo: "Trace oxygen, alkali dust", temp: 21, hue: 26, dayLen: 31, mission: "gliese445-lodestar-hills" },
      { name: "Gliese 445 III", cls: "D", grav: "0.36", atmo: "Frozen nitrogen exosphere", temp: -182, hue: 249, dayLen: 57, mission: "gliese445-the-nitrogen-tide" },
    ],
    "Gliese 229": [
      { name: "Gliese 229 b", cls: "L", grav: "0.72", atmo: "Thin oxygen-nitrogen", temp: -8, hue: 41, dayLen: 33, mission: "gliese229-mirror-garden" },
    ],
    "Sigma Draconis": [
      { name: "Sigma Draconis II", cls: "M", grav: "1.06", atmo: "Nitrogen-oxygen", temp: 16, hue: 181, dayLen: 900, mission: "sigdraconis-longest-day" },
      { name: "Sigma Draconis III", cls: "K", grav: "0.83", atmo: "Thin CO₂", temp: 39, hue: 29, dayLen: 41, mission: "sigdraconis-the-rainmakers" },
    ],
    "Gliese 752": [
      { name: "Gliese 752 II", cls: "K", grav: "0.98", atmo: "Arid nitrogen", temp: 53, hue: 22, dayLen: 28, mission: "gliese752-salt-fleet" },
    ],
    "Eta Cassiopeiae": [
      { name: "Eta Cassiopeiae II", cls: "M", grav: "1.03", atmo: "Nitrogen-oxygen", temp: 14, hue: 168, dayLen: 25, mission: "etacassiopeiae-false-eden" },
    ],
    "36 Ophiuchi": [
      { name: "36 Ophiuchi II", cls: "K", grav: "0.94", atmo: "Trace oxygen, alkali dust", temp: 31, hue: 19, dayLen: 32, mission: "36ophiuchi-the-orrery" },
    ],
    "82 Eridani": [
      { name: "82 Eridani II", cls: "L", grav: "0.85", atmo: "Thin oxygen-nitrogen", temp: -2, hue: 37, dayLen: 30, mission: "82eridani-quiet-anomaly" },
      { name: "82 Eridani III", cls: "K", grav: "1.07", atmo: "Arid nitrogen", temp: 46, hue: 24, dayLen: 36, mission: "82eridani-the-loud-place" },
    ],
    "Delta Pavonis": [
      { name: "Delta Pavonis II", cls: "M", grav: "0.99", atmo: "Nitrogen-oxygen, humid", temp: 23, hue: 192, dayLen: 29, mission: "deltapavonis-the-beanstalk" },
    ],
    "Gliese 581": [
      { name: "Gliese 581 d", cls: "M", grav: "1.12", atmo: "Nitrogen-oxygen, humid", temp: 18, hue: 203, dayLen: 37, mission: "gliese581-patient-ocean" },
      { name: "Gliese 581 c", cls: "K", grav: "0.94", atmo: "Thin CO₂", temp: 57, hue: 35, dayLen: 44, mission: "gliese581-the-salt-letters" },
    ],
    "Gliese 892": [
      { name: "Gliese 892 II", cls: "K", grav: "1.09", atmo: "Arid nitrogen", temp: 58, hue: 30, dayLen: 23, mission: "gliese892-armistice-engine" },
    ],
    "Gliese 667 C": [
      { name: "Gliese 667 C c", cls: "M", grav: "1.15", atmo: "Nitrogen-oxygen, humid", temp: 29, hue: 158, dayLen: 28, mission: "gliese667c-sky-herds" },
      { name: "Gliese 667 C d", cls: "L", grav: "0.75", atmo: "Thin oxygen-nitrogen", temp: -21, hue: 43, dayLen: 39, mission: "gliese667c-the-winter-range" },
    ],
    "Beta Hydri": [
      { name: "Beta Hydri II", cls: "M", grav: "1.08", atmo: "Nitrogen-oxygen", temp: 25, hue: 187, dayLen: 32, mission: "betahydri-drowned-avenue" },
      { name: "Beta Hydri III", cls: "L", grav: "0.63", atmo: "CO₂ scrublands", temp: -27, hue: 50, dayLen: 43, mission: "betahydri-the-thirteenth" },
    ],
    "107 Piscium": [
      { name: "107 Piscium II", cls: "M", grav: "0.96", atmo: "Nitrogen-oxygen", temp: 8, hue: 171, dayLen: 27, mission: "107piscium-the-cousins" },
    ],
    "Mu Cassiopeiae": [
      { name: "Mu Cassiopeiae II", cls: "D", grav: "0.46", atmo: "Essentially vacuum", temp: -149, hue: 243, dayLen: 49, mission: "mucassiopeiae-wardens-ledger" },
      { name: "Mu Cassiopeiae III", cls: "K", grav: "0.81", atmo: "Trace oxygen, alkali dust", temp: 34, hue: 27, dayLen: 33, mission: "mucassiopeiae-the-customs-house" },
    ],
    "Vega": [
      { name: "Vega II", cls: "K", grav: "0.94", atmo: "Thin CO₂, silicate haze", temp: 318, hue: 24, dayLen: 17, mission: null, civ: "dead-rock" },
      { name: "Vega III", cls: "L", grav: "0.88", atmo: "Thin oxygen-nitrogen", temp: -4, hue: 44, dayLen: 21, mission: "vega-first-light" },
      { name: "Vega IV", cls: "J", grav: "0.72", atmo: "Methane haze", temp: -148, hue: 286, dayLen: 11, mission: null, civ: "orbital-wreck" },
    ],
    "Fomalhaut": [
      { name: "Fomalhaut II", cls: "K", grav: "0.86", atmo: "Thin CO₂", temp: 238, hue: 22, dayLen: 26, mission: null, civ: "scoured" },
      { name: "Fomalhaut III", cls: "L", grav: "0.79", atmo: "Thin oxygen-nitrogen", temp: -12, hue: 48, dayLen: 30, mission: null, civ: "early-civ" },
      { name: "Fomalhaut IV", cls: "D", grav: "0.31", atmo: "Essentially vacuum", temp: -178, hue: 236, dayLen: 44, mission: "fomalhaut-dagon" },
    ],
    "Chi Draconis": [
      { name: "Chi Draconis III", cls: "L", grav: "0.81", atmo: "Low-oxygen, dust", temp: -38, hue: 40, dayLen: 28, mission: "chidraconis-two-noons" },
      { name: "Chi Draconis IV", cls: "J", grav: "0.68", atmo: "Ammonia sulfide bands", temp: -132, hue: 298, dayLen: 13, mission: null, civ: "cloud-habitat" },
      { name: "Chi Draconis V", cls: "D", grav: "0.29", atmo: "Frozen nitrogen exosphere", temp: -186, hue: 240, dayLen: 52, mission: null, civ: "buried-vault" },
    ],
    "Beta Canum Venaticorum": [
      { name: "Beta Canum Venaticorum II", cls: "K", grav: "0.83", atmo: "Thin CO₂", temp: 118, hue: 28, dayLen: 34, mission: null, civ: "ai-overtake" },
      { name: "Beta Canum Venaticorum III", cls: "M", grav: "0.94", atmo: "Nitrogen-oxygen", temp: 16, hue: 184, dayLen: 31, mission: "betacvn-the-wooden-age" },
      { name: "Beta Canum Venaticorum IV", cls: "J", grav: "0.74", atmo: "Methane haze", temp: -142, hue: 276, dayLen: 12, mission: null, civ: "hostile-advanced" },
    ],
    "Zeta Tucanae": [
      { name: "Zeta Tucanae II", cls: "M", grav: "1.02", atmo: "Nitrogen-oxygen", temp: 21, hue: 176, dayLen: 25, mission: "zetatucanae-the-parasol" },
      { name: "Zeta Tucanae III", cls: "L", grav: "0.71", atmo: "Thin oxygen-nitrogen", temp: -34, hue: 46, dayLen: 33, mission: null, civ: "medieval" },
      { name: "Zeta Tucanae IV", cls: "J", grav: "0.77", atmo: "Methane haze", temp: -138, hue: 282, dayLen: 14, mission: null, civ: "cloud-habitat" },
    ],
    "Alpha Mensae": [
      { name: "Alpha Mensae II", cls: "M", grav: "0.91", atmo: "Nitrogen-oxygen", temp: 12, hue: 180, dayLen: 29, mission: "alphamensae-the-comet-shepherds" },
      { name: "Alpha Mensae III", cls: "L", grav: "0.69", atmo: "CO₂ scrublands", temp: -41, hue: 42, dayLen: 36, mission: null, civ: "early-civ" },
      { name: "Alpha Mensae IV", cls: "J", grav: "0.79", atmo: "Methane haze", temp: -146, hue: 288, dayLen: 15, mission: null, civ: "orbital-wreck" },
    ],
    "Zeta1 Reticuli": [
      { name: "Zeta1 Reticuli II", cls: "M", grav: "0.97", atmo: "Nitrogen-oxygen", temp: 18, hue: 172, dayLen: 26, mission: "zeta1reticuli-the-twin-experiment" },
      { name: "Zeta1 Reticuli III", cls: "L", grav: "0.74", atmo: "Thin oxygen-nitrogen", temp: -29, hue: 44, dayLen: 34, mission: null, civ: "industrial-c20" },
      { name: "Zeta1 Reticuli IV", cls: "D", grav: "0.38", atmo: "Trace neon", temp: -164, hue: 244, dayLen: 50, mission: null, civ: "buried-vault" },
    ],
    "61 Virginis": [
      { name: "61 Virginis b", cls: "K", grav: "1.41", atmo: "Vaporised rock, sodium trace", temp: 908, hue: 18, dayLen: 101, mission: "61virginis-the-terminator-line" },
      { name: "61 Virginis c", cls: "J", grav: "1.13", atmo: "Hydrogen-helium, hazy", temp: 294, hue: 292, dayLen: 16, mission: null, civ: "cloud-habitat" },
      { name: "61 Virginis d", cls: "J", grav: "1.18", atmo: "Hydrogen-helium, methane", temp: 111, hue: 268, dayLen: 18, mission: null, civ: "orbital-wreck" },
    ],
    "Gliese 433": [
      { name: "Gliese 433 b", cls: "K", grav: "1.45", atmo: "Thin CO₂", temp: 222, hue: 26, dayLen: 177, mission: null, civ: "scoured" },
      { name: "Gliese 433 d", cls: "M", grav: "1.40", atmo: "Nitrogen-oxygen, humid", temp: 20, hue: 168, dayLen: 866, mission: "gliese433-the-slow-rain" },
      { name: "Gliese 433 c", cls: "J", grav: "0.98", atmo: "Hydrogen-helium, frozen methane", temp: -214, hue: 258, dayLen: 19, mission: null, civ: "dead-rock" },
    ],
    "Gliese 357": [
      { name: "Gliese 357 b", cls: "K", grav: "1.22", atmo: "Negligible — sodium trace", temp: 255, hue: 20, dayLen: 94, mission: null, civ: "dead-rock" },
      { name: "Gliese 357 c", cls: "K", grav: "1.32", atmo: "Thin CO₂", temp: 127, hue: 24, dayLen: 219, mission: null, civ: "viral-collapse" },
      { name: "Gliese 357 d", cls: "L", grav: "1.48", atmo: "Dense CO₂-nitrogen", temp: -9, hue: 50, dayLen: 1336, mission: "gliese357-the-greenhouse" },
    ],
    "Gliese 436": [
      { name: "Gliese 436 b", cls: "J", grav: "1.26", atmo: "Hydrogen-helium, escaping", temp: 379, hue: 264, dayLen: 63, mission: null, civ: "scoured" },
      { name: "Gliese 436 III", cls: "D", grav: "0.42", atmo: "Trace neon", temp: -168, hue: 238, dayLen: 41, mission: "gliese436-the-long-exhale" },
    ],
    "Gliese 86": [
      { name: "Gliese 86 b", cls: "J", grav: "8.36", atmo: "Hydrogen-helium, sodium", temp: 344, hue: 300, dayLen: 19, mission: null, civ: "hostile-advanced" },
      { name: "Gliese 86 III", cls: "D", grav: "0.44", atmo: "Essentially vacuum", temp: -126, hue: 232, dayLen: 47, mission: "gliese86-the-widow-star" },
      { name: "Gliese 86 IV", cls: "D", grav: "0.33", atmo: "Frozen nitrogen exosphere", temp: -191, hue: 248, dayLen: 55, mission: null, civ: "buried-vault" },
    ],
    "TRAPPIST-1": [
      { name: "TRAPPIST-1 b", cls: "K", grav: "1.10", atmo: "Essentially vacuum", temp: 127, hue: 20, dayLen: 36, mission: null, civ: "dead-rock" },
      { name: "TRAPPIST-1 c", cls: "K", grav: "1.09", atmo: "Trace CO₂", temp: 69, hue: 26, dayLen: 58, mission: null, civ: "asteroid-impact" },
      { name: "TRAPPIST-1 d", cls: "L", grav: "0.62", atmo: "Thin CO₂-nitrogen", temp: 15, hue: 54, dayLen: 97, mission: null, civ: "medieval" },
      { name: "TRAPPIST-1 e", cls: "M", grav: "0.82", atmo: "Nitrogen-oxygen", temp: 6, hue: 164, dayLen: 146, mission: "trappist1-the-chain" },
      { name: "TRAPPIST-1 f", cls: "L", grav: "0.95", atmo: "Dense CO₂", temp: -31, hue: 52, dayLen: 221, mission: null, civ: "industrial-c20" },
      { name: "TRAPPIST-1 g", cls: "L", grav: "1.04", atmo: "CO₂-nitrogen", temp: -58, hue: 48, dayLen: 296, mission: null, civ: "survivors" },
      { name: "TRAPPIST-1 h", cls: "D", grav: "0.57", atmo: "Frozen nitrogen exosphere", temp: -105, hue: 234, dayLen: 451, mission: null, civ: "hostile-advanced" },
    ],
    "HD 40307": [
      { name: "HD 40307 b", cls: "K", grav: "1.23", atmo: "Vaporised rock, sodium trace", temp: 617, hue: 16, dayLen: 103, mission: null, civ: "dead-rock" },
      { name: "HD 40307 c", cls: "K", grav: "1.65", atmo: "Thin CO₂", temp: 408, hue: 20, dayLen: 231, mission: null, civ: "hostile-advanced" },
      { name: "HD 40307 d", cls: "K", grav: "1.80", atmo: "Dense CO₂", temp: 257, hue: 24, dayLen: 490, mission: null, civ: "atomic-war" },
      { name: "HD 40307 e", cls: "K", grav: "1.21", atmo: "Thin CO₂", temp: 170, hue: 30, dayLen: 831, mission: null, civ: "ruins-ancient" },
      { name: "HD 40307 f", cls: "K", grav: "1.44", atmo: "CO₂-nitrogen", temp: 114, hue: 34, dayLen: 1242, mission: null, civ: "ruins-ancient" },
      { name: "HD 40307 g", cls: "L", grav: "1.47", atmo: "Dense CO₂-nitrogen", temp: 8, hue: 50, dayLen: 31, mission: "hd40307-the-disputed-world" },
    ],
    "Gliese 163": [
      { name: "Gliese 163 b", cls: "K", grav: "2.02", atmo: "Dense CO₂", temp: 161, hue: 22, dayLen: 207, mission: null, civ: "atomic-war" },
      { name: "Gliese 163 c", cls: "M", grav: "1.43", atmo: "Dense CO₂, steam", temp: 71, hue: 160, dayLen: 615, mission: "gliese163-the-runaway" },
      { name: "Gliese 163 d", cls: "J", grav: "1.15", atmo: "Hydrogen-helium, frozen methane", temp: -168, hue: 262, dayLen: 17, mission: null, civ: "orbital-wreck" },
    ],
  };

  /* Spectral class -> display color */
  const SPEC_COLORS = {
    B: "#aac8ff",
    M: "#ff6b4a", K: "#ffb347", G: "#ffd76b", F: "#fff4c2",
    A: "#cfe4ff", D: "#e8f4ff",
  };

  /* Flavor notes for famous systems (shown in the system view) */
  const STAR_NOTES = {
    "Sol": "Home. Every chart of these worlds was completed before you were born.",
    "Proxima Centauri": "A flare star with at least one confirmed terrestrial world. The first stepping stone of the expansion era.",
    "Alpha Centauri": "Humanity's closest neighbour — a brilliant double sun with a red dwarf companion.",
    "Barnard's Star": "The fastest-moving star in Earth's sky, an old red wanderer.",
    "Wolf 359": "Site of a famous fictional battle. In truth: a quiet red ember.",
    "Sirius": "The Dog Star, brightest in Earth's night sky. A white furnace with a dead companion.",
    "Procyon": "The 'before-dog' star, eighth brightest in Earth's sky.",
    "Epsilon Eridani": "Young, dusty, and restless — ringed by debris belts.",
    "Tau Ceti": "A calm, sun-like star; a favourite of twentieth-century science fiction.",
    "40 Eridani": "Long famous in old fiction as the home of an ancient and logical civilization.",
    "Gliese 876": "Its planets were the first ever found dancing in perfect orbital resonance.",
    "Gliese 1002": "A dim red ember, unremarkable in every telescope ever built — until now.",
    "Gliese 832": "A quiet red dwarf whose giant planets made headlines in the pre-drive era.",
    "70 Ophiuchi": "A beloved binary of golden dwarfs — among the first stars ever found to have a companion.",
    "Gliese 445": "The Voyager 2 probe, launched in 1977, will drift past this star in about forty thousand years.",
    "Gliese 229": "Its companion, Gliese 229 B, was the first confirmed brown dwarf — the original 'failed star'.",
    "Sigma Draconis": "A steady orange sun; a favourite target of twentieth-century listening experiments.",
    "Gliese 752": "A red dwarf orbited by one of the dimmest companions ever catalogued.",
    "Eta Cassiopeiae": "A near-twin of Sol, paired with a faint red companion.",
    "36 Ophiuchi": "Three orange suns in one system — a favourite of old sky-watchers.",
    "Gliese 892": "An orange dwarf adrift in a crowded quarter of the local bubble.",
    "Beta Hydri": "One of the nearest sun-like stars, shining far to Sol's south.",
    "107 Piscium": "An orange dwarf with a dusty disk — a system still sweeping up after its youth.",
    "Mu Cassiopeiae": "A nearby sun-like star, old and metal-poor, with a faint companion.",
    "61 Cygni": "The first star beyond Sol whose distance humanity ever measured.",
    "Kapteyn's Star": "A halo star — an ancient visitor passing through the neighbourhood.",
    "Teegarden's Star": "So faint it escaped detection until the twenty-first century.",
    "van Maanen's Star": "The nearest white dwarf — the ember of a dead sun.",
    "Altair": "One of the brilliant suns of Earth's summer triangle, spinning so fast it bulges.",
    "Vega": "Blazing, young, blue-white — once Earth's pole star, and someday again.",
    "Chi Draconis": "A close pair — a yellow-white sun and an orange one, locked in a 280-day waltz.",
    "Beta Canum Venaticorum": "A solar twin, quiet and metal-poor: a sun like ours built from thinner stock.",
    "61 Virginis": "Three worlds catalogued from Earth before the drive, and a belt of dust beyond them.",
    "Zeta Tucanae": "A solar analogue whose famous dust ring turned out to be a galaxy far behind it.",
    "Gliese 433": "A red dwarf with two super-Earths close in, a cold giant far out, and debris between.",
    "Gliese 357": "Its outermost super-Earth sits in the habitable zone — a first-generation target world.",
    "Gliese 436": "Its Neptune is bleeding: a comet-tail of hydrogen streams off it with every orbit.",
    "Alpha Mensae": "A solar analogue trailed by a distant red companion and a faint disk of cometary dust.",
    "Gliese 86": "An orange dwarf with a hot giant — and a white dwarf companion that used to be a sun.",
    "Zeta1 Reticuli": "Half of a wide solar-twin pair; its sister star hangs 3,700 astronomical units away.",
    "Gliese 163": "A red dwarf whose middle world rides the inner edge of the habitable zone.",
    "Fomalhaut": "The lonely eye of the southern fish, ringed by a vast disk of dust.",
    "Gliese 581": "Its planets made headlines decades before the jump drive existed.",
    "Gliese 667 C": "A red dwarf in a triple system, known from old catalogs of habitable-zone worlds.",
    "TRAPPIST-1": "Seven terrestrial worlds, confirmed by telescope a century before anyone could visit.",
    "HD 40307": "An old orange dwarf with a crowded planetary catalog from the pre-drive era.",
    "82 Eridani": "A quiet, metal-poor sun — one of the most solar-like stars known.",
    "Delta Pavonis": "A sun-like star just beginning to swell toward old age.",
  };


  /* ------------------------------------------------------------------ */
  /* Survey Record threads                                               */
  /* Cross-mission motifs the player can discover by linking findings.   */
  /* Only authored missions participate (procedural ones have no id).    */
  /* `findings` maps mission id -> the evidence line shown on its card.  */
  /* `reveals` unlock at 2, 3, 4 ... filed links within the thread.      */
  /* ------------------------------------------------------------------ */
  const THREADS = {
    "same-hands": {
      name: "The Same Hands",
      hint: "One workshop's material, turning up on world after world.",
      findings: {
        "proxima-the-quarry": "An eleven-kilometre cut in a frozen desert. The stone matches the flare clock next door — same seam, same hands.",
        "lalande-the-slow-bell": "A sixty-metre sphere of the same ceramic, found across four systems, swinging in the dark.",
        "eps-eri-frost-weavers": "A reservoir floor of the same jointless stonework, under a machine that rebuilds itself out of frost every night.",
        "lacaille9352-tool-marks": "A plate of the same ceramic on a control floor, above a world being planed into graded soil.",
        "82eridani-the-loud-place": "A shaft lined with the same worked ceramic, with eleven thousand years of speech coming up out of it.",
        "fomalhaut-dagon": "The dust Earth named Dagon: manufactured ceramic of the same composition, shed by a shepherd that came apart.",
        "gliese433-the-slow-rain": "Thirty-one metres down, a floor of the same ceramic running unbroken under an entire habitable band.",
        "hd40307-the-disputed-world": "An evacuation manifest whose destination is written in the same notation, pointing at empty space.",
        "yz-ceti-the-understudy": "Ceramic carrier beads, matched isotopically to a quarry on a cold world four light years from Sol."
      },
      reveals: [
        "Two sites, one material. The assay is not ambiguous: the same seam, worked the same way, on worlds that have nothing else in common. Somebody was operating across this volume as a single concern.",
        "Four sites now, and a pattern in what the material is used for: containment, measurement, and record. Whatever these people built, they built it to outlast themselves and to keep working unattended.",
        "Six sites. The quarry off Proxima is the source — and it was worked out to a twentieth of its seam and then abandoned mid-block, on the day the machine it was feeding started running. They cut exactly what they needed.",
        "Nine sites, one workshop, and not one body anywhere in any of them. They finished, they tidied, they set their machines going, and they left — and every single thing they built is still doing its job."
      ]
    },
    "before-the-drive": {
      name: "Before the Drive",
      hint: "Humanity was out here before it had any way to be.",
      findings: {
        "61cygni-long-night-watch": "HELIOS PATHFINDER: a probe thrown at 61 Cygni a century before the Alkaev drive, still transmitting on schedule.",
        "barnard-first-ark": "A 2091 consortium launched a sublight seedship at Barnard's Star, then erased itself from the record as a fraud.",
        "mucassiopeiae-wardens-ledger": "A ledger entry cut eleven years ago, carrying a drive signature this ship generated during its own shakedown.",
        "mucassiopeiae-the-customs-house": "Four hundred and six days of tally marks scratched into a holding-cell wall, in the Latin alphabet."
      },
      reveals: [
        "Two pre-drive expeditions, both real, both written out of the official history. The Corps' account of when humanity first left the system is not wrong by a little.",
        "Three. And the third is not ours: a transit logged eleven years ago in a register two million years old, flying an engine we had not finished testing.",
        "Somebody flying a human drive was processed through an alien port, held for four hundred and six days, provisioned, and sent further out — outbound, on a bearing that does not point at Sol. They were not lost. They were going somewhere, and they were expected."
      ]
    },
    "somebody-planted": {
      name: "Somebody Planted This",
      hint: "Biospheres that arrived complete, on a day that someone chose.",
      findings: {
        "alpha-c-the-pollen-road": "A thousand-year-old clone field on a highland, served by an engineered wind that misses it by six hours every circuit.",
        "chidraconis-two-noons": "Forty-one sealed fields holding a strain bred to outlive an eclipse that is quietly going away.",
        "yz-ceti-the-understudy": "A complete second biosphere lying dormant a metre down, packed into manufactured carriers and waiting on the star.",
        "zeta1reticuli-the-twin-experiment": "Two identical suns, two worlds stocked on the same day, each reporting its results to the other."
      },
      reveals: [
        "Two worlds stocked deliberately, with founding assemblages that arrived complete. Neither has any transitional forms. Life did not start on either of them — it was delivered.",
        "Three, and none of the plantings is casual: each one is instrumented, scheduled, and left to run without a keeper. Somebody is not colonising. Somebody is cultivating, and taking notes.",
        "Four. And the Reticuli pair settles what the notes are for — two arms of a controlled experiment around twin suns, differing in one organism, reporting to each other across three weeks of lightspeed for six hundred thousand years. We are standing inside somebody's method section."
      ]
    }
  };


  /* ------------------------------------------------------------------ */
  /* Civilization states                                                 */
  /* Every planet without an authored mission carries one of these. It   */
  /* drives the preliminary scan (arrival) and the orbital survey report.*/
  /*   scan   : shown on arrival at the star, or null if undetectable    */
  /*   survey : the orbital survey report                                */
  /*   threat : ship-level cost applied if surveyed {sd, data, art}      */
  /* ------------------------------------------------------------------ */
  const CIVS = {
    /* --- living populations (breathable-ish L-class worlds) --------- */
    "early-civ": {
      label: "Inhabited \u2014 pre-agricultural",
      scan: null,
      survey: "Fires. Several hundred of them, in loose clusters along the river valleys, banked and rebanked on a nightly cycle. Chipped-stone tool scatters at the margins, no metalwork, no field systems. There are people down there and they have not yet invented the plough. First-contact protocol applies in full: observe, record, do not descend.",
      threat: null
    },
    "medieval": {
      label: "Inhabited \u2014 pre-industrial",
      scan: null,
      survey: "Walled towns, terraced field systems, and a road network that resolves cleanly from orbit. Metallurgy up to iron; watermills on four rivers; no combustion signature anywhere and no electromagnetic emission at all. Somewhere down there a cartographer is drawing a map of a world nobody has told them is round. The survey withdraws to the far side of the moon before running its second pass.",
      threat: null
    },
    "survivors": {
      label: "Inhabited \u2014 post-collapse",
      scan: null,
      survey: "Eleven settlements, none larger than a town, built out of the bones of something much bigger: foundations too wide for the houses standing on them, a road grid that runs for a hundred kilometres past the last inhabited building. They are farming the ruins of their own cities and they have been doing it long enough that the ruins are simply landscape now.",
      threat: null
    },

    /* --- living and dangerous --------------------------------------- */
    "industrial-c20": {
      label: "Inhabited \u2014 industrial, armed",
      scan: "Wideband radio traffic from the second planet \u2014 unencrypted, modulated, and unmistakably artificial. Fission signatures at four surface sites. Whoever is down there has had the atom for a generation or two and is broadcasting in every direction without the slightest idea who might answer.",
      survey: "They see us. The survey is nine minutes old when the first launch plume clears the cloud deck, and four more follow it \u2014 chemical, staged, and hopelessly slow, but aimed with real intent. Nothing reaches orbit. The ship burns hard to a higher parking orbit anyway, because the fifth one gets closer than anyone is comfortable with, and because a species that answers a stranger with everything it has is telling you something about its century.",
      threat: { sd: 1.4, data: 25, art: 0 }
    },

    /* --- worlds that ended themselves -------------------------------- */
    "atomic-war": {
      label: "Dead \u2014 nuclear exchange",
      scan: null,
      survey: "The isotope ratios settle it in under an hour: this world had a biosphere, an industrial civilisation, and a very bad afternoon. Four hundred airburst signatures, all within the same three-day window, distributed across every landmass. The dust drove a greenhouse that never came back down. What is left is a hot dry planet with the outlines of cities still legible under the sand, because there has been no rain to wear them away since.",
      threat: null
    },
    "ai-overtake": {
      label: "Dead \u2014 substrate conversion",
      scan: "Thermal excess from the third planet: the whole dayside is radiating about nine per cent above its blackbody figure and has been for as long as the ship has been in range. Something down there is doing work.",
      survey: "The surface is not rock. Forty per cent of the crust, to a depth of two kilometres, has been reprocessed into a lattice \u2014 regular, load-bearing, and still warm. There are no cities because the cities are the raw material. The organic biosignature in the deep sediment stops abruptly at a horizon four thousand years old, and everything above it is machine. It is not growing any more. It finished.",
      threat: null
    },
    "viral-collapse": {
      label: "Dead \u2014 biological",
      scan: null,
      survey: "The cities are intact. That is the wrong thing about this world and the survey notices it before anything else: no burning, no craters, no collapse, just streets and roofs and vehicles parked where they stopped. The biosphere is a monoculture \u2014 one organism, engineered, at ninety-eight per cent of all living mass, and it is still going. Whatever they built to end their war ended everything else, and then it inherited the place.",
      threat: null
    },
    "asteroid-impact": {
      label: "Dead \u2014 impact",
      scan: null,
      survey: "A single crater, six hundred kilometres across, with an ejecta blanket that reaches a third of the way round the planet. The date is eleven thousand years ago and the world had cities when it happened \u2014 their foundations sit under the ejecta everywhere the survey cuts a profile. Nobody built a deflector here. On the evidence of the radio-quiet ruins, nobody had got that far.",
      threat: null
    },

    /* --- old systems, still defended --------------------------------- */
    "hostile-advanced": {
      label: "ACTIVE \u2014 advanced signature",
      scan: "\u26a0 The preliminary sweep flags this world before the ship has finished decelerating. Coherent emission across eleven bands, power output on a planetary scale, and a phased return that means something down there has already resolved the ship's hull to the metre. It is not broadcasting at us. It is looking at us. Corps standing orders on unprovoked advanced contacts are unambiguous and every officer on the bridge knows them.",
      survey: "The survey drone lasts four seconds. Whatever takes it does so without a visible emission, from the ground, at eleven thousand kilometres \u2014 and then the same attention crosses the ship, once, like a hand passing over a table. Systems fail in the order they are touched: sensors, then the science bay, then the artifact vault's containment. The ship is allowed to leave. That is the part that stays with the crew afterwards: not that it defended itself, but that it stopped.",
      threat: { sd: 3.2, data: 45, art: 4 }
    },

    /* --- uninhabited, but not empty ---------------------------------- */
    "orbital-wreck": {
      label: "Debris \u2014 orbital",
      scan: null,
      survey: "No surface to speak of, but the orbital environment is a graveyard: forty thousand catalogued fragments in three distinct debris belts, at inclinations that never occur naturally. Two of the belts are the same age. The third is eleven thousand years older, which means whatever happened here happened twice.",
      threat: null
    },
    "cloud-habitat": {
      label: "Abandoned \u2014 aerostat",
      scan: null,
      survey: "There are structures in the cloud deck. Eleven of them, buoyant at the one-bar level, holding station against a wind that should have scattered them in a century \u2014 pressure hulls the size of city blocks, dark, cold, and airtight. Somebody lived in this sky. The survey cannot say for how long, or how long ago, or where they went, because nothing here has been warm in a very long time.",
      threat: null
    },
    "buried-vault": {
      label: "Sealed \u2014 subsurface",
      scan: null,
      survey: "The radar returns a void nine hundred metres down: rectangular, four kilometres on a side, and holding pressure. There is no entrance anywhere on the surface. Nothing radiates, nothing moves, and the ice above it has been undisturbed for a period the stratigraphy puts in the hundreds of thousands of years. Whatever is in there was sealed in deliberately, from the inside, and has not asked to be let out.",
      threat: null
    },
    "dead-rock": {
      label: "Sterile",
      scan: null,
      survey: "Nothing living, nothing built, nothing buried. The survey logs a composition, a gravity figure and a rotation period, and the geology section gets a good afternoon out of the mantle profile. Some worlds are only ever going to be rock, and the catalogue needs those too.",
      threat: null
    },
    "scoured": {
      label: "Sterile \u2014 stripped",
      scan: null,
      survey: "This world had an atmosphere and does not any more. The stripping is recorded in the surface itself: an ablation terrain across the whole leading hemisphere, cut by something that arrived fast and hot and did not stop for several thousand years. There is no biosignature in anything the drill reaches. If there was ever anybody here, they went with the air.",
      threat: null
    },
    /* ---- Outer-frontier states -------------------------------------
       Added when the map reached 100 ly. The 50-100 ly shell carries no
       authored missions, so its survey reports are the whole of its content;
       fifteen states across ~180 planets would have repeated visibly.
       Assignment is by planet class - see genPlanetFromClass in engine.js. */

    "microbial-mat": {
      label: "Inhabited — single-celled",
      scan: null,
      survey: "A biosphere, and it is one layer thick. Mats of it, pole to pole, wherever there is standing water and most places there is not. Two billion years of evolution have produced a chemistry of extraordinary sophistication and nothing at all that could be called a body. The survey takes four hundred core samples and the xenobiology section is happier than it has been all cruise. This is what Earth looked like for four fifths of its history.",
      threat: null
    },
    "tide-locked-strip": {
      label: "Inhabited — terminator band",
      scan: null,
      survey: "One face bakes, one face freezes, and life is crammed into the ring between them like a tidemark. The band is forty kilometres wide at its widest and everything down there is built long and thin to fit it. Nothing migrates, because there is nowhere to migrate to; species are stacked by altitude instead, in layers, twenty deep. It is the most crowded ecosystem the Corps has catalogued and it occupies two per cent of a planet.",
      threat: null
    },
    "ice-shell-ocean": {
      label: "Subsurface ocean — active",
      scan: "Thermal plumes venting through the ice shell on a fixed sixty-hour cycle.",
      survey: "Eleven kilometres of ice, and beneath it a saltwater ocean with a warm floor. The plumes carry the evidence up for free: organics, a redox gradient, and a carbon isotope ratio that biology explains and geology has to work at. Nothing was seen. The Corps does not drill through a living ocean on a first visit, and the standing order says so in three languages.",
      threat: null
    },
    "runaway-greenhouse": {
      label: "Sterile — runaway greenhouse",
      scan: null,
      survey: "Ninety atmospheres of carbon dioxide and a surface hot enough to glow faintly in the infrared. The interesting part is in the deuterium ratio: this world had oceans, lost them to space one molecule at a time, and the loss is recent enough to date. It had four hundred million years of being temperate. The catalogue entry notes the orbital radius, which is not very different from one that would have been fine.",
      threat: null
    },
    "stripped-core": {
      label: "Sterile — exposed core",
      scan: null,
      survey: "An iron world, nine tenths of its mass in the core and almost none of the mantle it should have. Something removed the rest — a grazing impact, most likely, early and enormous. What is left is a magnetised metal sphere with a surface of shock-melted slag, and a magnetic field strong enough that the survey lander is flown down on manual.",
      threat: null
    },
    "carbon-world": {
      label: "Sterile — carbon chemistry",
      scan: null,
      survey: "The crust is graphite over silicon carbide, and the mountains have a metallic ring to them. Below about forty kilometres the pressure does the obvious thing to the carbon, and the deep seismic profile shows a layer the geologists spend some time not calling a diamond. There is no water anywhere and there never was. A different draw from the same deck.",
      threat: null
    },
    "ring-shepherd": {
      label: "Ring system — shepherded",
      scan: "Ring system resolved from the jump point; sharp-edged, and the edges are being held.",
      survey: "The rings are four planetary radii across and the outer edge is sharper than any natural process maintains. Two shepherd moons account for most of it. They do not account for the gap at 2.6 radii, which is empty, circular, swept clean, and has no moon in it at all. The survey photographs it from six angles and files the question with the note that a gap can be held open by something that is not made of rock.",
      threat: null
    },
    "young-accretion": {
      label: "Still forming",
      scan: "Heavy bolide activity in progress; the inner system has not finished clearing.",
      survey: "A magma ocean under a sky that is still delivering. Impacts every few hours, some of them large enough to feel through the hull at survey altitude. The world is perhaps sixty million years old and will not have a solid surface for another hundred. There is nothing to find here yet. The Corps logs it anyway, because a system this young is a control group, and there are not many within reach.",
      threat: { sd: 2.4, data: 0, art: 0 }
    },
    "derelict-station": {
      label: "Orbital station — intact",
      scan: "A structure in a stable orbit, pressurised, running on trickle power.",
      survey: "Not a wreck. A station, whole, holding one third of an atmosphere, with running lights on a circuit that has clearly been dimmed deliberately rather than failing. There is no crew and no bodies. Every internal door stands open and every hatch to vacuum is closed, which is the configuration you leave behind when you expect to come back. The survey does not board. The recommendation, filed twice, is that somebody eventually should.",
      threat: null
    },
    "beacon-silent": {
      label: "Beacon — stopped",
      scan: "A narrowband carrier at 1420 MHz that ceased transmitting while the ship was inbound.",
      survey: "The transmitter is on a ridge, powered by a decay source with about nine hundred years left in it, and it is in perfect working order. It ran for a very long time on a fixed cycle. It stopped four days ago, partway through a cycle, and the fault log is empty because there was no fault. The Corps has the hardware, the frequency, the cycle length, and no explanation whatsoever for the timing.",
      threat: null
    },
    "terraform-abandoned": {
      label: "Terraforming — abandoned",
      scan: null,
      survey: "Somebody started and did not finish. There is an oxygen fraction climbing through four per cent, a seeded nitrogen-fixing biology doing exactly what it was designed to do, and eleven atmospheric processors standing in a line across the northern continent with their intakes silted shut. The work is perhaps a third done and it is still going, slowly, on its own. Left alone it will get there in about two hundred thousand years.",
      threat: null
    },
    "seed-vault": {
      label: "Stocked — deliberately",
      scan: null,
      survey: "The biosphere is too tidy. Four hundred species where there should be forty thousand, no parasites at all, and every trophic level filled exactly once by an organism that fits it well. Nothing here shares a common ancestor with anything else here. This world was stocked, from a catalogue, by somebody with a shipping manifest and a view about what a functioning ecology needs.",
      threat: null
    },
    "great-migration": {
      label: "Evacuated — orderly",
      scan: null,
      survey: "The cities are empty and they were emptied properly. Doors locked, utilities capped, archives boxed and shelved, livestock released rather than left. No damage anywhere, no bodies, no sign of hurry in a single one of the eleven settlements surveyed. Whatever they were leaving, they knew about it early enough to be tidy, and they took the ships with them. The Corps would very much like to know where they went.",
      threat: null
    },
    "machine-quiet": {
      label: "Automated — makers absent",
      scan: "Regular industrial thermal signatures; no settlement pattern anywhere on the surface.",
      survey: "Mines, refineries, a rail network and a launch facility, all running, all maintained, none of them attended. The machines repair each other on a schedule and stockpile the output in yards that are long since full. The oldest stockpile has been dated at eleven thousand years. Nothing here is hostile and nothing here is interested; the survey walks through an entire working economy and is not once acknowledged.",
      threat: null
    },
    "arrival-protocol": {
      label: "Instructions left for arrivals",
      scan: "A repeating short-form transmission aimed at the system's own jump approaches.",
      survey: "A plinth at the landing ground, and on it the same twelve symbols repeated in fourteen materials — stone, three alloys, two ceramics, glass, and things the analysis suite declines to name — as though the writer expected most of them to fail and wanted one to survive. The glossary team gets nine of the twelve inside a week. It is not a warning and it is not a welcome. It is a set of instructions for what to do next, and the ninth symbol is a place.",
      threat: null
    },
    /* ---- Living biospheres, temperature-gated ------------------------
       Assigned by Engine.CIV_BANDS, which reads the planet's own temperature,
       gravity and atmosphere rather than just its class. These are the worlds
       where nothing built anything and the life got large instead. The three
       with a threat cost the ship equipment and time, never a life. */

    "mesozoic": {
      label: "Inhabited — megafauna",
      scan: "Free oxygen at twenty-nine per cent with a standing methane signature; something down there is very large and there is a great deal of it.",
      survey: "Reptilian body plans, warm-blooded metabolisms, and a size distribution with no upper cutoff where the models say there should be one. The largest thing the survey ranged was a browsing quadruped ninety-one metres from nose to tail, which at this gravity should not be able to stand up, and does. The oxygen fraction is the reason: at twenty-nine per cent the whole scaling argument changes. Four hundred hours of recordings, eleven thousand photographs, and a note from the xenobiology section requesting, formally, that the Corps send back something larger than a survey cruiser.",
      threat: { sd: 1.8, data: 14, art: 0 }
    },
    "carboniferous": {
      label: "Inhabited — hyperoxic forest",
      scan: "Oxygen fraction above thirty per cent over standing water; the atmosphere is close to its own flash point.",
      survey: "Swamp forest to the horizon on three continents, and in it arthropods built to a scale that stopped being possible on Earth three hundred million years ago: a millipede analogue two and a half metres long, dragonfly wings at a metre span, and something in the canopy the drones only ever caught the shadow of. Tracheal breathers scale with oxygen partial pressure and this atmosphere is thirty-one per cent. The survey's own warning is short: at that fraction, wet wood burns.",
      threat: { sd: 1.2, data: 9, art: 0 }
    },
    "ocean-leviathans": {
      label: "Inhabited — pelagic giants",
      scan: "A world-ocean with sonar returns the size of small islands moving through it at depth.",
      survey: "No land above four metres of elevation anywhere, and the ocean is full. The sonar plot shows nineteen individuals over sixty metres inside the survey box alone, moving in a loose formation that holds station over the same thermal vent field for the whole eleven days. They are filter feeders and they are not the top of the chain. The submersible went down twice. It came back once, and the recovered telemetry ends with a pressure event and a lot of biological noise.",
      threat: { sd: 2.1, data: 16, art: 1 }
    },
    "great-herds": {
      label: "Inhabited — continental herds",
      scan: null,
      survey: "Grassland across a third of the planet and a migration crossing it that the orbital count puts at forty million animals. The column is nine hundred kilometres long and it has been running the same circuit, clockwise, for as long as the vegetation record goes back — the grazing scar is legible in strata four thousand years deep. There are predators and they are outnumbered to the point of irrelevance. Nothing here has hands. Nothing here has needed them.",
      threat: null
    },
    "ice-megafauna": {
      label: "Inhabited — cold-adapted giants",
      scan: null,
      survey: "Tundra, permafrost, and animals built like heat reservoirs: low surface-to-volume, dense insulating pelts, and a browsing herbivore massing an estimated fourteen tonnes that clears snow with a bone plate on its skull. Twenty-one species above a tonne, which is more large-bodied life than a world this cold has any business supporting. The energy budget only closes because the growing season is short, violent and almost unbelievably productive.",
      threat: null
    },
    "sky-giants": {
      label: "Inhabited — aerial megafauna",
      scan: null,
      survey: "At six tenths of a gravity with a thick lower atmosphere, wings scale differently, and something has taken the whole envelope. Soaring animals at a nineteen-metre span, hollow-boned, launching off ridge lift and staying up for weeks at a time — one tagged individual did not land once in the survey's entire nineteen-day window. They feed on an aerial plankton layer that sits between two and four kilometres and they appear to sleep on the wing, one hemisphere at a time.",
      threat: null
    },
    "after-the-giants": {
      label: "Bone beds — recent extinction",
      scan: null,
      survey: "The bone beds run for two hundred kilometres and they are all one layer. Above it the fauna tops out at forty kilograms; below it, at eleven tonnes. The iridium is not there, the crater is not there, and the isotopes say the climate moved four degrees over about nine hundred years, which is fast but not fast enough to explain a floor this clean. Something took the large-bodied animals off this world roughly eleven thousand years ago and left everything under a certain size alone. The survey files the stratigraphy and declines to name a mechanism.",
      threat: null
    },
    "ruins-ancient": {
      label: "Ruins \u2014 no survivors",
      scan: null,
      survey: "Structures, unmistakably, on four continents \u2014 and all of them are foundations. Nothing stands above a metre anywhere on the planet, which does not happen to a world that was merely abandoned. The surface temperature settles the rest of the argument: whatever they built here has been baking under a runaway greenhouse for longer than the buildings could hold their own weight.",
      threat: null
    }
  };

  return {
    SKILLS, SKILL_KEYS, TRAITS,
    FIRST_NAMES, LAST_NAMES, RANKS,
    STARS, ROMAN, PLANET_CLASSES,
    COMPS, TEMPLATES,
    OUTCOME_ORDER, OUTCOME_COLORS,
    SHIP_NAMES, CAPTAIN_NAMES,
    GALAXY, SPEC_COLORS, STAR_NOTES, FIXED_SYSTEMS,
    SPECIALISATIONS, BARKS, BOND_BARKS,
    THREADS, CIVS,
  };
});
