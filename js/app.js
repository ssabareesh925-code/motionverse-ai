
/* =========================================================
   MOTIONVERSE AI — MAIN APPLICATION CONTROLLER
   File: js/app.js
   Responsibilities:
   - Dashboard project management
   - Local project storage
   - Create and delete projects
   - Theme preference
   - Sidebar navigation
   ========================================================= */

(() => {
  "use strict";

  const MotionVerse = {
    storageKey: "motionverse_projects_v1",
    themeKey: "motionverse-theme",

    $: (selector, parent = document) =>
      parent.querySelector(selector),

    $$: (selector, parent = document) =>
      [...parent.querySelectorAll(selector)],

    // Safely escape user-entered text
    escapeHTML(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[char]);
    },

    // Read projects
    getProjects() {
      try {
        const data = JSON.parse(
          localStorage.getItem(this.storageKey) || "[]"
        );

        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    },

    // Save projects
    saveProjects(projects) {
      try {
        localStorage.setItem(
          this.storageKey,
          JSON.stringify(projects)
        );
        return true;
      } catch (error) {
        console.error("Project storage failed:", error);
        this.toast("Unable to save project on this device.");
        return false;
      }
    },

    // Notification
    toast(message) {
      const toast = this.$("#toast");

      if (!toast) {
        console.info(message);
        return;
      }

      toast.textContent = message;
      toast.classList.add("show");

      clearTimeout(this.toastTimer);

      this.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
      }, 2600);
    },

    // Render dashboard projects
    renderProjects() {
      const projects = this.getProjects();
      const projectList = this.$("#projectList");
      const projectCount = this.$("#projectCount");

      if (projectCount) {
        projectCount.textContent = projects.length;
      }

      if (!projectList) return;

      if (projects.length === 0) {
        projectList.innerHTML = `
          <div class="empty-projects">
            <div class="empty-icon">✦</div>
            <h3>Your creative universe starts here.</h3>
            <p>Create a project to begin your production.</p>
          </div>
        `;
        return;
      }

      projectList.innerHTML = projects.map(project => `
        <article class="project-card" data-project-id="${this.escapeHTML(project.id)}">
          <div class="project-card-top">
            <span class="project-symbol">✦</span>
            <span class="project-status">IN DEVELOPMENT</span>
          </div>

          <h3>${this.escapeHTML(project.name)}</h3>

          <p>${this.escapeHTML(project.department || "Creative Studio")}</p>

          <div class="project-card-footer">
            <span>${this.escapeHTML(project.created || "Recently created")}</span>
            <button
              type="button"
              class="delete-project"
              data-delete-project="${this.escapeHTML(project.id)}"
              aria-label="Delete ${this.escapeHTML(project.name)}"
            >Delete</button>
          </div>
        </article>
      `).join("");
    },

    // Open project creation modal
    openModal() {
      const modal = this.$("#modal");
      if (!modal) return;

      modal.classList.add("show");
      modal.setAttribute("aria-hidden", "false");

      const nameInput = this.$("#projectName");

      if (nameInput) {
        nameInput.value = "";
        nameInput.focus();
      }
    },

    // Close modal
    closeModal() {
      const modal = this.$("#modal");
      if (!modal) return;

      modal.classList.remove("show");
      modal.setAttribute("aria-hidden", "true");
    },

    // Create project
    createProject() {
      const nameInput = this.$("#projectName");

      if (!nameInput) return;

      const name = nameInput.value.trim();

      if (!name) {
        this.toast("Enter a project name first.");
        nameInput.focus();
        return;
      }

      const departmentInput = this.$("#projectDepartment");
      const department = departmentInput
        ? departmentInput.value
        : "Creative Studio";

      const projects = this.getProjects();

      const project = {
        id: (
          globalThis.crypto?.randomUUID?.() ||
          `project-${Date.now()}-${Math.random().toString(16).slice(2)}`
        ),
        name,
        department,
        created: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      };

      projects.unshift(project);

      if (!this.saveProjects(projects)) return;

      this.renderProjects();
      this.closeModal();
      this.toast("Project created successfully.");
    },

    // Delete project
    deleteProject(id) {
      const projects = this.getProjects();
      const updated = projects.filter(
        project => String(project.id) !== String(id)
      );

      if (updated.length === projects.length) return;

      if (!this.saveProjects(updated)) return;

      this.renderProjects();
      this.toast("Project deleted.");
    },

    // Theme management
    applyTheme(theme) {
      const isLight = theme === "light";

      document.body.classList.toggle("light-mode", isLight);

      const themeButton = this.$("#themeButton");

      if (themeButton) {
        themeButton.setAttribute(
          "aria-label",
          isLight ? "Switch to dark mode" : "Switch to light mode"
        );

        themeButton.textContent = isLight ? "☾" : "☼";
      }

      try {
        localStorage.setItem(this.themeKey, theme);
      } catch (error) {
        console.warn("Theme preference could not be saved.", error);
      }
    },

    toggleTheme() {
      const isLight = document.body.classList.contains("light-mode");

      this.applyTheme(isLight ? "dark" : "light");
    },

    // Sidebar navigation
    toggleMenu() {
      const sidebar = this.$("#sidebar");

      if (sidebar) {
        sidebar.classList.toggle("open");
      }

      document.body.classList.toggle("menu-open");
    },

    closeMenu() {
      const sidebar = this.$("#sidebar");

      if (sidebar) {
        sidebar.classList.remove("open");
      }

      document.body.classList.remove("menu-open");
    },

    // Event listeners
    bindEvents() {
      document.addEventListener("click", event => {
        const deleteButton = event.target.closest(
          "[data-delete-project]"
        );

        if (deleteButton) {
          this.deleteProject(
            deleteButton.dataset.deleteProject
          );
          return;
        }

        if (event.target.closest("#themeButton")) {
          this.toggleTheme();
          return;
        }

        if (event.target.closest("#createProjectButton")) {
          this.openModal();
          return;
        }

        if (event.target.closest("#closeModal")) {
          this.closeModal();
          return;
        }

        if (event.target.closest("#saveProjectButton")) {
          this.createProject();
          return;
        }

        if (
          event.target.matches("#modal") &&
          event.target.classList.contains("show")
        ) {
          this.closeModal();
        }

        if (event.target.closest("#menuButton")) {
          this.toggleMenu();
          return;
        }

        if (event.target.closest(".sidebar .nav a")) {
          this.closeMenu();
        }
      });

      document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
          this.closeModal();
          this.closeMenu();
        }

        if (
          event.key === "Enter" &&
          this.$("#modal")?.classList.contains("show") &&
          document.activeElement === this.$("#projectName")
        ) {
          this.createProject();
        }
      });
    },

    // Initialize application
    init() {
      const savedTheme = (() => {
        try {
          return localStorage.getItem(this.themeKey);
        } catch {
          return null;
        }
      })();

      this.applyTheme(savedTheme || "dark");
      this.bindEvents();
      this.renderProjects();

      console.log("MOTIONVERSE AI — Studio initialized.");
    }
  };

  // Expose functions for existing inline HTML handlers
  window.openModal = () => MotionVerse.openModal();
  window.closeModal = () => MotionVerse.closeModal();
  window.createProject = () => MotionVerse.createProject();
  window.deleteProject = id => MotionVerse.deleteProject(id);
  window.toggleMenu = () => MotionVerse.toggleMenu();

  // Initialize after the document is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      MotionVerse.init();
    });
  } else {
    MotionVerse.init();
  }

  window.MotionVerse = MotionVerse;

})();
