
// ======================================
// LIFE & TIMES — PHOTOBOOTH FUNCTIONALITY
// ======================================

const camera = document.getElementById("camera");
const cameraPlaceholder = document.getElementById("camera-placeholder");

const startButton = document.getElementById("start-button");
const captureButton = document.getElementById("capture-button");
const retakeButton = document.getElementById("retake-button");

const countdown = document.getElementById("countdown");
const flash = document.getElementById("flash");
const statusText = document.getElementById("status");

const cdDisc = document.getElementById("cd-disc");
const music = document.getElementById("music");
const playButton = document.getElementById("play-button");
const volume = document.getElementById("volume");
const progressFill = document.getElementById("progress-fill");

const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");

const resultImage = document.getElementById("result-image");
const photoPlaceholder = document.getElementById("photo-placeholder");
const photoDate = document.getElementById("photo-date");

const mainTitle = document.getElementById("main-title");
const description = document.getElementById("description");

let cameraStream = null;
let capturedPhotos = [];
let isCapturing = false;


// ======================================
// MUSIC PLAYER
// ======================================

// Add your own MP3 to assets/music.
// Rename it to selected-song.mp3.

music.src = "assets/music/selected-song.mp3";
music.volume = 0.7;

function updatePlayState() {
  const playing = !music.paused;

  cdDisc.classList.toggle("playing", playing);
  playButton.textContent = playing ? "Ⅱ" : "▶";
}

playButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
    } catch (error) {
      console.error("Music could not play:", error);
      statusText.textContent =
        "ADD YOUR MP3 TO THE MUSIC FOLDER";
    }
  } else {
    music.pause();
  }

  updatePlayState();
});

music.addEventListener("play", updatePlayState);
music.addEventListener("pause", updatePlayState);
music.addEventListener("ended", updatePlayState);

volume.addEventListener("input", () => {
  music.volume = Number(volume.value);
});

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

music.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(music.duration);
});

music.addEventListener("timeupdate", () => {
  if (!music.duration) return;

  const progress = (music.currentTime / music.duration) * 100;

  progressFill.style.width = `${progress}%`;
  currentTime.textContent = formatTime(music.currentTime);
});


// ======================================
// CAMERA ACCESS
// ======================================


async function openCamera() {
  try {
    statusText.textContent = "REQUESTING CAMERA ACCESS...";

    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 960 }
      },
      audio: false
    });

    camera.srcObject = cameraStream;

    await camera.play();

    camera.style.display = "block";
    cameraPlaceholder.style.display = "none";

    // Hide the Enter Photobooth button with its placeholder
    captureButton.hidden = false;

    statusText.textContent = "CAMERA CONNECTED · YOU LOOK LOVELY";

    mainTitle.innerHTML = "Ready for your<br><i>close-up?</i>";

    description.textContent =
      "Find your favorite angle. Your little photo session is about to begin.";

  } catch (error) {
    console.error("Camera error:", error);

    statusText.textContent = "CAMERA ACCESS UNAVAILABLE";

    alert(
      "Please allow camera access in your browser settings and try again."
    );
  }
}

const enterButton = document.getElementById("enter-button");

enterButton.addEventListener("click", openCamera);

// ======================================
// PHOTO COUNTDOWN
// ======================================

function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

async function runCountdown() {
  for (let number = 3; number >= 1; number--) {
    countdown.textContent = number;
    await wait(1000);
  }

  countdown.textContent = "♥";
  await wait(300);
  countdown.textContent = "";
}


// ======================================
// CAPTURE ONE PHOTO
// ======================================

function takePhoto() {
  const canvas = document.createElement("canvas");

  const width = camera.videoWidth;
  const height = camera.videoHeight;

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  // Mirror the photo to match the selfie preview.
  // Mirror and zoom the captured photo to match the preview.
context.translate(width, 0);
context.scale(-1, 1);

const zoom = 1.15;

context.translate(width / 2, height / 2);
context.scale(zoom, zoom);
context.translate(-width / 2, -height / 2);

context.filter = "grayscale(100%) contrast(1.08)";
context.drawImage(camera, 0, 0, width, height);

  // Camera flash effect.
  flash.classList.remove("active");
  void flash.offsetWidth;
  flash.classList.add("active");

  return canvas;
}


// ======================================
// FOUR-PHOTO SESSION
// ======================================

async function startSession() {
  if (isCapturing || !cameraStream) return;

  if (!camera.videoWidth || !camera.videoHeight) {
    statusText.textContent = "CAMERA IS STILL LOADING...";
    return;
  }

  isCapturing = true;
  capturedPhotos = [];

  captureButton.disabled = true;
  retakeButton.hidden = true;

  statusText.textContent = "GET READY FOR YOUR PHOTOS...";

  for (let i = 0; i < 4; i++) {
    statusText.textContent = `PHOTO ${i + 1} OF 4`;

    await runCountdown();

    capturedPhotos.push(takePhoto());

    await wait(1000);
  }

  statusText.textContent = "YOUR MEMORY IS READY.";

  createPhotoStrip();

  captureButton.hidden = true;
  captureButton.disabled = false;

  retakeButton.hidden = false;
  isCapturing = false;
}

captureButton.addEventListener("click", startSession);


// ======================================
// CREATE FINAL PHOTO STRIP
// ======================================

function createPhotoStrip() {
  const canvas = document.createElement("canvas");

  const photoWidth = 600;
  const photoHeight = 450;
  const padding = 32;
  const spacing = 16;
  const footer = 100;

  canvas.width = photoWidth + padding * 2;

  canvas.height =
    padding * 2 +
    photoHeight * 4 +
    spacing * 3 +
    footer;

  const context = canvas.getContext("2d");

  // Cream photo paper.
  context.fillStyle = "#f5f0e6";
  context.fillRect(0, 0, canvas.width, canvas.height);

  capturedPhotos.forEach((photo, index) => {
    const x = padding;
    const y = padding + index * (photoHeight + spacing);

    context.drawImage(
      photo,
      0, 0, photo.width, photo.height,
      x, y, photoWidth, photoHeight
    );
  });

  // Printed strip branding.
  context.fillStyle = "#5b4140";
  context.font = "20px monospace";
  context.textAlign = "center";

  context.fillText(
    "LOVE IS BLIND",
    canvas.width / 2,
    canvas.height - 45
  );

  context.font = "12px monospace";

  context.fillText(
    new Date().toLocaleDateString(),
    canvas.width / 2,
    canvas.height - 20
  );

  const imageURL = canvas.toDataURL("image/png");

  resultImage.src = imageURL;
  resultImage.hidden = false;

  photoPlaceholder.hidden = true;

  document.querySelector(".photo-image").classList.add("has-result");
  document.getElementById("photo-overlay").classList.add("strip-mode");

  photoDate.textContent = new Date().getFullYear();

  mainTitle.innerHTML = "A moment<br><i>to keep.</i>";

  description.textContent =
    "Your little collection of moments is ready.";

  statusText.textContent = "FOUR MOMENTS · ONE LOVE";

  // Add download functionality.
  showDownloadButton(imageURL);
}


// ======================================
// DOWNLOAD PHOTO STRIP
// ======================================

function showDownloadButton(imageURL) {
  let downloadButton = document.getElementById("download-button");

  if (!downloadButton) {
    downloadButton = document.createElement("a");
    downloadButton.id = "download-button";
    downloadButton.className = "primary-button";
    downloadButton.textContent = "SAVE YOUR MEMORY ↓";

    document.querySelector(".booth-actions")
      .appendChild(downloadButton);
  }

  downloadButton.href = imageURL;
  downloadButton.download = "love-is-blind-photostrip.png";
  downloadButton.hidden = false;
}


// ======================================
// RETAKE PHOTOS
// ======================================

retakeButton.addEventListener("click", () => {
     document.getElementById("photo-overlay").classList.remove("strip-mode");
  if (isCapturing) return;

  capturedPhotos = [];

  resultImage.hidden = true;
  resultImage.src = "";

  photoPlaceholder.hidden = false;

  document.querySelector(".photo-image")
    .classList.remove("has-result");

  const downloadButton = document.getElementById("download-button");

  if (downloadButton) {
    downloadButton.remove();
  }

  mainTitle.innerHTML = "Ready for your<br><i>close-up?</i>";

  description.textContent =
    "Let's create another little memory.";

  statusText.textContent = "CAMERA READY · LET'S TRY AGAIN";

  retakeButton.hidden = true;
  captureButton.hidden = false;
});

