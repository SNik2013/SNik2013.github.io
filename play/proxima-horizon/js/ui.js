/* ============================================================================
 * PROXIMA HORIZON - ui.js
 * All DOM rendering and interaction. Requires DB, Engine, AudioFX.
 * ==========================================================================*/
(function (root) {
  "use strict";
  const DB = root.DB, Engine = root.Engine, AudioFX = root.AudioFX;

  /* ---------------------------------------------------------------- */
  /* Small helpers                                                     */
  /* ---------------------------------------------------------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function roman(n) { return ["0", "I", "II", "III", "IV", "V"][n] || String(n); }

  function toast(msg, kind) {
    const wrap = $("#toast-wrap");
    const t = document.createElement("div");
    t.className = "toast " + (kind || "");
    t.innerHTML = msg;
    wrap.appendChild(t);
    setTimeout(() => t.classList.add("show"), 20);
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 4200);
  }

  function modal(opts) {
    const bd = $("#modal-backdrop");
    const m = $("#modal");
    m.innerHTML =
      '<h3 class="modal-title">' + opts.title + "</h3>" +
      '<div class="modal-body">' + opts.html + "</div>" +
      '<div class="modal-actions"></div>';
    const actions = m.querySelector(".modal-actions");
    (opts.buttons || [{ label: "Close" }]).forEach((b) => {
      const btn = document.createElement("button");
      btn.className = "btn " + (b.cls || "");
      btn.textContent = b.label;
      btn.onclick = () => { AudioFX.click(); closeModal(); if (b.action) b.action(); };
      actions.appendChild(btn);
    });
    bd.classList.remove("hidden");
  }
  function closeModal() { $("#modal-backdrop").classList.add("hidden"); }

  /* Outcome art: try the mission's own image first, fall back to the shared
     placeholder, then hide. (Images land in img/missions/<id>/ over time.) */
  function uiArtFallback(img) {
    if (!img.dataset.fbDone && img.dataset.fallback) {
      img.dataset.fbDone = "1";
      img.src = img.dataset.fallback;
    } else {
      img.style.display = "none";
    }
  }
  root.uiArtFallback = uiArtFallback;
  document.addEventListener("click", (e) => {
    if (e.target && e.target.id === "modal-backdrop") closeModal();
    if (e.target && e.target.id === "art-overlay") closeArtOverlay();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    // never steal Escape from the title screen's captain/ship inputs
    const ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA")) return;
    if (!$("#art-overlay").classList.contains("hidden")) { closeArtOverlay(); return; }
    if (!$("#modal-backdrop").classList.contains("hidden")) closeModal();
  });

  /* ---------------------------------------------------------------- */
  /* Visual snippets                                                   */
  /* ---------------------------------------------------------------- */
  /* ================================================================ */
  /* CREW: portraits, voice, bonds                                     */
  /* ================================================================ */

  /** Small stable hash, so an officer looks and sounds the same every time. */
  function crewHash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  /**
   * A procedural portrait, drawn rather than loaded: deterministic from the
   * officer's id, tinted by department. Zero payload and it can never 404, so
   * the crew always has faces.
   *
   * If a painted portrait has been generated to img/crew/<id>.webp it is layered
   * on top and the SVG shows through only if that file is missing -- the same
   * degrade-gracefully pattern the debrief art uses.
   */
  function officerPortrait(o, size) {
    const px = size || 64;
    const sk = DB.SKILLS[o.dept];
    const h = crewHash(o.id);
    const skin = ["#e8c49a", "#c98f63", "#8d5a3b", "#5e3a26", "#f0d3b4", "#a06a45"][h % 6];
    const hair = ["#1c1410", "#3b2617", "#6b4a2a", "#0f0f12", "#8a8f98", "#5a2f1c"][(h >> 3) % 6];
    const brow = (h >> 6) % 3;            // 0 flat, 1 angry, 2 raised
    const jaw  = (h >> 8) % 3;
    const crop = (h >> 11) % 4;
    const gap  = 5 + (h >> 13) % 3;
    // Brows carry most of the character; "nadrkani" wants them low and angled.
    const browY = 25 + brow;
    const svg =
      '<svg viewBox="0 0 64 64" class="crew-svg" aria-hidden="true">' +
      '<defs><clipPath id="cc' + h % 9999 + '"><rect x="0" y="0" width="64" height="64" rx="6"/></clipPath></defs>' +
      '<g clip-path="url(#cc' + h % 9999 + ')">' +
      '<rect x="0" y="0" width="64" height="64" fill="' + sk.color + '" opacity="0.14"/>' +
      // shoulders
      '<path d="M6,64 C10,50 22,45 32,45 C42,45 54,50 58,64 Z" fill="' + sk.color + '" opacity="0.55"/>' +
      // head
      '<rect x="' + (20 - jaw) + '" y="14" width="' + (24 + jaw * 2) + '" height="' + (30 + jaw) + '" rx="' + (11 + jaw) + '" fill="' + skin + '"/>' +
      // Hair: a solid skull cap, not a thin arc. At 54px in a roster card a
      // hairline-width band reads as bald, which killed most of the variation.
      (crop === 0
        // cropped, with sideburns
        ? '<path d="M18,28 C18,13 46,13 46,28 L46,22 C46,12 18,12 18,22 Z M18,22 L18,34 L21,34 L21,22 Z M43,22 L43,34 L46,34 L46,22 Z" fill="' + hair + '"/>'
        : crop === 1
        // swept, longer on one side
        ? '<path d="M17,30 C17,12 47,12 47,30 L47,21 C47,11 17,11 17,21 Z M17,21 L17,38 L21,38 L21,21 Z" fill="' + hair + '"/>'
        : crop === 2
        // receding: cap sits back off the brow
        ? '<path d="M20,24 C20,14 44,14 44,24 L44,19 C44,13 20,13 20,19 Z" fill="' + hair + '"/>'
        // tied back, high volume
        : '<path d="M17,27 C17,11 47,11 47,27 L47,20 C47,10 17,10 17,20 Z M45,20 C50,22 50,30 46,32 L44,24 Z" fill="' + hair + '"/>') +
      // eyes
      '<circle cx="' + (32 - gap) + '" cy="31" r="1.9" fill="#10141c"/>' +
      '<circle cx="' + (32 + gap) + '" cy="31" r="1.9" fill="#10141c"/>' +
      // brows
      // Brows carry the whole expression. brow 1 drives them down and inward,
      // which is the difference between "an officer" and "an officer who has
      // had enough of this".
      '<path d="M' + (32 - gap - 5) + ',' + (browY + (brow === 1 ? -2 : 0)) + ' L' + (32 - gap + 4) + ',' + (browY + (brow === 1 ? 2 : brow === 2 ? -3 : 0)) + '" stroke="' + hair + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M' + (32 + gap - 4) + ',' + (browY + (brow === 1 ? 2 : brow === 2 ? -3 : 0)) + ' L' + (32 + gap + 5) + ',' + (browY + (brow === 1 ? -2 : 0)) + '" stroke="' + hair + '" stroke-width="3" stroke-linecap="round"/>' +
      // mouth: a flat, unimpressed line
      '<path d="M28,' + (39 + (brow === 1 ? 1 : 0)) + ' Q32,' + (39 + (brow === 1 ? -1 : 1)) + ' 36,' + (39 + (brow === 1 ? 1 : 0)) + '" stroke="#6b3b32" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
      '<rect x="0" y="0" width="64" height="64" rx="6" fill="none" stroke="' + sk.color + '" stroke-width="2" opacity="0.7"/>' +
      "</g></svg>";
    return (
      '<div class="crew-face" style="width:' + px + "px;height:" + px + 'px;--dept:' + sk.color + '">' +
      svg +
      '<img class="crew-img" src="img/crew/' + esc(o.id) + '.webp" alt="" onerror="uiArtFallback(this)">' +
      "</div>"
    );
  }

  /** One line, spoken by this officer, stable for a given officer + trigger. */
  function barkFor(o, trigger, salt) {
    if (!o) return "";
    const pool = ((DB.BARKS || {})[trigger] || {})[o.dept] || [];
    if (!pool.length) return "";
    return pool[crewHash(o.id + ":" + trigger + ":" + (salt || "")) % pool.length];
  }

  function barkHtml(o, trigger, salt) {
    const line = barkFor(o, trigger, salt);
    if (!line) return "";
    return '<div class="crew-bark"><b>' + esc(o.name.split(" ").pop()) + "</b> \u2014 \u201c" +
      esc(line) + "\u201d</div>";
  }

  /**
   * The away-team strip: one button per officer, showing their effective total
   * for *this* check and why they can or cannot take it. This is the decision
   * the game never used to offer -- teamSkill() always just used the best
   * available officer without asking.
   *
   * Officers are shown in full, including the ones who cannot act, so the
   * rotation reads as a rule rather than as buttons that come and go.
   */
  function teamStrip(run, skill, tags, onPick, heading) {
    const members = Engine.activeMembers(UI.S, run);
    const eligible = Engine.eligibleActors(UI.S, run).map((o) => o.id);
    const all = run.team.map((id) => Engine.memberById(UI.S, id)).filter(Boolean);
    let html = '<div class="team-strip"><div class="ts-head">' +
      (heading || "Who takes it?") + "</div><div class=\"ts-row\">";
    for (const o of all) {
      const hurt = !!run.hurt[o.id];
      const can = !hurt && eligible.indexOf(o.id) >= 0;
      const t = hurt ? null : Engine.teamSkill(members, skill, tags, o.id);
      const eff = t ? t.contribs[0].eff : 0;
      const why = hurt ? "out of action" : (can ? "" : "committed \u2014 acted last");
      html += '<button class="ts-officer' + (can ? "" : " ts-off") + '" data-id="' + esc(o.id) + '"' +
        (can ? "" : " disabled") + ' style="--dept:' + DB.SKILLS[o.dept].color + '">' +
        officerPortrait(o, 52) +
        '<span class="ts-name">' + esc(o.name.split(" ").pop()) + "</span>" +
        '<span class="ts-eff">' + (hurt ? "\u2715" : eff) + "</span>" +
        (why ? '<span class="ts-why">' + why + "</span>" : "") +
        "</button>";
    }
    html += "</div></div>";
    return html;
  }

  /** Wire a rendered strip's buttons. Call after the HTML is in the DOM. */
  function wireTeamStrip(onPick) {
    $$("#event-card .ts-officer").forEach((b) => {
      if (b.disabled) return;
      b.onclick = () => { AudioFX.select(); onPick(b.dataset.id); };
    });
  }

  function planetOrb(planet, size) {
    const s = size || 90;
    const h = planet.hue;
    const stripes = planet.cls === "J"
      ? '<div class="orb-stripes"></div>' : "";
    const craters = (planet.cls === "D" || planet.cls === "K")
      ? '<div class="orb-craters"></div>' : "";
    return (
      '<div class="orb" style="width:' + s + "px;height:" + s + "px;--h:" + h + '">' +
      '<div class="orb-body"></div>' + stripes + craters +
      '<div class="orb-shade"></div><div class="orb-glow"></div>' +
      "</div>"
    );
  }

  function skillChip(key, extra) {
    const sk = DB.SKILLS[key];
    return '<span class="chip" style="--c:' + sk.color + '">' + sk.icon + " " + sk.name + (extra ? " " + extra : "") + "</span>";
  }

  function skillBar(key, val, max) {
    const sk = DB.SKILLS[key];
    max = max || 6;
    let pips = "";
    for (let i = 1; i <= max; i++) pips += '<i class="' + (i <= val ? "on" : "") + '"></i>';
    return (
      '<div class="skill-row" style="color:' + sk.color + '" title="' + sk.name + " " + val + '">' +
      '<span class="skill-key">' + key + "</span>" +
      '<span class="pips">' + pips + "</span>" +
      '<span class="skill-val">' + val + "</span>" +
      "</div>"
    );
  }

  function traitChip(tid) {
    const t = Engine.traitById(tid);
    if (!t) return "";
    return '<span class="trait" title="' + esc(t.desc) + '">' + esc(t.name) + "</span>";
  }

  function officerCard(o, opts) {
    opts = opts || {};
    const sk = DB.SKILLS[o.dept];
    const injured = o.status === "injured";
    const cls = ["officer"];
    if (injured) cls.push("injured");
    if (opts.selected) cls.push("selected");
    if (opts.selectable && !injured) cls.push("selectable");
    let skillRows = "";
    for (const k of DB.SKILL_KEYS) skillRows += skillBar(k, o.skills[k] || 0);
    let traits = o.traits.map(traitChip).join("");
    const pend = o.pending ? '<div class="off-pending">\u2605 READY TO ADVANCE</div>' : "";
    return (
      '<div class="' + cls.join(" ") + '" data-id="' + o.id + '" style="--dept:' + sk.color + '">' +
      '<div class="off-top">' + officerPortrait(o, 54) +
      '<div class="off-ident"><div class="off-head"><span class="off-name">' + esc(o.name) + "</span>" +
      '<span class="off-rank">' + esc(o.rank) + "</span></div>" +
      '<div class="off-dept">' + sk.icon + " " + esc(sk.dept) + " · XP " + o.xp + "</div>" +
      "</div></div>" + pend +
      '<div class="off-skills">' + skillRows + "</div>" +
      '<div class="off-traits">' + traits + "</div>" +
      (injured ? '<div class="off-status">✚ INJURED — ' + o.recovery + " mission" + (o.recovery === 1 ? "" : "s") + "</div>" : "") +
      (o.missions > 0 ? '<div class="off-missions">' + o.missions + " survey" + (o.missions === 1 ? "" : "s") + "</div>" : "") +
      "</div>"
    );
  }

  function fxSummary(fx) {
    const bits = [];
    if (fx.score) bits.push((fx.score > 0 ? "+" : "") + fx.score + " ★");
    if (fx.data) bits.push("+" + fx.data + " ▤ data");
    if (fx.art) bits.push("+" + fx.art + " ◆ artifact" + (fx.art > 1 ? "s" : ""));
    return bits.join(" · ");
  }

  /* ---------------------------------------------------------------- */
  /* Starfield                                                         */
  /* ---------------------------------------------------------------- */
  function initStars() {
    const cv = $("#stars");
    const ctx = cv.getContext("2d");
    let stars = [];
    function resize() {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      stars = [];
      const n = Math.floor((cv.width * cv.height) / 9000);
      for (let i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * cv.width, y: Math.random() * cv.height,
          r: Math.random() * 1.4 + 0.3,
          p: Math.random() * Math.PI * 2,
          s: 0.3 + Math.random() * 1.2,
        });
      }
    }
    window.addEventListener("resize", resize);
    resize();
    (function frame(t) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const st of stars) {
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.001 * st.s + st.p));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#cfe8ff";
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    })(0);
  }

  /* ---------------------------------------------------------------- */
  /* UI state                                                          */
  /* ---------------------------------------------------------------- */
  const UI = {
    S: null,                 // campaign state
    selected: new Set(),     // team selection
    briefMissionId: null,    // mission being briefed/picked
    busy: false,             // roll animation lock
  };

  function save() { Engine.saveGame(UI.S); }

  function renderTopbar() {
    const S = UI.S;
    if (!S) return;
    $("#tb-ship").textContent = S.ship;
    $("#tb-captain").textContent = "Capt. " + S.captain;
    if (S.galaxy) {
      const st = Engine.currentStar(S);
      if (st) $("#tb-loc").textContent = st.name;
    }
    renderFuel();
    $("#tb-stardate").textContent = S.stardate.toFixed(1);
    $("#tb-score").textContent = S.score;
    $("#tb-data").textContent = S.data;
    $("#tb-art").textContent = S.art;
    $("#btn-sound").textContent = AudioFX.isEnabled() ? "🔊" : "🔇";
  }

  /**
   * Fuel gauge. Denominated in light years so the number here and the jump
   * costs quoted on the starmap are the same unit.
   */
  function renderFuel() {
    const S = UI.S;
    const max = S.fuelMax || Engine.TUNING.fuelMax;
    const fuel = Math.max(0, S.fuel == null ? max : S.fuel);
    const frac = Math.max(0, Math.min(1, fuel / max));
    const wrap = $("#tb-fuel");
    $("#tb-fuel-fill").style.width = (frac * 100).toFixed(1) + "%";
    $("#tb-fuel-ly").textContent = Math.round(fuel);
    wrap.classList.toggle("low", frac <= 0.35 && frac > 0.15);
    wrap.classList.toggle("crit", frac <= 0.15);
    wrap.title = "Fuel: " + fuel.toFixed(1) + " of " + max + " ly. "
      + "Jumps cost their distance; Sol refills the tank.";
  }

  function showScreen(name) {
    $$(".screen").forEach((s) => s.classList.add("hidden"));
    $("#screen-" + name).classList.remove("hidden");
    $("#topbar").classList.toggle("hidden", name === "title");
    mapActive = name === "map";   // the 3D render loop only runs on the map
    window.scrollTo(0, 0);
  }

  /* ================================================================ */
  /* TITLE                                                             */
  /* ================================================================ */
  function showTitle() {
    const hue = 200 + Math.floor(Math.random() * 80);
    $("#title-planet").innerHTML = planetOrb({ hue, cls: "M" }, 180);
    const existing = Engine.loadGame();
    if (existing) {
      $("#btn-continue").classList.remove("hidden");
      $("#continue-sd").textContent = (existing.stardate || 2163).toFixed(1);
    } else {
      $("#btn-continue").classList.add("hidden");
    }
    $("#in-captain").value = DB.CAPTAIN_NAMES[Math.floor(Math.random() * DB.CAPTAIN_NAMES.length)];
    $("#in-ship").value = DB.SHIP_NAMES[Math.floor(Math.random() * DB.SHIP_NAMES.length)];
    showScreen("title");
  }

  function beginCampaign() {
    const existing = Engine.loadGame();
    if (existing) {
      modal({
        title: "Overwrite Existing Career?",
        html: "<p>A campaign is already in progress (SD " + (existing.stardate || 0).toFixed(1) + ", Capt. " + esc(existing.captain) + "). Starting a new survey will erase it.</p>",
        buttons: [
          { label: "Erase and Begin", cls: "btn-danger", action: reallyBegin },
          { label: "Cancel" },
        ],
      });
      return;
    }
    reallyBegin();
  }

  function reallyBegin() {
    const captain = ($("#in-captain").value || "Reynes").trim().slice(0, 24);
    const ship = ($("#in-ship").value || "UES Meridian").trim().slice(0, 24);
    Engine.clearSave();
    UI.S = Engine.newCampaign(captain, ship);
    AudioFX.setEnabled(UI.S.settings.sound);
    save();
    AudioFX.debrief();
    renderTopbar();
    showHub();
    toast("Welcome to the Survey Corps, Captain " + esc(captain) + ".");
    setTimeout(() => toast("You are in Sol orbit. Open the ✦ <b>Starmap</b> and choose your first jump.", "ok"), 800);
  }

  function continueCampaign() {
    const loaded = Engine.loadGame();
    if (!loaded) { showTitle(); return; }
    UI.S = loaded;
    AudioFX.setEnabled(UI.S.settings.sound);
    renderTopbar();
    if (UI.S.ended) {
      showReport();
    } else if (UI.S.run) {
      toast("Mission in progress — resuming.", "warn");
      showMission();
    } else {
      showHub();
    }
  }

  /* ================================================================ */
  /* HUB                                                               */
  /* ================================================================ */
  function showHub() {
    const S = UI.S;
    renderTopbar();
    const star = Engine.currentStar(S);
    const isHome = star.status === "home";

    $("#hub-title").textContent = star.name + (isHome ? " — Home" : " system");

    // system info
    let info =
      '<span class="chip" style="--c:' + star.color + '">★ ' + esc(star.spec) + "</span> " +
      '<span class="chip" style="--c:#8aa0c0">' + star.dist.toFixed(1) + " ly from Sol</span> ";
    if (!isHome) info += '<span class="chip" style="--c:#ffb347">Tier ' + roman(Engine.tierForStar(star)) + " frontier</span>";
    const note = DB.STAR_NOTES[star.name];
    if (note) info += '<p class="sys-note">' + esc(note) + "</p>";
    $("#hub-system-info").innerHTML = info;

    // planets
    const planetsEl = $("#planets");
    planetsEl.innerHTML = "";
    if (isHome) {
      planetsEl.innerHTML =
        '<div class="home-banner">Earth, Mars, the stations of the Belt — every world here was charted long before your command. ' +
        "The frontier waits: open the <b>✦ Starmap</b> and choose your first jump." +
        (S.record && S.record.length
          ? '<div class="map-side-actions"><button class="btn btn-ghost" id="btn-file-final">' +
            "▤ File the final report — end this expedition</button></div>"
          : "") + "</div>";
      const ff = $("#btn-file-final");
      if (ff) ff.onclick = () => {
        AudioFX.click();
        modal({
          title: "End the expedition?",
          html: "<p>Docking for good closes this expedition and scores it. " +
            "The Survey Record stays readable, but nothing more can be added to it.</p>" +
            '<p class="db-dim">There is no reason to hurry: fuel is the only clock, ' +
            "and Sol refills it.</p>",
          buttons: [
            { label: "File It", cls: "btn-danger", action: () => endedNow("filed") },
            { label: "Stay in Command" },
          ],
        });
      };
    } else if (!star.system || star.system.planets.length === 0) {
      planetsEl.innerHTML = '<p class="hub-hint">No planets detected in this system.</p>';
    } else {
      star.system.planets.forEach((p) => {
        const card = document.createElement("div");
        card.className = "planet-card";
        let action;
        if (p.status === "detected") {
          action = '<button class="btn btn-primary btn-survey">Orbital Survey</button>';
        } else if (p.missions.length > 0) {
          action = '<div class="planet-done">✓ Surveyed</div><div class="planet-missions">◈ ' + p.missions.length +
            " opportunit" + (p.missions.length === 1 ? "y" : "ies") + "</div>";
        } else {
          action = '<div class="planet-done">✓ Surveyed</div><div class="planet-none">no opportunities</div>';
        }
        // Gas giants are scoopable once each. They cluster in the outer
        // frontier where jumps are long, so they extend reach where it counts.
        if (p.cls === "J" && p.status === "surveyed") {
          const full = (S.fuel || 0) >= (S.fuelMax || Engine.TUNING.fuelMax) - 1e-9;
          action += p.scooped
            ? '<div class="planet-none">⟡ tanks already scooped here</div>'
            : full
              ? '<div class="planet-none">⟡ tanks full — nothing to gain</div>'
              : '<button class="btn btn-ghost btn-scoop">⟡ Scoop fuel — +' +
                Math.round(Engine.TUNING.fuelMax * Engine.TUNING.scoopFrac) + " ly</button>";
        }
        card.innerHTML =
          planetOrb(p, 56) +
          '<div class="planet-info"><b>' + esc(p.name) + "</b>" +
          '<div class="planet-cls">' + esc(p.clsLabel) + "</div>" +
          '<div class="planet-vitals">' + p.grav + " g · " + p.temp + " °C · " + esc(p.atmo) + "</div>" +
          action + "</div>";
        const btn = card.querySelector(".btn-survey");
        if (btn) btn.onclick = () => doSurvey(p.id);
        const sc = card.querySelector(".btn-scoop");
        if (sc) sc.onclick = () => doScoop(p.id);
        planetsEl.appendChild(card);
      });
    }

    // mission offers at this location
    const offers = Engine.offersAt(S);
    const offersEl = $("#offers");
    offersEl.innerHTML = "";
    if (isHome) {
      $("#offers-hint").textContent = "No opportunities at home — the frontier begins one jump away.";
    } else if (offers.length === 0 && star.system && star.system.planets.some((p) => p.status === "detected")) {
      $("#offers-hint").textContent = "Nothing yet. Run orbital surveys on this system's planets.";
    } else if (offers.length === 0) {
      $("#offers-hint").textContent = "This system is quiet. Chart the next star.";
    } else {
      $("#offers-hint").textContent = "Read each briefing carefully — the story tells you who to send.";
    }
    offers.forEach((m) => {
      const card = document.createElement("div");
      card.className = "offer";
      card.innerHTML =
        '<div class="offer-orb">' + planetOrb(m.planet, 84) + "</div>" +
        '<div class="offer-body">' +
        '<div class="offer-tier">Survey Tier ' + roman(m.tier) + "</div>" +
        "<h3>" + esc(m.name) + "</h3>" +
        '<div class="offer-planet">' + esc(m.planet.name) + " · " + esc(m.planet.clsLabel) + "</div>" +
        '<p class="offer-teaser">' + esc(m.teaser) + "</p>" +
        '<button class="btn btn-primary offer-btn">Open Briefing</button>' +
        "</div>";
      card.querySelector(".offer-btn").onclick = () => { AudioFX.select(); showBriefing(m.id); };
      offersEl.appendChild(card);
    });

    // roster
    const rosterEl = $("#roster");
    rosterEl.innerHTML = "";
    const ready = S.crew.filter((o) => o.status === "ready").length;
    $("#crew-count").textContent = "— " + ready + " of " + S.crew.length + " ready";
    S.crew.forEach((o) => {
      const wrap = document.createElement("div");
      wrap.innerHTML = officerCard(o);
      const card = wrap.firstChild;
      card.onclick = () => { AudioFX.click(); showOfficerRecord(o); };
      rosterEl.appendChild(card);
    });

    showScreen("hub");
  }

  function doSurvey(planetId) {
    // A world flagged by the preliminary scan gets a confirmation first: the
    // player was warned on arrival, so surveying anyway must be a deliberate act.
    const star = Engine.currentStar(UI.S);
    const planet = star && star.system ? star.system.planets.find((p) => p.id === planetId) : null;
    const civ = planet ? Engine.civFor(planet) : null;
    if (civ && civ.threat) {
      AudioFX.alert();
      const t = civ.threat;
      const cost = [
        t.sd ? "+" + t.sd.toFixed(1) + " SD" : "",
        t.data ? "\u2212" + t.data + " \u25a4" : "",
        t.art ? "\u2212" + t.art + " \u25c6" : "",
      ].filter(Boolean).join(" \u00b7 ");
      modal({
        title: "Survey " + planet.name + "?",
        html:
          '<p class="sys-warn">' + esc(civ.label) + "</p>" +
          "<p>The preliminary scan flagged this world. Closing to survey range is not " +
          "required, and the Corps does not expect it.</p>" +
          '<p class="db-dim">Estimated cost if this goes badly: ' + cost + "</p>",
        buttons: [
          { label: "Survey Anyway", cls: "btn-danger", action: () => reallySurvey(planetId) },
          { label: "Hold Position" },
        ],
      });
      return;
    }
    reallySurvey(planetId);
  }

  function reallySurvey(planetId) {
    AudioFX.select();
    const res = Engine.surveyPlanet(UI.S, planetId);
    if (!res) return;
    renderTopbar();

    if (res.revealed > 0) {
      AudioFX.levelup();
      toast("\u25c8 Survey of <b>" + esc(res.planet.name) + "</b> complete \u2014 " + res.revealed +
        " mission opportunit" + (res.revealed === 1 ? "y" : "ies") + " detected!", "ok");
      showHub();
      return;
    }

    // No mission here, but never "nothing": every such world carries a state.
    if (res.civ) {
      if (res.damage) AudioFX.fail(); else AudioFX.debrief();
      const d = res.damage;
      const dmg = d
        ? '<p class="sys-warn">Ship damage \u2014 ' + [
            d.sd ? "+" + d.sd.toFixed(1) + " stardate in repairs" : "",
            d.data ? d.data + " research data lost" : "",
            d.art ? d.art + " artifact" + (d.art === 1 ? "" : "s") + " lost" : "",
          ].filter(Boolean).join(" \u00b7 ") + "</p>"
        : "";
      modal({
        title: res.planet.name,
        html:
          '<p class="brief-kicker">' + esc(res.civ.label) + "</p>" +
          "<p>" + esc(res.civ.survey) + "</p>" + dmg +
          '<p class="db-dim">Survey yield: +' + res.yield.score + ' ★ · +' + res.yield.data + ' ▤' + (res.yield.tier > 1 ? ' <span class="warn-text">(tier ' + roman(res.yield.tier) + ' frontier)</span>' : "") + "</p>",
        buttons: [{ label: "Log It", cls: "btn-primary" }],
      });
      showHub();
      return;
    }

    toast("Survey of <b>" + esc(res.planet.name) +
      "</b> complete — nothing of interest. (+" + res.yield.score + " ★, +" + res.yield.data + " ▤)");
    showHub();
  }

  /**
   * Walk the queue of officers who have earned a level, one modal each. This is
   * the only place in the game where crew progression is a decision rather than
   * a number going up on its own.
   */
  function runAdvancement(after) {
    const queue = Engine.pendingLevels(UI.S);
    if (!queue.length) { if (after) after(); else showHub(); return; }
    const o = queue[0];
    const sk = DB.SKILLS[o.dept];
    const opts = o.pending.options;
    AudioFX.levelup();
    modal({
      title: o.rank + " " + o.name + " \u2014 advancement",
      html:
        '<div class="adv-head">' + officerPortrait(o, 72) +
        '<div><div class="adv-dept" style="color:' + sk.color + '">' + sk.icon + " " + esc(sk.dept) +
        " \u00b7 level " + o.pending.level + "</div>" +
        barkHtml(o, "levelup", String(o.pending.level)) + "</div></div>" +
        '<p class="db-dim">Choose how they develop. This is permanent.</p>' +
        '<div class="adv-opts">' + opts.map((c, i) =>
          '<button class="btn btn-ghost adv-opt" data-choice="' + esc(c.id) + '">' +
          '<b>' + esc(c.label) + "</b><span>" + esc(c.desc) + "</span></button>").join("") +
        "</div>",
      buttons: [],
    });
    $$(".adv-opt").forEach((b) => {
      b.onclick = () => {
        const r = Engine.applyLevelChoice(UI.S, o.id, b.dataset.choice);
        AudioFX.select();
        closeModal();
        if (r) toast("\u25b2 <b>" + esc(o.name) + "</b> \u2014 " + esc(r.text), "ok");
        renderTopbar();
        runAdvancement(after);
      };
    });
  }

  /* ================================================================ */
  /* EXPEDITION REPORT — the run is over and gets scored               */
  /* ================================================================ */
  const END_REASONS = {
    stranded: "Out of reaction mass. Nothing left in range; the expedition ends here.",
    filed: "Expedition concluded at Sol by the captain's own hand.",
  };

  function showReport() {
    const S = UI.S;
    const r = Engine.expeditionReport(S);
    renderTopbar();
    const order = ["Outstanding", "Success", "Partial", "Disaster", "Failure"];
    const ratings = order.filter((k) => r.ratings[k]).map((k) =>
      '<div class="rp-stat"><span style="color:' + (DB.OUTCOME_COLORS[k] || "#fff") + '">' +
      k + "</span><b>" + r.ratings[k] + "</b></div>").join("")
      || '<div class="db-dim">No missions flown.</div>';

    const threads = r.threads.length
      ? r.threads.map((t) =>
        '<div class="rp-thread"><b>' + esc(t.name) + "</b>" +
        "<div>" + t.links + " connection" + (t.links === 1 ? "" : "s") + " filed · " +
        t.found + " of " + t.total + " findings recovered</div></div>").join("")
      : '<div class="db-dim">No threads uncovered. The Record stayed a list of unrelated worlds.</div>';

    const total = S.galaxy.length;
    $("#report-wrap").innerHTML =
      '<div class="rp-banner">' +
      '<div class="rp-kicker">SURVEY CORPS · FINAL REPORT</div>' +
      '<div class="rp-title">' + esc(S.ship) + "</div>" +
      '<div class="rp-reason">' + esc(END_REASONS[r.reason] || r.reason) + "</div>" +
      '<div class="rp-final">' + r.score +
      "<small>FINAL SURVEY SCORE</small></div></div>" +
      '<div class="db-grid">' +
      '<div class="db-box"><h3>Expedition</h3>' +
      '<div class="rp-stat"><span>Systems charted</span><b>' + r.charted + " of " + total + "</b></div>" +
      '<div class="rp-stat"><span>Missions flown</span><b>' + r.missions + "</b></div>" +
      '<div class="rp-stat"><span>Research data</span><b>▤ ' + r.data + "</b></div>" +
      '<div class="rp-stat"><span>Artifacts recovered</span><b>◆ ' + r.art + "</b></div>" +
      '<div class="rp-stat"><span>Elapsed</span><b>' + r.elapsed.toFixed(1) + " SD</b></div>" +
      '<div class="rp-stat"><span>Crew aboard</span><b>' + r.crew +
      (r.injured ? " (" + r.injured + " injured)" : "") + "</b></div></div>" +
      '<div class="db-box"><h3>Mission Outcomes</h3>' + ratings + "</div>" +
      "</div>" +
      '<div class="db-box"><h3>Threads Uncovered</h3>' + threads + "</div>" +
      '<div class="db-actions">' +
      '<button class="btn btn-ghost" id="btn-rp-record">▤ Read the Survey Record</button> ' +
      '<button class="btn btn-primary" id="btn-rp-new">⟲ Launch a New Expedition</button></div>';

    $("#btn-rp-record").onclick = () => { AudioFX.click(); showRecord(); };
    $("#btn-rp-new").onclick = () => {
      AudioFX.click();
      modal({
        title: "Launch a new expedition?",
        html: "<p>This expedition is closed. Starting another erases this save, " +
          "including the Survey Record it produced.</p>",
        buttons: [
          { label: "Launch", cls: "btn-danger", action: () => { Engine.clearSave(); location.reload(); } },
          { label: "Not Yet" },
        ],
      });
    };
    showScreen("report");
  }

  /** The expedition just ended (stranded mid-jump, or filed at Sol). */
  function endedNow(reason) {
    if (reason) Engine.endExpedition(UI.S, reason);
    AudioFX.debrief();
    showReport();
  }

  function doScoop(planetId) {
    const res = Engine.refuel(UI.S, planetId);
    if (!res) return;
    AudioFX.levelup();
    renderTopbar();
    toast("⟡ Scooped <b>" + res.gained.toFixed(1) + " ly</b> of reaction mass from " +
      esc(res.planet.name) + " — tank at " + res.fuel.toFixed(1) + " ly.", "ok");
    showHub();
  }

  /* ================================================================ */
  /* STARMAP (3D canvas renderer)                                      */
  /* Stars carry real 3D positions (ly, from RA/Dec/distance). The map  */
  /* is an orbit camera: yaw spins the galactic plane, pitch tilts it.  */
  /* ================================================================ */
  // k is a zoom multiplier on a base of min(w,h)/120 px per light year, so
  // k = 0.62 puts the 100 ly rim just inside the canvas. Was 1 when the map
  // stopped at 50 ly.
  const MAP_K0 = 0.62;
  let mapView = { yaw: 0.7, pitch: 0.55, k: MAP_K0, cx: 0, cy: 0, cz: 0 };
  let mapSelected = null;
  let mapHover = null;
  let mapActive = false;
  let mapRunning = false;
  let mapSpun = false;       // auto-spin until the user first drags
  let camTarget = null;      // camera flight target {x,y,z}
  let mapProjCache = {};     // star id -> {sx, sy, r} in CSS px (for hit tests)

  const MAP_FOCAL = 560;

  function showMap() {
    if (!UI.S) return;
    if (UI.S.run) { toast("Away mission in progress — finish it first.", "warn"); return; }
    renderTopbar();
    showScreen("map");
    mapActive = true;
    resizeMapCanvas();
    renderMapSide();
    if (!mapRunning) {
      mapRunning = true;
      requestAnimationFrame(mapFrame);
    }
  }

  function resizeMapCanvas() {
    const cv = $("#map-canvas");
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth || 800, h = cv.clientHeight || 500;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  }

  /* Project galactic coords (ly) -> CSS px. Depth + = away from camera. */
  function projectStar(x, y, z, w, h) {
    const px = x - mapView.cx, py = y - mapView.cy, pz = z - mapView.cz;
    const cyaw = Math.cos(mapView.yaw), syaw = Math.sin(mapView.yaw);
    const x1 = px * cyaw - py * syaw;
    const y1 = px * syaw + py * cyaw;
    const cp = Math.cos(mapView.pitch), sp = Math.sin(mapView.pitch);
    const y2 = y1 * cp - pz * sp;
    const z2 = y1 * sp + pz * cp;
    const base = (Math.min(w, h) / 120) * mapView.k;   // px per light year
    const persp = MAP_FOCAL / (MAP_FOCAL + z2 * base);
    return {
      sx: w / 2 + x1 * base * persp,
      sy: h / 2 - y2 * base * persp,
      persp, depth: z2,
    };
  }

  function centerOn(st, instant) {
    if (!st) return;
    camTarget = { x: st.x, y: st.y, z: st.z };
    if (instant) {
      mapView.cx = camTarget.x; mapView.cy = camTarget.y; mapView.cz = camTarget.z;
      camTarget = null;
    }
  }

  function hexA(hex, a) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "#ffffff");
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  /* One full frame. Returns number of stars drawn (used by smoke test). */
  function drawMap(t) {
    const cv = $("#map-canvas");
    const ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = cv.width / dpr, h = cv.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const S = UI.S;
    if (!S || !S.galaxy) return 0;
    // Hoisted once per frame, not once per star (see inRange below).
    const shipAt = Engine.currentStar(S);
    const fuelLeft = (S.fuel == null ? Engine.TUNING.fuelMax : S.fuel) + 1e-9;

    // galactic plane grid. The map reaches 100 ly, but a 10-ly mesh that far
    // out turns the plane into graph paper, so the step doubles past 50.
    const MAP_R = 100;
    ctx.lineWidth = 1;
    for (let g = -MAP_R; g <= MAP_R; g += 20) {
      ctx.strokeStyle = g === 0 ? "rgba(43,64,104,0.8)" : "rgba(20,33,60,0.55)";
      let a = projectStar(g, -MAP_R, 0, w, h), b = projectStar(g, MAP_R, 0, w, h);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      a = projectStar(-MAP_R, g, 0, w, h); b = projectStar(MAP_R, g, 0, w, h);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
    }

    // range rings in the plane: every 10 ly across the authored core, every
    // 20 ly across the outer survey shell.
    for (let r = 10; r <= MAP_R; r += (r < 50 ? 10 : 20)) {
      // The 50 ly ring is the Corps survey boundary: every mission in the game
      // is inside it, and everything beyond is uncharted frontier that pays
      // survey yield but offers no work. The player has to be able to see that
      // before spending a tank of fuel on it, so the ring is drawn as a border.
      const isBoundary = r === 50;
      ctx.strokeStyle = isBoundary ? "rgba(102,204,255,0.55)" : "rgba(29,44,74,0.85)";
      ctx.lineWidth = isBoundary ? 1.4 : 1;
      if (isBoundary) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const ang = (i / 72) * Math.PI * 2;
        const p = projectStar(Math.cos(ang) * r, Math.sin(ang) * r, 0, w, h);
        if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      const lp = projectStar(r, 0, 0, w, h);
      ctx.fillStyle = isBoundary ? "rgba(102,204,255,0.8)" : "#2b4068";
      ctx.font = (isBoundary ? "bold " : "") + "10px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText(isBoundary ? "50 ly — SURVEY BOUNDARY" : r + " ly", lp.sx + 5, lp.sy - 4);
    }

    // route line: current -> selected
    const cur = Engine.currentStar(S);
    const sel = mapSelected ? Engine.starById(S, mapSelected) : null;
    if (sel && cur && sel.id !== cur.id) {
      const a = projectStar(cur.x, cur.y, cur.z, w, h);
      const b = projectStar(sel.x, sel.y, sel.z, w, h);
      ctx.strokeStyle = "rgba(102,204,255,0.55)";
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#66ccff";
      ctx.font = "11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(Engine.starDist(cur, sel).toFixed(1) + " ly", (a.sx + b.sx) / 2, (a.sy + b.sy) / 2 - 6);
    }

    // project all stars, then paint far -> near
    const sizeByClass = { A: 1.25, F: 1.2, G: 1.1, K: 1.0, M: 0.8, D: 0.7 };
    const base = (Math.min(w, h) / 120) * mapView.k;
    const drawn = [];
    mapProjCache = {};
    for (const st of S.galaxy) {
      const p = projectStar(st.x, st.y, st.z, w, h);
      let r = (sizeByClass[st.spec[0].toUpperCase()] || 1) * base * p.persp;
      r = Math.max(1.8, Math.min(30, r));
      drawn.push({ st, p, r });
      mapProjCache[st.id] = { sx: p.sx, sy: p.sy, r };
    }
    drawn.sort((a, b) => b.p.depth - a.p.depth);

    // drop lines to the galactic plane (drawn under the dots)
    for (const d of drawn) {
      // Past the survey boundary these become full-canvas streaks, so the
      // plane cue is kept for the core only.
      if (Math.abs(d.st.z) > 1.5 && d.st.dist <= 50) {
        const q = projectStar(d.st.x, d.st.y, 0, w, h);
        ctx.strokeStyle = hexA(d.st.color, 0.16);
        ctx.beginPath(); ctx.moveTo(d.p.sx, d.p.sy); ctx.lineTo(q.sx, q.sy); ctx.stroke();
        ctx.fillStyle = hexA(d.st.color, 0.28);
        ctx.fillRect(q.sx - 1, q.sy - 1, 2, 2);
      }
    }

    const showAll = mapView.k >= 2.2;
    for (const d of drawn) {
      const st = d.st, p = d.p, r = d.r;
      const isCur = st.id === S.shipAt;
      const isSel = st.id === mapSelected;
      const isHov = mapHover && st.id === mapHover.id;
      // Out of fuel range: drawn dark and unlit, so the reachable frontier
      // visibly contracts as the tank empties. Computed inline against the
      // hoisted ship position -- Engine.canReach() re-resolves the current star
      // with an Array.find on every call, which is O(n^2) across a 149-star map.
      const inRange = isCur || (shipAt && Engine.fuelCost(shipAt, st) <= fuelLeft);
      const statusA = (st.status === "unknown" ? 0.55 : 1) * (inRange ? 1 : 0.3);
      ctx.globalAlpha = statusA * Math.max(0.4, Math.min(1, p.persp));
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fillStyle = st.color;
      ctx.shadowColor = st.color;
      ctx.shadowBlur = (st.status === "unknown" || !inRange) ? 0 : 7;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      // progression marker: how much of this system is left. Sits at r+3.5 so
      // it never collides with the selected ring (r+5) or the current-location
      // ring (r+7); a star can carry all three at once.
      const prog = Engine.starProgress(st);
      if (prog.state !== "unknown" && prog.state !== "home") {
        ctx.globalAlpha = Math.max(0.45, Math.min(1, p.persp)) * (inRange ? 1 : 0.3);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r + 3.5, 0, Math.PI * 2);
        if (prog.state === "missions") {
          ctx.strokeStyle = "#66ccff";
          ctx.lineWidth = 1.4;
        } else if (prog.state === "unsurveyed") {
          ctx.strokeStyle = "rgba(138,160,192,0.5)";
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);
        } else {              // exhausted
          ctx.strokeStyle = "#2b4068";
          ctx.lineWidth = 1;
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = 1;

        // count of waiting opportunities, upper-right of the dot
        if (prog.missions > 0) {
          ctx.font = "bold 10px Consolas, monospace";
          ctx.textAlign = "left";
          ctx.fillStyle = "#66ccff";
          ctx.fillText(String(prog.missions), p.sx + r + 4, p.sy - r - 1);
        }
        ctx.globalAlpha = 1;
      }

      if (isCur) {
        ctx.strokeStyle = "#66ccff";
        ctx.setLineDash([4, 3]);
        ctx.lineDashOffset = -(t * 0.02) % 28;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 7, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (isSel) {
        ctx.strokeStyle = "#ffd700";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 5, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1;
      } else if (isHov) {
        ctx.strokeStyle = "rgba(215,227,244,0.6)";
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 3.5, 0, Math.PI * 2); ctx.stroke();
      }

      if (isCur || isSel || isHov || st.status !== "unknown" || showAll) {
        ctx.font = (isSel ? "bold " : "") + "11px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = isSel ? "#ffd700" : isCur ? "#66ccff"
          : inRange ? "rgba(138,160,192,0.9)" : "rgba(138,160,192,0.32)";
        ctx.fillText(st.name, p.sx, p.sy - r - 6);
        if (st.status === "home") {
          ctx.fillStyle = "#ffd700";
          ctx.font = "8px 'Segoe UI', sans-serif";
          ctx.fillText("H O M E", p.sx, p.sy + r + 12);
        }
      }
    }
    UI._mapDebug = { drawn: drawn.length };
    return drawn.length;
  }

  function mapFrame(t) {
    if (!mapActive) { mapRunning = false; return; }
    if (!mapSpun) mapView.yaw += 0.0012;
    if (camTarget) {
      mapView.cx += (camTarget.x - mapView.cx) * 0.1;
      mapView.cy += (camTarget.y - mapView.cy) * 0.1;
      mapView.cz += (camTarget.z - mapView.cz) * 0.1;
      const d = Math.abs(camTarget.x - mapView.cx) + Math.abs(camTarget.y - mapView.cy) + Math.abs(camTarget.z - mapView.cz);
      if (d < 0.05) { mapView.cx = camTarget.x; mapView.cy = camTarget.y; mapView.cz = camTarget.z; camTarget = null; }
    }
    drawMap(t || 0);
    requestAnimationFrame(mapFrame);
  }

  function starAt(mx, my) {
    if (Object.keys(mapProjCache).length === 0) drawMap(0);
    let best = null, bestD = 1e9;
    for (const st of UI.S.galaxy) {
      const p = mapProjCache[st.id];
      if (!p) continue;
      const tol = Math.max(13, p.r + 5);
      const dd = Math.hypot(p.sx - mx, p.sy - my);
      if (dd <= tol && dd < bestD) { bestD = dd; best = st; }
    }
    return best;
  }

  function renderMapSide() {
    const S = UI.S;
    const side = $("#map-side");
    const cur = Engine.currentStar(S);
    const st = mapSelected ? Engine.starById(S, mapSelected) : cur;
    if (!st) { side.innerHTML = '<p class="hub-hint">Select a star.</p>'; return; }
    const isCur = st.id === S.shipAt;
    const statusLine =
      st.status === "home" ? '<span class="ok-text">HOME</span>' :
      st.status === "charted" ? '<span class="ok-text">CHARTED</span>' :
      '<span class="warn-text">UNCHARTED</span>';
    let html =
      "<h3>" + esc(st.name) + "</h3><div class=\"map-side-rows\">" +
      '<div class="ms-row"><span>Spectral class</span><b style="color:' + st.color + '">' + esc(st.spec) + "</b></div>" +
      '<div class="ms-row"><span>From Sol</span><b>' + st.dist.toFixed(1) + " ly</b></div>" +
      '<div class="ms-row"><span>Status</span>' + statusLine + "</div>";
    if (st.status !== "home") {
      html += '<div class="ms-row"><span>Frontier tier</span><b>' + roman(Engine.tierForStar(st)) + "</b></div>";
    }
    if (st.system) {
      const prog = Engine.starProgress(st);
      const stateLabel = {
        missions: '<span class="ok-text">OPPORTUNITIES WAITING</span>',
        unsurveyed: '<span class="warn-text">SURVEY INCOMPLETE</span>',
        exhausted: '<span class="db-dim">EXHAUSTED</span>',
      }[prog.state] || "";
      html += '<div class="ms-row"><span>Planets</span><b>' + prog.planets +
          " (" + prog.surveyed + " surveyed)</b></div>" +
        '<div class="ms-row"><span>Opportunities</span><b>' + prog.missions + "</b></div>" +
        (stateLabel ? '<div class="ms-row"><span>System</span>' + stateLabel + "</div>" : "");
    } else if (st.status !== "home") {
      html += '<div class="ms-row"><span>Planets</span><b class="db-dim">no data — unvisited</b></div>';
    }
    html += "</div>";
    const note = DB.STAR_NOTES[st.name];
    if (note) html += '<p class="sys-note">' + esc(note) + "</p>";
    if (isCur) {
      html += '<div class="map-side-actions"><button class="btn btn-ghost" id="ms-here">◈ Ship in system — open system view</button></div>';
    } else {
      const cost = Engine.jumpCost(cur, st);
      const burn = Engine.fuelCost(cur, st);
      const fuel = S.fuel == null ? Engine.TUNING.fuelMax : S.fuel;
      const reach = Engine.canReach(S, st);
      html += '<div class="ms-row ms-burn' + (reach ? "" : " ms-burn-over") + '"><span>Jump cost</span><b>' +
        burn.toFixed(1) + " ly · " + fuel.toFixed(0) + " left</b></div>";
      html += '<div class="map-side-actions">';
      if (reach) {
        html += '<button class="btn btn-primary" id="ms-jump">Make the Jump — +' + cost.toFixed(1) + " SD</button>" +
          '<p class="map-side-note">Injuries heal only on completed missions, not in transit.' +
          (st.status === "home" ? " Sol refills the tank." : "") + "</p>";
      } else {
        html += '<button class="btn btn-primary" id="ms-jump" disabled>Out of range</button>' +
          '<p class="map-side-note warn-text">' + (burn - fuel).toFixed(1) +
          ' ly short. Scoop a surveyed gas giant, or make for Sol to refuel.</p>';
      }
      html += "</div>";
    }
    html += '<div class="map-side-legend">Drag to rotate · wheel to zoom · click a star to inspect · ⌂ re-centers on the ship' +
      '<br>Dimmed stars are beyond your remaining fuel.' +
      '<br>Every mission lies inside the <b>50 ly survey boundary</b>. Beyond it is frontier: worlds to chart, gas to scoop, no work waiting.</div>';
    side.innerHTML = html;
    const jb = $("#ms-jump");
    if (jb && !jb.disabled) jb.onclick = () => doJump(st.id);
    const hb = $("#ms-here");
    if (hb) hb.onclick = () => { AudioFX.click(); showHub(); };
  }

  function doJump(starId) {
    if (UI.S.run) { toast("Away mission in progress.", "warn"); return; }
    const res = Engine.jumpTo(UI.S, starId);
    if (!res) return;
    AudioFX.beam();
    renderTopbar();
    mapSelected = null;
    centerOn(res.star);   // camera flies to the new system
    renderMapSide();
    if (res.refuelled) toast("⟡ Sol tanker fleet tops off the tanks — " + res.fuel.toFixed(0) + " ly aboard.", "ok");
    if (res.stranded) { endedNow(null); return; }
    if (res.first) {
      const st = res.star;
      AudioFX.debrief();
      const note = DB.STAR_NOTES[st.name];
      modal({
        title: "Arrival — " + esc(st.name),
        html:
          "<p>The " + esc(UI.S.ship) + " drops out of jump space. " +
          (st.status === "home"
            ? "Home. The old, familiar charts scroll past."
            : "For the first time in history, human instruments touch this system directly.") + "</p>" +
          (note ? '<p class="sys-note">' + esc(note) + "</p>" : "") +
          (res.scans && res.scans.length
            ? res.scans.map((sc) =>
                '<p class="sys-warn"><b>' + esc(sc.planet) + " \u2014 " + esc(sc.label) + "</b></p>" +
                '<p class="sys-scan">' + esc(sc.text) + "</p>").join("")
            : "") +
          (res.planets > 0
            ? "<p><b>" + res.planets + " planet" + (res.planets === 1 ? "" : "s") + "</b> detected. Run orbital surveys from the system view to reveal mission opportunities.</p>"
            : "<p>No planets detected in this system.</p>") +
          (st.status === "home" ? "" : '<p class="db-dim">First chart: +5 ★ · transit +' + res.cost.toFixed(1) + " SD</p>"),
        buttons: [
          { label: "Enter System", cls: "btn-primary", action: () => showHub() },
          { label: "Stay on Map" },
        ],
      });
    } else {
      toast("Jump complete — +" + res.cost.toFixed(1) + " SD · −" + res.burn.toFixed(1) +
        " ly · now in " + esc(res.star.name) + " space.");
    }
  }

  function wireMap() {
    const cv = $("#map-canvas");
    let drag = null;
    cv.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* no capture */ }
      mapSpun = true;   // stop the auto-spin on first interaction
      cv.style.cursor = "grabbing";
    });
    cv.addEventListener("pointermove", (e) => {
      const rect = cv.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      if (drag) {
        // clientX/Y deltas: movementX/Y is unreliable on some browsers (Safari)
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.x = e.clientX; drag.y = e.clientY;
        drag.moved += Math.abs(dx) + Math.abs(dy);
        mapView.yaw += dx * 0.006;
        mapView.pitch = Math.max(0.03, Math.min(1.52, mapView.pitch + dy * 0.006));
      } else {
        mapHover = starAt(mx, my);
        cv.style.cursor = mapHover ? "pointer" : "grab";
      }
    });
    cv.addEventListener("pointerup", (e) => {
      const wasClick = drag && drag.moved < 5;
      drag = null;
      cv.style.cursor = "grab";
      if (!wasClick) return;
      const rect = cv.getBoundingClientRect();
      const st = starAt(e.clientX - rect.left, e.clientY - rect.top);
      AudioFX.click();
      mapSelected = st ? st.id : null;   // empty space clears selection
      renderMapSide();
    });
    cv.addEventListener("pointerleave", () => { mapHover = null; });
    cv.addEventListener("wheel", (e) => {
      e.preventDefault();
      const f = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      mapView.k = Math.min(8, Math.max(0.35, mapView.k * f));
    }, { passive: false });
    window.addEventListener("resize", () => { if (mapActive) resizeMapCanvas(); });
    $("#map-zoom-in").onclick = () => { AudioFX.click(); mapView.k = Math.min(8, mapView.k * 1.3); };
    $("#map-zoom-out").onclick = () => { AudioFX.click(); mapView.k = Math.max(0.35, mapView.k / 1.3); };
    $("#map-reset").onclick = () => {
      AudioFX.click();
      mapView.k = MAP_K0; mapView.yaw = 0.7; mapView.pitch = 0.55;
      centerOn(Engine.currentStar(UI.S));
    };
    $("#btn-map-back").onclick = () => { AudioFX.click(); showHub(); };
  }

  function showOfficerRecord(o) {
    const sk = DB.SKILLS[o.dept];
    let rows = "";
    for (const k of DB.SKILL_KEYS) rows += skillBar(k, o.skills[k] || 0);
    const traits = o.traits.map((tid) => {
      const t = Engine.traitById(tid);
      return '<div class="rec-trait"><b>' + esc(t.name) + "</b> — " + esc(t.desc) + "</div>";
    }).join("");
    // Who they have flown with, and who they have flown with enough to matter.
    const crew = (UI.S && UI.S.crew) || [];
    const bondRows = crew
      .filter((x) => x.id !== o.id && Engine.bondLevel(o, x) > 0)
      .sort((a, b) => Engine.bondLevel(o, b) - Engine.bondLevel(o, a))
      .slice(0, 6)
      .map((x) => '<div class="rec-bond' + (Engine.bonded(o, x) ? " rec-bond-on" : "") + '">' +
        (Engine.bonded(o, x) ? "\u2b22 " : "\u00b7 ") + esc(x.name) +
        ' <span class="db-dim">' + Engine.bondLevel(o, x) + " survey" +
        (Engine.bondLevel(o, x) === 1 ? "" : "s") + " together" +
        (Engine.bonded(o, x) ? " \u2014 bonded" : "") + "</span></div>").join("");
    modal({
      title: esc(o.rank + " " + o.name),
      html:
        '<div class="rec-head">' + officerPortrait(o, 84) +
        '<div class="rec-dept" style="color:' + sk.color + '">' + sk.icon + " " + esc(sk.dept) + " Department</div></div>" +
        '<div class="rec-stats">Surveys: <b>' + o.missions + "</b> · XP: <b>" + o.xp + "</b> · Injuries sustained: <b>" + o.injuries + "</b>" +
        (o.status === "injured" ? ' · <span class="warn-text">INJURED — returns in ' + o.recovery + " mission(s)</span>" : ' · <span class="ok-text">Ready for duty</span>') +
        "</div>" +
        '<div class="rec-skills">' + rows + "</div>" +
        '<div class="rec-traits">' + traits + "</div>" +
        (bondRows ? '<div class="rec-bonds"><h4>Flown with</h4>' + bondRows + "</div>" : "") +
        (o.pending ? '<p class="warn-text">\u2605 Ready to advance \u2014 decide at the next debrief.</p>' : ""),
    });
  }

  /* ================================================================ */
  /* BRIEFING                                                          */
  /* ================================================================ */
  function showBriefing(missionId) {
    const S = UI.S;
    const m = Engine.offersAt(S).find((x) => x.id === missionId);
    if (!m) { showHub(); return; }
    UI.briefMissionId = missionId;

    const p = m.planet;
    const sensors = m.briefing.sensors.map((s) => "<li>" + esc(s) + "</li>").join("");
    const adv = m.briefing.advisory;

    $("#briefing-wrap").innerHTML =
      '<div class="brief-side">' +
      planetOrb(p, 170) +
      '<h2 class="brief-planet-name">' + esc(p.name) + "</h2>" +
      '<div class="brief-star">' + esc(p.star) + " system</div>" +
      '<table class="vitals">' +
      "<tr><td>Classification</td><td>" + esc(p.clsLabel) + "</td></tr>" +
      "<tr><td>Gravity</td><td>" + p.grav + " g</td></tr>" +
      "<tr><td>Atmosphere</td><td>" + esc(p.atmo) + "</td></tr>" +
      "<tr><td>Surface temp</td><td>" + p.temp + " °C</td></tr>" +
      "<tr><td>Rotation</td><td>" + p.dayLen + " h</td></tr>" +
      "</table>" +
      '<div class="brief-tier">Survey Tier ' + roman(m.tier) + "</div>" +
      "</div>" +
      '<div class="brief-main">' +
      '<div class="brief-kicker">UESC SURVEY ORDER · SD ' + S.stardate.toFixed(1) + "</div>" +
      "<h1>" + esc(m.name) + "</h1>" +
      // Mood art. No data-fallback on purpose: uiArtFallback() then hides the
      // element outright rather than swapping in a placeholder, so missions
      // without an image yet look exactly as they did before.
      (m.artwork && m.artwork.briefing && m.artwork.briefing.file
        ? '<img class="brief-art" src="' + esc(m.artwork.briefing.file) + '" alt="' +
          esc(m.name) + '" onerror="uiArtFallback(this)">'
        : "") +
      m.briefing.paras.map((t) => '<p class="brief-para">' + esc(t) + "</p>").join("") +
      '<div class="brief-sensors"><h3>◈ Sensor Summary</h3><ul>' + sensors + "</ul></div>" +
      '<div class="brief-advisory"><h3>☞ XO Advisory</h3>' +
      "<p>Commander recommends: " + skillChip(adv.primary) + " " + skillChip(adv.secondary) + "</p>" +
      '<p class="advisory-note">The unknowns below are exactly that — a well-rounded team covers what the sensors cannot.</p></div>' +
      '<div class="brief-actions">' +
      '<button class="btn btn-primary" id="btn-assemble">Assemble Away Team</button>' +
      '<button class="btn btn-ghost" id="btn-brief-back">Return to Command</button>' +
      "</div></div>";

    $("#btn-assemble").onclick = () => { AudioFX.select(); showTeam(missionId); };
    $("#btn-brief-back").onclick = () => { AudioFX.click(); showHub(); };
    showScreen("briefing");
  }

  /* ================================================================ */
  /* TEAM SELECT                                                       */
  /* ================================================================ */
  function showTeam(missionId) {
    const S = UI.S;
    const m = Engine.offersAt(S).find((x) => x.id === missionId);
    if (!m) { showHub(); return; }
    UI.briefMissionId = missionId;
    UI.selected = new Set();
    $("#team-title").textContent = "Away Team — " + m.name;
    const adv = m.briefing.advisory;
    $("#team-advisory").innerHTML =
      "XO advisory: " + skillChip(adv.primary) + " " + skillChip(adv.secondary) +
      ' <span class="team-note-inline">— select 1 to ' + Engine.MAX_TEAM + " officers. Larger teams add support, but every officer sent is an officer at risk.</span>";

    renderTeamRoster();
    renderTeamPanel();
    $("#btn-team-back").onclick = () => { AudioFX.click(); showBriefing(missionId); };
    $("#btn-launch").onclick = () => launchMission();
    showScreen("team");
  }

  function renderTeamRoster() {
    const S = UI.S;
    const el = $("#team-roster");
    el.innerHTML = "";
    // ready first, then injured
    const sorted = S.crew.slice().sort((a, b) => {
      if ((a.status === "ready") !== (b.status === "ready")) return a.status === "ready" ? -1 : 1;
      return (b.skills[b.dept] || 0) - (a.skills[a.dept] || 0);
    });
    sorted.forEach((o) => {
      const wrap = document.createElement("div");
      wrap.innerHTML = officerCard(o, { selectable: o.status === "ready", selected: UI.selected.has(o.id) });
      const card = wrap.firstChild;
      if (o.status === "ready") {
        card.onclick = () => {
          AudioFX.click();
          if (UI.selected.has(o.id)) UI.selected.delete(o.id);
          else if (UI.selected.size < Engine.MAX_TEAM) UI.selected.add(o.id);
          else { toast("Away team is limited to " + Engine.MAX_TEAM + " officers.", "warn"); return; }
          renderTeamRoster();
          renderTeamPanel();
        };
      }
      el.appendChild(card);
    });
  }

  function renderTeamPanel() {
    const S = UI.S;
    const members = Array.from(UI.selected).map((id) => Engine.memberById(S, id)).filter(Boolean);
    $("#team-slots").textContent = members.length + " / " + Engine.MAX_TEAM;

    const memEl = $("#team-members");
    if (members.length === 0) {
      memEl.innerHTML = '<div class="team-empty">No officers selected.</div>';
    } else {
      memEl.innerHTML = members.map((o) => {
        const sk = DB.SKILLS[o.dept];
        return '<div class="team-member" style="--c:' + sk.color + '"><b>' + esc(o.name) + "</b><span>" + esc(sk.dept) + "</span></div>";
      }).join("");
    }

    const skillsEl = $("#team-skills");
    skillsEl.innerHTML = DB.SKILL_KEYS.map((k) => {
      const t = Engine.teamSkill(members, k, []);
      const cls = t.total === 0 ? " zero" : "";
      return '<div class="ts-row' + cls + '">' +
        '<span class="ts-key" style="color:' + DB.SKILLS[k].color + '">' + DB.SKILLS[k].name + "</span>" +
        '<span class="ts-bar"><i style="width:' + Math.min(100, (t.total / 9) * 100) + "%;background:" + DB.SKILLS[k].color + '"></i></span>' +
        '<span class="ts-val">' + t.total + "</span></div>";
    }).join("");

    $("#btn-launch").disabled = members.length === 0;
  }

  /* ================================================================ */
  /* MISSION RUN                                                       */
  /* ================================================================ */
  function launchMission() {
    const S = UI.S;
    if (UI.selected.size === 0) return;
    const run = Engine.startMission(S, UI.briefMissionId, Array.from(UI.selected));
    if (!run) { toast("Mission unavailable.", "warn"); showHub(); return; }
    AudioFX.beam();
    UI.selected = new Set();
    showMission();
  }

  function showMission() {
    renderTopbar();
    showScreen("mission");
    renderMissionSide();
    renderEvent();
  }

  function renderMissionSide() {
    const run = UI.S.run;
    if (!run) return;
    const m = run.mission;
    $("#mission-planet").innerHTML =
      '<div class="mp-head">' + planetOrb(m.planet, 56) +
      "<div><b>" + esc(m.name) + "</b><br><span class=\"mp-sub\">" + esc(m.planet.name) + " · Tier " + roman(m.tier) + "</span></div></div>";

    const teamEl = $("#mission-team");
    teamEl.innerHTML = "<h3>Away Team</h3>" + run.team.map((id) => {
      const o = Engine.memberById(UI.S, id);
      if (!o) return "";
      const sk = DB.SKILLS[o.dept];
      const hurt = run.hurt[id];
      const cls = hurt ? "mt-member hurt" : "mt-member";
      const badge = hurt ? '<span class="mt-badge">' + (hurt === "severe" ? "CRITICAL" : "WOUNDED") + "</span>" : "";
      return '<div class="' + cls + '" style="--c:' + sk.color + '"><span class="mt-name">' + esc(o.name) + "</span>" + badge + "</div>";
    }).join("");

    const logEl = $("#mission-log");
    logEl.innerHTML = run.recap.map((r) => {
      if (r.result === "story") return '<div class="log-entry log-story">◦ ' + esc(r.title) + "</div>";
      const icon = r.crit ? "★" : r.success ? "✓" : r.fumble ? "✖" : "✗";
      const cls = r.success ? "log-ok" : "log-bad";
      return '<div class="log-entry ' + cls + '">' + icon + " " + esc(r.title) + "</div>";
    }).join("") || '<div class="log-entry log-story">Touchdown confirmed. Survey begins.</div>';
    logEl.scrollTop = logEl.scrollHeight;
  }

  function renderEvent() {
    const run = UI.S.run;
    if (!run) { showHub(); return; }
    const node = Engine.currentNode(run);
    const card = $("#event-card");
    UI.busy = false;

    if (!node) { card.innerHTML = "<p>…</p>"; return; }

    if (node.type === "story") {
      card.className = "event-card ev-story";
      card.innerHTML =
        '<div class="ev-kind">◈ SURFACE LOG</div>' +
        "<h2>" + esc(node.title) + "</h2>" +
        '<p class="ev-text">' + esc(node.text) + "</p>" +
        '<div class="ev-actions"><button class="btn btn-primary" id="ev-go">Continue</button></div>';
      $("#ev-go").onclick = () => {
        AudioFX.click();
        Engine.advanceStory(UI.S, run);
        renderMissionSide();
        renderEvent();
      };
    }

    else if (node.type === "check") {
      card.className = "event-card ev-check" + (node.comp ? " ev-comp" : "");
      const members = Engine.activeMembers(UI.S, run);
      const t = Engine.teamSkill(members, node.skill, node.tags.concat(node.comp ? ["complication"] : []));
      const lead = t.contribs.length ? t.contribs[0] : null;
      card.innerHTML =
        '<div class="ev-kind">' + (node.comp ? "⚠ COMPLICATION" : "⚑ CHALLENGE") + "</div>" +
        "<h2>" + esc(node.title) + "</h2>" +
        '<p class="ev-text">' + esc(node.text) + "</p>" +
        '<div class="ev-check-info">' +
        skillChip(node.skill) +
        '<span class="ev-band band-' + Engine.dcBand(node.dc).toLowerCase() + '">' + Engine.dcBand(node.dc) + "</span>" +
        '<span class="ev-team">Team ' + DB.SKILLS[node.skill].name + ": <b>" + t.total + "</b>" +
        (lead && lead.eff > 0 ? ' <span class="ev-lead">(led by ' + esc(lead.name) + (lead.trait > 0 ? ", trait +" + lead.trait : "") + ")</span>" : "") +
        "</span></div>" +
        teamStrip(run, node.skill, node.tags.concat(node.comp ? ["complication"] : []), null,
          "Send who? \u2014 " + esc(DB.SKILLS[node.skill].name)) +
        '<div class="roll-area hidden"></div>';
      wireTeamStrip((actorId) => doResolve(null, actorId));
    }

    else if (node.type === "choice") {
      card.className = "event-card ev-choice";
      const members = Engine.activeMembers(UI.S, run);
      let opts = "";
      node.options.forEach((o, i) => {
        const t = Engine.teamSkill(members, o.skill, o.tags);
        opts +=
          '<button class="choice-btn" data-i="' + i + '">' +
          '<span class="choice-top"><b>' + esc(o.label) + "</b>" + skillChip(o.skill) + "</span>" +
          '<span class="choice-desc">' + esc(o.desc) + "</span>" +
          '<span class="choice-meta"><span class="ev-band band-' + Engine.dcBand(o.dc).toLowerCase() + '">' + Engine.dcBand(o.dc) + "</span>" +
          "<span>Team " + esc(DB.SKILLS[o.skill].name) + ": <b>" + t.total + "</b></span>" +
          (o.deadly ? '<span class="deadly" title="A critical failure here could be catastrophic">☠ high stakes</span>' : "") +
          "</span></button>";
      });
      card.innerHTML =
        '<div class="ev-kind">⧉ DECISION</div>' +
        "<h2>" + esc(node.title) + "</h2>" +
        '<p class="ev-text">' + esc(node.text) + "</p>" +
        '<div class="ev-choices">' + opts + "</div>" +
        '<div class="roll-area hidden"></div>';
      $$("#event-card .choice-btn").forEach((b) => {
        b.onclick = () => {
          // Two steps, because which skill is needed is not known until the
          // approach is chosen. Replace the options with the strip for it.
          const i = parseInt(b.dataset.i, 10);
          const opt = node.options[i];
          AudioFX.click();
          const holder = card.querySelector(".ev-choices");
          holder.innerHTML =
            '<div class="ts-chosen"><b>' + esc(opt.label) + "</b>" + skillChip(opt.skill) +
            '<button class="btn btn-ghost ts-back" id="ts-back">\u2190 Change approach</button></div>' +
            teamStrip(run, opt.skill, opt.tags, null, "Send who? \u2014 " + esc(DB.SKILLS[opt.skill].name));
          $("#ts-back").onclick = () => { AudioFX.click(); renderEvent(); };
          wireTeamStrip((actorId) => doResolve(i, actorId));
        };
      });
    }

    else if (node.type === "end") {
      card.className = "event-card ev-end";
      const col = DB.OUTCOME_COLORS[node.rating] || "#fff";
      card.innerHTML =
        '<div class="ev-kind">◆ MISSION COMPLETE</div>' +
        '<div class="ev-rating" style="color:' + col + '">' + esc(node.rating) + "</div>" +
        "<h2>" + esc(node.title) + "</h2>" +
        '<p class="ev-text">' + esc(node.text) + "</p>" +
        (node.fx && fxSummary(node.fx) ? '<div class="ev-fx">' + fxSummary(node.fx) + "</div>" : "") +
        '<div class="ev-actions"><button class="btn btn-primary" id="ev-finish">Return to ' + esc(UI.S.ship) + "</button></div>";
      $("#ev-finish").onclick = () => {
        AudioFX.debrief();
        const debrief = Engine.finishMission(UI.S);
        renderTopbar();
        showDebrief(debrief);
      };
    }
  }

  function doResolve(optionIdx, actorId) {
    if (UI.busy) return;
    UI.busy = true;
    const run = UI.S.run;
    const result = Engine.resolveCheck(UI.S, run, optionIdx, actorId);
    if (!result) { UI.busy = false; return; }

    // hide actions, show roll
    const card = $("#event-card");
    const actions = card.querySelector(".ev-actions");
    const choices = card.querySelector(".ev-choices");
    const strip = card.querySelector(".team-strip");
    if (strip) strip.style.display = "none";
    if (actions) actions.style.display = "none";
    if (choices) choices.style.display = "none";
    const area = card.querySelector(".roll-area");
    area.classList.remove("hidden");
    area.innerHTML =
      '<div class="die-wrap"><div class="die" id="die">?</div></div>' +
      '<div class="roll-lines"></div>' +
      '<div class="roll-outcome hidden"></div>';

    const die = $("#die");
    let ticks = 0;
    const iv = setInterval(() => {
      die.textContent = String(1 + Math.floor(Math.random() * 6));
      if (ticks++ % 2 === 0) AudioFX.rollTick();
    }, 70);

    setTimeout(() => {
      clearInterval(iv);
      die.textContent = String(result.roll);
      die.classList.add(result.crit ? "crit" : result.fumble ? "fumble" : result.success ? "ok" : "bad");

      const sk = DB.SKILLS[result.skill];
      const lines = card.querySelector(".roll-lines");
      // Name the officer who made the attempt. teamSkill() has always known
      // this; until now the roll was anonymous, which is why the crew never
      // felt like people.
      const leadOff = result.lead ? Engine.memberById(UI.S, result.lead.id) : null;
      const leadHtml = leadOff
        ? '<div class="rl rl-lead">' + officerPortrait(leadOff, 34) +
          '<div><b>' + esc(leadOff.rank + " " + leadOff.name) + "</b>" +
          '<div class="rl-lead-sub">takes it · ' + esc(sk.name) + " " + result.lead.eff +
          (result.support ? " +" + result.support + " support" : "") +
          (result.bondBonus ? ' <span class="bond-text">+' + result.bondBonus + " bond</span>" : "") +
          "</div></div></div>"
        : "";
      let html = leadHtml +
        '<div class="rl"><span style="color:' + sk.color + '">' + sk.icon + " " + esc(sk.name) + "</span>" +
        " team " + result.best + (result.support ? " + " + result.support + " support" : "") + "</div>" +
        '<div class="rl">d6 → <b>' + result.roll + "</b>" +
        (result.luckyUsed ? ' <span class="lucky">☘ Lucky reroll!</span>' : "") +
        (result.crit ? ' <span class="crit-text">CRITICAL!</span>' : "") +
        (result.fumble ? ' <span class="fumble-text">FUMBLE!</span>' : "") + "</div>" +
        '<div class="rl">Total <b>' + result.total + "</b> vs difficulty <b>" + result.dc + "</b> (" + result.band + ")</div>";
      lines.innerHTML = html;

      // A crit or a fumble is the moment worth reacting to.
      if (leadOff && (result.crit || result.fumble)) {
        lines.innerHTML += barkHtml(leadOff, result.crit ? "crit" : "fumble", result.nodeTitle);
      }

      const out = card.querySelector(".roll-outcome");
      const fxBits = fxSummary(result.fx);
      let outHtml =
        '<div class="out-banner ' + (result.success ? "out-ok" : "out-bad") + '">' +
        (result.disaster ? "☠ CATASTROPHE" : result.crit ? "★ CRITICAL SUCCESS" : result.success ? "✓ SUCCESS" : "✗ FAILURE") +
        "</div>" +
        '<p class="ev-text">' + esc(result.branchText) + "</p>" +
        (fxBits ? '<div class="ev-fx">' + fxBits + "</div>" : "") +
        (result.injury ? '<div class="ev-injury">✚ <b>' + esc(result.injury.name) + "</b> " + (result.injury.severe ? "is critically injured!" : "is injured!") + "</div>" : "");

      outHtml += '<div class="ev-actions"><button class="btn btn-primary" id="ev-next">Continue</button></div>';
      out.innerHTML = outHtml;
      out.classList.remove("hidden");

      if (result.success) { if (result.crit) AudioFX.crit(); else AudioFX.success(); }
      else AudioFX.fail();
      if (result.injury) setTimeout(() => AudioFX.alert(), 350);

      renderMissionSide();
      UI.busy = false;
      $("#ev-next").onclick = () => {
        AudioFX.click();
        renderEvent();
      };
    }, 700);
  }

  /* ================================================================ */
  /* DEBRIEF                                                           */
  /* ================================================================ */
  function showDebrief(d) {
    renderTopbar();
    const col = DB.OUTCOME_COLORS[d.rating] || "#fff";
    const recap = d.recap.map((r) => {
      if (r.result === "story") return '<div class="db-recap-row db-story"><span>◦</span>' + esc(r.title) + "</div>";
      const icon = r.crit ? "★" : r.success ? "✓" : "✗";
      const cls = r.success ? "db-ok" : "db-bad";
      const detail = typeof r.roll === "number"
        ? ' <span class="db-dim">(' + esc(DB.SKILLS[r.skill].name) + " " + r.total + " vs " + r.dc + ")</span>" : "";
      return '<div class="db-recap-row ' + cls + '"><span>' + icon + "</span>" + esc(r.title) + detail + "</div>";
    }).join("");

    const xp = d.xpEvents.map((e) =>
      '<div class="db-xp-row">' + esc(e.name) + ' <span class="db-dim">+' + e.gain + " XP</span>" +
      (e.pending ? ' <span class="db-level">▲ READY TO ADVANCE</span>' : "") + "</div>"
    ).join("");

    const inj = d.injuredNames.length
      ? d.injuredNames.map((i) =>
        '<div class="db-inj-row">✚ ' + esc(i.name) + ' <span class="db-dim">— ' + (i.severe ? "critical, " : "") + "out for " + i.recovery + " mission" + (i.recovery === 1 ? "" : "s") + "</span></div>"
      ).join("")
      : '<div class="db-dim">No injuries sustained.</div>';

    const goodEnding = d.rating === "Outstanding" || d.rating === "Success";
    const art = d.artwork ? (goodEnding ? d.artwork.success : d.artwork.failure) : null;
    const artHtml = art && art.file
      ? '<img class="db-art" src="' + esc(art.file) + '" alt="' + esc(d.missionName + " — " + d.rating) + '"' +
        (art.prompt ? ' title="' + esc(art.prompt) + '"' : "") +
        ' data-fallback="img/missions/_' + (goodEnding ? "success" : "failure") + '.svg" onerror="uiArtFallback(this)">'
      : "";

    $("#debrief-wrap").innerHTML =
      '<div class="db-banner" style="--rc:' + col + '"><div class="db-rating">' + esc(d.rating) + "</div>" +
      '<div class="db-mission">' + esc(d.missionName) + " — " + esc(d.planet.name) + "</div>" +
      (d.tier ? '<div class="db-tier">Tier ' + roman(d.tier) + " frontier · rewards ×" + d.mult + "</div>" : "") + "</div>" +
      artHtml +
      '<p class="db-text">' + esc(d.endText) + "</p>" +
      '<div class="db-grid">' +
      '<div class="db-box"><h3>Survey Yield</h3>' +
      '<div class="db-yield">★ ' + d.score + " score</div>" +
      '<div class="db-yield">▤ ' + d.data + " data" + (d.scholarBonus ? ' <span class="db-dim">(+' + d.scholarBonus + " scholar)</span>" : "") + "</div>" +
      '<div class="db-yield">◆ ' + d.art + " artifacts</div></div>" +
      '<div class="db-box"><h3>Crew</h3>' + xp + '<div class="db-sep"></div>' + inj + "</div>" +
      "</div>" +
      '<div class="db-box"><h3>Mission Timeline</h3>' + recap + "</div>" +
      '<div class="db-actions"><button class="btn btn-primary" id="btn-db-return">Return to Command</button></div>';

    $("#btn-db-return").onclick = () => {
      AudioFX.click();
      // Anyone who crossed a threshold is waiting on a decision. Ask before
      // going back to command, one officer at a time.
      if (Engine.pendingLevels(UI.S).length) { runAdvancement(); return; }
      if (d.newOfficer) {
        toast("⟡ New officer reporting: <b>" + esc(d.newOfficer.rank + " " + d.newOfficer.name) + "</b> (" + esc(DB.SKILLS[d.newOfficer.dept].dept) + ")", "ok");
      }
      showHub();
    };
    showScreen("debrief");
    if (d.newOfficer) setTimeout(() => AudioFX.levelup(), 500);
  }

  /* ================================================================ */
  /* HELP                                                              */
  /* ================================================================ */
  /* ---------------------------------------------------------------- */
  /* Survey Record                                                     */
  /* ---------------------------------------------------------------- */
  let recSel = [];   // up to two finding keys, selected for linking

  function showRecord() {
    recSel = [];
    showScreen("record");
    renderRecord();
  }

  function renderRecord() {
    const S = UI.S;
    if (!S) return;
    const prog = Engine.threadProgress(S);
    const findings = Engine.findingsFor(S);
    const rec = S.record || [];

    $("#record-hint").textContent =
      rec.length === 0
        ? "Nothing logged yet. Complete a mission and its findings will appear here."
        : "Every mission you have flown, and what it left you holding. Hand-authored missions contribute findings; procedural ones are logged but carry none.";

    /* --- threads --- */
    $("#record-threads").innerHTML = prog.map((t) => {
      if (!t.discovered) {
        return '<div class="rec-thread rec-thread-unknown">' +
          '<h3>Unidentified pattern</h3>' +
          '<p class="rec-thread-hint">' + t.found + " related finding" + (t.found === 1 ? "" : "s") +
          " in the record. Link two of them to name it.</p></div>";
      }
      return '<div class="rec-thread">' +
        "<h3>" + esc(t.name) + "</h3>" +
        '<p class="rec-thread-hint">' + esc(t.hint) + "</p>" +
        '<p class="rec-thread-meta">' + t.found + "/" + t.total + " findings \u00b7 " +
          t.links + " connection" + (t.links === 1 ? "" : "s") + " filed</p>" +
        t.reveals.map((r) => '<p class="rec-reveal">' + esc(r) + "</p>").join("") +
        "</div>";
    }).join("") || '<p class="hub-hint">No findings recorded yet.</p>';

    /* --- findings --- */
    $("#record-findings").innerHTML = findings.length
      ? findings.map((f) => {
          const on = recSel.indexOf(f.key) >= 0;
          return '<button class="rec-finding' + (on ? " sel" : "") + '" data-key="' + esc(f.key) + '">' +
            '<span class="rec-finding-src">' + esc(missionTitle(f.mission)) + "</span>" +
            "<span>" + esc(f.text) + "</span></button>";
        }).join("")
      : '<p class="hub-hint">No findings yet. Authored missions leave evidence behind \u2014 fly some.</p>';

    $$("#record-findings .rec-finding").forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.key;
        const i = recSel.indexOf(k);
        if (i >= 0) recSel.splice(i, 1);
        else { recSel.push(k); if (recSel.length > 2) recSel.shift(); }
        AudioFX.click();
        renderRecord();
      };
    });

    const ready = recSel.length === 2;
    $("#record-selection").textContent = ready
      ? "Two findings selected. Filing costs " + Engine.LINK_COST + " research data."
      : (recSel.length === 1 ? "One selected. Choose a second." : "Nothing selected.");
    const btn = $("#btn-file-link");
    btn.disabled = !ready || (S.data || 0) < Engine.LINK_COST;

    /* --- mission log --- */
    $("#record-count").textContent = rec.length ? "(" + rec.length + ")" : "";
    $("#record-log").innerHTML = rec.length
      ? rec.map((e, i) => ({ e: e, i: i })).reverse().map(({ e, i }) =>
          '<div class="rec-entry rec-' + esc(String(e.rating).toLowerCase()) + '">' +
          '<div class="rec-entry-head"><b>' + esc(e.name) + "</b>" +
            '<span class="rec-entry-meta">' +
              (artFileFor(e) ? '<button class="rec-art-btn" data-rec="' + i + '">\u25a3 Visual</button>' : "") +
              '<span class="rec-entry-rating">' + esc(e.rating) + "</span></span></div>" +
          '<div class="rec-entry-sub">' + esc(e.planet) + " \u00b7 SD " + esc(e.sd) +
            (e.team && e.team.length ? " \u00b7 " + esc(e.team.join(", ")) : "") + "</div>" +
          '<div class="rec-entry-end"><b>' + esc(e.endTitle) + ".</b> " + esc(e.endText) + "</div>" +
          "</div>").join("")
      : '<p class="hub-hint">No missions flown yet.</p>';

    // must run after #record-log is populated, or the selector matches nothing
    $$("#record-log .rec-art-btn").forEach((b) => {
      b.onclick = () => {
        AudioFX.select();
        showArtOverlay((UI.S.record || [])[Number(b.dataset.rec)]);
      };
    });
  }

  /** Display name for a mission id, from the authored bundle. */
  function missionTitle(id) {
    const m = (DB.AUTHORED_MISSIONS || {})[id];
    return m ? m.name + " \u2014 " + m.planet : id;
  }

  function doFileLink() {
    const S = UI.S;
    if (!S || recSel.length !== 2) return;
    const r = Engine.fileConnection(S, recSel[0], recSel[1]);
    recSel = [];
    renderTopbar();
    if (r.ok) {
      AudioFX.success();
      toast("Connection filed \u2014 <b>" + esc(r.threadName) + "</b>", "good");
      if (r.newReveal) {
        modal({
          title: r.threadName,
          html: "<p>" + esc(r.newReveal) + "</p>",
          buttons: [{ label: "Close", cls: "btn-primary" }],
        });
      }
    } else if (r.reason === "unrelated") {
      AudioFX.fail();
      toast("These findings are not part of the same story.", "bad");
    } else if (r.reason === "duplicate") {
      toast("That connection is already on file.", "bad");
    } else if (r.reason === "cost") {
      toast("Not enough research data to file a connection.", "bad");
    }
    renderRecord();
  }

  /** Resolve a record entry to its outcome-art file, or "" if it has none. */
  function artFileFor(entry) {
    if (!entry || !entry.id) return "";              // legacy procedural entries
    const m = (DB.AUTHORED_MISSIONS || {})[entry.id];
    if (!m || !m.art) return "";
    const good = entry.rating === "Outstanding" || entry.rating === "Success";
    const a = good ? m.art.success : m.art.failure;
    return (a && a.file) || "";
  }

  function showArtOverlay(entry) {
    const file = artFileFor(entry);
    if (!file) return;
    const good = entry.rating === "Outstanding" || entry.rating === "Success";
    const col = DB.OUTCOME_COLORS[entry.rating] || "#66ccff";
    const frame = $("#art-frame");
    frame.style.setProperty("--rc", col);

    const img = $("#art-image");
    img.style.display = "";
    delete img.dataset.fbDone;
    img.dataset.fallback = "img/missions/_" + (good ? "success" : "failure") + ".svg";
    img.onerror = () => uiArtFallback(img);
    img.alt = entry.name + " \u2014 " + entry.rating;
    img.src = file;

    $("#art-plate-title").innerHTML =
      '<span class="art-kicker">Visual Record</span>' +
      '<span class="art-name">' + esc(entry.name) + "</span>" +
      '<span class="art-rating">' + esc(entry.rating) + "</span>";
    $("#art-plate-meta").innerHTML =
      '<span>' + esc(entry.planet) + "</span>" +
      '<span class="art-dim">SD ' + esc(entry.sd) +
        (entry.team && entry.team.length ? " \u00b7 " + esc(entry.team.join(", ")) : "") + "</span>";

    $("#art-overlay").classList.remove("hidden");
  }

  function closeArtOverlay() { $("#art-overlay").classList.add("hidden"); }

  function showHelp() {
    modal({
      title: "Captain's Handbook",
      html:
        "<p><b>The year is 2163.</b> The Alkaev jump drive has opened the local stellar neighbourhood, and the United Earth Survey Corps is sending its first captains to chart it. That is you.</p>" +
        "<h4>The Loop</h4>" +
        "<ol>" +
        "<li><b>Chart the stars.</b> The starmap holds ~70 real systems within 50 light years, all uncharted. Jump to a star to reveal its planets. A jump costs stardate and <b>fuel</b> — exactly the light years flown.</li>" +
        "<li><b>Survey the planets</b> from orbit. Most surveys reveal a mission opportunity — a story that was generated <i>from that planet</i>, before you pick anyone.</li>" +
        "<li><b>Read the briefing.</b> Sensor hints and the XO advisory tell you which skills the hidden event tree will demand — but complications and twists are never in the brochure.</li>" +
        "<li><b>Pick the away team</b> (1–4 officers). Team skill = <b>best officer + support</b> from the rest, plus trait bonuses.</li>" +
        "<li><b>Run the mission.</b> Events resolve as <b>d6 + team skill vs difficulty</b>. A natural 6 always succeeds (crit bonus); a natural 1 always fails. Failures cause complications — and injuries.</li>" +
        "<li><b>Debrief.</b> Survivors earn XP and rank up. Injured officers recover only as further missions are completed — never in transit, so a mauled team costs you mission slots.</li>" +
        "</ol>" +
        "<h4>Fuel and the End of the Expedition</h4>" +
        "<p>The tank holds <b>200 light years</b> and a jump burns the distance flown, so the gauge in the top bar and the ranges on the map are the same number. Stars you can no longer reach are drawn dark and cannot be jumped to.</p>" +
        "<p>Two things refill it: <b>docking at Sol</b> (a full tank) and <b>scooping a surveyed class-J gas giant</b> (45% of a tank, once per planet). Gas giants sit mostly in the outer frontier, where the jumps are longest.</p>" +
        "<p>One tank reaches perhaps 79 of the 94 missions if you route carefully — and a fraction of that if you don’t. No expedition sees the whole map. When nothing is left in range, or when you dock at Sol and file the final report, the run <b>ends and is scored</b>.</p>" +
        "<h4>The Frontier</h4>" +
        "<p>Further from Sol, the missions get harder: a star's <b>frontier tier</b> (I–V) scales with distance. Deep-space surveys pay better and bite harder — but the frontier bonus only lands on a <b>Success or Outstanding</b>. Reaching further pays nothing if you fumble it. Bring a leveled crew.</p>" +
        "<h4>Reading a Briefing</h4>" +
        "<p>Something to repair or build → <b>Engineering</b>. Something unknown to analyze → <b>Science</b>. Something that might fight back → <b>Security</b>. Something alive or toxic → <b>Medicine</b>. Someone to talk to → <b>Diplomacy</b>.</p>" +
        "<p>The XO advisory is honest but incomplete — it only reflects what the sensors could see. A balanced roster covers the surprises.</p>" +
        "<h4>Risk</h4>" +
        "<p>Options marked <span class='deadly'>☠ high stakes</span> can end in catastrophe on a fumble. If the whole team is incapacitated, the mission ends in emergency extraction. The Emergency Beam-Out button is always available — pride is not a survival strategy.</p>",
    });
  }

  /* ================================================================ */
  /* Wiring + boot                                                     */
  /* ================================================================ */
  function wire() {
    wireMap();
    $("#btn-map").onclick = () => { AudioFX.click(); showMap(); };
    $("#btn-record").onclick = () => { AudioFX.click(); showRecord(); };
    $("#btn-record-back").onclick = () => { AudioFX.click(); showHub(); };
    $("#btn-file-link").onclick = () => doFileLink();
    $("#btn-art-close").onclick = () => { AudioFX.click(); closeArtOverlay(); };
    $("#btn-open-map").onclick = () => { AudioFX.select(); showMap(); };
    $("#btn-begin").onclick = () => { AudioFX.select(); beginCampaign(); };
    $("#btn-continue").onclick = () => { AudioFX.select(); continueCampaign(); };
    $("#btn-howto").onclick = () => { AudioFX.click(); showHelp(); };
    $("#btn-help").onclick = () => { AudioFX.click(); showHelp(); };
    $("#btn-sound").onclick = () => {
      AudioFX.setEnabled(!AudioFX.isEnabled());
      if (UI.S) { UI.S.settings.sound = AudioFX.isEnabled(); save(); }
      renderTopbar();
      if (AudioFX.isEnabled()) AudioFX.click();
    };
    $("#btn-new").onclick = () => {
      AudioFX.click();
      modal({
        title: "New Campaign",
        html: "<p>Start a new career? Your current captain, crew, and all progress will be erased.</p>",
        buttons: [
          { label: "Erase and Restart", cls: "btn-danger", action: () => { Engine.clearSave(); UI.S = null; showTitle(); } },
          { label: "Cancel" },
        ],
      });
    };
    $("#btn-abandon").onclick = () => {
      if (!UI.S || !UI.S.run) return;
      AudioFX.alert();
      modal({
        title: "Emergency Beam-Out",
        html: "<p>Extract the away team immediately? The mission will be recorded as a <b>Failure</b>, with no rewards. Injuries already sustained stand.</p>",
        buttons: [
          {
            label: "Beam Them Out", cls: "btn-danger", action: () => {
              const d = Engine.abandonMission(UI.S);
              renderTopbar();
              showDebrief(d);
            },
          },
          { label: "Stay on Mission" },
        ],
      });
    };
  }

  function boot() {
    initStars();
    wire();
    // Title screen is always the entry point; it offers Continue when a save exists.
    showTitle();
  }

  /* Headless smoke test: open index.html?smoke to boot a throwaway campaign,
     render hub + starmap, exercise the map's pointer interaction (click-select,
     drag-rotate, click-empty-to-clear) with synthetic pointer events, and tag
     <body data-smoke> for --dump-dom checks.
     WARNING: clears the saved game. Dev use only. */
  function smokeTest() {
    try {
      Engine.clearSave();
      UI.S = Engine.newCampaign("Smoke Test", "UES Smoke");
      renderTopbar();
      showHub();
      showMap();
      mapSpun = true;   // freeze auto-spin so projections stay deterministic
      drawMap(0);       // one synchronous frame, independent of RAF timing
      const stars = UI._mapDebug ? UI._mapDebug.drawn : 0;
      const sideOk = !!$("#ms-here"); // Sol selected by default at boot
      const mapVisible = !$("#screen-map").classList.contains("hidden");
      const hubHidden = $("#screen-hub").classList.contains("hidden");
      const cv = $("#map-canvas");
      const canvasOk = !!cv && cv.width > 0;

      // --- interaction: synthetic pointer events through the real handlers ---
      const rect = cv.getBoundingClientRect();
      const pev = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, {
        clientX: rect.left + x, clientY: rect.top + y,
        bubbles: true, pointerId: 1, isPrimary: true, button: 0,
      }));
      const clickAt = (x, y) => { pev("pointerdown", x, y); pev("pointerup", x, y); };

      // 1. click a non-Sol star's projected position -> must select + offer jump
      const target = UI.S.galaxy.find((s) => s.id !== UI.S.shipAt && s.status !== "home");
      let clickOk = false, jumpOk = false;
      if (target && mapProjCache[target.id]) {
        const p = mapProjCache[target.id];
        clickAt(p.sx, p.sy);
        clickOk = mapSelected === target.id;
        jumpOk = !!$("#ms-jump");
      }

      // 2. drag across the canvas -> rotates the view, must NOT change selection
      const yawBefore = mapView.yaw;
      pev("pointerdown", 200, 200);
      pev("pointermove", 240, 210);
      pev("pointermove", 285, 218);
      pev("pointerup", 285, 218);
      const dragOk = mapView.yaw !== yawBefore && mapSelected === (target ? target.id : null);
      drawMap(0);   // refresh projection cache for the rotated view

      // 3. click empty space -> clears selection (side falls back to ship's star)
      let empty = null;
      for (let gy = 30; gy < rect.height - 30 && !empty; gy += 24) {
        for (let gx = 30; gx < rect.width - 30 && !empty; gx += 24) {
          let okSpot = true;
          for (const id in mapProjCache) {
            const q = mapProjCache[id];
            if (Math.hypot(q.sx - gx, q.sy - gy) < 34) { okSpot = false; break; }
          }
          if (okSpot) empty = { x: gx, y: gy };
        }
      }
      let clearOk = false;
      if (empty) {
        clickAt(empty.x, empty.y);
        clearOk = mapSelected === null && !!$("#ms-here");
      }

      // progression-marker tally, so a broken state machine fails the smoke test
      const tally = { home: 0, unknown: 0, unsurveyed: 0, missions: 0, exhausted: 0 };
      UI.S.galaxy.forEach((x) => { tally[Engine.starProgress(x).state]++; });
      const tallyOk = tally.home === 1 &&
        (tally.home + tally.unknown + tally.unsurveyed + tally.missions + tally.exhausted) === UI.S.galaxy.length;

      const ok = stars === UI.S.galaxy.length && sideOk && mapVisible && hubHidden && canvasOk &&
        clickOk && jumpOk && dragOk && clearOk && tallyOk;
      document.body.setAttribute("data-smoke",
        (ok ? "ok" : "fail") + " drawn=" + stars + "/" + UI.S.galaxy.length + " side=" + sideOk +
        " mapVisible=" + mapVisible + " hubHidden=" + hubHidden + " canvas=" + canvasOk +
        " click=" + clickOk + " jumpBtn=" + jumpOk + " drag=" + dragOk + " clear=" + clearOk +
        " states=" + [tally.home, tally.unknown, tally.unsurveyed, tally.missions, tally.exhausted].join("/"));

      // optional end states for screenshot-based inspection:
      //   ?smoke&sel     -> leave the target star selected (route line + jump button)
      //   ?smoke&jump    -> actually jump to it (arrival modal + camera flight)
      //   ?smoke&hub     -> just the hub screen (no jump, no modal)
      //   ?smoke&sys     -> jump, then open the system hub (fixed planets visible)
      //   ?smoke&mission -> jump, survey the authored planet, run the mission via
      //                     the engine, and land on the debrief screen (outcome art)
      if (target && location.search.indexOf("sel") >= 0) {
        mapSelected = target.id;
        renderMapSide();
        drawMap(0);
      }
      if (target && location.search.indexOf("jump") >= 0) {
        mapSelected = target.id;
        renderMapSide();
        doJump(target.id);
      }
      if (location.search.indexOf("hub") >= 0) {
        showHub();
      }
      if (target && location.search.indexOf("sys") >= 0) {
        mapSelected = target.id;
        renderMapSide();
        doJump(target.id);
        closeModal();
        showHub();
      }
      // ?smoke&record -> seed a record, open the Survey Record, and file one
      //                   correct and one incorrect connection through the UI.
      if (location.search.indexOf("record") >= 0) {
        const seed = ["proxima-the-quarry", "lalande-the-slow-bell",
                      "61cygni-long-night-watch", "barnard-first-ark"];
        UI.S.data = 20;
        seed.forEach((id) => UI.S.record.push({
          id: id, key: "authored", name: (DB.AUTHORED_MISSIONS[id] || {}).name || id,
          star: "?", planet: "?", tier: 1, rating: "Success",
          endTitle: "Recorded", endText: "Seeded for the smoke test.",
          sd: UI.S.stardate, team: ["A. Test"],
        }));
        showRecord();
        const cards = $$("#record-findings .rec-finding");
        const byKey = (k) => cards.find((c) => c.dataset.key === k);
        let filed = 0, rejected = 0, revealed = 0;
        const dataStart = UI.S.data;

        const good = Engine.fileConnection(UI.S, "same-hands|proxima-the-quarry", "same-hands|lalande-the-slow-bell");
        if (good.ok) filed++;
        const bad = Engine.fileConnection(UI.S, "same-hands|proxima-the-quarry", "before-the-drive|barnard-first-ark");
        if (!bad.ok && bad.reason === "unrelated") rejected++;
        const rev = Engine.fileConnection(UI.S, "before-the-drive|61cygni-long-night-watch", "before-the-drive|barnard-first-ark");
        if (rev.ok && rev.newReveal) revealed++;
        renderRecord();
        renderTopbar();

        // outcome-art overlay: opened below, once the image has actually decoded
        let artOpen = 0, artW = 0, artClosed = 0, artColor = "";

        const recVisible = !$("#screen-record").classList.contains("hidden");
        const threadsRendered = $$("#record-threads .rec-thread").length;
        const namedThreads = $$("#record-threads .rec-thread:not(.rec-thread-unknown)").length;
        const revealsShown = $$("#record-threads .rec-reveal").length;
        const entries = $$("#record-log .rec-entry").length;
        const spent = dataStart - UI.S.data;
        const writeRec = () => {
          const okRec = recVisible && cards.length === 4 && threadsRendered === 3 &&
            namedThreads === 2 && filed === 1 && rejected === 1 && revealed === 1 &&
            revealsShown >= 1 && entries === 4 && spent === 3 && !!byKey("same-hands|proxima-the-quarry") &&
            artOpen === 1 && artW > 0 && artClosed === 1 && !!artColor;
          document.body.setAttribute("data-smoke-record",
            (okRec ? "ok" : "fail") + " cards=" + cards.length + " threads=" + threadsRendered +
            " named=" + namedThreads + " filed=" + filed + " rejected=" + rejected +
            " reveals=" + revealsShown + " entries=" + entries + " dataSpent=" + spent +
            " artOpen=" + artOpen + " artW=" + artW + " artClosed=" + artClosed +
            " rc=" + (artColor.trim() || "none"));
        };

        // Open the overlay and wait for the image to decode before measuring:
        // naturalWidth is 0 in the same tick that src is assigned.
        const artBtn = $$("#record-log .rec-art-btn")[0];
        if (!artBtn) { writeRec(); return; }
        artBtn.click();
        artOpen = $("#art-overlay").classList.contains("hidden") ? 0 : 1;
        artColor = $("#art-frame").style.getPropertyValue("--rc") || "";
        const im = $("#art-image");
        // ?smoke&record&artopen leaves the overlay on screen for --screenshot
        const leaveOpen = location.search.indexOf("artopen") >= 0;
        const measure = () => {
          artW = im.naturalWidth || 0;
          if (!leaveOpen) closeArtOverlay();
          artClosed = leaveOpen ? 1 : ($("#art-overlay").classList.contains("hidden") ? 1 : 0);
          writeRec();
        };
        if (im.complete && im.naturalWidth) measure();
        else { im.addEventListener("load", measure, { once: true });
               im.addEventListener("error", measure, { once: true }); }
      }

      // ?smoke&brief -> open a briefing and report whether the mood art rendered
      //                 or hid. With no briefing.webp on disk yet the expected
      //                 result is art=hidden with no layout gap.
      if (location.search.indexOf("brief") >= 0) {
        const bs = UI.S.galaxy.find((x) => x.name === "Proxima Centauri");
        Engine.jumpTo(UI.S, bs.id);
        closeModal();
        const bp = Engine.currentStar(UI.S).system.planets.find((p) => p.authored);
        Engine.surveyPlanet(UI.S, bp.id);
        const offer = Engine.offersAt(UI.S)[0];
        showBriefing(offer.id);
        const img = $("#briefing-wrap .brief-art");
        const finish = () => {
          const shown = !!img && img.naturalWidth > 0 && img.style.display !== "none";
          document.body.setAttribute("data-smoke-brief",
            "ok present=" + (img ? 1 : 0) +
            " art=" + (shown ? "shown" : "hidden") +
            " w=" + (img ? img.naturalWidth : 0) +
            " src=" + (img ? img.getAttribute("src").split("/").slice(-2).join("/") : "none"));
        };
        if (!img) finish();
        else if (img.complete) finish();
        else { img.addEventListener("load", finish, { once: true });
               img.addEventListener("error", () => setTimeout(finish, 50), { once: true }); }
      }

      // ?smoke&marks -> seed one system of each progression state and leave the
      //                 starmap on screen, so --screenshot shows all four markers.
      if (location.search.indexOf("marks") >= 0) {
        const byName = (n) => UI.S.galaxy.find((x) => x.name === n);
        // exhausted: survey everything, fly every mission
        const ex = byName("Barnard's Star");
        Engine.jumpTo(UI.S, ex.id);
        Engine.currentStar(UI.S).system.planets.forEach((p) => Engine.surveyPlanet(UI.S, p.id));
        let g = 0;
        while (Engine.starProgress(ex).missions > 0 && g++ < 6) {
          const pl = ex.system.planets.find((x) => x.missions.length);
          const team = UI.S.crew.filter((o) => o.status === "ready").slice(0, 4).map((o) => o.id);
          Engine.startMission(UI.S, pl.missions[0].id, team);
          let g2 = 0;
          while (UI.S.run && !UI.S.run.done && g2++ < 80) {
            const n = Engine.currentNode(UI.S.run);
            if (!n) break;
            if (n.type === "story") Engine.advanceStory(UI.S, UI.S.run);
            else Engine.resolveCheck(UI.S, UI.S.run, 0);
          }
          if (UI.S.run) Engine.finishMission(UI.S);
        }
        // missions waiting: survey only
        const mw = byName("Tau Ceti");
        Engine.jumpTo(UI.S, mw.id);
        Engine.currentStar(UI.S).system.planets.forEach((p) => Engine.surveyPlanet(UI.S, p.id));
        // unsurveyed: jump and leave
        Engine.jumpTo(UI.S, byName("Sirius").id);
        closeModal();
        showMap();
        mapSpun = true;
        mapView.k = 3.4;
        drawMap(0);
        const tl = { home: 0, unknown: 0, unsurveyed: 0, missions: 0, exhausted: 0 };
        UI.S.galaxy.forEach((x) => { tl[Engine.starProgress(x).state]++; });
        document.body.setAttribute("data-smoke-marks",
          ((tl.exhausted >= 1 && tl.missions >= 1 && tl.unsurveyed >= 1) ? "ok" : "fail") +
          " home=" + tl.home + " unknown=" + tl.unknown + " unsurveyed=" + tl.unsurveyed +
          " missions=" + tl.missions + " exhausted=" + tl.exhausted);
      }

      // ?smoke&civ -> jump to Gliese 86, show the arrival scan warning, then
      //               survey the hostile world and leave the report on screen.
      if (location.search.indexOf("civ") >= 0) {
        const g86 = UI.S.galaxy.find((x) => x.name === "Gliese 86");
        UI.S.data = 120; UI.S.art = 12;
        const jr = Engine.jumpTo(UI.S, g86.id);
        const scans = jr.scans.length;
        closeModal();
        const pl = Engine.currentStar(UI.S).system.planets.find((p) => p.civ === "hostile-advanced");
        const d0 = UI.S.data, a0 = UI.S.art;
        const sr = Engine.surveyPlanet(UI.S, pl.id);
        renderTopbar();
        showHub();
        const dmg = sr.damage;
        // Survey yield is tier-scaled, so read what the call actually paid
        // rather than assuming the old flat +1.
        const ok = scans >= 1 && !!sr.civ && !!dmg &&
          UI.S.data === d0 + sr.yield.data - dmg.data && UI.S.art === a0 - dmg.art;
        document.body.setAttribute("data-smoke-civ",
          (ok ? "ok" : "fail") + " scans=" + scans + " civ=" + (sr.civ ? sr.civ.key : "none") +
          " yield=" + sr.yield.data + "@T" + sr.yield.tier +
          " dSD=" + dmg.sd + " dData=" + dmg.data + " dArt=" + dmg.art +
          " data=" + d0 + "->" + UI.S.data + " art=" + a0 + "->" + UI.S.art);
        if (location.search.indexOf("civshow") >= 0) {
          modal({ title: sr.planet.name,
            html: '<p class="brief-kicker">' + esc(sr.civ.label) + "</p><p>" + esc(sr.civ.survey) +
              '</p><p class="sys-warn">Ship damage — +' + dmg.sd + " stardate · " +
              dmg.data + " data · " + dmg.art + " artifacts lost</p>",
            buttons: [{ label: "Log It", cls: "btn-primary" }] });
        }
      }

      // ?smoke&fuel -> exercise the whole expedition limit: burn the tank on a
      //                real jump, scoop a gas giant, prove an out-of-range jump
      //                is refused by both the button and doJump(), then strand
      //                the ship and land on the report screen.
      if (location.search.indexOf("fuel") >= 0) {
        const byName = (n) => UI.S.galaxy.find((x) => x.name === n);
        const max = UI.S.fuelMax;

        // 1. a jump costs exactly its distance
        const g687 = byName("Gliese 687");
        const expect = Engine.fuelCost(Engine.currentStar(UI.S), g687);
        doJump(g687.id);
        closeModal();
        const burnOk = Math.abs((max - UI.S.fuel) - expect) < 0.05;

        // 2. gauge reflects it, and goes critical when the tank does
        renderTopbar();
        const gaugeMid = parseFloat($("#tb-fuel-fill").style.width);
        UI.S.fuel = max * 0.08;
        renderTopbar();
        const critOk = $("#tb-fuel").classList.contains("crit") &&
          parseFloat($("#tb-fuel-fill").style.width) < 10;

        // 3. scoop a surveyed gas giant, once and only once
        UI.S.fuel = 20;
        const gp = Engine.currentStar(UI.S).system.planets.find((x) => x.cls === "J");
        Engine.surveyPlanet(UI.S, gp.id);
        showHub();
        const scoopBtn = $$("#planets .btn-scoop")[0];
        if (scoopBtn) scoopBtn.click();
        closeModal();
        const scoopOk = Math.abs(UI.S.fuel - (20 + max * Engine.TUNING.scoopFrac)) < 0.15 &&
          Engine.refuel(UI.S, gp.id) === null &&
          $$("#planets .btn-scoop").length === 0;

        // ?smoke&fuel&scoopshow stops here with the hub on screen, so
        // --screenshot can show the gas-giant card and the topbar gauge.
        if (location.search.indexOf("scoopshow") >= 0) {
          renderTopbar();
          document.body.setAttribute("data-smoke-fuel", "ok scoopshow fuel=" + UI.S.fuel.toFixed(1));
          return;
        }

        // 4. out of range: the button is disabled and doJump() changes nothing
        UI.S.fuel = 0.4;
        const far = byName("Gliese 163") || byName("Vega");
        showMap();
        mapSelected = far.id;
        renderMapSide();
        drawMap(0);
        const btnOff = !!$("#ms-jump") && $("#ms-jump").disabled;
        const whereBefore = UI.S.shipAt, fuelBefore = UI.S.fuel;
        doJump(far.id);
        const refusedOk = btnOff && UI.S.shipAt === whereBefore && UI.S.fuel === fuelBefore;

        // 5. stranded -> the expedition ends and is scored
        UI.S.fuel = 0;
        Engine.checkStranded(UI.S);
        const endedOk = !!UI.S.ended && UI.S.ended.reason === "stranded";
        showReport();
        const reportUp = !$("#screen-report").classList.contains("hidden");
        const scoreShown = ($("#report-wrap").textContent || "").indexOf("FINAL SURVEY SCORE") >= 0;

        const okF = burnOk && gaugeMid > 80 && gaugeMid < 100 && critOk && scoopOk &&
          refusedOk && endedOk && reportUp && scoreShown;
        document.body.setAttribute("data-smoke-fuel",
          (okF ? "ok" : "fail") + " burn=" + expect.toFixed(1) + "/" + burnOk +
          " gauge=" + gaugeMid.toFixed(1) + "% crit=" + critOk +
          " scoop=" + scoopOk + " refused=" + refusedOk +
          " ended=" + (UI.S.ended ? UI.S.ended.reason : "no") +
          " report=" + reportUp + " score=" + scoreShown);
      }

      // ?smoke&crew -> the crew layer end to end: portraits render on the
      //                roster, the officer record opens, a queued level-up is
      //                resolved through the real modal, and a bark resolves for
      //                every trigger. Add &crewshow to leave the roster up.
      if (location.search.indexOf("crew") >= 0) {
        showHub();
        const cards = $$("#roster .officer");
        const faces = $$("#roster .crew-face").length;
        const svgs = $$("#roster .crew-face .crew-svg").length;

        // officer record opens and carries a portrait
        const o0 = UI.S.crew[0];
        showOfficerRecord(o0);
        const recFace = $$("#modal .crew-face").length;
        closeModal();

        // barks resolve for every trigger, for this officer's department
        let barkHoles = 0;
        for (const trig of Object.keys(DB.BARKS)) if (!barkFor(o0, trig, "smoke")) barkHoles++;

        // queue a level and spend it through the real advancement modal
        const o1 = UI.S.crew[1];
        o1.level = (o1.level || 0) + 1;
        o1.pending = { level: o1.level, options: Engine.levelChoices(o1) };
        const before = JSON.stringify(o1.skills) + o1.traits.join(",");
        runAdvancement(() => {});
        const advOpts = $$(".adv-opt").length;
        const advFace = $$("#modal .crew-face").length;
        // ?smoke&crew&advshow leaves the advancement modal up for --screenshot
        const advShow = location.search.indexOf("advshow") >= 0;
        if (advOpts && !advShow) $$(".adv-opt")[0].click();
        const after = JSON.stringify(o1.skills) + o1.traits.join(",");
        const spent = advShow ? true : (o1.pending === null && after !== before);
        if (!advShow) closeModal();

        // bonds: force one and check the support cap actually moves
        const a = UI.S.crew[2], b = UI.S.crew[3];
        a.bonds[b.id] = Engine.TUNING.bondAt;
        b.bonds[a.id] = Engine.TUNING.bondAt;
        const bench = UI.S.crew.slice(4, 6);
        const t = Engine.teamSkill([a, b].concat(bench), a.dept, []);
        const bondOk = Engine.bonded(a, b) && t.paired === true;

        if (!advShow) showHub();
        const okCrew = cards.length > 0 && faces === cards.length && svgs === cards.length &&
          recFace === 1 && barkHoles === 0 && advOpts >= 2 && advFace === 1 && spent && bondOk;
        document.body.setAttribute("data-smoke-crew",
          (okCrew ? "ok" : "fail") + " cards=" + cards.length + " faces=" + faces +
          " svg=" + svgs + " recFace=" + recFace + " barkHoles=" + barkHoles +
          " advOpts=" + advOpts + " advFace=" + advFace + " spent=" + spent +
          " bonded=" + bondOk + " support=" + t.support);
        if (location.search.indexOf("crewshow") >= 0) showHub();
      }

      // ?smoke&team -> the away-team strip: one button per officer with a
      //                numeric total, clicking one sends that officer, and they
      //                are shown committed on the next check. &teamshow leaves
      //                the strip up for --screenshot.
      if (location.search.indexOf("team") >= 0) {
        const ts = UI.S.galaxy.filter((x) => x.name === "Proxima Centauri")[0];
        Engine.jumpTo(UI.S, ts.id);
        closeModal();
        const tpl = Engine.currentStar(UI.S).system.planets.filter((x) => x.authored)[0];
        Engine.surveyPlanet(UI.S, tpl.id);
        const toffer = Engine.offersAt(UI.S)[0];
        const tteam = UI.S.crew.filter((o) => o.status === "ready").slice(0, 4).map((o) => o.id);
        Engine.startMission(UI.S, toffer.id, tteam);
        showMission();

        // advance to the first node that actually asks for a roll
        let guard = 0;
        while (UI.S.run && !UI.S.run.done && guard++ < 20) {
          const n = Engine.currentNode(UI.S.run);
          if (!n || n.type === "check" || n.type === "choice") break;
          Engine.advanceStory(UI.S, UI.S.run);
        }
        renderEvent();
        const node0 = Engine.currentNode(UI.S.run);
        // a choice node needs its approach picked before the strip appears
        if (node0 && node0.type === "choice") {
          const cb = $$("#event-card .choice-btn")[0];
          if (cb) cb.click();
        }
        const btns = $$("#event-card .ts-officer");
        const effs = btns.map((b) => (b.querySelector(".ts-eff") || {}).textContent || "");
        const numeric = effs.filter((t) => /^[0-9]+$/.test(t)).length;
        const faces = $$("#event-card .ts-officer .crew-face").length;

        // ?smoke&team&teamshow stops here with the strip on screen
        if (location.search.indexOf("teamshow") >= 0) {
          document.body.setAttribute("data-smoke-team",
            "ok teamshow buttons=" + btns.length + " numeric=" + numeric);
          return;
        }

        // send a specific officer and confirm the engine used them
        const wanted = btns.filter((b) => !b.disabled)[0];
        const wantedId = wanted ? wanted.dataset.id : null;
        let sentOk = false, committedOk = false;
        if (wantedId) {
          wanted.click();
          sentOk = UI.S.run.lastActor === wantedId;
          committedOk = Engine.eligibleActors(UI.S, UI.S.run).every((o) => o.id !== wantedId) ||
            Engine.activeMembers(UI.S, UI.S.run).length === 1;
        }
        const okTeam = btns.length === tteam.length && numeric === btns.length &&
          faces === btns.length && !!wantedId && sentOk && committedOk;
        document.body.setAttribute("data-smoke-team",
          (okTeam ? "ok" : "fail") + " buttons=" + btns.length + "/" + tteam.length +
          " numeric=" + numeric + " faces=" + faces +
          " sent=" + sentOk + " committed=" + committedOk);
      }

      if (target && location.search.indexOf("mission") >= 0) {
        mapSelected = target.id;
        renderMapSide();
        doJump(target.id);
        closeModal();
        const star = Engine.currentStar(UI.S);
        const pl = star.system.planets.find((p) => p.authored && (DB.AUTHORED_MISSIONS || {})[p.authored]) || star.system.planets[0];
        Engine.surveyPlanet(UI.S, pl.id);
        const offer = Engine.offersAt(UI.S)[0];
        let dres = null;
        if (offer) {
          const team = UI.S.crew.filter((o) => o.status === "ready").slice(0, 4).map((o) => o.id);
          Engine.startMission(UI.S, offer.id, team);
          let guard = 0;
          while (UI.S.run && !UI.S.run.done && guard++ < 60) {
            const n = Engine.currentNode(UI.S.run);
            if (!n) break;
            if (n.type === "story") Engine.advanceStory(UI.S, UI.S.run);
            else Engine.resolveCheck(UI.S, UI.S.run, 0);
          }
          if (UI.S.run) dres = Engine.finishMission(UI.S);
        }
        renderTopbar();
        if (dres) showDebrief(dres); else showHub();
        document.body.setAttribute("data-smoke-mission",
          dres ? ("done rating=" + dres.rating + " art=" + (dres.artwork ? "y" : "n") + " offers=" + (offer ? 1 : 0)) : "none");
      }
    } catch (err) {
      document.body.setAttribute("data-smoke", "error " + (err && err.message));
    }
  }

  root.UI = UI;
  root.UI.boot = boot;
  root.UI.showTitle = showTitle;
  root.UI.smokeTest = smokeTest;
  root.UI.showRecord = showRecord;
})(typeof self !== "undefined" ? self : globalThis);
