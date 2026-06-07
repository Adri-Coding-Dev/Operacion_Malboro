// script.js
// ─── EmailJS Config ────────────────────────────────────
const EMAILJS_CONFIG = {
  SERVICE_ID: "service_skh5gas",
  TEMPLATE_ID: "template_fe7mb9e",
  PUBLIC_KEY: "V2OxwdAfNzPENpsFb",
};

// ─── SECRET PASSWORD ───────────────────────────────────
const REQUIRED_PASSWORD = "Tiernosito";   // exacto, sensible a mayúsculas

// ─── Target Date Config ────────────────────────────────
const TARGET_DATE = new Date(2026, 5, 8); // 8 de junio de 2026 00:00:00 hora local

// ─── DOM References ────────────────────────────────────
const statusEl = document.getElementById("status");
const counterEl = document.getElementById("counter");
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const btnSi = document.getElementById("btn-si");
const modalOverlay = document.getElementById("modal-overlay");
const modalCancel = document.getElementById("modal-cancel");
const modalConfirm = document.getElementById("modal-confirm");
const modalPasswordInput = document.getElementById("modal-password");
const modalMessage = document.getElementById("modal-message");
const toast = document.getElementById("toast");

// ─── Countdown Logic ───────────────────────────────────
let intervalId = null;

function pad(n) {
  return String(n).padStart(2, "0");
}

function updateCounter() {
  const now = new Date();
  const diff = now.getTime() - TARGET_DATE.getTime();

  if (diff < 0) {
    // Antes de la fecha objetivo: mostrar "Empezando", ocultar contador y botón
    statusEl.classList.remove("hidden");
    counterEl.classList.add("hidden");
    btnSi.classList.add("hidden");
    return;
  }

  // Después de la fecha: mostrar contador y botón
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

// ─── Modal Logic + Password handling ───────────────────
let isSending = false;

function resetModalState() {
  if (modalPasswordInput) {
    modalPasswordInput.value = "";
    modalPasswordInput.style.borderColor = "";
    modalPasswordInput.style.boxShadow = "";
    modalPasswordInput.disabled = false;
  }
  if (modalConfirm) {
    modalConfirm.textContent = "Confirmar";
    modalConfirm.disabled = false;
  }
  if (modalCancel) modalCancel.disabled = false;
  if (modalMessage) modalMessage.textContent = "🔐 Verificación necesaria";
  isSending = false;
}

function openModal() {
  resetModalState();
  modalOverlay.classList.remove("hidden");
  setTimeout(() => {
    if (modalPasswordInput) modalPasswordInput.focus();
  }, 80);
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  resetModalState();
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
      { message: "Ha pulsado el botón Sí (contraseña validada correctamente)" },
      EMAILJS_CONFIG.PUBLIC_KEY
    );
    showToast("✅ Mensaje enviado con éxito", "success");
    return true;
  } catch (err) {
    console.error("EmailJS error:", err);
    showToast("❌ Error al enviar. Inténtalo de nuevo.", "error");
    return false;
  }
}

// ─── Acción confirmar con verificación de contraseña ───
async function onConfirmPassword() {
  if (isSending) return;

  const enteredPassword = modalPasswordInput.value;
  if (enteredPassword !== REQUIRED_PASSWORD) {
    // contraseña incorrecta: feedback visual
    modalPasswordInput.style.borderColor = "#F38BA8";
    modalPasswordInput.style.boxShadow = "0 0 0 2px rgba(243, 139, 168, 0.3)";
    setTimeout(() => {
      if (modalPasswordInput) {
        modalPasswordInput.style.borderColor = "";
        modalPasswordInput.style.boxShadow = "";
      }
    }, 600);
    showToast("🔒 Contraseña incorrecta. Inténtalo de nuevo", "error");
    modalPasswordInput.value = "";
    modalPasswordInput.focus();
    return;
  }

  // contraseña correcta -> bloqueamos interfaz mientras se envía
  isSending = true;
  modalConfirm.disabled = true;
  modalCancel.disabled = true;
  modalConfirm.textContent = "Enviando...";
  modalPasswordInput.disabled = true;
  modalMessage.textContent = "📨 Enviando mensaje...";

  const emailSuccess = await sendEmail();

  // restaurar estado del modal después del envío
  modalConfirm.disabled = false;
  modalCancel.disabled = false;
  modalPasswordInput.disabled = false;
  modalConfirm.textContent = "Confirmar";
  modalMessage.textContent = "🔐 Verificación necesaria";

  if (emailSuccess) {
    closeModal();
  } else {
    modalPasswordInput.value = "";
    modalPasswordInput.focus();
  }
  isSending = false;
}

// ─── Event Listeners ───────────────────────────────────
btnSi.addEventListener("click", openModal);
modalCancel.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});
modalConfirm.addEventListener("click", onConfirmPassword);

modalPasswordInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    if (!modalConfirm.disabled && !isSending) onConfirmPassword();
  }
});

modalPasswordInput.addEventListener("input", () => {
  if (modalPasswordInput.style.borderColor) {
    modalPasswordInput.style.borderColor = "";
    modalPasswordInput.style.boxShadow = "";
  }
});

// ─── Init ──────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
  startCounter();
});