const grid = document.getElementById("grid");
const modal = document.getElementById("modal");
const backdrop = document.querySelector(".modal-backdrop");
const preview = document.getElementById("modalPreview");
const mute = document.getElementById("mute");
const pause = document.getElementById("pause");
const loader = document.getElementById("loader");


let selectedWallpaper = null;

async function renderGrid() {
  const config = await window.api.getWallpapers();
  grid.innerHTML = "";

  config.wallpapers.forEach(wp => {
    const card = document.createElement("div");
    card.className = "wallpaper-card";
    card.innerHTML = `<video src="${wp.path}" muted loop></video>`;
    card.onclick = () => openModal(wp);
    grid.appendChild(card);
  });

    loader.style.display = "none";

}

function openModal(wp) {
  selectedWallpaper = wp;
  preview.src = wp.path;
  preview.play();
  mute.checked = wp.mute;
  pause.checked = wp.pauseOnFullscreen;
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  preview.pause();
  preview.src = "";
  selectedWallpaper = null;
}

document.getElementById("confirm").onclick = () => {
  selectedWallpaper.mute = mute.checked;
  selectedWallpaper.pauseOnFullscreen = pause.checked;
  window.api.setActive(selectedWallpaper.id);
  closeModal();
};

document.getElementById("cancel").onclick = closeModal;
backdrop.onclick = closeModal;

document.getElementById("add").onclick = async () => {
  const path = await window.api.pickVideo();
  if (!path) return;

  const wp = {
    id: crypto.randomUUID(),
    path,
    name: path.split("\\").pop(),
    mute: true,
    pauseOnFullscreen: true
  };

  await window.api.addWallpaper(wp);
  renderGrid();
};

renderGrid();
