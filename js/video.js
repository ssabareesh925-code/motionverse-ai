
/* =========================================================
   MOTIONVERSE AI — VIDEO STUDIO
   File: js/video.js
   Features:
   - Video project management
   - Scene-by-scene planning
   - Prompt writing
   - Video upload and preview
   - Local project saving
   - JSON export
   ========================================================= */

(() => {
  "use strict";

  const VideoStudio = {
    storageKey: "motionverse_video_projects_v1",
    activeProject: null,
    previewUrl: null,

    settings: {
      ratio: "16:9",
      resolution: "1080p",
      style: "Cinematic",
      fps: "30"
    },

    init() {
      this.loadProjects();
      this.bindEvents();
      this.renderProjects();
      this.renderScenes();

      console.log("MOTIONVERSE AI — Video Studio initialized.");
    },

    getProjects() {
      try {
        return JSON.parse(localStorage.getItem(this.storageKey)) || [];
      } catch {
        return [];
      }
    },

    saveProjects(projects) {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(projects)
      );
    },

    loadProjects() {
      const projects = this.getProjects();

      if (projects.length > 0) {
        this.activeProject = projects[0];
      } else {
        this.activeProject = this.createDefaultProject();
      }
    },

    createDefaultProject() {
      return {
        id: this.createId(),
        name: "Untitled Video Project",
        prompt: "",
        scenes: [],
        settings: { ...this.settings },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    },

    createId() {
      return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8)
      );
    },

    bindEvents() {
      this.on("createVideoProject", "click", () => {
        this.createProject();
      });

      this.on("saveVideoProject", "click", () => {
        this.saveCurrentProject();
      });

      this.on("addVideoScene", "click", () => {
        this.addScene();
      });

      this.on("exportVideoProject", "click", () => {
        this.exportProject();
      });

      this.on("videoPrompt", "input", value => {
        this.updateProject({ prompt: value });
      });

      this.on("videoProjectName", "input", value => {
        this.updateProject({ name: value });
      });

      this.on("videoRatio", "change", value => {
        this.updateSetting("ratio", value);
      });

      this.on("videoResolution", "change", value => {
        this.updateSetting("resolution", value);
      });

      this.on("videoStyle", "change", value => {
        this.updateSetting("style", value);
      });

      this.on("videoFPS", "change", value => {
        this.updateSetting("fps", value);
      });

      this.on("videoUpload", "change", (_, element) => {
        this.previewVideo(element.files?.[0]);
      });
    },

    on(id, event, callback) {
      const element = document.getElementById(id);
      if (!element) return;

      element.addEventListener(event, e => {
        callback(
          event === "input" || event === "change"
            ? e.target.value
            : undefined,
          e.target
        );
      });
    },

    createProject() {
      const project = this.createDefaultProject();

      project.name =
        `Video Project ${this.getProjects().length + 1}`;

      this.activeProject = project;

      const projects = this.getProjects();
      projects.unshift(project);

      this.saveProjects(projects);
      this.renderAll();
      this.notify("New video project created.");
    },

    updateProject(changes) {
      if (!this.activeProject) return;

      Object.assign(this.activeProject, changes);
      this.activeProject.updatedAt = new Date().toISOString();
    },

    updateSetting(key, value) {
      this.settings[key] = value;

      if (this.activeProject) {
        this.activeProject.settings = {
          ...this.settings
        };
      }
    },

    addScene() {
      if (!this.activeProject) return;

      const scene = {
        id: this.createId(),
        title: `Scene ${this.activeProject.scenes.length + 1}`,
        description: "",
        duration: 5,
        camera: "Wide shot",
        movement: "Slow cinematic movement",
        dialogue: "",
        sound: "",
        prompt: ""
      };

      this.activeProject.scenes.push(scene);

      this.saveCurrentProject();
      this.renderScenes();
      this.notify("Scene added to timeline.");
    },

    updateScene(sceneId, changes) {
      const scene = this.activeProject?.scenes.find(
        item => item.id === sceneId
      );

      if (!scene) return;

      Object.assign(scene, changes);
      this.activeProject.updatedAt = new Date().toISOString();

      this.saveCurrentProject(false);
    },

    deleteScene(sceneId) {
      if (!this.activeProject) return;

      this.activeProject.scenes =
        this.activeProject.scenes.filter(
          scene => scene.id !== sceneId
        );

      this.saveCurrentProject();
      this.renderScenes();
      this.notify("Scene removed.");
    },

    saveCurrentProject(showMessage = true) {
      if (!this.activeProject) return;

      this.activeProject.settings = {
        ...this.settings
      };

      this.activeProject.updatedAt = new Date().toISOString();

      const projects = this.getProjects();

      const index = projects.findIndex(
        project => project.id === this.activeProject.id
      );

      if (index >= 0) {
        projects[index] = this.activeProject;
      } else {
        projects.unshift(this.activeProject);
      }

      this.saveProjects(projects);
      this.renderProjects();

      if (showMessage) {
        this.notify("Project saved successfully.");
      }
    },

    deleteProject(projectId) {
      const projects = this.getProjects().filter(
        project => project.id !== projectId
      );

      this.saveProjects(projects);

      if (this.activeProject?.id === projectId) {
        this.activeProject =
          projects[0] || this.createDefaultProject();
      }

      this.renderAll();
      this.notify("Project deleted.");
    },

    openProject(projectId) {
      const project = this.getProjects().find(
        item => item.id === projectId
      );

      if (!project) return;

      this.activeProject = project;
      this.settings = {
        ...this.settings,
        ...(project.settings || {})
      };

      this.renderAll();
      this.notify("Project opened.");
    },

    renderAll() {
      this.renderProjectDetails();
      this.renderScenes();
      this.renderProjects();
      this.renderSettings();
    },

    renderProjectDetails() {
      if (!this.activeProject) return;

      const name = document.getElementById("videoProjectName");
      const prompt = document.getElementById("videoPrompt");

      if (name) name.value = this.activeProject.name || "";
      if (prompt) prompt.value = this.activeProject.prompt || "";
    },

    renderSettings() {
      const fields = {
        videoRatio: this.settings.ratio,
        videoResolution: this.settings.resolution,
        videoStyle: this.settings.style,
        videoFPS: this.settings.fps
      };

      Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.value = value;
      });
    },

    renderScenes() {
      const container = document.getElementById("videoSceneList");
      if (!container || !this.activeProject) return;

      const scenes = this.activeProject.scenes;

      if (!scenes.length) {
        container.innerHTML = `
          <div class="video-empty-state">
            <h3>Your timeline is empty</h3>
            <p>Add your first scene to start planning your video.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = scenes.map((scene, index) => `
        <article class="video-scene-card" data-scene="${scene.id}">
          <div class="video-scene-heading">
            <div>
              <span class="video-scene-number">
                SCENE ${String(index + 1).padStart(2, "0")}
              </span>
              <h3>${this.escapeHTML(scene.title)}</h3>
            </div>
            <button
              type="button"
              class="video-delete-scene"
              data-delete-scene="${scene.id}"
              aria-label="Delete scene"
            >×</button>
          </div>

          <label>
            Scene title
            <input
              type="text"
              data-field="title"
              value="${this.escapeHTML(scene.title)}"
            >
          </label>

          <label>
            Visual description
            <textarea data-field="description"
              placeholder="Describe what happens in this scene...">${this.escapeHTML(scene.description)}</textarea>
          </label>

          <label>
            Scene generation prompt
            <textarea data-field="prompt"
              placeholder="Describe the visuals, lighting, atmosphere and action...">${this.escapeHTML(scene.prompt)}</textarea>
          </label>

          <div class="video-scene-grid">
            <label>
              Duration (seconds)
              <input
                type="number"
                min="1"
                max="300"
                data-field="duration"
                value="${Number(scene.duration) || 5}"
              >
            </label>

            <label>
              Camera angle
              <select data-field="camera">
                ${this.option("Wide shot", scene.camera)}
                ${this.option("Close-up", scene.camera)}
                ${this.option("Medium shot", scene.camera)}
                ${this.option("Overhead shot", scene.camera)}
                ${this.option("Tracking shot", scene.camera)}
                ${this.option("Low angle", scene.camera)}
              </select>
            </label>
          </div>

          <label>
            Character dialogue
            <textarea data-field="dialogue"
              placeholder="Enter dialogue or narration...">${this.escapeHTML(scene.dialogue)}</textarea>
          </label>

          <label>
            Sound direction
            <input
              type="text"
              data-field="sound"
              value="${this.escapeHTML(scene.sound)}"
              placeholder="Music, ambience, sound effects..."
            >
          </label>
        </article>
      `).join("");

      container.querySelectorAll("[data-scene]").forEach(card => {
        const sceneId = card.dataset.scene;

        card.querySelectorAll("[data-field]").forEach(field => {
          field.addEventListener("change", () => {
            let value = field.value;

            if (field.dataset.field === "duration") {
              value = Math.max(1, Math.min(300, Number(value) || 5));
            }

            this.updateScene(sceneId, {
              [field.dataset.field]: value
            });
          });
        });
      });

      container.querySelectorAll("[data-delete-scene]").forEach(button => {
        button.addEventListener("click", () => {
          this.deleteScene(button.dataset.deleteScene);
        });
      });

      this.renderTimelineSummary();
    },

    option(label, selected) {
      const safeLabel = this.escapeHTML(label);

      return `
        <option value="${safeLabel}"
          ${label === selected ? "selected" : ""}>
          ${safeLabel}
        </option>
      `;
    },

    renderTimelineSummary() {
      const target = document.getElementById("videoTimelineDuration");
      if (!target || !this.activeProject) return;

      const total = this.activeProject.scenes.reduce(
        (sum, scene) => sum + (Number(scene.duration) || 0),
        0
      );

      target.textContent = `${total} seconds`;
    },

    renderProjects() {
      const container = document.getElementById("videoProjectList");
      if (!container) return;

      const projects = this.getProjects();

      if (!projects.length) {
        container.innerHTML = "<p>No saved video projects yet.</p>";
        return;
      }

      container.innerHTML = projects.map(project => `
        <div class="video-project-item">
          <button
            type="button"
            data-open-project="${project.id}"
            class="video-open-project"
          >
            <strong>${this.escapeHTML(project.name)}</strong>
            <span>${project.scenes.length} scenes</span>
          </button>

          <button
            type="button"
            data-delete-project="${project.id}"
            aria-label="Delete project"
          >×</button>
        </div>
      `).join("");

      container.querySelectorAll("[data-open-project]").forEach(button => {
        button.addEventListener("click", () => {
          this.openProject(button.dataset.openProject);
        });
      });

      container.querySelectorAll("[data-delete-project]").forEach(button => {
        button.addEventListener("click", () => {
          this.deleteProject(button.dataset.deleteProject);
        });
      });
    },

    previewVideo(file) {
      if (!file) return;

      if (!file.type.startsWith("video/")) {
        this.notify("Please select a valid video file.");
        return;
      }

      if (this.previewUrl) {
        URL.revokeObjectURL(this.previewUrl);
      }

      this.previewUrl = URL.createObjectURL(file);

      const video = document.getElementById("videoPreview");
      const empty = document.getElementById("videoPreviewEmpty");

      if (video) {
        video.src = this.previewUrl;
        video.load();
        video.hidden = false;
      }

      if (empty) empty.hidden = true;

      this.notify("Video preview loaded.");
    },

    exportProject() {
      if (!this.activeProject) return;

      const data = {
        application: "MOTIONVERSE AI",
        department: "Video Studio",
        exportDate: new Date().toISOString(),
        project: this.activeProject
      };

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download =
        `${this.fileName(this.activeProject.name)}.json`;

      anchor.click();

      URL.revokeObjectURL(url);
      this.notify("Project exported.");
    },

    fileName(name) {
      return (name || "video-project")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    },

    escapeHTML(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]);
    },

    notify(message) {
      const toast = document.getElementById("videoToast");

      if (toast) {
        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(this.toastTimer);

        this.toastTimer = setTimeout(() => {
          toast.classList.remove("show");
        }, 2500);

        return;
      }

      console.log("[Video Studio]", message);
    }
  };

  window.MotionVerseVideo = VideoStudio;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      VideoStudio.init();
    });
  } else {
    VideoStudio.init();
  }

})();
