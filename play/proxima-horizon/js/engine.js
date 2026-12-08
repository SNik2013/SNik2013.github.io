/* ============================================================================
 * PROXIMA HORIZON - engine.js
 * Pure game logic: campaign state, crew generation, mission tree assembly,
 * check resolution. No DOM access (runs in Node for tests too).
 * Requires DB (js/data.js) to be loaded first.
 * ==========================================================================*/
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Engine = api;
})(typeof self !== "undefined" ? self : globalThis, function (root) {
  "use strict";
  const DB = root.DB;

  /* ------------------------------------------------------------------ */
  /* RNG                                                                 */
  /* ------------------------------------------------------------------ */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let RNG = mulberry32((Date.now() ^ 0x9e3779b9) >>> 0);
  function reseed(seed) { RNG = mulberry32(seed >>> 0); }
  const rnd = () => RNG();
  const rint = (lo, hi) => lo + Math.floor(RNG() * (hi - lo + 1)); // inclusive
  const pick = (arr) => arr[Math.floor(RNG() * arr.length)];
  const chance = (p) => RNG() < p;
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(RNG() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  let uidCounter = 1;
  const uid = (p) => p + "_" + (uidCounter++).toString(36) + "_" + Math.floor(RNG() * 1e9).toString(36);

  /* ------------------------------------------------------------------ */
  /* Officers                                                            */
  /* ------------------------------------------------------------------ */
  function officerName(usedNames) {
    for (let i = 0; i < 50; i++) {
      const n = pick(DB.FIRST_NAMES) + " " + pick(DB.LAST_NAMES);
      if (!usedNames.has(n)) { usedNames.add(n); return n; }
    }
    return pick(DB.FIRST_NAMES) + " " + pick(DB.LAST_NAMES) + "-" + rint(2, 99);
  }

  function rankFor(primary) {
    if (primary >= 6) return "Commander";
    if (primary >= 5) return "Lt. Commander";
    if (primary >= 4) return pick(["Lieutenant", "Lieutenant", "Lt. Commander"]);
    return pick(["Ensign", "Ensign", "Lieutenant"]);
  }

  function genOfficer(usedNames, veteran) {
    const dept = pick(DB.SKILL_KEYS);
    const skills = { SCI: 0, ENG: 0, SEC: 0, MED: 0, DIP: 0 };
    skills[dept] = veteran ? rint(3, 5) : (chance(0.12) ? 5 : rint(3, 4));
    const others = shuffle(DB.SKILL_KEYS.filter((k) => k !== dept));
    skills[others[0]] = rint(1, 2);
    if (chance(0.5)) skills[others[1]] = 1;
    const nTraits = chance(0.3) ? 2 : 1;
    const traits = shuffle(DB.TRAITS).slice(0, nTraits).map((t) => t.id);
    return {
      id: uid("of"),
      name: officerName(usedNames),
      rank: rankFor(skills[dept]),
      dept,
      skills,
      traits,
      xp: 0,
      status: "ready",       // ready | injured
      recovery: 0,           // missions until ready
      missions: 0,
      injuries: 0,
      bonds: {},             // otherOfficerId -> missions flown together
      pending: null,         // {level, options:[...]} awaiting the player's pick
    };
  }

  function genRoster(n) {
    const used = new Set();
    const roster = [];
    // Guarantee department coverage for the starting 5
    for (const dept of DB.SKILL_KEYS) {
      const o = genOfficer(used, false);
      o.dept = dept;
      o.skills[dept] = Math.max(o.skills[dept], 3);
      o.rank = rankFor(o.skills[dept]);
      roster.push(o);
    }
    while (roster.length < n) roster.push(genOfficer(used, false));
    return roster;
  }

  /* Traits come from two tables: rolled at creation (DB.TRAITS) and chosen at
     level-up (DB.SPECIALISATIONS). Both must resolve here or a specialisation
     would be inert -- traitBonus() silently skips anything it cannot find. */
  function traitById(id) {
    return DB.TRAITS.find((t) => t.id === id) ||
      (DB.SPECIALISATIONS || []).find((t) => t.id === id);
  }

  function hasTrait(officer, traitId) { return officer.traits.indexOf(traitId) >= 0; }

  /* Trait bonus for a check of `skill` with context `tags` */
  /* ------------------------------------------------------------------ */
  /* Bonds: who has flown with whom                                      */
  /* ------------------------------------------------------------------ */

  /** Missions two officers have flown together. Symmetric by construction. */
  function bondLevel(a, b) {
    if (!a || !b || a.id === b.id) return 0;
    return (a.bonds && a.bonds[b.id]) || 0;
  }

  /** A bond that has actually formed, i.e. crossed the threshold. */
  function bonded(a, b) { return bondLevel(a, b) >= TUNING.bondAt; }

  /**
   * Everyone on this away team who has a formed bond with someone else on it.
   * Drives the support bonus below and the crew barks in the UI.
   */
  function bondedPairs(state, ids) {
    const out = [];
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = memberById(state, ids[i]), b = memberById(state, ids[j]);
        if (a && b && bonded(a, b)) out.push({ a: a, b: b, missions: bondLevel(a, b) });
      }
    }
    return out;
  }

  /** Record a shared mission for every pair on the team. */
  function recordBonds(state, ids) {
    for (const idA of ids) {
      const a = memberById(state, idA);
      if (!a) continue;
      if (!a.bonds) a.bonds = {};
      for (const idB of ids) {
        if (idA === idB) continue;
        a.bonds[idB] = (a.bonds[idB] || 0) + 1;
      }
    }
  }

  function traitBonus(officer, skill, tags) {
    let bonus = 0;
    for (const tid of officer.traits) {
      const t = traitById(tid);
      if (!t || !t.mods) continue;
      for (const m of t.mods) {
        const skillMatch = m.any || m.skill === skill;
        const condMatch = !m.cond || m.cond.some((c) => tags.indexOf(c) >= 0);
        if (skillMatch && condMatch) bonus += m.amt;
      }
    }
    return bonus;
  }

  /* ------------------------------------------------------------------ */
  /* Planets                                                             */
  /* ------------------------------------------------------------------ */
  const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

  /**
   * Civilization states a procedurally generated world may carry, keyed by
   * planet class. This is what keeps the "no planet is empty" rule true out in
   * the 50-100 ly shell, where there are no authored missions at all and the
   * survey report is the whole of the content.
   *
   * Assignment respects the planet: temperate worlds can hold living
   * populations, hot worlds carry the states where the heat is the aftermath,
   * airless rock gets the buried and the abandoned, and gas giants get the
   * things that float or orbit. The rare and nasty states are listed once
   * against a single class rather than everywhere, so they stay rare.
   */
  /**
   * Civilization states that do NOT depend on temperature: geology, ruins,
   * wrecks, machinery, orbital finds. Anything here is legal on any world of
   * that class, and this doubles as the guaranteed fallback -- every class must
   * have a non-empty pool or a world could survey as empty.
   *
   * Living biospheres are NOT here. They live in CIV_BANDS below, because a
   * medieval civilisation on a -20 C world was exactly the bug this fixes.
   */
  const CIV_BY_CLASS = {
    M: ["ruins-ancient", "atomic-war", "viral-collapse", "ai-overtake",
        "great-migration", "terraform-abandoned", "machine-quiet", "dead-rock"],
    L: ["ruins-ancient", "buried-vault", "great-migration", "terraform-abandoned",
        "machine-quiet", "dead-rock"],
    K: ["scoured", "atomic-war", "runaway-greenhouse", "ruins-ancient",
        "dead-rock", "machine-quiet", "stripped-core", "asteroid-impact",
        "young-accretion", "arrival-protocol"],
    D: ["dead-rock", "buried-vault", "orbital-wreck", "ice-shell-ocean",
        "stripped-core", "beacon-silent", "derelict-station", "carbon-world",
        "ruins-ancient", "hostile-advanced"],
    J: ["cloud-habitat", "orbital-wreck", "ring-shepherd", "derelict-station",
        "beacon-silent", "dead-rock"],
  };

  /**
   * Temperature-gated states. A band offers its states only to a world that
   * matches every predicate it declares -- class, temperature range, and
   * optionally surface gravity or atmosphere. Matches are unioned, so a warm
   * humid world can draw from several bands and stays varied.
   *
   * Gravity is a real discriminator here, not decoration: nineteen-metre wings
   * need a light world, and the giant-flier band says so.
   */
  const CIV_BANDS = [
    // --- worlds that grew people ---
    { cls: "M", temp: [-5, 32], states: ["early-civ", "medieval", "industrial-c20", "survivors", "seed-vault"] },
    { cls: "L", temp: [0, 22], states: ["early-civ", "medieval", "seed-vault"] },
    // --- worlds that only ever grew life ---
    { cls: "M", temp: [-10, 38], states: ["microbial-mat"] },
    { cls: "L", temp: [-20, 22], states: ["microbial-mat"] },
    { cls: "M", temp: [4, 22], states: ["great-herds"] },
    // Cold-adapted giants. Kept narrow on purpose: L-class is the most common
    // shell world, so a wide band here swamps every other biosphere.
    { cls: "M", temp: [-10, 2], states: ["ice-megafauna"] },
    { cls: "L", temp: [-10, -1], states: ["ice-megafauna"] },
    // Big bodies need warmth, thick air and oxygen to scale into. The three
    // warm bands are kept mostly disjoint so each owns a temperature zone
    // rather than all competing for the same handful of worlds.
    { cls: "M", temp: [23, 38], atmo: /Nitrogen-oxygen/i, states: ["mesozoic"] },
    { cls: "M", temp: [15, 30], atmo: /humid/i, states: ["carboniferous"] },
    { cls: "M", temp: [8, 30], atmo: /humid/i, states: ["ocean-leviathans"] },
    // The giants are gone, but the world had to have been warm enough to grow
    // them, so this is gated like a living biosphere rather than like a ruin.
    { cls: "M", temp: [3, 20], states: ["after-the-giants"] },
    { cls: "L", temp: [3, 16], states: ["after-the-giants"] },
    // Giant fliers are a low-gravity phenomenon.
    { cls: "M", temp: [5, 30], grav: [0, 0.8], states: ["sky-giants"] },
    { cls: "L", temp: [5, 30], grav: [0, 0.8], states: ["sky-giants"] },
    // Tidally locked strips need a star close enough to lock them, which in
    // this catalogue means a cold mean surface with a survivable terminator.
    { cls: "M", temp: [-20, 10], states: ["tide-locked-strip"] },
    { cls: "L", temp: [-30, 5], states: ["tide-locked-strip"] },
  ];

  /** Does this world satisfy every predicate the band declares? */
  function bandMatches(band, cls, temp, grav, atmo) {
    if (band.cls !== cls) return false;
    if (temp < band.temp[0] || temp > band.temp[1]) return false;
    if (band.grav && (grav < band.grav[0] || grav > band.grav[1])) return false;
    if (band.atmo && !band.atmo.test(atmo || "")) return false;
    return true;
  }

  /**
   * Pick a civilization state for a newly generated world, from its own
   * temperature, gravity and atmosphere rather than its class alone. Falls back
   * to the temperature-agnostic pool so every world gets something -- an
   * untagged planet would survey as "nothing of interest", which the game does
   * not do any more.
   */
  function civForNewWorld(cls, temp, grav, atmo) {
    const known = (k) => !!(DB.CIVS || {})[k];
    let pool = [];
    for (const band of CIV_BANDS) {
      if (bandMatches(band, cls, temp, grav, atmo)) pool = pool.concat(band.states);
    }
    pool = pool.filter(known);
    if (!pool.length) pool = (CIV_BY_CLASS[cls] || []).filter(known);
    return pool.length ? pick(pool) : "dead-rock";
  }

  function genPlanetFromClass(starName, numeral, cls) {
    const clsDef = DB.PLANET_CLASSES[cls];
    // Rolled before the civ is chosen: the state has to see the world it lands
    // on. Deterministic under the campaign seed, like everything else here.
    const grav = +(clsDef.grav[0] + RNG() * (clsDef.grav[1] - clsDef.grav[0])).toFixed(2);
    const atmo = pick(clsDef.atmo);
    const temp = rint(clsDef.temp[0], clsDef.temp[1]);
    return {
      id: uid("pl"),
      star: starName,
      name: starName + " " + numeral,
      cls,
      clsLabel: clsDef.label,
      hue: rint(clsDef.hue[0], clsDef.hue[1]),
      grav: grav.toFixed(2),
      atmo: atmo,
      temp: temp,
      dayLen: rint(8, 96),
      status: "detected",   // detected -> surveyed
      missions: [],
      authored: null,
      civ: civForNewWorld(cls, temp, grav, atmo),
    };
  }

  function genPlanet(tpl) {
    return genPlanetFromClass(pick(DB.STARS), pick(DB.ROMAN), pick(tpl.classes));
  }

  /* ------------------------------------------------------------------ */
  /* Mission tree assembly                                               */
  /* ------------------------------------------------------------------ */
  const XP_LEVELS = [3, 6, 10, 15, 21, 28];
  const MAX_TEAM = 4;

  function fillText(s, planet) {
    return s.replaceAll("{planet}", planet.name).replaceAll("{star}", planet.star);
  }

  /* Tunable difficulty knobs (exposed for test/balance.js sweeps).
   * Check = d6 + teamSkill vs DC.  P(success) by (DC - total):
   *   diff<=2: 83% (only fumble fails) · 3: 67% · 4: 50% · 5: 33% · 6+: 17%
   * A fair fight for a well-picked team means DC ≈ total + 3..4. */
  const TUNING = {
    dcBase: 6,       // DC = dcBase + tier + nodeMod
    supportDiv: 4,   // support = floor(sum of non-best skills / supportDiv), cap 2

    // --- expedition limits -------------------------------------------
    // Fuel is denominated in light years: a jump costs exactly the distance
    // flown, so the gauge and the map speak the same units. A full 94-mission
    // clear costs ~1,814 ly under random routing; good routing is far cheaper,
    // and closing that gap is the skill this system rewards.
    // Swept in test/balance.js: at 200 ly a well-routed expedition reaches ~79
    // of 94 missions and a careless one ~17, so routing is worth ~4.6x and no
    // single run sees everything. 500+ lets even random routing clear the map.
    fuelMax: 200,      // tank capacity, ly
    scoopFrac: 0.45,   // gas-giant scoop, as a fraction of fuelMax (once each)

    // The frontier pays -- but only when you pull it off. Applied per outcome
    // so that farming deep-frontier failures stops being profitable.
    multGood: 0.35,    // Outstanding / Success:  1 + multGood*(tier-1)
    multPartial: 0.12, // Partial:                1 + multPartial*(tier-1)
    multBad: 0,        // Disaster / Failure:     no frontier bonus

    // --- crew ---------------------------------------------------------
    bondAt: 4,         // missions flown together before a bond forms
    bondBonus: 1,      // added to a team's roll when a bonded pair is aboard
  };

  function dcFor(tier, mod) { return TUNING.dcBase + tier + (mod || 0); }

  function dcBand(dc) {
    if (dc <= 7) return "Routine";
    if (dc <= 9) return "Challenging";
    if (dc <= 11) return "Hard";
    return "Extreme";
  }

  function materializeFx(fx) {
    fx = fx || {};
    return {
      score: fx.score || 0,
      data: fx.data || 0,
      art: fx.art || 0,
      inj: fx.inj || 0,
      sev: !!fx.sev,
    };
  }

  /**
   * Generate a complete mission: planet, briefing, and the full hidden
   * event tree. Briefing sensor hints are derived from the actual nodes
   * placed in the tree, so reading the briefing genuinely informs the
   * team pick.
   */
  function genMission(tier) {
    const keys = Object.keys(DB.TEMPLATES);
    const key = pick(keys);
    return genMissionFrom(key, tier);
  }

  function genMissionFrom(key, tier, planetOpt) {
    const tpl = DB.TEMPLATES[key];
    const planet = planetOpt || genPlanet(tpl);
    const nodes = {};
    let seq = 0;
    const add = (node) => { node.id = "n" + (seq++); nodes[node.id] = node; return node.id; };

    /* --- materialize helpers --- */
    function makeCheck(spec, isComp) {
      return {
        id: null, type: "check", comp: !!isComp,
        title: spec.title,
        text: fillText(pick(spec.text), planet),
        skill: spec.skill,
        dc: dcFor(tier, spec.mod),
        tags: spec.tags || [],
        s: { text: fillText(pick(spec.s.text), planet), fx: materializeFx(spec.s.fx) },
        f: { text: fillText(pick(spec.f.text), planet), fx: materializeFx(spec.f.fx), compTag: spec.f.comp || null },
      };
    }
    function makeChoice(spec) {
      return {
        id: null, type: "choice",
        title: spec.title,
        text: fillText(pick(spec.text), planet),
        options: spec.options.map((o) => ({
          label: o.label, desc: o.desc,
          skill: o.skill, dc: dcFor(tier, o.mod),
          tags: o.tags || [], deadly: !!o.deadly,
          s: { text: fillText(pick(o.s.text), planet), fx: materializeFx(o.s.fx) },
          f: { text: fillText(pick(o.f.text), planet), fx: materializeFx(o.f.fx), compTag: o.f.comp || null },
        })),
      };
    }
    function makeStory(spec) {
      return { id: null, type: "story", title: spec.title, text: fillText(pick(spec.text), planet) };
    }
    function makeEnd(spec) {
      return {
        id: null, type: "end",
        rating: spec.rating, title: spec.title,
        text: fillText(pick(spec.text), planet),
        fx: materializeFx(spec.fx),
      };
    }

    /* --- assemble main path --- */
    const arrival = makeStory(pick(tpl.arrivals));
    const startId = add(arrival);

    const midSpecs = shuffle(tpl.mids).slice(0, 2);
    const mids = midSpecs.map((sp) => (sp.type === "choice" ? makeChoice(sp) : makeCheck(sp)));

    let twistStory = null, twistCheck = null;
    const hasTwist = tpl.twists && tpl.twists.length > 0 && chance(tpl.twistChance || 0.4);
    if (hasTwist) {
      const tw = pick(tpl.twists);
      twistStory = makeStory(tw.story);
      twistCheck = makeCheck(tw.check);
    }

    const climaxSpec = pick(tpl.climaxes);
    const climax = makeChoice(climaxSpec);

    const endA = makeEnd(pick(tpl.endings.A));
    const endB = makeEnd(pick(tpl.endings.B));
    let endC = null;
    if (tpl.endings.C) endC = makeEnd(pick(tpl.endings.C));

    const evac = {
      id: null, type: "end", rating: "Failure", title: "Emergency Extraction",
      text: "The transporter locks on through smoke and static, and the away team comes home in pieces — breathing, all of them, but the mission is over. " + planet.name + " keeps whatever it was hiding. The medical bay is going to be busy.",
      fx: { score: 0, data: 0, art: 0, inj: 0, sev: false },
    };
    const evacId = add(evac);

    /* --- wire path --- */
    const path = [startId];
    for (const m of mids) path.push(add(m));
    if (twistStory) { path.push(add(twistStory)); path.push(add(twistCheck)); }
    const climaxId = add(climax);
    path.push(climaxId);
    const endAId = add(endA);
    const endBId = add(endB);
    const endCId = endC ? add(endC) : null;

    function wireBranch(nodeLike, isOption, nextId) {
      // success always advances along the path
      nodeLike.s.next = nextId;
      // failure: detour through a complication, then rejoin
      if (nodeLike.f.compTag && DB.COMPS[nodeLike.f.compTag]) {
        const compNode = makeCheck(DB.COMPS[nodeLike.f.compTag], true);
        const compId = add(compNode);
        compNode.s.next = nextId;
        compNode.f.next = nextId;
        nodeLike.f.next = compId;
      } else {
        nodeLike.f.next = nextId;
      }
    }

    // story nodes
    arrival.next = path[1];
    if (twistStory) twistStory.next = twistCheck.id;

    // mid nodes
    mids.forEach((m, i) => {
      const nextId = path[i + 2]; // path: [start, mid0, mid1, (twistS), (twistC), climax]
      if (m.type === "check") wireBranch(m, false, nextId);
      else m.options.forEach((o) => wireBranch(o, true, nextId));
    });
    // twist check -> climax
    if (twistCheck) wireBranch(twistCheck, false, climaxId);
    // climax options -> endings
    climax.options.forEach((o) => {
      o.s.next = endAId;
      o.f.next = endBId;
    });
    climax.endA = endAId;
    climax.endB = endBId;
    climax.endC = endCId;

    /* --- briefing --- */
    const introSet = pick(tpl.intros);
    const paras = introSet.map((p) => fillText(p, planet));
    // Sensor hints come from the actual nodes placed in the tree (mids +
    // climax). Twist and complication hints are deliberately withheld, so
    // reading the briefing is genuinely informative but never a full map.
    const hintSources = [];
    for (const sp of midSpecs) if (sp.hint) hintSources.push(sp.hint);
    if (climaxSpec.hint) hintSources.push(climaxSpec.hint);
    const sensorLines = shuffle(hintSources).slice(0, 4).map((h) => fillText(h, planet));

    // XO advisory: count skill demand across visible main path (mids + climax)
    const counts = { SCI: 0, ENG: 0, SEC: 0, MED: 0, DIP: 0 };
    for (const sp of midSpecs) {
      if (sp.type === "choice") sp.options.forEach((o) => counts[o.skill]++);
      else counts[sp.skill] += 1.5;
    }
    climaxSpec.options.forEach((o) => (counts[o.skill] += 1.5));
    const ranked = DB.SKILL_KEYS.slice().sort((a, b) => counts[b] - counts[a]);
    const advisory = { primary: ranked[0], secondary: ranked[1] === ranked[0] ? ranked[2] : ranked[1] };

    return {
      id: uid("msn"),
      key, name: tpl.name, teaser: tpl.teaser,
      tier,
      planet,
      briefing: { paras, sensors: sensorLines, advisory },
      tree: { start: startId, nodes },
      evacId,
    };
  }

  /* ------------------------------------------------------------------ */
  /* Galaxy: starmap, systems, jumps, surveys                            */
  /* ------------------------------------------------------------------ */
  function buildGalaxy() {
    return DB.GALAXY.map(([name, ra, dec, dist, spec, fixedPlanets], i) => {
      const raRad = ra * 15 * Math.PI / 180;
      const decRad = dec * Math.PI / 180;
      return {
        id: "st" + i,
        name, ra, dec, dist, spec,
        fixedPlanets: fixedPlanets || null,
        x: dist * Math.cos(decRad) * Math.cos(raRad),
        y: dist * Math.cos(decRad) * Math.sin(raRad),
        z: dist * Math.sin(decRad),
        color: DB.SPEC_COLORS[spec[0].toUpperCase()] || "#ffffff",
        status: dist === 0 ? "home" : "unknown",   // unknown -> charted
        system: null,                                 // generated on arrival
      };
    });
  }

  function starById(state, id) { return state.galaxy.find((s) => s.id === id); }
  function currentStar(state) { return starById(state, state.shipAt); }

  /* Danger tier scales with distance from Sol: the deep frontier bites. */
  function tierForStar(star) { return 1 + Math.min(4, Math.floor(star.dist / 10)); }

  function starDist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }

  /**
   * How far the player has worked a system through. Drives the starmap's
   * progression markers and the map side panel.
   *
   *   home       Sol. Note it is status "home" with system === null, because the
   *              campaign starts there and jumpTo() never generates its system —
   *              so this must be tested before anything looks at `system`.
   *   unknown    never jumped to; no system generated yet
   *   missions   at least one opportunity waiting (beats `unsurveyed`: a waiting
   *              mission is the stronger call to action)
   *   unsurveyed charted, but planets remain unsurveyed
   *   exhausted  every planet surveyed and nothing left to fly
   */
  function starProgress(star) {
    if (!star) return { state: "unknown", planets: 0, surveyed: 0, missions: 0 };
    if (star.status === "home") return { state: "home", planets: 0, surveyed: 0, missions: 0 };
    if (!star.system) return { state: "unknown", planets: 0, surveyed: 0, missions: 0 };
    const pl = star.system.planets;
    const surveyed = pl.filter((p) => p.status === "surveyed").length;
    const missions = pl.reduce((a, p) => a + p.missions.length, 0);
    const state = missions > 0 ? "missions"
      : surveyed < pl.length ? "unsurveyed"
      : "exhausted";
    return { state, planets: pl.length, surveyed, missions };
  }

  function jumpCost(fromStar, toStar) {
    return Math.round((0.1 + starDist(fromStar, toStar) * 0.05) * 10) / 10;
  }

  /* ------------------------------------------------------------------ */
  /* Fuel and the expedition's reach                                     */
  /* ------------------------------------------------------------------ */

  /** A jump costs exactly the distance flown, in light years. */
  function fuelCost(fromStar, toStar) {
    return Math.round(starDist(fromStar, toStar) * 10) / 10;
  }

  function canReach(state, star) {
    const cur = currentStar(state);
    if (!cur || !star || star.id === state.shipAt) return false;
    return fuelCost(cur, star) <= (state.fuel || 0) + 1e-9;
  }

  /** Every star the ship could still fly to on the fuel it has. */
  function reachableStars(state) {
    return state.galaxy.filter((s) => canReach(state, s));
  }

  /** Mark the expedition over. Idempotent: the first reason sticks. */
  function endExpedition(state, reason) {
    if (state.ended) return state.ended;
    state.ended = { reason: reason, sd: state.stardate };
    saveGame(state);
    return state.ended;
  }

  /**
   * Stranded when nothing is in range. Sol always refuels, so a ship that can
   * still reach home is never stranded.
   */
  function checkStranded(state) {
    if (state.ended) return true;
    if (reachableStars(state).length === 0) {
      endExpedition(state, "stranded");
      return true;
    }
    return false;
  }

  /**
   * Scoop fuel from a surveyed gas giant in the current system. Once per
   * planet. Gas giants cluster in the outer frontier, where jumps are long,
   * so they act as reach extenders exactly where they are needed.
   */
  function refuel(state, planetId) {
    const star = currentStar(state);
    if (!star || !star.system) return null;
    const planet = star.system.planets.find((p) => p.id === planetId);
    if (!planet || planet.cls !== "J") return null;
    if (planet.status !== "surveyed" || planet.scooped) return null;
    const before = state.fuel;
    planet.scooped = true;
    state.fuel = Math.min(TUNING.fuelMax, state.fuel + TUNING.fuelMax * TUNING.scoopFrac);
    state.fuel = Math.round(state.fuel * 10) / 10;
    saveGame(state);
    return { planet: planet, gained: Math.round((state.fuel - before) * 10) / 10, fuel: state.fuel };
  }

  /** End-of-expedition summary, built from state the game already keeps. */
  function expeditionReport(state) {
    const charted = state.galaxy.filter((s) => s.status === "charted").length;
    const ratings = {};
    for (const e of state.record || []) ratings[e.rating] = (ratings[e.rating] || 0) + 1;
    const threads = (typeof threadProgress === "function" ? threadProgress(state) : [])
      .filter((t) => t.discovered);
    return {
      reason: state.ended ? state.ended.reason : "in progress",
      sd: state.stardate,
      elapsed: Math.round((state.stardate - 2163.1) * 10) / 10,
      charted: charted,
      missions: (state.record || []).length,
      ratings: ratings,
      score: state.score, data: state.data, art: state.art,
      threads: threads.map((t) => ({ name: t.name, links: t.links, found: t.found, total: t.total })),
      crew: state.crew.length,
      injured: state.crew.filter((o) => o.status === "injured").length,
    };
  }

  function genSystem(star) {
    if (star.status === "home") return { planets: [] };  // Sol: long since charted
    // Hand-authored systems (inner frontier): deterministic planets.
    const fixed = (DB.FIXED_SYSTEMS || {})[star.name];
    if (fixed) {
      return {
        planets: fixed.map((def) => {
          const clsDef = DB.PLANET_CLASSES[def.cls];
          return {
            id: uid("pl"),
            star: star.name,
            name: def.name,
            cls: def.cls,
            clsLabel: clsDef.label,
            hue: def.hue != null ? def.hue : rint(clsDef.hue[0], clsDef.hue[1]),
            grav: def.grav != null ? def.grav : (clsDef.grav[0] + RNG() * (clsDef.grav[1] - clsDef.grav[0])).toFixed(2),
            atmo: def.atmo || pick(clsDef.atmo),
            temp: def.temp != null ? def.temp : rint(clsDef.temp[0], clsDef.temp[1]),
            dayLen: def.dayLen != null ? def.dayLen : rint(8, 96),
            status: "detected",
            missions: [],
            authored: def.mission || null,   // id into DB.AUTHORED_MISSIONS
            civ: def.civ || null,            // key into DB.CIVS (see surveyPlanet)
          };
        }),
      };
    }
    const sc = star.spec[0].toUpperCase();
    let count =
      sc === "M" ? rint(2, 5) :
      sc === "K" ? rint(2, 6) :
      sc === "G" ? rint(3, 7) :
      sc === "D" ? rint(0, 2) : rint(2, 4);
    if (star.fixedPlanets != null) count = star.fixedPlanets;
    const weights = [["M", 2], ["L", 3], ["K", 3], ["D", 4], ["J", 1]];
    const bag = [];
    for (const [cls, w] of weights) for (let i = 0; i < w; i++) bag.push(cls);
    const planets = [];
    for (let i = 0; i < count; i++) {
      planets.push(genPlanetFromClass(star.name, NUMERALS[i], pick(bag)));
    }
    return { planets };
  }

  /** Jump the ship to a star. First arrival charts the system. */
  function jumpTo(state, starId) {
    const from = currentStar(state);
    const to = starById(state, starId);
    if (!to || to.id === state.shipAt) return null;
    if (state.ended) return null;
    const burn = fuelCost(from, to);
    if (burn > (state.fuel || 0) + 1e-9) return null;   // out of range
    const cost = jumpCost(from, to);
    const first = !to.system;
    if (first) {
      to.system = genSystem(to);
      if (to.status !== "home") { to.status = "charted"; state.score += 5; }
    }
    state.shipAt = to.id;
    state.stardate = Math.round((state.stardate + cost) * 10) / 10;
    state.fuel = Math.round((state.fuel - burn) * 10) / 10;

    // Sol is the home port: arriving there fills the tank.
    const refuelled = to.status === "home" && state.fuel < TUNING.fuelMax;
    if (to.status === "home") state.fuel = TUNING.fuelMax;

    // Injuries no longer heal in transit. Recovery ticks only on finishing a
    // mission (see finishMission), so a mauled away team costs mission slots
    // rather than a few cheap jumps.
    saveGame(state);
    checkStranded(state);
    return {
      first, cost, star: to,
      planets: to.system ? to.system.planets.length : 0,
      scans: scansFor(to),
      burn: burn, fuel: state.fuel, refuelled: refuelled,
      stranded: !!state.ended,
    };
  }

  /** Generate a mission pinned to a specific surveyed planet. */
  function genMissionForPlanet(planet, tier) {
    const cands = Object.keys(DB.TEMPLATES).filter((k) => DB.TEMPLATES[k].classes.indexOf(planet.cls) >= 0);
    const key = cands.length ? pick(cands) : pick(Object.keys(DB.TEMPLATES));
    // Snapshot so the mission is self-contained and serializable
    const snap = {
      name: planet.name, star: planet.star, cls: planet.cls, clsLabel: planet.clsLabel,
      hue: planet.hue, grav: planet.grav, atmo: planet.atmo, temp: planet.temp, dayLen: planet.dayLen,
    };
    return genMissionFrom(key, tier, snap);
  }

  /**
   * Instantiate a hand-authored mission definition (DB.AUTHORED_MISSIONS,
   * built from missions/*.json by tools/build-missions.js) into the runtime
   * tree shape used by the mission runner.
   *
   * Authoring format per node (ids are local to the mission):
   *   story:  {id, type:"story", title, text, next}
   *   check:  {id, type:"check", title, text, skill, mod, tags,
   *            s:{text,fx,next}, f:{text,fx,next,comp?}}
   *   choice: {id, type:"choice", title, text, options:[{label,desc,skill,
   *            mod,tags,deadly,s:{text,fx,next},f:{text,fx,next,comp?}}]}
   *   end:    {id, type:"end", rating, title, text, fx}
   * `text` may be a string or an array of variants (one is picked).
   * `mod` becomes dc = dcFor(tier, mod); `comp` names a DB.COMPS detour.
   * A choice whose options reach `end` nodes is treated as the climax and
   * gets the A/B/C ending routing (fumbled deadly option -> Disaster).
   */
  function instantiateAuthored(defOrId, star, planet) {
    const def = typeof defOrId === "string"
      ? (DB.AUTHORED_MISSIONS || {})[defOrId] : defOrId;
    if (!def) return null;
    const tier = star ? tierForStar(star) : (def.tier || 1);
    const snap = {
      name: planet.name, star: planet.star, cls: planet.cls, clsLabel: planet.clsLabel,
      hue: planet.hue, grav: planet.grav, atmo: planet.atmo, temp: planet.temp, dayLen: planet.dayLen,
    };
    const tv = (v) => fillText(Array.isArray(v) ? pick(v) : String(v == null ? "" : v), snap);
    const N = (local) => def.id + ":" + local;
    const nodes = {};
    let compSeq = 0;

    const endA = def.nodes.find((n) => n.type === "end" && (n.rating === "Outstanding" || n.rating === "Success"));
    const endB = def.nodes.find((n) => n.type === "end" && n.rating === "Partial");
    const endC = def.nodes.find((n) => n.type === "end" && n.rating === "Disaster");

    function buildBranch(b) {
      return {
        text: tv(b.text),
        fx: materializeFx(b.fx),
        next: N(b.next),
        compTag: b.comp && DB.COMPS[b.comp] ? b.comp : null,
      };
    }
    // failure (or success) branches that name a complication detour through it
    function wireComp(branch, ownerId) {
      if (!branch.compTag) return;
      const spec = DB.COMPS[branch.compTag];
      const compId = ownerId + ":c" + (compSeq++);
      nodes[compId] = {
        id: compId, type: "check", comp: true,
        title: spec.title,
        text: tv(spec.text),
        skill: spec.skill, dc: dcFor(tier, spec.mod),
        tags: spec.tags || [],
        s: { text: tv(spec.s.text), fx: materializeFx(spec.s.fx), next: branch.next },
        f: { text: tv(spec.f.text), fx: materializeFx(spec.f.fx), next: branch.next },
      };
      branch.next = compId;
    }

    for (const nd of def.nodes) {
      const id = N(nd.id);
      if (nd.type === "story") {
        nodes[id] = { id, type: "story", title: nd.title, text: tv(nd.text), next: N(nd.next) };
      } else if (nd.type === "check") {
        const s = buildBranch(nd.s), f = buildBranch(nd.f);
        wireComp(s, id + "-s");
        wireComp(f, id + "-f");
        nodes[id] = {
          id, type: "check", comp: false,
          title: nd.title, text: tv(nd.text),
          skill: nd.skill, dc: dcFor(tier, nd.mod), tags: nd.tags || [],
          s, f,
        };
      } else if (nd.type === "choice") {
        const options = nd.options.map((o, i) => {
          const s = buildBranch(o.s), f = buildBranch(o.f);
          wireComp(s, id + "-o" + i + "s");
          wireComp(f, id + "-o" + i + "f");
          return {
            label: o.label, desc: o.desc,
            skill: o.skill, dc: dcFor(tier, o.mod),
            tags: o.tags || [], deadly: !!o.deadly,
            s, f,
          };
        });
        const node = { id, type: "choice", title: nd.title, text: tv(nd.text), options };
        // A choice whose options reach endings is the climax: attach the
        // A/B/C ending routing used by the resolver's disaster branch.
        const reachesEnd = nd.options.some((o) =>
          [o.s.next, o.f.next].some((nx) => {
            const t = def.nodes.find((x) => x.id === nx);
            return t && t.type === "end";
          }));
        if (reachesEnd) {
          node.endA = endA ? N(endA.id) : null;
          node.endB = endB ? N(endB.id) : null;
          node.endC = endC ? N(endC.id) : null;
        }
        nodes[id] = node;
      } else if (nd.type === "end") {
        nodes[id] = {
          id, type: "end",
          rating: nd.rating, title: nd.title,
          text: tv(nd.text),
          fx: materializeFx(nd.fx),
        };
      }
    }

    // standard emergency-extraction ending (reached on total incapacitation)
    const evacId = N("evac");
    nodes[evacId] = {
      id: evacId, type: "end", rating: "Failure", title: "Emergency Extraction",
      text: "The transporter locks on through smoke and static, and the away team comes home in pieces — breathing, all of them, but the mission is over. " + snap.name + " keeps whatever it was hiding. The medical bay is going to be busy.",
      fx: materializeFx(null),
    };

    // XO advisory: derived from the skills the tree actually tests
    const counts = { SCI: 0, ENG: 0, SEC: 0, MED: 0, DIP: 0 };
    for (const nd of def.nodes) {
      if (nd.type === "check") counts[nd.skill] += 1.5;
      else if (nd.type === "choice") nd.options.forEach((o) => counts[o.skill]++);
    }
    const ranked = DB.SKILL_KEYS.slice().sort((a, b) => counts[b] - counts[a]);

    return {
      id: uid("msn"),
      key: "authored",
      authoredId: def.id,
      name: def.name, teaser: def.teaser,
      tier,
      planet: snap,
      briefing: {
        paras: (def.briefing.paras || []).map((p) => tv(p)),
        sensors: (def.briefing.sensors || []).map((s) => tv(s)),
        advisory: { primary: ranked[0], secondary: ranked[1] },
      },
      artwork: def.art || null,   // {success:{file,prompt}, failure:{file,prompt}}
      tree: { start: N(def.start || def.nodes[0].id), nodes },
      evacId,
    };
  }

  /** The civilization state attached to a planet, or null. */
  function civFor(planet) {
    if (!planet || !planet.civ) return null;
    return (DB.CIVS || {})[planet.civ] || null;
  }

  /** Preliminary scan: worlds in this system that announce themselves on arrival. */
  function scansFor(star) {
    if (!star || !star.system) return [];
    const out = [];
    for (const p of star.system.planets) {
      const c = civFor(p);
      if (c && c.scan) out.push({ planet: p.name, label: c.label, text: c.scan });
    }
    return out;
  }

  /** Apply a civ's ship-level cost. Never drives a total negative. */
  function applyThreat(state, threat) {
    if (!threat) return null;
    const sd = threat.sd || 0;
    const data = Math.min(threat.data || 0, state.data || 0);
    const art = Math.min(threat.art || 0, state.art || 0);
    state.stardate = Math.round((state.stardate + sd) * 10) / 10;
    state.data -= data;
    state.art -= art;
    return { sd, data, art };
  }

  /** Orbital survey of a detected planet: small reward, may reveal missions. */
  function surveyPlanet(state, planetId) {
    const star = currentStar(state);
    if (!star || !star.system) return null;
    const planet = star.system.planets.find((p) => p.id === planetId);
    if (!planet || planet.status !== "detected") return null;
    planet.status = "surveyed";
    // The frontier pays for charting, not just for missions. Without this the
    // 50-100 ly shell -- which carries no missions at all -- would cost fuel
    // and return exactly what a survey at Proxima returns, so no rational
    // player would ever go. Tier is the existing distance measure and it
    // saturates at 40 ly, which makes the whole outer shell tier V.
    const yieldMult = tierForStar(star);
    state.score += 2 * yieldMult;
    state.data += 1 * yieldMult;
    let revealed = 0;
    if (planet.authored && (DB.AUTHORED_MISSIONS || {})[planet.authored]) {
      // Fixed-system planet: its hand-authored mission is always found.
      planet.missions.push(instantiateAuthored(planet.authored, star, planet));
      revealed++;
    }
    // Planets without an authored mission are not empty: each carries a
    // civilization state (DB.CIVS) that the survey reports, and a few of those
    // states cost the ship something. Procedural missions were removed, so
    // DB.TEMPLATES and genMissionForPlanet() are retained but unused.
    const civ = civFor(planet);
    let damage = null;
    if (civ && civ.threat) damage = applyThreat(state, civ.threat);
    saveGame(state);
    return {
      planet, revealed,
      civ: civ ? { key: planet.civ, label: civ.label, survey: civ.survey } : null,
      damage,
      yield: { score: 2 * yieldMult, data: 1 * yieldMult, tier: yieldMult },
    };
  }

  /** Missions available at the ship's current location. */
  function offersAt(state) {
    const star = currentStar(state);
    if (!star || !star.system) return [];
    return star.system.planets.reduce((acc, p) => acc.concat(p.missions), []);
  }

  function findMissionAtShip(state, missionId) {
    const star = currentStar(state);
    if (!star || !star.system) return null;
    for (const planet of star.system.planets) {
      const idx = planet.missions.findIndex((m) => m.id === missionId);
      if (idx >= 0) return { star, planet, idx, mission: planet.missions[idx] };
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Advancement: the player picks what an officer becomes               */
  /* ------------------------------------------------------------------ */

  const SKILL_CAP = 6;

  /**
   * Two or three offers for one level. Always: raise the primary if it can
   * still rise, raise the strongest secondary, and -- when one is available --
   * a specialisation trait the officer does not already carry.
   *
   * Pure and DOM-free so test/sim.js can drive it. Never offers an option that
   * would push a skill past SKILL_CAP, so an option is always applicable.
   */
  function levelChoices(o) {
    const out = [];
    const prim = o.dept;
    if ((o.skills[prim] || 0) < SKILL_CAP) {
      out.push({ id: "skill:" + prim, kind: "skill", skill: prim,
        label: DB.SKILLS[prim].name + " " + ((o.skills[prim] || 0) + 1),
        desc: "Deepen the specialism they were trained for." });
    }
    const sec = DB.SKILL_KEYS
      .filter((k) => k !== prim && (o.skills[k] || 0) < SKILL_CAP)
      .sort((a, b) => (o.skills[b] || 0) - (o.skills[a] || 0))[0];
    if (sec) {
      out.push({ id: "skill:" + sec, kind: "skill", skill: sec,
        label: DB.SKILLS[sec].name + " " + ((o.skills[sec] || 0) + 1),
        desc: "Broaden them into a second field." });
    }
    const specs = (DB.SPECIALISATIONS || [])
      .filter((t) => o.traits.indexOf(t.id) < 0)
      .filter((t) => !t.dept || t.dept === prim);
    if (specs.length) {
      const t = specs[Math.abs(hashId(o.id + ":" + (o.level || 1))) % specs.length];
      out.push({ id: "trait:" + t.id, kind: "trait", trait: t.id,
        label: t.name, desc: t.desc });
    }
    return out;
  }

  /** Small stable hash so an officer is offered the same thing on reload. */
  function hashId(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return h;
  }

  /**
   * Spend a pending level. Returns what changed, or null if there was nothing
   * pending or the id was not one of the offered options -- so it cannot be
   * applied twice, and a hand-edited save cannot grant an arbitrary skill.
   */
  function applyLevelChoice(state, officerId, choiceId) {
    const o = memberById(state, officerId);
    if (!o || !o.pending) return null;
    const opt = o.pending.options.filter((x) => x.id === choiceId)[0];
    if (!opt) return null;
    let text = opt.label;
    if (opt.kind === "skill" && (o.skills[opt.skill] || 0) < SKILL_CAP) {
      o.skills[opt.skill] = (o.skills[opt.skill] || 0) + 1;
      text = DB.SKILLS[opt.skill].name + " " + o.skills[opt.skill];
    } else if (opt.kind === "trait" && o.traits.indexOf(opt.trait) < 0) {
      o.traits.push(opt.trait);
    }
    o.rank = rankFor(o.skills[o.dept] || 0);
    o.pending = null;
    saveGame(state);
    return { officer: o, choice: opt, text: text };
  }

  /** Everyone waiting on a decision. */
  function pendingLevels(state) {
    return (state.crew || []).filter((o) => o.pending);
  }

  /**
   * Stand in for the player: take the first offered option, which is the
   * primary skill where it can still rise. This reproduces the pre-choice
   * behaviour exactly, so headless harnesses keep measuring the same curve.
   */
  function autoResolveLevels(state) {
    const done = [];
    for (const o of pendingLevels(state)) {
      const opt = o.pending.options.filter((x) => x.kind === "skill")[0] || o.pending.options[0];
      if (!opt) { o.pending = null; continue; }
      const r = applyLevelChoice(state, o.id, opt.id);
      if (r) done.push(r);
    }
    return done;
  }

  /* ------------------------------------------------------------------ */
  /* Campaign                                                            */
  /* ------------------------------------------------------------------ */
  const SAVE_KEY = "proxima_horizon_save_v1";

  function newCampaign(captain, ship) {
    return {
      v: 5,
      captain: captain || "Captain",
      ship: ship || "UES Meridian",
      stardate: 2163.1,
      score: 0, data: 0, art: 0,
      done: 0,
      crew: genRoster(12),
      galaxy: buildGalaxy(),
      shipAt: "st0",   // Sol
      run: null,
      fuel: TUNING.fuelMax,
      fuelMax: TUNING.fuelMax,
      ended: null,     // {reason, sd} once the expedition is over
      record: [],      // one entry per finished mission (see finishMission)
      threads: {},     // threadId -> { links: [[missionA, missionB], ...] }
      settings: { sound: true },
    };
  }

  /* ------------------------------------------------------------------ */
  /* Away-team skill math                                                */
  /* ------------------------------------------------------------------ */
  function memberById(state, id) { return state.crew.find((o) => o.id === id); }

  function activeMembers(state, run) {
    return run.team.map((id) => memberById(state, id)).filter((o) => o && !run.hurt[o.id]);
  }

  /**
   * Officers who may take the next check: everyone still on their feet, minus
   * whoever took the last one. Forcing rotation is what makes a balanced away
   * team matter instead of leaning on one specialist all mission.
   *
   * Guard: if that would leave nobody -- a team worn down to a single active
   * officer -- the committed officer is allowed through, or the mission could
   * not proceed at all.
   */
  function eligibleActors(state, run) {
    const actives = activeMembers(state, run);
    if (!run.lastActor) return actives;
    const free = actives.filter((o) => o.id !== run.lastActor);
    return free.length ? free : actives;
  }

  /**
   * `leadId` forces a particular officer to take the check instead of the
   * strongest one. Support is then drawn from everyone else, so sending a weak
   * officer genuinely costs you the difference. Omit it and the old behaviour
   * (best available leads) is unchanged, which is what the preview callers in
   * js/ui.js rely on.
   */
  function teamSkill(members, skill, tags, leadId) {
    if (members.length === 0) return { best: 0, support: 0, total: 0, contribs: [] };
    const contribs = members.map((o) => ({
      id: o.id, name: o.name,
      base: o.skills[skill] || 0,
      trait: traitBonus(o, skill, tags || []),
    }));
    contribs.forEach((c) => (c.eff = c.base + c.trait));
    contribs.sort((a, b) => b.eff - a.eff);
    if (leadId) {
      const at = contribs.findIndex((c) => c.id === leadId);
      if (at > 0) contribs.unshift(contribs.splice(at, 1)[0]);
    }
    const best = contribs[0].eff;
    const rest = contribs.slice(1).reduce((s, c) => s + c.eff, 0);
    // People who have worked together work better together -- but as a raised
    // support cap, not a flat bonus. A flat +1 applied to every roll once a
    // favourite team had formed, which moved the long-campaign good-ending rate
    // from 83% to 91%. Raising the cap instead only pays out when the bench is
    // genuinely deep enough to earn it, so bonds reward team-building without
    // inflating the whole difficulty curve.
    let paired = false;
    for (let i = 0; i < members.length && !paired; i++) {
      for (let j = i + 1; j < members.length; j++) {
        if (bonded(members[i], members[j])) { paired = true; break; }
      }
    }
    const cap = 2 + (paired ? TUNING.bondBonus : 0);
    const uncapped = Math.floor(rest / TUNING.supportDiv);
    const support = Math.min(cap, uncapped);
    const bondBonus = paired ? Math.max(0, support - Math.min(2, uncapped)) : 0;
    return { best, support, bondBonus, paired, total: best + support, contribs };
  }

  /* ------------------------------------------------------------------ */
  /* Mission runtime                                                     */
  /* ------------------------------------------------------------------ */
  function startMission(state, missionId, teamIds) {
    const loc = findMissionAtShip(state, missionId);
    if (!loc) return null;
    const run = {
      mission: loc.mission,
      team: teamIds.slice(),
      node: loc.mission.tree.start,
      starId: loc.star.id,
      planetId: loc.planet.id,
      score: 0, data: 0, art: 0,
      hurt: {},
      lastActor: null,      // committed for exactly one check (see eligibleActors)
      usedLucky: false,
      fails: 0,
      done: false,
      recap: [],
      stardate: state.stardate,
    };
    state.run = run;
    // the mission is taken off the board while it runs
    loc.planet.missions.splice(loc.idx, 1);
    saveGame(state);
    return run;
  }

  function currentNode(run) { return run.mission.tree.nodes[run.node]; }

  function pickInjuryTarget(state, run, skill) {
    const actives = activeMembers(state, run);
    if (actives.length === 0) return null;
    // You sent them, so they are the one in front of it. The random fallback
    // still covers injuries that arrive with no actor at all -- story beats and
    // end-node fx, where nobody was assigned to anything.
    if (run.lastActor) {
      const actor = actives.filter((o) => o.id === run.lastActor)[0];
      if (actor) return actor;
    }
    if (skill && chance(0.5)) {
      const sorted = actives.slice().sort((a, b) => (b.skills[skill] || 0) - (a.skills[skill] || 0));
      if ((sorted[0].skills[skill] || 0) > 0) return sorted[0];
    }
    return pick(actives);
  }

  function applyInjury(state, run, officer, severe) {
    run.hurt[officer.id] = severe ? "severe" : "hurt";
    return officer.name;
  }

  function rollInjury(state, run, prob, skill, severe) {
    if (prob <= 0) return null;
    const target = pickInjuryTarget(state, run, skill);
    if (!target) return null;
    let p = prob;
    if (hasTrait(target, "resilient")) p *= 0.5;
    if (chance(p)) {
      return { name: applyInjury(state, run, target, severe), severe };
    }
    return null;
  }

  function applyFx(state, run, fx, skill) {
    run.score += fx.score || 0;
    run.data += fx.data || 0;
    run.art += fx.art || 0;
    let injury = null;
    if (fx.sev) {
      const target = pickInjuryTarget(state, run, skill);
      if (target) injury = { name: applyInjury(state, run, target, true), severe: true };
    } else if (fx.inj > 0) {
      injury = rollInjury(state, run, fx.inj, skill, false);
    }
    return injury;
  }

  /**
   * Resolve a check (or one option of a choice node). Mutates run.
   * Returns a descriptor for the UI to animate.
   */
  function resolveCheck(state, run, optionIdx, actorId) {
    const node = currentNode(run);
    if (!node || (node.type !== "check" && node.type !== "choice")) return null;

    const spec = node.type === "choice" ? node.options[optionIdx] : node;
    const tags = (spec.tags || []).concat(node.comp ? ["complication"] : []);
    const members = activeMembers(state, run);
    // Commitment is a rule of the game, not a UI affordance: an unassigned call
    // must pick from the same pool the player picks from, or headless play would
    // measure a different game from the one that ships.
    const pool = eligibleActors(state, run);
    let lead = actorId && pool.some((o) => o.id === actorId) ? actorId : null;
    if (!lead) {
      const ranked = pool.slice().sort((a, b) =>
        (b.skills[spec.skill] || 0) + traitBonus(b, spec.skill, tags) -
        ((a.skills[spec.skill] || 0) + traitBonus(a, spec.skill, tags)));
      lead = ranked.length ? ranked[0].id : null;
    }
    const team = teamSkill(members, spec.skill, tags, lead);
    run.lastActor = lead;

    let roll = rint(1, 6);
    let luckyUsed = false;
    if (roll === 1 && !run.usedLucky && members.some((o) => hasTrait(o, "lucky"))) {
      luckyUsed = true;
      run.usedLucky = true;
      roll = rint(1, 6);
    }
    const crit = roll === 6;
    const fumble = roll === 1;
    const total = roll + team.total;
    const success = crit || (!fumble && total >= spec.dc);

    const branch = success ? spec.s : spec.f;
    let injury = applyFx(state, run, branch.fx, spec.skill);
    if (crit) { run.score += 2; run.data += 1; }
    if (fumble && !injury) {
      const extra = rollInjury(state, run, 0.35, spec.skill, false);
      if (extra) injury = extra;
    }
    if (!success) run.fails++;

    // disaster: fumbled deadly climax option
    let next = branch.next;
    let disaster = false;
    if (!success && fumble && spec.deadly && node.type === "choice" && node.endC) {
      next = node.endC;
      disaster = true;
    }

    // total party incapacitation -> emergency extraction
    if (activeMembers(state, run).length === 0) {
      next = run.mission.evacId;
    }

    run.recap.push({
      title: node.title + (node.type === "choice" ? " — " + spec.label : ""),
      skill: spec.skill, dc: spec.dc, roll, total, success, crit, fumble,
    });

    run.node = next;
    const nextNode = currentNode(run);
    if (nextNode && nextNode.type === "end") run.done = true;
    saveGame(state);

    return {
      nodeTitle: node.title, comp: !!node.comp,
      optionLabel: node.type === "choice" ? spec.label : null,
      skill: spec.skill, dc: spec.dc, band: dcBand(spec.dc),
      roll, crit, fumble, luckyUsed,
      // Who actually made the attempt. teamSkill() already sorts contribs by
      // effective skill, so contribs[0] is the officer leading the check -- it
      // was simply never surfaced, which made every roll in the game anonymous.
      lead: team.contribs.length ? {
        id: team.contribs[0].id,
        name: team.contribs[0].name,
        dept: (memberById(state, team.contribs[0].id) || {}).dept || null,
        eff: team.contribs[0].eff,
      } : null,
      best: team.best, support: team.support, bondBonus: team.bondBonus || 0, total,
      success, disaster,
      branchText: branch.text,
      fx: branch.fx, injury,
      nextType: nextNode ? nextNode.type : "end",
    };
  }

  function advanceStory(state, run) {
    const node = currentNode(run);
    if (!node || node.type !== "story") return null;
    run.recap.push({ title: node.title, result: "story" });
    run.node = node.next;
    const nextNode = currentNode(run);
    if (nextNode && nextNode.type === "end") run.done = true;
    saveGame(state);
    return { nextType: nextNode ? nextNode.type : "end" };
  }

  /* ------------------------------------------------------------------ */
  /* Mission completion                                                  */
  /* ------------------------------------------------------------------ */
  function finishMission(state) {
    const run = state.run;
    if (!run) return null;
    const node = currentNode(run);
    const endNode = node && node.type === "end" ? node : null;
    const rating = endNode ? endNode.rating : "Failure";

    if (endNode && endNode.fx) {
      const injury = applyFx(state, run, endNode.fx, null);
      if (injury) run.recap.push({ title: "Extraction casualty: " + injury.name, result: "failure" });
    }

    // The frontier pays -- but only when you pull it off. Applying the tier
    // multiplier regardless of outcome made farming deep-frontier Partials the
    // optimal strategy: a tier-5 failure out-earned a tier-1 success.
    const tier = run.mission.tier || 1;
    const goodOutcome = rating === "Outstanding" || rating === "Success";
    const rate = goodOutcome ? TUNING.multGood
      : rating === "Partial" ? TUNING.multPartial
      : TUNING.multBad;
    const mult = 1 + rate * (tier - 1);
    run.score = Math.round(run.score * mult);
    run.data = Math.round(run.data * mult);
    run.art = Math.round(run.art * mult);

    // Scholar bonus
    let scholarBonus = 0;
    if (run.data > 0 && run.team.some((id) => { const o = memberById(state, id); return o && hasTrait(o, "scholar"); })) {
      scholarBonus = Math.ceil(run.data * 0.25);
    }

    // XP + level ups
    const good = rating === "Success" || rating === "Outstanding";
    const xpEvents = [];
    for (const id of run.team) {
      const o = memberById(state, id);
      if (!o) continue;
      let gain = 1 + (good ? 1 : 0) + (hasTrait(o, "veteran") ? 1 : 0) + (tier >= 4 ? 1 : 0);
      o.xp += gain;
      o.missions++;
      // Crossing a threshold no longer silently bumps a stat: it queues a
      // decision the player makes at the debrief. Headless callers stand in for
      // the player with autoResolveLevels(), which reproduces the old default.
      let leveledPending = false;
      for (const th of XP_LEVELS) {
        if (o.xp >= th && o.xp - gain < th) {
          o.level = (o.level || 0) + 1;
          if (!o.pending) o.pending = { level: o.level, options: levelChoices(o) };
          leveledPending = true;
        }
      }
      xpEvents.push({ id: o.id, name: o.name, gain, pending: leveledPending && !!o.pending });
    }

    // Everyone who flew this one together is a little closer to each other.
    recordBonds(state, run.team);

    // Apply mission injuries to roster
    const injuredNames = [];
    for (const id of Object.keys(run.hurt)) {
      const o = memberById(state, id);
      if (!o) continue;
      const severe = run.hurt[id] === "severe";
      o.status = "injured";
      o.recovery = severe ? 3 : rint(1, 2);
      o.injuries++;
      injuredNames.push({ name: o.name, recovery: o.recovery, severe });
    }
    // Recovery ticks for officers already injured (not hurt this mission)
    for (const o of state.crew) {
      if (o.status === "injured" && !run.hurt[o.id]) {
        o.recovery--;
        if (o.recovery <= 0) { o.status = "ready"; o.recovery = 0; }
      }
    }

    // Campaign totals
    state.score += run.score;
    state.data += run.data + scholarBonus;
    state.art += run.art;
    state.done++;
    state.stardate = Math.round((state.stardate + 0.1 + rnd() * 0.8) * 10) / 10;

    // Recruitment
    let newOfficer = null;
    if (state.done % 3 === 0 && state.crew.length < 16) {
      const used = new Set(state.crew.map((o) => o.name));
      newOfficer = genOfficer(used, state.done >= 8);
      state.crew.push(newOfficer);
    }

    // No follow-up opportunity: a planet offers its authored mission once and is
    // then finished. Systems run dry on purpose — the map is the progression.

    // --- Survey Record -------------------------------------------------
    // The debrief is shown once and then discarded; this is what survives it.
    // Kept compact and JSON-safe so the whole record round-trips in the save.
    if (!Array.isArray(state.record)) state.record = [];
    state.record.push({
      id: run.mission.authoredId || null,     // null for procedural missions
      key: run.mission.key,
      name: run.mission.name,
      star: run.mission.planet.star,
      planet: run.mission.planet.name,
      tier: tier,
      rating: rating,
      endTitle: endNode ? endNode.title : "Extraction",
      endText: endNode ? endNode.text : "",
      sd: state.stardate,
      team: run.team.map(function (id) { var o = memberById(state, id); return o ? o.name : "?"; }),
    });

    state.run = null;
    saveGame(state);

    return {
      missionName: run.mission.name,
      planet: run.mission.planet,
      tier,
      mult: Math.round(mult * 100) / 100,
      rating,
      endTitle: endNode ? endNode.title : "Extraction",
      endText: endNode ? endNode.text : "",
      artwork: run.mission.artwork || null,   // authored missions: {success,failure} art
      score: run.score, data: run.data, art: run.art, scholarBonus,
      recap: run.recap,
      xpEvents, injuredNames, newOfficer,
      fails: run.fails,
    };
  }

  function abandonMission(state) {
    // Emergency beam-out: no rewards, mission counts as failure
    const run = state.run;
    if (!run) return null;
    run.node = run.mission.evacId;
    run.done = true;
    return finishMission(state);
  }

  /* ------------------------------------------------------------------ */
  /* Survey Record: findings and connections                             */
  /* ------------------------------------------------------------------ */
  const LINK_COST = 1;   // research data spent per filing attempt

  /** Reveal i (0-based) unlocks at this many filed links in the thread. */
  function revealThresholds(thread) {
    const F = Object.keys(thread.findings).length;
    const R = thread.reveals.length;
    const out = [];
    for (let i = 0; i < R; i++) out.push(Math.max(1, Math.round((i + 1) * (F - 1) / R)));
    return out;
  }

  /** Authored mission ids the player has actually completed. */
  function completedIds(state) {
    const set = new Set();
    for (const e of state.record || []) if (e.id) set.add(e.id);
    return set;
  }

  /**
   * Findings currently visible in the record: one card per (thread, mission)
   * for every authored mission the player has finished. A mission belonging to
   * two threads yields two distinct cards, with different evidence on each.
   */
  function findingsFor(state) {
    const done = completedIds(state);
    const out = [];
    const T = DB.THREADS || {};
    for (const tid of Object.keys(T)) {
      for (const mid of Object.keys(T[tid].findings)) {
        if (done.has(mid)) {
          out.push({ key: tid + "|" + mid, thread: tid, mission: mid, text: T[tid].findings[mid] });
        }
      }
    }
    return out;
  }

  function threadLinks(state, tid) {
    const t = state.threads && state.threads[tid];
    return (t && Array.isArray(t.links)) ? t.links : [];
  }

  /** Per-thread progress, including which reveals are currently unlocked. */
  function threadProgress(state) {
    const done = completedIds(state);
    const T = DB.THREADS || {};
    return Object.keys(T).map((tid) => {
      const th = T[tid];
      const links = threadLinks(state, tid);
      const cuts = revealThresholds(th);
      const seen = Object.keys(th.findings).filter((m) => done.has(m)).length;
      return {
        id: tid, name: th.name, hint: th.hint,
        found: seen, total: Object.keys(th.findings).length,
        links: links.length,
        // a thread stays unnamed until the player has linked something in it
        discovered: links.length > 0,
        reveals: th.reveals.filter((_, i) => links.length >= cuts[i]),
      };
    });
  }

  /**
   * File a connection between two findings. Costs LINK_COST research data
   * whether or not it turns out to be correct. Returns a UI descriptor.
   */
  function fileConnection(state, keyA, keyB) {
    if (!keyA || !keyB || keyA === keyB) return { ok: false, reason: "same" };
    const a = String(keyA).split("|"), b = String(keyB).split("|");
    const ta = a[0], ma = a[1], tb = b[0], mb = b[1];
    const done = completedIds(state);
    if (!done.has(ma) || !done.has(mb)) return { ok: false, reason: "unknown" };
    if ((state.data || 0) < LINK_COST) return { ok: false, reason: "cost" };

    state.data -= LINK_COST;

    if (ta !== tb) { saveGame(state); return { ok: false, reason: "unrelated", cost: LINK_COST }; }

    const pair = [ma, mb].sort();
    state.threads = state.threads || {};
    const t = state.threads[ta] || (state.threads[ta] = { links: [] });
    if (t.links.some((l) => l[0] === pair[0] && l[1] === pair[1])) {
      saveGame(state);
      return { ok: false, reason: "duplicate", cost: LINK_COST };
    }
    const before = threadProgress(state).find((p) => p.id === ta).reveals.length;
    t.links.push(pair);
    const after = threadProgress(state).find((p) => p.id === ta);
    saveGame(state);
    return {
      ok: true, thread: ta, threadName: (DB.THREADS[ta] || {}).name,
      cost: LINK_COST, links: after.links,
      newReveal: after.reveals.length > before ? after.reveals[after.reveals.length - 1] : null,
    };
  }

  /* ------------------------------------------------------------------ */
  /* Persistence (guarded for Node)                                      */
  /* ------------------------------------------------------------------ */
  function saveGame(state) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      }
    } catch (e) { /* storage unavailable */ }
  }

  function migrate(state) {
    // Pre-starmap saves: graft a fresh galaxy on, park the ship at Sol.
    if (!state.galaxy) {
      state.galaxy = buildGalaxy();
      state.shipAt = "st0";
    }
    if (state.offers) delete state.offers;
    // v3: the Survey Record. Older saves keep their campaign and simply start
    // with an empty record rather than being invalidated.
    if (!Array.isArray(state.record)) state.record = [];
    if (!state.threads || typeof state.threads !== "object") state.threads = {};
    // v4: fuel and the finite expedition. Existing saves launch with a full
    // tank rather than being invalidated.
    if (typeof state.fuel !== "number") state.fuel = TUNING.fuelMax;
    if (typeof state.fuelMax !== "number") state.fuelMax = TUNING.fuelMax;
    if (state.ended === undefined) state.ended = null;
    // v5: crew bonds and player-chosen advancement. Existing officers keep
    // their skills and simply start with no bonds and nothing pending.
    for (const o of state.crew || []) {
      if (!o.bonds || typeof o.bonds !== "object") o.bonds = {};
      if (o.pending === undefined) o.pending = null;
      if (typeof o.level !== "number") o.level = 0;
    }
    state.v = 5;
    return state;
  }

  function loadGame() {
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) return migrate(JSON.parse(raw));
      }
    } catch (e) { /* corrupted save */ }
    return null;
  }

  function clearSave() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(SAVE_KEY);
    } catch (e) { }
  }

  /* ------------------------------------------------------------------ */
  /* Validation (used by tests)                                          */
  /* ------------------------------------------------------------------ */
  function validateMission(m) {
    const errors = [];
    const nodes = m.tree.nodes;
    const ref = (id, from) => {
      if (!id) { errors.push("null next from " + from); return; }
      if (!nodes[id]) errors.push("dangling ref " + id + " from " + from);
    };
    let ends = 0;
    for (const id of Object.keys(nodes)) {
      const n = nodes[id];
      if (n.type === "story") ref(n.next, id);
      else if (n.type === "check") {
        if (!DB.SKILLS[n.skill]) errors.push("bad skill " + n.skill + " in " + id);
        ref(n.s.next, id + ".s"); ref(n.f.next, id + ".f");
      } else if (n.type === "choice") {
        for (const o of n.options) {
          if (!DB.SKILLS[o.skill]) errors.push("bad option skill " + o.skill + " in " + id);
          ref(o.s.next, id + ".opt.s"); ref(o.f.next, id + ".opt.f");
        }
      } else if (n.type === "end") { ends++; }
      else errors.push("unknown node type " + n.type + " in " + id);
    }
    if (ends < 3) errors.push("too few endings: " + ends);
    // reachability + termination (acyclic check via depth cap)
    const seen = new Set();
    const stack = [m.tree.start];
    while (stack.length) {
      const id = stack.pop();
      if (seen.has(id)) continue;
      seen.add(id);
      const n = nodes[id];
      if (!n) continue;
      if (n.type === "story") stack.push(n.next);
      else if (n.type === "check") stack.push(n.s.next, n.f.next);
      else if (n.type === "choice") n.options.forEach((o) => stack.push(o.s.next, o.f.next));
    }
    for (const id of Object.keys(nodes)) {
      if (!seen.has(id) && nodes[id].type !== "end") errors.push("unreachable node " + id + " (" + nodes[id].title + ")");
    }
    if (!m.briefing || m.briefing.sensors.length < 2) errors.push("too few sensor hints");
    return errors;
  }

  return {
    // rng
    reseed, rnd, rint, pick, chance, shuffle,
    // officers
    genOfficer, genRoster, traitById, hasTrait, traitBonus,
    // missions
    genMission, genMissionFrom, genMissionForPlanet, instantiateAuthored, validateMission, dcBand,
    // galaxy
    buildGalaxy, starById, currentStar, tierForStar, starDist, jumpCost,
    genSystem, jumpTo, surveyPlanet, offersAt, findMissionAtShip,
    civFor, scansFor, starProgress, CIV_BY_CLASS, CIV_BANDS, civForNewWorld, bandMatches,
    bondLevel, bonded, bondedPairs, levelChoices, applyLevelChoice,
    pendingLevels, autoResolveLevels, SKILL_CAP,
    fuelCost, canReach, reachableStars, refuel,
    endExpedition, checkStranded, expeditionReport,
    // campaign
    newCampaign, saveGame, loadGame, clearSave, migrate,
    // runtime
    startMission, currentNode, resolveCheck, advanceStory, finishMission, abandonMission,
    teamSkill, activeMembers, eligibleActors, memberById,
    // survey record
    findingsFor, fileConnection, threadProgress, revealThresholds,
    // constants
    SAVE_KEY, XP_LEVELS, MAX_TEAM, TUNING, LINK_COST,
  };
});
