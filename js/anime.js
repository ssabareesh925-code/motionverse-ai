
const form = document.getElementById("animeForm");

const get = id => document.getElementById(id);

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function createScenePlan(data) {
  const seconds = parseInt(data.duration, 10);
  const sceneCount = seconds <= 10 ? 2 : seconds <= 30 ? 3 : 5;

  const scenes = [
    "Establishing shot: introduce the environment and atmosphere.",
    "Character introduction: reveal the main character and their expression.",
    "Action development: build tension through movement and camera direction.",
    "Climax: deliver the central action or emotional moment.",
    "Final shot: end with a memorable cinematic composition."
  ].slice(0, sceneCount);

  return {
    scenes,
    dialogue: data.dialogue
      ? `Create ${data.language} dialogue in a ${data.mood.toLowerCase()} delivery. Write original lines that fit the characters and story.`
      : "Dialogue disabled for this production.",
    voice: data.voice
      ? `Voice direction: ${data.voiceType}. Match vocal expression to the character's emotion.`
      : "Voice acting disabled.",
    music: data.music
      ? `Background score: ${data.musicMood}. Adapt the intensity to the scene.`
      : "Background music disabled.",
    sfx: data.sfx
      ? "Plan appropriate environmental sounds, movement sounds and action impacts."
      : "Sound effects disabled.",
    lipsync: data.lipsync
      ? "Prepare dialogue timing markers for future synchronized mouth animation."
      : "Lip-sync planning disabled."
  };
}

function renderPlan(data, plan) {
  const output = get("sceneOutput");
  const empty = get("emptyOutput");

  empty.hidden = true;
  output.hidden = false;

  const sceneMarkup = plan.scenes.map((scene, index) => `
    <div class="scene-block">
      <h3>SCENE ${String(index + 1).padStart(2, "0")}</h3>
      <p>${escapeHTML(scene)}</p>
    </div>
  `).join("");

  output.innerHTML = `
    <div class="scene-block">
      <h3>PRODUCTION SETTINGS</h3>
      <p>${escapeHTML(data.style)} · ${escapeHTML(data.duration)} · ${escapeHTML(data.ratio)} · ${escapeHTML(data.quality)}</p>
    </div>
    ${sceneMarkup}
    <div class="scene-block"><h3>CHARACTER DIALOGUE</h3><p>${escapeHTML(plan.dialogue)}</p></div>
    <div class="scene-block"><h3>VOICE DIRECTION</h3><p>${escapeHTML(plan.voice)}</p></div>
    <div class="scene-block"><h3>MUSIC DIRECTION</h3><p>${escapeHTML(plan.music)}</p></div>
    <div class="scene-block"><h3>SOUND EFFECTS</h3><p>${escapeHTML(plan.sfx)}</p></div>
    <div class="scene-block"><h3>LIP-SYNC</h3><p>${escapeHTML(plan.lipsync)}</p></div>
    <button class="scene-copy" id="copyPlan">Copy production plan</button>
  `;

  const copyButton = get("copyPlan");
  copyButton.addEventListener("click", async () => {
    const text = [
      "MOTIONVERSE AI — ANIME PRODUCTION PLAN",
      `Prompt: ${data.prompt}`,
      `Style: ${data.style}`,
      `Duration: ${data.duration}`,
      `Aspect ratio: ${data.ratio}`,
      "",
      ...plan.scenes.map((scene, i) => `Scene ${i + 1}: ${scene}`),
      "",
      `Dialogue: ${plan.dialogue}`,
      `Voice: ${plan.voice}`,
      `Music: ${plan.music}`,
      `Sound effects: ${plan.sfx}`,
      `Lip-sync: ${plan.lipsync}`
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      copyButton.textContent = "Copied production plan ✓";
    } catch {
      copyButton.textContent = "Clipboard unavailable — select and copy";
    }
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const data = {
    prompt: get("prompt").value.trim(),
    style: get("style").value,
    duration: get("duration").value,
    ratio: get("ratio").value,
    quality: get("quality").value,
    dialogue: get("dialogue").checked,
    voice: get("voice").checked,
    music: get("music").checked,
    sfx: get("sfx").checked,
    lipsync: get("lipsync").checked,
    language: get("language").value,
    mood: get("mood").value,
    musicMood: get("musicMood").value,
    voiceType: get("voiceType").value
  };

  if (data.prompt.length < 10) {
    get("prompt").focus();
    return;
  }

  get("metaStyle").textContent = data.style;
  get("metaRatio").textContent = data.ratio;
  get("metaDuration").textContent = data.duration;

  const plan = createScenePlan(data);
  renderPlan(data, plan);

  get("outputPanel").scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
});
