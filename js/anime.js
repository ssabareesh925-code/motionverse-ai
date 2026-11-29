
"use strict";

/* ==========================================
   MOTIONVERSE AI — ANIME FORGE
   Local storyboard and production planner
   ========================================== */

const AnimeForge = (() => {
  const PLAN_KEY = "motionverse_anime_plans_v1";

  let selectedStyle = "Cinematic Anime";
  let currentPlan = null;
  let toastTimer = null;

  const $ = id => document.getElementById(id);

  /* ---------- UTILITIES ---------- */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function notify(message) {
    const toast = $("toast");
    if (!toast) {
      console.info("[Anime Forge]", message);
      return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  function getChecked(id) {
    return Boolean($(id)?.checked);
  }

  function readValue(id, fallback = "") {
    return $(id)?.value ?? fallback;
  }

  function safeStorageRead() {
    try {
      const value = JSON.parse(localStorage.getItem(PLAN_KEY));
      return Array.isArray(value) ? value : [];
    } catch (error) {
      console.warn("Could not read saved Anime Forge plans.", error);
      return [];
    }
  }

  function safeStorageWrite(plans) {
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(plans));
      return true;
    } catch (error) {
      console.error("Could not save Anime Forge plans.", error);
      notify("Browser storage is unavailable or full.");
      return false;
    }
  }

  /* ---------- NAVIGATION ---------- */

  function toggleMenu() {
    $("sidebar")?.classList.toggle("open");
  }

  /* ---------- STYLE SELECTION ---------- */

  function initializeStyleChoices() {
    document.querySelectorAll("#styleChoices .choice").forEach(button => {
      button.addEventListener("click", () => {
        document.querySelectorAll("#styleChoices .choice")
          .forEach(item => item.classList.remove("selected"));

        button.classList.add("selected");
        selectedStyle = button.dataset.value || "Cinematic Anime";
      });
    });
  }

  function setStyle(style) {
    selectedStyle = style;

    document.querySelectorAll("#styleChoices .choice").forEach(button => {
      button.classList.toggle(
        "selected",
        button.dataset.value === style
      );
    });
  }

  /* ---------- PROMPT PROCESSING ---------- */

  function splitPrompt(prompt) {
    const sentences = prompt
      .replace(/\n+/g, " ")
      .split(/(?<=[.!?])\s+/)
      .map(part => part.trim())
      .filter(Boolean);

    if (sentences.length >= 2) {
      return sentences;
    }

    const words = prompt.split(/\s+/);
    const midpoint = Math.ceil(words.length / 2);

    return [
      words.slice(0, midpoint).join(" "),
      words.slice(midpoint).join(" ")
    ].filter(Boolean);
  }

  function makeScenes(prompt, duration) {
    const segments = splitPrompt(prompt);

    const count = Math.min(
      5,
      Math.max(2, Math.ceil(duration / 5), Math.min(segments.length, 5))
    );

    const directions = [
      {
        title: "Establishing Shot",
        camera: "Wide establishing composition",
        movement: "Atmospheric environmental movement",
        purpose: "Introduce the visual world and location."
      },
      {
        title: "Character Introduction",
        camera: "Medium character framing",
        movement: "Subtle character movement and expression",
        purpose: "Introduce the character and visual identity."
      },
      {
        title: "Action Development",
        camera: "Dynamic tracking movement",
        movement: "Primary action with controlled camera motion",
        purpose: "Develop the central event."
      },
      {
        title: "Cinematic Moment",
        camera: "Slow cinematic push-in",
        movement: "Emphasised visual movement and dramatic pacing",
        purpose: "Build tension, emotion or spectacle."
      },
      {
        title: "Closing Shot",
        camera: "Wide closing composition",
        movement: "Gradual movement into a final frame",
        purpose: "Create a memorable ending."
      }
    ];

    return Array.from({ length: count }, (_, index) => {
      const direction = directions[index];

      return {
        number: index + 1,
        title: direction.title,
        description: segments[index % segments.length],
        camera: direction.camera,
        movement: direction.movement,
        purpose: direction.purpose
      };
    });
  }

  /* ---------- AUDIO PLANNING ---------- */

  function makeAudio() {
    const rows = [];

    if (getChecked("dialogue")) {
      rows.push({
        name: "Character Dialogue",
        direction: "Create character-specific dialogue in " +
          readValue("language", "English") + "."
      });
    }

    if (getChecked("voice")) {
      rows.push({
        name: "Voice Acting",
        direction: readValue("voiceType", "Natural cinematic") +
          " performance with emotional delivery and consistent character identity."
      });
    }

    if (getChecked("music")) {
      rows.push({
        name: "Background Music",
        direction: readValue("musicMood", "Epic orchestral") +
          " score, mixed to support the scene without overpowering dialogue."
      });
    }

    if (getChecked("sfx")) {
      rows.push({
        name: "Sound Effects",
        direction: "Synchronise action impacts, movement, energy and environmental effects."
      });
    }

    if (getChecked("lipsync")) {
      rows.push({
        name: "Lip Synchronisation",
        direction: "Match mouth movement and facial performance to each spoken line."
      });
    }

    if (getChecked("ambience")) {
      rows.push({
        name: "Environment Ambience",
        direction: "Create location-specific atmospheric sound with spatial depth."
      });
    }

    return rows;
  }

  /* ---------- BUILD PLAN ---------- */

  function buildPlan() {
    const prompt = readValue("scenePrompt").trim();

    if (prompt.length < 15) {
      notify("Please enter a more detailed scene description.");
      $("scenePrompt")?.focus();
      return;
    }

    const duration = Number(readValue("duration", "10"));

    const scenes = makeScenes(prompt, duration);

    currentPlan = {
      id: "anime-" + Date.now(),
      title: prompt.slice(0, 65),
      created: new Date().toLocaleString(),

      prompt,
      style: selectedStyle,
      duration,
      ratio: readValue("ratio", "16:9"),
      quality: readValue("quality", "High"),
      mood: readValue("mood", "Dramatic"),

      character: {
        name: readValue("characterName").trim(),
        details: readValue("characterDetails").trim(),
        locked: getChecked("lockCharacter")
      },

      language: readValue("language", "English"),
      voiceType: readValue("voiceType", "Natural cinematic"),
      musicMood: readValue("musicMood", "Epic orchestral"),

      scenes,
      audio: makeAudio(),

      status: "STORYBOARD_PLAN",
      generationStatus: "NOT_CONNECTED"
    };

    renderPlan();
    notify("Animation production plan created.");
  }

  /* ---------- STORYBOARD PREVIEW ---------- */

  function makeSVG(plan) {
    const ratio = plan.ratio;

    const vertical = ratio === "9:16";
    const square = ratio === "1:1";
    const wide = ratio === "21:9";

    const width = vertical ? 720 : wide ? 1260 : 960;
    const height = vertical ? 1280 : square ? 960 : wide ? 540 : 540;

    const scene = plan.scenes[0];
    const description = escapeHTML(scene.description.slice(0, 100));

    const cyber = /cyber|future|neon|city|robot/i.test(plan.prompt);
    const fantasy = /dragon|magic|fantasy|wizard|castle|warrior/i.test(plan.prompt);

    const accent = cyber ? "#a78bfa" : fantasy ? "#b58be9" : "#9c8ce5";
    const accent2 = cyber ? "#36b6db" : fantasy ? "#db9a65" : "#6d74b8";

    const cx = width * 0.5;
    const heightScale = Math.min(width, height) / 540;

    const stars = Array.from({ length: 45 }, (_, i) => {
      const x = (i * 173 + 31) % width;
      const y = (i * 97 + 47) % (height * 0.65);
      const radius = (i % 3 + 1) * heightScale * 0.65;

      return `<circle cx="${x}" cy="${y}" r="${radius}" fill="#fff" opacity="${0.2 + (i % 5) * 0.1}"/>`;
    }).join("");

    const mountains = Array.from({ length: 7 }, (_, i) => {
      const x = i * width / 6;

      return `
        <path d="
          M${x} ${height * 0.72}
          L${x + width * 0.04} ${height * 0.47 + (i % 3) * height * 0.07}
          L${x + width * 0.1} ${height * 0.72}Z
        " fill="#171a32" stroke="#625b89" stroke-opacity=".3"/>
      `;
    }).join("");

    const buildings = cyber
      ? Array.from({ length: 12 }, (_, i) => {
          const x = i * width / 12;
          const buildingHeight = (i * 67 % height * 0.25) + height * 0.09;

          return `
            <rect x="${x}" y="${height * 0.74 - buildingHeight}"
              width="${width / 14}" height="${buildingHeight}"
              fill="#111326" stroke="#8e83ce" stroke-opacity=".3"/>
            <path d="M${x + 8} ${height * 0.74 - buildingHeight + 14}h${width / 30}"
              stroke="${accent2}" opacity=".55"/>
          `;
        }).join("")
      : "";

    return `
      <svg xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 ${width} ${height}"
        role="img"
        aria-label="Locally generated anime storyboard illustration">

        <defs>
          <linearGradient id="animeSky" x1="0" y1="0" x2="1" y2="1">
            <stop stop-color="#17142e"/>
            <stop offset=".55" stop-color="#39315f"/>
            <stop offset="1" stop-color="#090b17"/>
          </linearGradient>

          <radialGradient id="animeLight">
            <stop stop-color="${accent}" stop-opacity=".65"/>
            <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
          </radialGradient>

          <linearGradient id="animeCoat" x1="0" y1="0" x2="1" y2="1">
            <stop stop-color="#35344d"/>
            <stop offset="1" stop-color="#10101d"/>
          </linearGradient>
        </defs>

        <rect width="${width}" height="${height}" fill="url(#animeSky)"/>
        <circle cx="${cx * .95}" cy="${height * .45}"
          r="${Math.min(width,height) * .33}" fill="url(#animeLight)"/>

        ${stars}
        ${mountains}
        ${buildings}

        <path d="
          M0 ${height * .78}
          Q${width * .24} ${height * .69} ${width * .48} ${height * .79}
          T${width} ${height * .74}
          V${height} H0Z
        " fill="#0c0c18"/>

        <ellipse cx="${cx}" cy="${height * .88}"
          rx="${width * .24}" ry="${height * .035}"
          fill="${accent}" opacity=".17"/>

        <path d="
          M${cx - width * .1} ${height * .91}
          Q${cx - width * .14} ${height * .78} ${cx - width * .065} ${height * .69}
          L${cx - width * .035} ${height * .58}
          Q${cx} ${height * .52} ${cx + width * .035} ${height * .58}
          L${cx + width * .075} ${height * .69}
          Q${cx + width * .15} ${height * .81} ${cx + width * .12} ${height * .91}Z
        " fill="url(#animeCoat)" stroke="#aaa0d1" stroke-opacity=".55"
          stroke-width="${2 * heightScale}"/>

        <path d="
          M${cx - width * .045} ${height * .57}
          Q${cx - width * .1} ${height * .48} ${cx - width * .06} ${height * .43}
          Q${cx} ${height * .34} ${cx + width * .06} ${height * .43}
          Q${cx + width * .1} ${height * .49} ${cx + width * .045} ${height * .57}Z
        " fill="#d4d0e2"/>

        <path d="
          M${cx - width * .065} ${height * .46}
          Q${cx - width * .08} ${height * .35} ${cx - width * .015} ${height * .37}
          Q${cx + width * .035} ${height * .31} ${cx + width * .08} ${height * .43}
          L${cx + width * .055} ${height * .47}
          L${cx + width * .02} ${height * .41}
          L${cx - width * .01} ${height * .47}
          L${cx - width * .035} ${height * .42}Z
        " fill="${accent}"/>

        <path d="
          M${cx - width * .028} ${height * .52}h${width * .018}
          M${cx + width * .015} ${height * .52}h${width * .018}
        " stroke="#453c72" stroke-width="${3 * heightScale}"
          stroke-linecap="round"/>

        <path d="
          M${cx - width * .05} ${height * .6}
          L${cx - width * .17} ${height * .83}
          L${cx - width * .1} ${height * .9}
          M${cx + width * .05} ${height * .6}
          L${cx + width * .16} ${height * .81}
          L${cx + width * .1} ${height * .9}
        " fill="none" stroke="#77749d"
          stroke-width="${5 * heightScale}" opacity=".8"/>

        ${fantasy ? `
          <path d="
            M${cx + width * .17} ${height * .6}
            Q${cx + width * .26} ${height * .47} ${cx + width * .29} ${height * .35}
            M${cx + width * .17} ${height * .6}
            Q${cx + width * .3} ${height * .53} ${cx + width * .33} ${height * .42}
          " fill="none" stroke="${accent}" stroke-width="${4 * heightScale}"
          stroke-linecap="round"/>
        ` : ""}

        <rect x="${width * .035}" y="${height * .045}"
          width="${width * .93}" height="${height * .91}"
          rx="${14 * heightScale}"
          fill="none" stroke="#fff" stroke-opacity=".17"/>

        <text x="${width * .06}" y="${height * .105}"
          fill="#e4d7ff" font-size="${13 * heightScale}"
          letter-spacing="${3 * heightScale}"
          font-family="sans-serif">MOTIONVERSE / ANIME FORGE</text>

        <text x="${width * .06}" y="${height * .94}"
          fill="#eee7ff" font-size="${12 * heightScale}"
          font-family="sans-serif">STORYBOARD PREVIEW • NOT FINAL ANIMATION</text>

        <title>${description}</title>
      </svg>
    `;
  }

  /* ---------- RENDER RESULTS ---------- */

  function renderPlan() {
    if (!currentPlan) return;

    $("previewStage").innerHTML = makeSVG(currentPlan);

    $("previewMeta").innerHTML = `
      <span class="meta-chip">${escapeHTML(currentPlan.style.toUpperCase())}</span>
      <span class="meta-chip">${currentPlan.duration} SEC</span>
      <span class="meta-chip">${escapeHTML(currentPlan.ratio)}</span>
      <span class="meta-chip">STORYBOARD PREVIEW</span>
    `;

    $("sceneList").className = "scene-list";

    $("sceneList").innerHTML = currentPlan.scenes.map(scene => `
      <article class="scene-card">
        <div class="scene-num">${String(scene.number).padStart(2, "0")}</div>
        <div>
          <h4>${escapeHTML(scene.title)}</h4>
          <p>${escapeHTML(scene.description)}</p>
          <div class="scene-tags">
            <span>${escapeHTML(scene.camera)}</span>
            <span>${escapeHTML(scene.movement)}</span>
          </div>
        </div>
      </article>
    `).join("");

    $("audioList").className = "panel";
    $("audioList").style.padding = "12px";

    $("audioList").innerHTML = currentPlan.audio.length
      ? `
        <div class="audio-list">
          ${currentPlan.audio.map(item => `
            <div class="audio-row">
              <strong>${escapeHTML(item.name)}</strong>
              <span>${escapeHTML(item.direction)}</span>
            </div>
          `).join("")}
        </div>
      `
      : "No audio layers selected.";

    const character = currentPlan.character;

    $("productionNotes").className = "empty-result";

    $("productionNotes").innerHTML = `
      <div style="text-align:left">
        <p><strong style="color:#e8ddfa">Visual style:</strong>
          ${escapeHTML(currentPlan.style)}</p>

        <p style="margin-top:8px">
          <strong style="color:#e8ddfa">Mood:</strong>
          ${escapeHTML(currentPlan.mood)}</p>

        <p style="margin-top:8px">
          <strong style="color:#e8ddfa">Character:</strong>
          ${escapeHTML(character.name || "Not specified")}</p>

        <p style="margin-top:8px">
          <strong style="color:#e8ddfa">Continuity:</strong>
          ${character.locked ? "Character details marked for reuse" : "Character details not locked"}</p>

        <p style="margin-top:8px">
          <strong style="color:#e8ddfa">Output:</strong>
          ${escapeHTML(currentPlan.ratio)}, ${escapeHTML(currentPlan.quality)}</p>

        <p style="margin-top:12px;color:#c4ae86">
          This is a production plan and locally generated visual preview.
          It is not a rendered AI animation.
        </p>
      </div>
    `;
  }

  /* ---------- PLAN EXPORT ---------- */

  function getPlanText() {
    if (!currentPlan) return "";

    const p = currentPlan;

    return [
      "MOTIONVERSE AI — ANIME FORGE PRODUCTION PLAN",
      "===========================================",
      "TITLE: " + p.title,
      "CREATED: " + p.created,
      "",
      "PROMPT: " + p.prompt,
      "STYLE: " + p.style,
      "DURATION: " + p.duration + " seconds",
      "ASPECT RATIO: " + p.ratio,
      "QUALITY: " + p.quality,
      "MOOD: " + p.mood,
      "",
      "CHARACTER: " + (p.character.name || "Not specified"),
      "APPEARANCE: " + (p.character.details || "Not specified"),
      "CONTINUITY LOCK: " + (p.character.locked ? "Yes" : "No"),
      "",
      "SCENE BREAKDOWN",
      ...p.scenes.map(scene =>
        `${scene.number}. ${scene.title}\n` +
        `Description: ${scene.description}\n` +
        `Camera: ${scene.camera}\n` +
        `Movement: ${scene.movement}`
      ),
      "",
      "AUDIO DIRECTION",
      ...p.audio.map(item => item.name + ": " + item.direction),
      "",
      "NOTICE: This document is a production plan. It is not a generated video or audio file."
    ].join("\n");
  }

  async function copyPlan() {
    if (!currentPlan) {
      notify("Build a plan first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(getPlanText());
      notify("Production plan copied.");
    } catch {
      notify("Clipboard access is unavailable.");
    }
  }

  function downloadPlan() {
    if (!currentPlan) {
      notify("Build a plan first.");
      return;
    }

    const blob = new Blob(
      [JSON.stringify(currentPlan, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "motionverse-anime-plan.json";
    anchor.click();

    URL.revokeObjectURL(url);
    notify("Production plan downloaded.");
  }

  /* ---------- SAVED PLANS ---------- */

  function savePlan() {
    if (!currentPlan) {
      notify("Build a plan first.");
      return;
    }

    const plans = safeStorageRead();

    plans.unshift(currentPlan);

    if (!safeStorageWrite(plans.slice(0, 30))) return;

    renderSavedPlans();
    notify("Production plan saved.");
  }

  function loadPlan(id) {
    const plan = safeStorageRead().find(item => item.id === id);

    if (!plan) {
      notify("Saved plan could not be found.");
      return;
    }

    currentPlan = plan;

    $("scenePrompt").value = plan.prompt;
    $("duration").value = String(plan.duration);
    $("ratio").value = plan.ratio;
    $("quality").value = plan.quality;
    $("mood").value = plan.mood;

    $("characterName").value = plan.character.name;
    $("characterDetails").value = plan.character.details;
    $("lockCharacter").checked = plan.character.locked;

    $("language").value = plan.language;
    $("voiceType").value = plan.voiceType;
    $("musicMood").value = plan.musicMood;

    setStyle(plan.style);

    const selectedAudio = new Set(plan.audio.map(item => item.name));

    $("dialogue").checked = selectedAudio.has("Character Dialogue");
    $("voice").checked = selectedAudio.has("Voice Acting");
    $("music").checked = selectedAudio.has("Background Music");
    $("sfx").checked = selectedAudio.has("Sound Effects");
    $("lipsync").checked = selectedAudio.has("Lip Synchronisation");
    $("ambience").checked = selectedAudio.has("Environment Ambience");

    renderPlan();

    notify("Saved production plan loaded.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteSavedPlan(id) {
    const plans = safeStorageRead().filter(item => item.id !== id);

    if (!safeStorageWrite(plans)) return;

    renderSavedPlans();
    notify("Saved plan removed.");
  }

  function renderSavedPlans() {
    const plans = safeStorageRead();
    const container = $("savedPlans");

    if (!container) return;

    if (!plans.length) {
      container.className = "empty-result";
      container.textContent = "No saved plans yet.";
      return;
    }

    container.className = "";

    container.innerHTML = plans.map(plan => `
      <div class="saved-plan">
        <div>
          <strong>${escapeHTML(plan.title)}</strong>
          <small>
            ${escapeHTML(plan.created)} · ${plan.duration}s ·
            ${escapeHTML(plan.style)}
          </small>
        </div>

        <div style="display:flex;gap:6px">
          <button class="secondary"
            data-action="open"
            data-id="${escapeHTML(plan.id)}">Open</button>

          <button class="secondary"
            data-action="delete"
            data-id="${escapeHTML(plan.id)}">×</button>
        </div>
      </div>
    `).join("");

    container.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        const id = button.dataset.id;

        if (button.dataset.action === "open") loadPlan(id);
        if (button.dataset.action === "delete") deleteSavedPlan(id);
      });
    });
  }

  /* ---------- INITIALIZATION ---------- */

  function initialize() {
    initializeStyleChoices();
    renderSavedPlans();

    $("buildButton")?.addEventListener("click", buildPlan);
    $("sidebar")?.classList.remove("open");

    console.info("MOTIONVERSE AI — Anime Forge initialized.");
  }

  return {
    initialize,
    buildPlan,
    toggleMenu,
    copyPlan,
    downloadPlan,
    savePlan,
    loadPlan,
    deleteSavedPlan
  };
})();

/* Initialize once the page is ready. */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", AnimeForge.initialize);
} else {
  AnimeForge.initialize();
}

/* Keep existing HTML button onclick attributes working. */
function buildPlan() { AnimeForge.buildPlan(); }
function toggleMenu() { AnimeForge.toggleMenu(); }
function copyPlan() { AnimeForge.copyPlan(); }
function downloadPlan() { AnimeForge.downloadPlan(); }
function savePlan() { AnimeForge.savePlan(); }
function loadPlan(id) { AnimeForge.loadPlan(id); }
function deleteSavedPlan(id) { AnimeForge.deleteSavedPlan(id); }
