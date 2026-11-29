
"use strict";

/* =========================================================
   MOTIONVERSE AI — ANIME FORGE 2.0
   Visual Storyboard + Production Planner
   GitHub Pages compatible
========================================================= */

const form = document.getElementById("animeForm");

const get = id => document.getElementById(id);

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

/* ---------------------------------------------------------
   VISUAL THEMES
--------------------------------------------------------- */

const themes = {
  fantasy: {
    name: "Fantasy",
    colors: ["#24105b", "#7629c7", "#f2a6ff"],
    accent: "#e4a7ff",
    atmosphere: "Magical kingdom",
    objects: ["✦", "☾", "✧", "♢"]
  },

  cyberpunk: {
    name: "Cyberpunk",
    colors: ["#071c40", "#075b83", "#00f0ff"],
    accent: "#00f0ff",
    atmosphere: "Neon futuristic city",
    objects: ["⌁", "◈", "✧", "▱"]
  },

  action: {
    name: "Action",
    colors: ["#421019", "#a52332", "#ffb13b"],
    accent: "#ffb13b",
    atmosphere: "Dramatic battlefield",
    objects: ["✦", "╱", "⚡", "✧"]
  },

  romance: {
    name: "Romance",
    colors: ["#461c43", "#b54f83", "#ffc3dc"],
    accent: "#ffc3dc",
    atmosphere: "Dreamy sunset",
    objects: ["♡", "✧", "❀", "☾"]
  },

  horror: {
    name: "Horror",
    colors: ["#090d17", "#283b37", "#9bc49a"],
    accent: "#9bc49a",
    atmosphere: "Dark mysterious forest",
    objects: ["☾", "✧", "╱", "♠"]
  },

  adventure: {
    name: "Adventure",
    colors: ["#103b52", "#147e91", "#f6ca70"],
    accent: "#f6ca70",
    atmosphere: "Beautiful unexplored world",
    objects: ["✦", "☀", "◇", "✧"]
  },

  default: {
    name: "Anime",
    colors: ["#18204e", "#6040a9", "#ffbd76"],
    accent: "#ffbd76",
    atmosphere: "Cinematic anime world",
    objects: ["✦", "☾", "✧", "◇"]
  }
};

/* ---------------------------------------------------------
   DETECT ANIME STYLE
--------------------------------------------------------- */

function detectTheme(style, prompt) {
  const value = `${style} ${prompt}`.toLowerCase();

  if (value.includes("fantasy") || value.includes("magic"))
    return themes.fantasy;

  if (value.includes("cyber") || value.includes("sci-fi"))
    return themes.cyberpunk;

  if (value.includes("action") || value.includes("battle"))
    return themes.action;

  if (value.includes("romance") || value.includes("love"))
    return themes.romance;

  if (value.includes("horror") || value.includes("dark"))
    return themes.horror;

  if (value.includes("adventure"))
    return themes.adventure;

  return themes.default;
}

/* ---------------------------------------------------------
   CREATE SCENE PLAN
--------------------------------------------------------- */

function createScenePlan(data) {
  const seconds = parseInt(data.duration, 10) || 15;

  const sceneCount =
    seconds <= 10 ? 2 :
    seconds <= 30 ? 3 :
    5;

  const sceneTemplates = [
    {
      title: "THE WORLD",
      description: "Establishing shot introducing the environment, atmosphere and cinematic setting.",
      camera: "Wide cinematic establishing shot",
      movement: "Slow camera movement"
    },
    {
      title: "THE CHARACTER",
      description: "Introduce the main character with a detailed appearance and expressive close-up.",
      camera: "Character close-up",
      movement: "Gentle camera push-in"
    },
    {
      title: "THE JOURNEY",
      description: "Develop the story through character movement, environmental details and visual storytelling.",
      camera: "Tracking shot",
      movement: "Dynamic camera tracking"
    },
    {
      title: "THE CLIMAX",
      description: "Present the central action or emotional turning point with dramatic cinematic lighting.",
      camera: "Dynamic action shot",
      movement: "Fast cinematic camera movement"
    },
    {
      title: "THE FINAL FRAME",
      description: "Conclude with a memorable composition that leaves a lasting impression.",
      camera: "Wide final composition",
      movement: "Slow cinematic pull-back"
    }
  ];

  const scenes = sceneTemplates.slice(0, sceneCount);

  return {
    scenes,

    dialogue: data.dialogue
      ? `Create original ${data.language} dialogue in a ${data.mood.toLowerCase()} delivery. Match every line to the characters and story.`
      : "Dialogue disabled for this production.",

    voice: data.voice
      ? `Voice direction: ${data.voiceType}. Match vocal expression, pacing and emotion to each character.`
      : "Voice acting disabled.",

    music: data.music
      ? `Background score: ${data.musicMood}. Adapt the intensity and timing to the scene.`
      : "Background music disabled.",

    sfx: data.sfx
      ? "Plan environmental ambience, footsteps, movement sounds, impacts and appropriate action effects."
      : "Sound effects disabled.",

    lipsync: data.lipsync
      ? "Prepare dialogue timing markers for synchronized character mouth animation."
      : "Lip-sync planning disabled."
  };
}

/* ---------------------------------------------------------
   GENERATE COLOURFUL SVG SCENE ARTWORK
--------------------------------------------------------- */

function createSceneArtwork(data, scene, index, theme) {
  const width = 900;
  const height = 500;

  const safeTitle = escapeHTML(scene.title);
  const safeStyle = escapeHTML(theme.name);

  const seed = index * 47 + data.prompt.length;

  const stars = Array.from({ length: 28 }, (_, i) => {
    const x = (i * 137 + seed * 7) % width;
    const y = (i * 73 + seed * 3) % 280;
    const radius = i % 4 === 0 ? 3 : 1.5;

    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="white" opacity="${0.25 + (i % 5) * 0.12}"/>`;
  }).join("");

  const skyline = Array.from({ length: 12 }, (_, i) => {
    const x = i * 85 - 15;
    const h = 65 + ((i * 31 + seed) % 120);

    return `
      <rect x="${x}" y="${350 - h}" width="68" height="${h + 160}"
        fill="#090e26" opacity=".78"/>
      <g fill="${theme.accent}" opacity=".65">
        <rect x="${x + 12}" y="${365 - h}" width="5" height="5"/>
        <rect x="${x + 32}" y="${365 - h}" width="5" height="5"/>
        <rect x="${x + 12}" y="${390 - h}" width="5" height="5"/>
        <rect x="${x + 32}" y="${390 - h}" width="5" height="5"/>
      </g>
    `;
  }).join("");

  const characterX = index % 2 === 0 ? 450 : 540;

  const character = `
    <g transform="translate(${characterX},270)">
      <ellipse cx="0" cy="130" rx="115" ry="18"
        fill="#080c20" opacity=".5"/>

      <path d="M-40 45 Q-110 80 -90 170 L-55 190 L0 90 L55 190 L90 170 Q110 80 40 45Z"
        fill="#17182f"/>

      <path d="M-43 42 Q-70 95 -57 185 L-5 185 L0 82Z"
        fill="${theme.colors[1]}"/>

      <path d="M43 42 Q70 95 57 185 L5 185 L0 82Z"
        fill="${theme.colors[0]}"/>

      <path d="M-48 -20 Q-68 -115 0 -110 Q68 -115 48 -20 Q75 30 0 65 Q-75 30 -48 -20Z"
        fill="#f0b28d"/>

      <path d="M-55 -37 Q-100 -110 -24 -135 Q10 -158 45 -125 Q93 -91 52 -26 L36 -62 Q0 -30 -35 -67Z"
        fill="#18203e"/>

      <path d="M-44 -22 Q-24 -42 -8 -22"
        stroke="#17203a" stroke-width="7" fill="none"/>

      <path d="M8 -22 Q28 -42 44 -22"
        stroke="#17203a" stroke-width="7" fill="none"/>

      <ellipse cx="-25" cy="-10" rx="7" ry="11" fill="#243f78"/>
      <ellipse cx="25" cy="-10" rx="7" ry="11" fill="#243f78"/>

      <path d="M-8 22 Q0 28 8 22"
        stroke="#a74f57" stroke-width="3" fill="none"/>

      <path d="M-45 -45 Q-75 -100 -25 -125"
        stroke="${theme.accent}" stroke-width="5" fill="none"/>

      <path d="M40 70 L110 160"
        stroke="${theme.accent}" stroke-width="5" opacity=".6"/>
    </g>
  `;

  const effects = Array.from({ length: 9 }, (_, i) => {
    const x = (i * 109 + seed * 11) % width;
    const y = 100 + ((i * 61 + seed) % 210);

    return `
      <path d="M${x} ${y} l10 -15 l10 15"
        stroke="${theme.accent}" stroke-width="2"
        fill="none" opacity=".55"/>
    `;
  }).join("");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${width} ${height}"
      role="img" aria-label="${safeTitle} anime preview">

      <defs>
        <linearGradient id="sky${index}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${theme.colors[0]}"/>
          <stop offset="55%" stop-color="${theme.colors[1]}"/>
          <stop offset="100%" stop-color="${theme.colors[2]}"/>
        </linearGradient>

        <radialGradient id="glow${index}">
          <stop offset="0%" stop-color="${theme.accent}" stop-opacity=".8"/>
          <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect width="900" height="500" fill="url(#sky${index})"/>

      <circle cx="690" cy="125" r="135"
        fill="url(#glow${index})"/>

      <circle cx="690" cy="125" r="58"
        fill="${theme.accent}" opacity=".75"/>

      ${stars}

      <path d="M0 330 Q190 200 400 330 T900 300 V500 H0Z"
        fill="#151932" opacity=".7"/>

      ${skyline}

      ${character}

      ${effects}

      <rect x="0" y="430" width="900" height="70"
        fill="#080b19" opacity=".88"/>

      <text x="35" y="462"
        fill="white" font-size="22"
        font-family="Arial,sans-serif"
        font-weight="bold" letter-spacing="3">
        ${safeTitle}
      </text>

      <text x="35" y="485"
        fill="${theme.accent}" font-size="11"
        font-family="Arial,sans-serif" letter-spacing="3">
        MOTIONVERSE AI • ${safeStyle.toUpperCase()} • SCENE ${index + 1}
      </text>

      <text x="850" y="470"
        fill="white" font-size="14"
        text-anchor="end" opacity=".65">
        PREVIEW
      </text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* ---------------------------------------------------------
   RENDER VISUAL STORYBOARD
--------------------------------------------------------- */

function renderStoryboard(data, plan, theme) {
  const storyboard = get("sceneOutput");

  if (!storyboard) return;

  storyboard.hidden = false;

  storyboard.innerHTML = `
    <div class="mv-storyboard">

      <div class="mv-story-heading">
        <div>
          <span class="mv-eyebrow">MOTIONVERSE AI / VISUAL STUDIO</span>
          <h2>Production Storyboard</h2>
          <p>${escapeHTML(data.prompt)}</p>
        </div>
        <span class="mv-status">PREVIEW GENERATED</span>
      </div>

      <div class="mv-scene-grid">
        ${plan.scenes.map((scene, index) => {
          const artwork = createSceneArtwork(data, scene, index, theme);

          return `
            <article class="mv-scene-card">
              <div class="mv-scene-image">
                <img src="${artwork}"
                  alt="${escapeHTML(scene.title)} anime scene preview"
                  loading="lazy">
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
                  <span>MOTION</span>
                  ${escapeHTML(scene.movement)}
                </div>
              </div>
            </article>
          `;
        }).join("")}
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
        <button type="button" id="copyPlan" class="scene-copy">
          Copy Production Plan
        </button>

        <button type="button" id="downloadPlan" class="scene-copy">
          Download Plan
        </button>
      </div>

      <p class="mv-disclaimer">
        Visual storyboard previews are locally rendered illustrations.
        AI image, video and audio generation require a connected generation engine.
      </p>

    </div>
  `;

  const copyButton = get("copyPlan");
  const downloadButton = get("downloadPlan");

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const text = buildProductionText(data, plan);

      try {
        await navigator.clipboard.writeText(text);
        copyButton.textContent = "Copied ✓";
      } catch {
        copyButton.textContent = "Copy unavailable";
      }
    });
  }

  if (downloadButton) {
    downloadButton.addEventListener("click", () => {
      const blob = new Blob(
        [buildProductionText(data, plan)],
        { type: "text/plain;charset=utf-8" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "motionverse-anime-production-plan.txt";
      link.click();

      URL.revokeObjectURL(url);
    });
  }
}

/* ---------------------------------------------------------
   PRODUCTION PLAN TEXT
--------------------------------------------------------- */

function buildProductionText(data, plan) {
  return [
    "MOTIONVERSE AI — ANIME PRODUCTION PLAN",
    "======================================",
    "",
    `Prompt: ${data.prompt}`,
    `Style: ${data.style}`,
    `Duration: ${data.duration}`,
    `Aspect ratio: ${data.ratio}`,
    `Quality: ${data.quality}`,
    "",
    "SCENES",
    "------",
    ...plan.scenes.map((scene, index) =>
      `Scene ${index + 1}: ${scene.title}\n${scene.description}\nCamera: ${scene.camera}\nMovement: ${scene.movement}`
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
    "Generated with MOTIONVERSE AI"
  ].join("\n");
}

/* ---------------------------------------------------------
   INJECT VISUAL STUDIO STYLES
--------------------------------------------------------- */

function injectStudioStyles() {
  if (get("motionverseStudioStyles")) return;

  const style = document.createElement("style");
  style.id = "motionverseStudioStyles";

  style.textContent = `
    .mv-storyboard {
      color: #f4f1ff;
      width: 100%;
    }

    .mv-story-heading {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 18px;
      margin: 24px 0;
    }

    .mv-eyebrow {
      color: #c09aff;
      font-size: 10px;
      letter-spacing: 3px;
      font-weight: 800;
    }

    .mv-story-heading h2 {
      font-size: clamp(25px, 4vw, 36px);
      margin: 10px 0;
      color: #fff;
    }

    .mv-story-heading p {
      color: #b9b2cf;
      line-height: 1.7;
      max-width: 650px;
    }

    .mv-status {
      color: #9df2c2;
      border: 1px solid #438f70;
      border-radius: 30px;
      padding: 9px 13px;
      font-size: 10px;
      letter-spacing: 1px;
    }

    .mv-scene-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin: 25px 0;
    }

    .mv-scene-card {
      overflow: hidden;
      background: #171526;
      border: 1px solid rgba(190, 160, 255, .17);
      border-radius: 15px;
      transition: transform .25s ease, border-color .25s ease;
    }

    .mv-scene-card:hover {
      transform: translateY(-5px);
      border-color: #9870e8;
    }

    .mv-scene-image {
      position: relative;
      aspect-ratio: 16 / 9;
      background: #171526;
      overflow: hidden;
    }

    .mv-scene-image img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }

    .mv-scene-number {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(8, 8, 20, .8);
      color: white;
      padding: 7px 10px;
      border-radius: 5px;
      font-size: 10px;
      letter-spacing: 1px;
    }

    .mv-scene-info {
      padding: 17px;
    }

    .mv-scene-info h3 {
      color: #e1c4ff;
      margin: 0 0 10px;
      font-size: 17px;
    }

    .mv-scene-info p {
      color: #c0bbce;
      font-size: 13px;
      line-height: 1.7;
    }

    .mv-scene-meta {
      font-size: 12px;
      color: #e6e0f5;
      margin-top: 12px;
    }

    .mv-scene-meta span {
      display: block;
      color: #9d8abf;
      font-size: 9px;
      letter-spacing: 1.5px;
      margin-bottom: 4px;
    }

    .mv-production-details {
      margin-top: 30px;
      padding: 22px;
      background: #151323;
      border: 1px solid rgba(190, 160, 255, .15);
      border-radius: 15px;
    }

    .mv-production-details h2 {
      margin-top: 0;
      color: white;
    }

    .mv-detail {
      padding: 13px 0;
      border-bottom: 1px solid rgba(255,255,255,.09);
    }

    .mv-detail:last-child {
      border-bottom: 0;
    }

    .mv-detail h3 {
      color: #c7a4ff;
      font-size: 11px;
      letter-spacing: 1.4px;
    }

    .mv-detail p {
      color: #c9c2d9;
      font-size: 13px;
      line-height: 1.7;
    }

    .mv-export-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 22px;
    }

    .mv-export-actions button {
      cursor: pointer;
      border: 1px solid #8b68ce;
      border-radius: 8px;
      background: linear-gradient(120deg, #6e42bd, #a05cce);
      color: white;
      padding: 12px 18px;
      font-weight: 700;
    }

    .mv-export-actions button:hover {
      filter: brightness(1.15);
    }

    .mv-disclaimer {
      color: #928ba6;
      font-size: 11px;
      line-height: 1.6;
      margin-top: 18px;
    }

    @media(max-width: 600px) {
      .mv-scene-grid {
        grid-template-columns: 1fr;
      }

      .mv-production-details {
        padding: 15px;
      }
    }
  `;

  document.head.appendChild(style);
}

/* ---------------------------------------------------------
   UPDATE PRODUCTION METADATA
--------------------------------------------------------- */

function updateMetadata(data) {
  const values = {
    metaStyle: data.style,
    metaRatio: data.ratio,
    metaDuration: data.duration
  };

  Object.entries(values).forEach(([id, value]) => {
    const element = get(id);
    if (element) element.textContent = value;
  });
}

/* ---------------------------------------------------------
   FORM SUBMISSION
--------------------------------------------------------- */

if (form) {
  injectStudioStyles();

  form.addEventListener("submit", event => {
    event.preventDefault();

    const promptElement = get("prompt");

    const data = {
      prompt: promptElement?.value.trim() || "",
      style: get("style")?.value || "Anime",
      duration: get("duration")?.value || "15",
      ratio: get("ratio")?.value || "16:9",
      quality: get("quality")?.value || "1080p",

      dialogue: get("dialogue")?.checked ?? true,
      voice: get("voice")?.checked ?? true,
      music: get("music")?.checked ?? true,
      sfx: get("sfx")?.checked ?? true,
      lipsync: get("lipsync")?.checked ?? true,

      language: get("language")?.value || "English",
      mood: get("mood")?.value || "Emotional",
      musicMood: get("musicMood")?.value || "Cinematic",
      voiceType: get("voiceType")?.value || "Natural"
    };

    if (data.prompt.length < 10) {
      promptElement?.focus();
      return;
    }

    updateMetadata(data);

    const theme = detectTheme(data.style, data.prompt);
    const plan = createScenePlan(data);

    renderStoryboard(data, plan, theme);

    const outputPanel = get("outputPanel");

    outputPanel?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
} else {
  console.warn(
    "MOTIONVERSE AI: animeForm was not found. Check anime.html."
  );
}
