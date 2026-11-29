
/* =========================================================
   MOTIONVERSE AI — IMAGE STUDIO
   File: js/image.js

   Features:
   - Image project management
   - Creative and negative prompts
   - Art style selection
   - Image dimensions and aspect ratio
   - Local image upload and preview
   - Saved projects
   - JSON project export

   Note: Actual AI image generation requires an API.
   ========================================================= */

(() => {
  "use strict";

  const ImageStudio = {
    storageKey: "motionverse_image_projects_v1",
    activeProject: null,
    previewUrl: null,
    toastTimer: null,

    settings: {
      style: "Digital Art",
      ratio: "1:1",
      resolution: "1024",
      quality: "High",
      lighting: "Cinematic",
      color: "Vibrant"
    },

    init() {
      this.loadProjects();
      this.bindEvents();
      this.renderAll();

      console.log("MOTIONVERSE AI — Image Studio initialized.");
    },

    // -----------------------------
    // PROJECT STORAGE
    // -----------------------------

    getProjects() {
      try {
        const projects = JSON.parse(
          localStorage.getItem(this.storageKey)
        );

        return Array.isArray(projects) ? projects : [];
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

    createId() {
      return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8)
      );
    },

    createDefaultProject() {
      return {
        id: this.createId(),
        name: "Untitled Image Project",
        prompt: "",
        negativePrompt: "",
        settings: { ...this.settings },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    },

    loadProjects() {
      const projects = this.getProjects();

      this.activeProject =
        projects[0] || this.createDefaultProject();

      if (this.activeProject.settings) {
        this.settings = {
          ...this.settings,
          ...this.activeProject.settings
        };
      }
    },

    createProject() {
      const project = this.createDefaultProject();

      project.name =
        `Image Project ${this.getProjects().length + 1}`;

      this.activeProject = project;
      this.settings = { ...project.settings };

      const projects = this.getProjects();
      projects.unshift(project);

      this.saveProjects(projects);
      this.renderAll();

      this.notify("New image project created.");
    },

    updateProject(changes) {
      if (!this.activeProject) return;

      Object.assign(this.activeProject, changes);

      this.activeProject.updatedAt =
        new Date().toISOString();
    },

    saveCurrentProject(showMessage = true) {
      if (!this.activeProject) return;

      this.activeProject.settings = {
        ...this.settings
      };

      this.activeProject.updatedAt =
        new Date().toISOString();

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
        this.notify("Image project saved.");
      }
    },

    openProject(id) {
      const project = this.getProjects().find(
        item => item.id === id
      );

      if (!project) return;

      this.activeProject = project;

      this.settings = {
        ...this.settings,
        ...(project.settings || {})
      };

      this.renderAll();
      this.notify("Image project opened.");
    },

    deleteProject(id) {
      const projects = this.getProjects().filter(
        project => project.id !== id
      );

      this.saveProjects(projects);

      if (this.activeProject?.id === id) {
        this.activeProject =
          projects[0] || this.createDefaultProject();

        this.settings = {
          ...this.settings,
          ...(this.activeProject.settings || {})
        };
      }

      this.renderAll();
      this.notify("Image project deleted.");
    },

    // -----------------------------
    // EVENT HANDLING
    // -----------------------------

    bindEvents() {
      this.on("imageProjectName", "input", value => {
        this.updateProject({ name: value });
      });

      this.on("imagePrompt", "input", value => {
        this.updateProject({ prompt: value });
        this.updatePromptCount();
      });

      this.on("imageNegativePrompt", "input", value => {
        this.updateProject({ negativePrompt: value });
      });

      this.on("imageStyle", "change", value => {
        this.updateSetting("style", value);
      });

      this.on("imageRatio", "change", value => {
        this.updateSetting("ratio", value);
      });

      this.on("imageResolution", "change", value => {
        this.updateSetting("resolution", value);
      });

      this.on("imageQuality", "change", value => {
        this.updateSetting("quality", value);
      });

      this.on("imageLighting", "change", value => {
        this.updateSetting("lighting", value);
      });

      this.on("imageColor", "change", value => {
        this.updateSetting("color", value);
      });

      this.on("createImageProject", "click", () => {
        this.createProject();
      });

      this.on("saveImageProject", "click", () => {
        this.saveCurrentProject();
      });

      this.on("exportImageProject", "click", () => {
        this.exportProject();
      });

      this.on("imageUpload", "change", (_, element) => {
        this.previewImage(element.files?.[0]);
      });

      this.on("clearImagePrompt", "click", () => {
        this.clearPrompt();
      });

      this.on("copyImagePrompt", "click", () => {
        this.copyPrompt();
      });

      this.on("generateImageButton", "click", () => {
        this.handleGenerate();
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

    // -----------------------------
    // SETTINGS
    // -----------------------------

    updateSetting(key, value) {
      this.settings[key] = value;

      this.activeProject.settings = {
        ...this.settings
      };

      this.activeProject.updatedAt =
        new Date().toISOString();
    },

    renderSettings() {
      const fields = {
        imageStyle: this.settings.style,
        imageRatio: this.settings.ratio,
        imageResolution: this.settings.resolution,
        imageQuality: this.settings.quality,
        imageLighting: this.settings.lighting,
        imageColor: this.settings.color
      };

      Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);

        if (element) {
          element.value = value;
        }
      });
    },

    // -----------------------------
    // IMAGE PROMPT MANAGEMENT
    // -----------------------------

    updatePromptCount() {
      const prompt = document.getElementById("imagePrompt");
      const counter = document.getElementById("imagePromptCount");

      if (!prompt || !counter) return;

      counter.textContent =
        `${prompt.value.length} characters`;
    },

    clearPrompt() {
      const prompt = document.getElementById("imagePrompt");

      if (!prompt) return;

      prompt.value = "";

      this.updateProject({ prompt: "" });
      this.updatePromptCount();

      this.notify("Creative prompt cleared.");
    },

    async copyPrompt() {
      const prompt = this.activeProject?.prompt || "";

      if (!prompt.trim()) {
        this.notify("Write a prompt first.");
        return;
      }

      try {
        await navigator.clipboard.writeText(prompt);
        this.notify("Prompt copied to clipboard.");
      } catch {
        this.notify("Clipboard access unavailable.");
      }
    },

    // -----------------------------
    // IMAGE PREVIEW
    // -----------------------------

    previewImage(file) {
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        this.notify("Please select a valid image file.");
        return;
      }

      if (file.size > 20 * 1024 * 1024) {
        this.notify("Image must be smaller than 20 MB.");
        return;
      }

      if (this.previewUrl) {
        URL.revokeObjectURL(this.previewUrl);
      }

      this.previewUrl = URL.createObjectURL(file);

      const image = document.getElementById("imagePreview");
      const empty = document.getElementById("imagePreviewEmpty");

      if (image) {
        image.src = this.previewUrl;
        image.hidden = false;
      }

      if (empty) {
        empty.hidden = true;
      }

      this.notify("Image preview loaded.");
    },

    // -----------------------------
    // GENERATION HANDLING
    // -----------------------------

    handleGenerate() {
      const prompt = this.activeProject?.prompt?.trim();

      if (!prompt) {
        this.notify("Enter an image prompt first.");
        return;
      }

      const output = document.getElementById("imageGenerationStatus");

      if (output) {
        output.textContent =
          "Your prompt is ready. Connect an image-generation service to create artwork.";
      }

      this.notify("Prompt prepared successfully.");
    },

    // -----------------------------
    // PROJECT RENDERING
    // -----------------------------

    renderAll() {
      this.renderProjectDetails();
      this.renderSettings();
      this.renderProjects();
      this.updatePromptCount();
    },

    renderProjectDetails() {
      if (!this.activeProject) return;

      const fields = {
        imageProjectName: this.activeProject.name,
        imagePrompt: this.activeProject.prompt,
        imageNegativePrompt: this.activeProject.negativePrompt
      };

      Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);

        if (element) {
          element.value = value || "";
        }
      });
    },

    renderProjects() {
      const container =
        document.getElementById("imageProjectList");

      if (!container) return;

      const projects = this.getProjects();

      if (!projects.length) {
        container.innerHTML =
          "<p class='image-empty-projects'>No saved image projects.</p>";

        return;
      }

      container.innerHTML = projects.map(project => `
        <div class="image-project-item">
          <button
            type="button"
            class="image-open-project"
            data-open-image="${project.id}"
          >
            <strong>${this.escapeHTML(project.name)}</strong>
            <span>${this.escapeHTML(project.settings?.style || "Digital Art")}</span>
          </button>

          <button
            type="button"
            class="image-delete-project"
            data-delete-image="${project.id}"
            aria-label="Delete project"
          >×</button>
        </div>
      `).join("");

      container.querySelectorAll("[data-open-image]").forEach(button => {
        button.addEventListener("click", () => {
          this.openProject(button.dataset.openImage);
        });
      });

      container.querySelectorAll("[data-delete-image]").forEach(button => {
        button.addEventListener("click", () => {
          this.deleteProject(button.dataset.deleteImage);
        });
      });
    },

    // -----------------------------
    // PROJECT EXPORT
    // -----------------------------

    exportProject() {
      if (!this.activeProject) return;

      const data = {
        application: "MOTIONVERSE AI",
        department: "Image Studio",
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

      this.notify("Image project exported.");
    },

    fileName(name) {
      return (name || "image-project")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    },

    // -----------------------------
    // UTILITIES
    // -----------------------------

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
      const toast = document.getElementById("imageToast");

      if (!toast) {
        console.log("[Image Studio]", message);
        return;
      }

      toast.textContent = message;
      toast.classList.add("show");

      clearTimeout(this.toastTimer);

      this.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
      }, 2500);
    }
  };

  window.MotionVerseImage = ImageStudio;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      ImageStudio.init();
    });
  } else {
    ImageStudio.init();
  }

})();
