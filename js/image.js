
/* =========================================================
   MOTIONVERSE AI — IMAGE STUDIO
   Real AI Generation • ComfyUI Backend Integration
   ========================================================= */

const ImageStudio = (() => {
    "use strict";

    const API_BASE = (
        window.MOTIONVERSE_API_BASE ||
        "http://127.0.0.1:8000"
    ).replace(/\/+$/, "");

    const STORAGE_KEY = "motionverse_image_projects_v1";

    let projects = [];
    let currentProjectId = null;
    let previewUrl = null;
    let generatedImageUrl = null;
    let isGenerating = false;
    let pollCancelled = false;

    const $ = id => document.getElementById(id);

    const getValue = (id, fallback = "") =>
        $(id)?.value ?? fallback;

    const setText = (id, value) => {
        const element = $(id);
        if (element) element.textContent = value;
    };

    function toast(message, type = "info") {
        const element = $("imageToast");

        if (!element) {
            console.log(`[MotionVerse ${type}] ${message}`);
            return;
        }

        element.textContent = message;
        element.className = `image-toast show ${type}`;

        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => {
            element.classList.remove("show");
        }, 3500);
    }

    function setStatus(message, type = "info") {
        const element = $("imageGenerationStatus");
        if (!element) return;

        element.textContent = message;
        element.dataset.status = type;
    }

    function getProjects() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    }

    function saveProjects() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(projects)
            );
        } catch (error) {
            console.error("Project saving failed:", error);
            toast("Unable to save projects in browser storage.", "error");
        }
    }

    function getCurrentProject() {
        return projects.find(
            project => project.id === currentProjectId
        );
    }

    function readForm() {
        return {
            name: getValue("imageProjectName", "Untitled Artwork"),
            prompt: getValue("imagePrompt").trim(),
            negativePrompt: getValue("imageNegativePrompt").trim(),
            style: getValue("imageStyle", "cinematic"),
            ratio: getValue("imageRatio", "1:1"),
            resolution: getValue("imageResolution", "1024"),
            quality: getValue("imageQuality", "high"),
            lighting: getValue("imageLighting", "cinematic"),
            color: getValue("imageColor", "vibrant")
        };
    }

    function updateCurrentProject() {
        const project = getCurrentProject();
        if (!project) return;

        Object.assign(project, readForm());
        project.updatedAt = new Date().toISOString();
    }

    function loadForm(project) {
        if (!project) return;

        const fields = {
            imageProjectName: project.name,
            imagePrompt: project.prompt,
            imageNegativePrompt: project.negativePrompt,
            imageStyle: project.style,
            imageRatio: project.ratio,
            imageResolution: project.resolution,
            imageQuality: project.quality,
            imageLighting: project.lighting,
            imageColor: project.color
        };

        Object.entries(fields).forEach(([id, value]) => {
            if ($(id) && value !== undefined) {
                $(id).value = value;
            }
        });

        updatePromptCount();
    }

    function createProject() {
        if (isGenerating) {
            toast("Wait for image generation to finish first.", "warning");
            return;
        }

        const project = {
            id: crypto.randomUUID
                ? crypto.randomUUID()
                : String(Date.now()),

            name: "Untitled Artwork",
            prompt: "",
            negativePrompt: "",
            style: "cinematic",
            ratio: "1:1",
            resolution: "1024",
            quality: "high",
            lighting: "cinematic",
            color: "vibrant",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        projects.unshift(project);
        currentProjectId = project.id;

        saveProjects();
        loadForm(project);
        renderProjects();
        clearPreview();

        toast("New image project created.", "success");
    }

    function saveProject() {
        if (!currentProjectId) {
            createProject();
            return;
        }

        updateCurrentProject();
        saveProjects();
        renderProjects();

        toast("Image project saved.", "success");
    }

    function deleteProject(id) {
        if (isGenerating) {
            toast("Wait for generation to finish first.", "warning");
            return;
        }

        projects = projects.filter(project => project.id !== id);

        if (currentProjectId === id) {
            currentProjectId = null;
            clearPreview();

            if (projects.length) {
                currentProjectId = projects[0].id;
                loadForm(projects[0]);
            } else {
                createProject();
            }
        }

        saveProjects();
        renderProjects();
        toast("Project deleted.", "success");
    }

    function selectProject(id) {
        if (isGenerating) {
            toast("Wait for generation to finish first.", "warning");
            return;
        }

        const project = projects.find(item => item.id === id);
        if (!project) return;

        currentProjectId = id;
        loadForm(project);
        clearPreview();
        renderProjects();
    }

    function renderProjects() {
        const container = $("imageProjectList");
        if (!container) return;

        container.replaceChildren();

        if (!projects.length) {
            container.textContent = "No saved projects yet.";
            return;
        }

        projects.forEach(project => {
            const card = document.createElement("div");
            card.className = "image-project-item";

            if (project.id === currentProjectId) {
                card.classList.add("active");
            }

            const title = document.createElement("span");
            title.textContent = project.name || "Untitled Artwork";

            const openButton = document.createElement("button");
            openButton.type = "button";
            openButton.textContent = "Open";
            openButton.addEventListener("click", () => {
                selectProject(project.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deleteProject(project.id);
            });

            card.append(title, openButton, deleteButton);
            container.appendChild(card);
        });
    }

    function updatePromptCount() {
        const prompt = $("imagePrompt");
        const counter = $("imagePromptCount");

        if (prompt && counter) {
            counter.textContent = prompt.value.length;
        }
    }

    function clearPreview() {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        generatedImageUrl = null;

        const image = $("imagePreview");
        const empty = $("imagePreviewEmpty");

        if (image) {
            image.removeAttribute("src");
            image.style.display = "none";
        }

        if (empty) empty.style.display = "";
        
        const oldDownload = $("generatedImageDownload");
        if (oldDownload) oldDownload.remove();
    }

    function displayImage(url, isGenerated = false) {
        const image = $("imagePreview");
        const empty = $("imagePreviewEmpty");

        if (!image) {
            toast("Image preview element was not found.", "error");
            return;
        }

        image.onload = () => {
            image.style.display = "block";
            if (empty) empty.style.display = "none";
        };

        image.onerror = () => {
            setStatus("Could not load the image preview.", "error");
            if (empty) empty.style.display = "";
        };

        image.src = url;
        image.style.display = "block";

        if (empty) empty.style.display = "none";

        if (isGenerated) {
            generatedImageUrl = url;
            addDownloadButton(url);
        }
    }

    function addDownloadButton(url) {
        const preview = $("imagePreview");
        if (!preview) return;

        let button = $("generatedImageDownload");

        if (!button) {
            button = document.createElement("button");
            button.id = "generatedImageDownload";
            button.type = "button";
            button.textContent = "Download Artwork";

            button.style.marginTop = "12px";
            button.style.padding = "11px 18px";
            button.style.borderRadius = "10px";
            button.style.cursor = "pointer";

            preview.insertAdjacentElement("afterend", button);
        }

        button.onclick = async () => {
            try {
                button.disabled = true;
                button.textContent = "Preparing download...";

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Image download failed.");
                }

                const blob = await response.blob();
                const objectUrl = URL.createObjectURL(blob);

                const link = document.createElement("a");
                link.href = objectUrl;
                link.download = `motionverse-artwork-${Date.now()}.png`;

                document.body.appendChild(link);
                link.click();
                link.remove();

                URL.revokeObjectURL(objectUrl);

                button.textContent = "Download Artwork";
                toast("Artwork downloaded.", "success");
            } catch (error) {
                console.error(error);
                button.textContent = "Download Artwork";
                toast("Download failed. Try again.", "error");
            } finally {
                button.disabled = false;
            }
        };
    }

    function previewUpload(file) {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast("Please select a valid image file.", "error");
            return;
        }

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        previewUrl = URL.createObjectURL(file);
        generatedImageUrl = null;

        const oldDownload = $("generatedImageDownload");
        if (oldDownload) oldDownload.remove();

        displayImage(previewUrl);
        setStatus("Local image preview loaded.", "success");
    }

    async function apiRequest(path, options = {}) {
        const response = await fetch(`${API_BASE}${path}`, {
            ...options,
            headers: {
                ...(options.body ? {
                    "Content-Type": "application/json"
                } : {}),
                ...(options.headers || {})
            }
        });

        let data;

        try {
            data = await response.json();
        } catch {
            data = {};
        }

        if (!response.ok) {
            throw new Error(
                data.detail ||
                data.message ||
                `Server returned HTTP ${response.status}`
            );
        }

        return data;
    }

    async function checkBackend() {
        try {
            const data = await apiRequest("/api/health");
            console.log("MotionVerse backend health:", data);
            return true;
        } catch (error) {
            console.error("Backend connection failed:", error);
            return false;
        }
    }

    async function pollGeneration(promptId) {
        const maxAttempts = 180;
        const delay = 2000;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            if (pollCancelled) {
                throw new Error("Generation was cancelled.");
            }

            await new Promise(resolve => setTimeout(resolve, delay));

            setStatus("Generating artwork with AI...", "processing");

            const result = await apiRequest(
                `/api/status/${encodeURIComponent(promptId)}`
            );

            if (result.status === "completed") {
                const images = result.images || [];

                if (!images.length) {
                    throw new Error(
                        "Generation finished, but no image was returned."
                    );
                }

                return images;
            }

            if (result.status === "failed" || result.status === "error") {
                throw new Error(
                    result.message || "AI image generation failed."
                );
            }
        }

        throw new Error(
            "Generation is taking too long. Check ComfyUI for its status."
        );
    }

    async function generateImage() {
        if (isGenerating) return;

        const form = readForm();

        if (form.prompt.length < 3) {
            toast("Enter a creative prompt first.", "warning");
            $("imagePrompt")?.focus();
            return;
        }

        const resolution = Number(form.resolution);

        if (!Number.isFinite(resolution) || resolution < 512 || resolution > 2048) {
            toast("Choose a resolution between 512 and 2048.", "warning");
            return;
        }

        isGenerating = true;
        pollCancelled = false;

        const button = $("generateImageButton");

        if (button) {
            button.disabled = true;
            button.textContent = "Generating...";
        }

        setStatus("Connecting to MOTIONVERSE AI backend...", "processing");

        try {
            const health = await checkBackend();

            if (!health) {
                throw new Error(
                    "Cannot connect to the local backend. Start backend/app.py first."
                );
            }

            setStatus("Submitting your creative prompt...", "processing");

            const request = {
                prompt: form.prompt,
                negative_prompt: form.negativePrompt,
                style: form.style,
                aspect_ratio: form.ratio,
                resolution,
                quality: form.quality,
                lighting: form.lighting
            };

            const submission = await apiRequest("/api/generate", {
                method: "POST",
                body: JSON.stringify(request)
            });

            const promptId = submission.prompt_id;

            if (!promptId) {
                throw new Error("The backend did not return a generation ID.");
            }

            setStatus("Prompt submitted. AI is generating your artwork...", "processing");

            const images = await pollGeneration(promptId);

            setStatus("Retrieving your generated artwork...", "processing");

            const firstImage = images[0];

            if (!firstImage.filename) {
                throw new Error("The generated image has no filename.");
            }

            const params = new URLSearchParams({
                filename: firstImage.filename,
                subfolder: firstImage.subfolder || "",
                type: firstImage.type || "output"
            });

            const imageUrl = `${API_BASE}/api/image?${params.toString()}`;

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
                previewUrl = null;
            }

            displayImage(imageUrl, true);

            updateCurrentProject();

            const project = getCurrentProject();

            if (project) {
                project.generatedAt = new Date().toISOString();
                project.generationId = promptId;
                project.generatedImageUrl = imageUrl;
            }

            saveProjects();
            renderProjects();

            setStatus("Your AI artwork is ready!", "success");
            toast("AI image generated successfully.", "success");

        } catch (error) {
            console.error("Image generation error:", error);

            setStatus(error.message || "Image generation failed.", "error");
            toast(error.message || "Generation failed.", "error");

        } finally {
            isGenerating = false;

            if (button) {
                button.disabled = false;
                button.textContent = "Generate AI Image";
            }
        }
    }

    function copyPrompt() {
        const prompt = getValue("imagePrompt");

        if (!prompt.trim()) {
            toast("There is no prompt to copy.", "warning");
            return;
        }

        navigator.clipboard.writeText(prompt)
            .then(() => toast("Prompt copied.", "success"))
            .catch(() => toast("Could not copy prompt.", "error"));
    }

    function clearPrompt() {
        if ($("imagePrompt")) $("imagePrompt").value = "";
        updatePromptCount();
        toast("Prompt cleared.", "success");
    }

    function exportProject() {
        updateCurrentProject();

        const project = getCurrentProject() || readForm();

        const data = {
            application: "MOTIONVERSE AI",
            studio: "Image Studio",
            exportedAt: new Date().toISOString(),
            project
        };

        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "motionverse-image-project.json";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        toast("Project exported.", "success");
    }

    function bindEvents() {
        $("createImageProject")?.addEventListener("click", createProject);
        $("saveImageProject")?.addEventListener("click", saveProject);
        $("exportImageProject")?.addEventListener("click", exportProject);

        $("generateImageButton")?.addEventListener("click", generateImage);

        $("copyImagePrompt")?.addEventListener("click", copyPrompt);
        $("clearImagePrompt")?.addEventListener("click", clearPrompt);

        $("imageUpload")?.addEventListener("change", event => {
            previewUpload(event.target.files?.[0]);
        });

        $("imagePrompt")?.addEventListener("input", () => {
            updatePromptCount();
            updateCurrentProject();
        });

        [
            "imageProjectName",
            "imageNegativePrompt",
            "imageStyle",
            "imageRatio",
            "imageResolution",
            "imageQuality",
            "imageLighting",
            "imageColor"
        ].forEach(id => {
            $(id)?.addEventListener("change", updateCurrentProject);
        });
    }

    function init() {
        projects = getProjects();

        bindEvents();

        if (projects.length) {
            currentProjectId = projects[0].id;
            loadForm(projects[0]);
        } else {
            createProject();
        }

        renderProjects();
        updatePromptCount();

        setStatus(
            "Image Studio ready. Connect the local AI backend to generate artwork.",
            "info"
        );

        console.log("MOTIONVERSE AI Image Studio initialized.");
    }

    return {
        init,
        createProject,
        saveProject,
        exportProject,
        generateImage,
        checkBackend
    };
})();

window.MotionVerseImage = ImageStudio;

document.addEventListener("DOMContentLoaded", ImageStudio.init);
