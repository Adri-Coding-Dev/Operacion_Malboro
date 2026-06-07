// ─── EmailJS Config ────────────────────────────────────
const EMAILJS_CONFIG = {
  SERVICE_ID: "service_skh5gas",
  TEMPLATE_ID: "template_fe7mb9e",
  PUBLIC_KEY: "V2OxwdAfNzPENpsFb",
};

// ─── Target Date Config ────────────────────────────────
const TARGET_DATE = new Date(2026, 5, 8); // 8 de junio de 2026 00:00:00 hora local

// ─── DOM References ────────────────────────────────────
const titleEl = document.getElementById("title");
const counterEl = document.getElementById("counter");
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const btnSi = document.getElementById("btn-si");
const modalOverlay = document.getElementById("modal-overlay");
const modalCancel = document.getElementById("modal-cancel");
const modalConfirm = document.getElementById("modal-confirm");
const toast = document.getElementById("toast");
const statusEl = document.getElementById("status");

// ─── Countdown Logic ───────────────────────────────────
let intervalId = null;

function pad(n) {
  return String(n).padStart(2, "0");
}

function updateCounter() {
  const now = new Date();
  const diff = now.getTime() - TARGET_DATE.getTime();

  if (diff < 0) {
    // Before target date: show "Empezando", hide counter and button
    statusEl.classList.remove("hidden");
    counterEl.classList.add("hidden");
    btnSi.classList.add("hidden");
    return;
  }

  // After target date: show counter and button
  statusEl.classList.add("hidden");
  counterEl.classList.remove("hidden");
  btnSi.classList.remove("hidden");

  const totalSeconds = Math.floor(diff / 1000);
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  daysEl.textContent = d;
  hoursEl.textContent = pad(h);
  minutesEl.textContent = pad(m);
  secondsEl.textContent = pad(s);
}

function startCounter() {
  updateCounter();
  if (intervalId) clearInterval(intervalId);
  intervalId = setInterval(updateCounter, 1000);
}

// ─── Modal Logic ───────────────────────────────────────
function openModal() {
  modalOverlay.classList.remove("hidden");
}

function closeModal() {
  modalOverlay.classList.add("hidden");
}

// ─── Toast Logic ───────────────────────────────────────
let toastTimeout = null;

function showToast(message, type) {
  if (toastTimeout) clearTimeout(toastTimeout);
  toast.className = type || "";
  toast.textContent = message;
  toast.classList.remove("hidden");

  toastTimeout = setTimeout(() => {
    toast.classList.add("hidden");
    toastTimeout = null;
  }, 3500);
}

// ─── Email Sending ─────────────────────────────────────
async function sendEmail() {
  try {
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.TEMPLATE_ID,
      { message: "Ha pulsado el botón Sí" },
      EMAILJS_CONFIG.PUBLIC_KEY
    );
    showToast("Mensaje enviado", "success");
  } catch {
    showToast("Ha ocurrido un error. Inténtalo de nuevo.", "error");
  }
}

// ─── Event Listeners ───────────────────────────────────
btnSi.addEventListener("click", openModal);

modalCancel.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

modalConfirm.addEventListener("click", async () => {
  closeModal();
  await sendEmail();
});

// ─── Init ──────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
  startCounter();
});