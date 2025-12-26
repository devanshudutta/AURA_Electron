const video = document.getElementById("wallpaper");

function applyWallpaper(wp) {
  if (!wp || !wp.path) return;

  video.src = wp.path;
  video.muted = wp.mute;
  video.play();
}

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


window.api.onWallpaperChange(wp => {
  applyWallpaper(wp);
});
