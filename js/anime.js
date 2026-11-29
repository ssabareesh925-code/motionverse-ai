
"use strict";

/* =========================================================
   MOTIONVERSE AI — ANIME FORGE
   Compatible with the supplied anime.html
   Local visual storyboard and production planner
========================================================= */

const $ = id => document.getElementById(id);

const form = $("animeForm");

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

/* -------------------- THEMES -------------------- */

const themes = {
  fantasy: {
    name: "FANTASY",
    colors: ["#25104e", "#7435a8", "#e9a5ff"],
    accent: "#e9a5ff"
  },
  cyberpunk: {
    name: "CYBERPUNK",
    colors: ["#071b3c", "#075b83", "#00eaff"],
    accent: "#00eaff"
  },
  action: {
    name: "ACTION",
    colors: ["#390e20", "#a32935", "#ffb347"],
    accent: "#ffb347"
  },
  romance: {
    name: "ROMANCE",
    colors: ["#421c48", "#b54f83", "#ffc5df"],
    accent: "#ffc5df"
  },
  horror: {
    name: "HORROR",
    colors: ["#080e18", "#283c35", "#a0c89b"],
    accent: "#a0c89b"
  },
  adventure: {
    name: "ADVENTURE",
    colors: ["#10384d", "#147b91", "#f5ca75"],
    accent: "#f5ca75"
  },
  default: {
    name: "CINEMATIC ANIME",
    colors: ["#18204e", "#6040a9", "#ffbd76"],
    accent: "#ffbd76"
  }
};

function detectTheme(style, prompt) {
  const value = `${style} ${prompt}`.toLowerCase();

  if (/fantasy|magic|magical/.test(value)) return themes.fantasy;
  if (/sci.fi|cyber|futuristic|technology/.test(value)) return themes.cyberpunk;
  if (/shonen|action|battle|warrior|fight/.test(value)) return themes.action;
  if (/romance|love|romantic/.test(value)) return themes.romance;
  if (/horror|dark|demon|ghost/.test(value)) return themes.horror;
  if (/adventure|explore|journey/.test(value)) return themes.adventure;

  return themes.default;
}

/* -------------------- SCENE STRUCTURE -------------------- */

const sceneTemplates = [
  {
    title: "THE WORLD",
    description: "Introduce the environment, atmosphere and world surrounding the main character.",
    camera: "Wide cinematic establishing shot",
    movement: "Slow camera movement",
    action: "The environment comes alive."
  },
  {
    title: "THE CHARACTER",
    description: "Reveal the main character, their appearance, expression and personality.",
    camera: "Character close-up",
    movement: "Gentle camera push-in",
    action: "The character enters the story."
  },
  {
    title: "THE JOURNEY",
    description: "Develop the narrative through character movement and environmental storytelling.",
    camera: "Tracking shot",
    movement: "Dynamic camera tracking",
    action: "The story begins to unfold."
  },
  {
    title: "THE CLIMAX",
    description: "Show the major emotional or action moment with dramatic lighting and composition.",
    camera: "Dynamic cinematic shot",
    movement: "Fast camera movement",
    action: "The central conflict reaches its peak."
  },
  {
    title: "THE FINAL FRAME",
    description: "End with a memorable cinematic composition that completes the scene.",
    camera: "Wide final composition",
    movement: "Slow cinematic pull-back",
    action: "The scene reaches its conclusion."
  }
];

function createScenePlan(data) {
  const seconds = parseInt(data.duration, 10) || 15;

  const count =
    seconds <= 10 ? 2 :
    seconds <= 30 ? 3 :
    5;

  return {
    scenes: sceneTemplates.slice(0, count),
    dialogue: data.dialogue
      ? `Create original ${data.language} dialogue. The dialogue should match the story and ${data.mood.toLowerCase()} emotional direction.`
      : "Character dialogue is disabled.",

    voice: data.voice
      ? `Voice direction: ${data.voiceType}. Use expressive delivery, suitable pacing and distinct character personalities.`
      : "Voice acting is disabled.",

    music: data.music
      ? `Music direction: ${data.musicMood}. Build the soundtrack around the scene's emotional progression.`
      : "Background music is disabled.",

    sfx: data.sfx
      ? "Plan suitable environmental ambience, footsteps, movement sounds, impacts and action effects."
      : "Sound effects are disabled.",

    lipsync: data.lipsync
      ? "Prepare dialogue timing markers for synchronized character mouth animation."
      : "Lip-sync planning is disabled."
  };
}

/* -------------------- VISUAL GENERATOR -------------------- */

function createArtwork(data, scene, index, theme) {
  const width = 900;
  const height = 506;
  const seed = data.prompt.length * 13 + index * 71;

  const stars = Array.from({ length: 35 }, (_, i) => {
    const x = (i * 139 + seed * 3) % width;
    const y = (i * 73 + seed) % 330;
    const radius = i % 4 === 0 ? 3 : 1.5;

    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="white" opacity=".65"/>`;
  }).join("");

  const buildings = Array.from({ length: 13 }, (_, i) => {
    const x = i * 75;
    const h = 65 + ((i * 37 + seed) % 150);

    return `
      <rect x="${x}" y="${360 - h}" width="62" height="${h + 150}"
        fill="#0b1025" opacity=".88"/>
      <g fill="${theme.accent}" opacity=".6">
        <rect x="${x + 12}" y="${375 - h}" width="6" height="7"/>
        <rect x="${x + 34}" y="${375 - h}" width="6" height="7"/>
        <rect x="${x + 12}" y="${400 - h}" width="6" height="7"/>
        <rect x="${x + 34}" y="${400 - h}" width="6" height="7"/>
      </g>
    `;
  }).join("");

  const character = `
    <g transform="translate(455 260)">
      <ellipse cx="0" cy="152" rx="105" ry="15" fill="#070a18" opacity=".7"/>

      <path d="M-48 42 Q-100 100 -83 180 L-42 192 L0 90 L42 192 L83 180 Q100 100 48 42Z"
        fill="#19162f"/>

      <path d="M-44 40 Q-70 100 -55 185 L-5 185 L0 85Z"
        fill="${theme.colors[1]}"/>

      <path d="M44 40 Q70 100 55 185 L5 185 L0 85Z"
        fill="${theme.colors[0]}"/>

      <path d="M-47 -23 Q-70 -100 0 -105 Q70 -100 47 -23 Q70 35 0 63 Q-70 35 -47 -23Z"
        fill="#f0b38f"/>

      <path d="M-55 -35 Q-100 -100 -30 -135 Q5 -160 42 -125 Q90 -90 53 -24 L35 -62 Q0 -30 -36 -66Z"
        fill="#15182f"/>

      <path d="M-45 -27 Q-25 -43 -10 -26 M10 -26 Q25 -43 45 -27"
        fill="none" stroke="#17162c" stroke-width="7"/>

      <ellipse cx="-24" cy="-10" rx="7" ry="11" fill="#243f78"/>
      <ellipse cx="24" cy="-10" rx="7" ry="11" fill="#243f78"/>

      <path d="M-8 22 Q0 28 8 22" fill="none"
        stroke="#a74f57" stroke-width="3"/>

      <path d="M-48 -45 Q-75 -100 -25 -125"
        fill="none" stroke="${theme.accent}" stroke-width="5"/>
    </g>
  `;

  const effects = Array.from({ length: 12 }, (_, i) => {
    const x = (i * 97 + seed * 7) % width;
    const y = 70 + ((i * 53 + seed) % 280);

    return `<path d="M${x} ${y} l9 -14 l9 14"
      fill="none" stroke="${theme.accent}" stroke-width="2" opacity=".65"/>`;
  }).join("");

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${theme.colors[0]}"/>
        <stop offset="55%" stop-color="${theme.colors[1]}"/>
        <stop offset="100%" stop-color="${theme.colors[2]}"/>
      </linearGradient>
      <radialGradient id="light">
        <stop offset="0%" stop-color="${theme.accent}" stop-opacity=".8"/>
        <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="900" height="506" fill="url(#background)"/>
    <circle cx="700" cy="120" r="155" fill="url(#light)"/>
    <circle cx="700" cy="120" r="55" fill="${theme.accent}" opacity=".72"/>

    ${stars}

    <path d="M0 350 Q170 235 360 340 T900 320 V506 H0Z"
      fill="#12152c" opacity=".75"/>

    ${buildings}
    ${effects}
    ${character}

    <rect y="430" width="900" height="76" fill="#080b19" opacity=".9"/>

    <text x="34" y="465" fill="white" font-size="23"
      font-family="Arial,sans-serif" font-weight="bold" letter-spacing="3">
      ${escapeHTML(scene.title)}
    </text>

    <text x="35" y="490" fill="${theme.accent}" font-size="12"
      font-family="Arial,sans-serif" letter-spacing="3">
      MOTIONVERSE AI / SCENE ${index + 1}
    </text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* -------------------- STORYBOARD -------------------- */

function renderStoryboard(data, plan, theme) {
  const output = $("sceneOutput");
  const empty = $("emptyOutput");

  if (!output) return;

  if (empty) empty.hidden = true;

  output.hidden = false;

  output.innerHTML = `
    <div class="mv-storyboard">
      <div class="mv-story-heading">
        <div>
          <span class="mv-eyebrow">MOTIONVERSE AI / VISUAL STUDIO</span>
          <h2>Your Anime Storyboard</h2>
          <p>${escapeHTML(data.prompt)}</p>
        </div>
        <span class="mv-status">PREVIEW GENERATED</span>
      </div>

      <div class="mv-scene-grid">
        ${plan.scenes.map((scene, index) => `
          <article class="mv-scene-card">
            <div class="mv-scene-image">
              <img src="${createArtwork(data, scene, index, theme)}"
                alt="${escapeHTML(scene.title)} preview">
              <span class="mv-scene-number">
                SCENE ${String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <div class="mv-scene-info">
              <h3>${escapeHTML(scene.title)}</h3>
              <p>${escapeHTML(scene.description)}</p>

              <div class="mv-scene-meta">
                <span>CAMERA</span>
                ${escapeHTML(scene.camera)}
              </div>

              <div class="mv-scene-meta">
                <span>MOVEMENT</span>
                ${escapeHTML(scene.movement)}
              </div>

              <div class="mv-scene-meta">
                <span>SCENE ACTION</span>
                ${escapeHTML(scene.action)}
              </div>
            </div>
          </article>
        `).join("")}
      </div>

      <section class="mv-production-details">
        <h2>Audio & Production Direction</h2>

        ${[
          ["CHARACTER DIALOGUE", plan.dialogue],
          ["VOICE ACTING", plan.voice],
          ["BACKGROUND MUSIC", plan.music],
          ["SOUND EFFECTS", plan.sfx],
          ["LIP-SYNC", plan.lipsync]
        ].map(([heading, description]) => `
          <div class="mv-detail">
            <h3>${heading}</h3>
            <p>${escapeHTML(description)}</p>
          </div>
        `).join("")}
      </section>

      <div class="mv-export-actions">
        <button type="button" id="copyPlan">Copy Production Plan</button>
        <button type="button" id="downloadPlan">Download Plan</button>
      </div>

      <p class="mv-disclaimer">
        These are locally rendered storyboard illustrations, not AI-generated
        frames. Actual image, video and audio generation requires a connected
        generation engine.
      </p>
    </div>
  `;

  $("copyPlan")?.addEventListener("click", async () => {
    const button = $("copyPlan");

    try {
      await navigator.clipboard.writeText(buildProductionText(data, plan));
      button.textContent = "Copied ✓";
    } catch {
      button.textContent = "Copy unavailable";
    }
  });

  $("downloadPlan")?.addEventListener("click", () => {
    const blob = new Blob(
      [buildProductionText(data, plan)],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "motionverse-anime-production-plan.txt";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

/* -------------------- PRODUCTION TEXT -------------------- */

function buildProductionText(data, plan) {
  return [
    "MOTIONVERSE AI — ANIME PRODUCTION PLAN",
    "======================================",
    "",
    `Prompt: ${data.prompt}`,
    `Style: ${data.style}`,
    `Duration: ${data.duration}`,
    `Aspect Ratio: ${data.ratio}`,
    `Quality: ${data.quality}`,
    "",
    "SCENE BREAKDOWN",
    "---------------",
    ...plan.scenes.map((scene, i) =>
      `\nScene ${i + 1}: ${scene.title}\n${scene.description}\nCamera: ${scene.camera}\nMovement: ${scene.movement}\nAction: ${scene.action}`
    ),
    "",
    "AUDIO PRODUCTION",
    "----------------",
    `Dialogue: ${plan.dialogue}`,
    `Voice: ${plan.voice}`,
    `Music: ${plan.music}`,
    `Sound effects: ${plan.sfx}`,
    `Lip-sync: ${plan.lipsync}`,
    "",
    "Created with MOTIONVERSE AI"
  ].join("\n");
}

/* -------------------- PREVIEW PANEL -------------------- */

function updatePreview(data, theme, firstScene) {
  const stage = $("previewStage");

  if (stage) {
    stage.innerHTML = `
      <img
        src="${createArtwork(data, firstScene, 0, theme)}"
        alt="Anime scene visual preview"
        class="mv-main-preview-image">
      <div class="mv-main-preview-label">
        <span>YOUR STORY / VISUAL PREVIEW</span>
        <strong>${escapeHTML(theme.name)}</strong>
      </div>
    `;
  }

  const previewIndicator = document.querySelector(".preview-indicator");

  if (previewIndicator) {
    previewIndicator.textContent = "● PREVIEW READY";
  }
}

/* -------------------- METADATA -------------------- */

function updateMetadata(data) {
  const values = {
    metaStyle: data.style,
    metaRatio: data.ratio,
    metaDuration: data.duration
  };

  Object.entries(values).forEach(([id, value]) => {
    const element = $(id);
    if (element) element.textContent = value;
  });
}

/* -------------------- FORM INPUT -------------------- */

if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();

    const prompt = $("prompt");

    const data = {
      prompt: prompt?.value.trim() || "",
      style: $("style")?.value || "Cinematic anime",
      duration: $("duration")?.value || "15 seconds",
      ratio: $("ratio")?.value || "16:9",
      quality: $("quality")?.value || "Preview",

      dialogue: $("dialogue")?.checked ?? true,
      voice: $("voice")?.checked ?? true,
      music: $("music")?.checked ?? true,
      sfx: $("sfx")?.checked ?? true,
      lipsync: $("lipsync")?.checked ?? true,

      language: $("language")?.value || "English",
      mood: $("mood")?.value || "Natural and expressive",
      musicMood: $("musicMood")?.value || "Epic orchestral",
      voiceType: $("voiceType")?.value || "Anime hero"
    };

    if (data.prompt.length < 10) {
      prompt?.focus();
      return;
    }

    const theme = detectTheme(data.style, data.prompt);
    const plan = createScenePlan(data);

    updateMetadata(data);
    updatePreview(data, theme, plan.scenes[0]);
    renderStoryboard(data, plan, theme);

    $("outputPanel")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  console.log("MOTIONVERSE AI Anime Forge initialized.");
} else {
  console.error("Anime Forge: #animeForm was not found.");
}
