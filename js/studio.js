
/* =========================================================
   MOTIONVERSE AI — STUDIO CONTROLLER
   File: js/studio.js
   Purpose: Shared navigation and department management
   ========================================================= */

(() => {
  "use strict";

  const Studio = {
    config: {
      storageKey: "motionverse_active_department",
      projectKey: "motionverse_current_project"
    },

    departments: {
      dashboard: {
        name: "Studio Dashboard",
        page: "index.html"
      },

      anime: {
        name: "Anime Forge",
        page: "anime.html"
      },

      video: {
        name: "Video Studio",
        page: "video.html"
      },

      image: {
        name: "Image Studio",
        page: "image.html"
      },

      music: {
        name: "Music Studio",
        page: "music.html"
      },

      story: {
        name: "Story Lab",
        page: "story.html"
      }
    },

    init() {
      this.setActiveDepartment();
      this.setupDepartmentLinks();
      this.setupSidebar();
      this.setupProjectContext();
      this.setupPageTransitions();

      console.log("MOTIONVERSE AI Studio Controller initialized.");
    },

    // Identify the current department from the page URL.
    getCurrentDepartment() {
      const filename = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();

      for (const [key, department] of Object.entries(this.departments)) {
        if (department.page.toLowerCase() === filename) {
          return key;
        }
      }

      return "dashboard";
    },

    // Highlight the current department in navigation.
    setActiveDepartment() {
      const current = this.getCurrentDepartment();

      document.querySelectorAll("[data-department]").forEach(link => {
        const department = link.dataset.department;

        link.classList.toggle(
          "active",
          department === current
        );

        if (department === current) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      localStorage.setItem(
        this.config.storageKey,
        current
      );
    },

    // Connect department navigation links.
    setupDepartmentLinks() {
      document.querySelectorAll("[data-department]").forEach(link => {
        link.addEventListener("click", event => {
          const department = link.dataset.department;
          const target = this.departments[department];

          if (!target) {
            event.preventDefault();
            console.warn("Unknown department:", department);
            return;
          }

          event.preventDefault();
          this.navigate(target.page);
        });
      });
    },

    // Navigate to another studio page.
    navigate(page) {
      if (!page || typeof page !== "string") return;

      const safePages = Object.values(this.departments)
        .map(department => department.page);

      if (!safePages.includes(page)) {
        console.warn("Navigation blocked:", page);
        return;
      }

      window.location.href = page;
    },

    // Mobile sidebar controls.
    setupSidebar() {
      const sidebar = document.querySelector(".sidebar");
      const menuButton = document.querySelector("#menuButton");

      if (!sidebar || !menuButton) return;

      menuButton.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("open");

        menuButton.setAttribute(
          "aria-expanded",
          String(isOpen)
        );
      });

      document.addEventListener("click", event => {
        if (
          window.innerWidth <= 768 &&
          sidebar.classList.contains("open") &&
          !sidebar.contains(event.target) &&
          !menuButton.contains(event.target)
        ) {
          sidebar.classList.remove("open");
          menuButton.setAttribute("aria-expanded", "false");
        }
      });
    },

    // Keep the current project available across departments.
    setupProjectContext() {
      const projectName = document.querySelector(
        "[data-current-project]"
      );

      const savedProject = localStorage.getItem(
        this.config.projectKey
      );

      if (projectName && savedProject) {
        projectName.textContent = savedProject;
      }

      document.querySelectorAll("[data-save-project]").forEach(input => {
        input.addEventListener("change", () => {
          const value = input.value.trim();

          if (value) {
            localStorage.setItem(
              this.config.projectKey,
              value
            );
          }
        });
      });
    },

    // Add a small transition class before navigation.
    setupPageTransitions() {
      document.querySelectorAll("[data-department]").forEach(link => {
        link.addEventListener("click", () => {
          document.body.classList.add("page-leaving");
        });
      });
    },

    // Public helper: get the current project name.
    getProject() {
      return localStorage.getItem(this.config.projectKey) || "";
    },

    // Public helper: save a project name.
    setProject(name) {
      if (!name || typeof name !== "string") return;

      localStorage.setItem(
        this.config.projectKey,
        name.trim()
      );
    },

    // Public helper: open a department.
    openDepartment(name) {
      const department = this.departments[name];

      if (!department) {
        console.warn("Department not found:", name);
        return;
      }

      this.navigate(department.page);
    }
  };

  // Make the controller available to other scripts.
  window.MotionVerseStudio = Studio;

  // Start after the HTML has loaded.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      Studio.init();
    });
  } else {
    Studio.init();
  }

})();
