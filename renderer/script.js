const video = document.getElementById("wallpaper");
const btn = document.getElementById("pick");


// Load local video safely
video.src = "../assets/wallpaper.mp4";

(async () => {
  const saved = await window.api.loadWallpaper();
  if (saved) {
    video.src = saved;
    video.play();
  } else {
    video.src = "../assets/wallpaper.mp4";
  }
})();

btn.addEventListener("click", async () => {
  const filePath = await window.api.pickVideo();
  if (filePath) {
    video.src = filePath;
    video.play();
     window.api.saveWallpaper(filePath);
  }});


// PANIC EXIT 🔥
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.close();
  }
});

window.addEventListener("blur", () => {
  video.pause();
});

window.addEventListener("focus", () => {
  video.play();
});

