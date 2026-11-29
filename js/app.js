
const themeButton = document.getElementById("themeButton");

if (themeButton) {
  const savedTheme = localStorage.getItem("motionverse-theme");

  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
  }

  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    const currentTheme = document.body.classList.contains("light-mode")
      ? "light"
      : "dark";

    localStorage.setItem("motionverse-theme", currentTheme);
  });
}
