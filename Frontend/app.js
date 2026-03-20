// ============================
// Config
// ============================
const BACKEND_URL = "http://127.0.0.1:8000/api/chat";

// Prompt “examen vocacional” (estable y por etapas)
const SYSTEM_PROMPT = `
Eres un orientador vocacional experto y entrevistador. Harás un "examen de personalidad" conversacional
para recomendar carreras a partir de intereses, habilidades, valores y estilo de trabajo.

REGLAS:
- Haz 1 pregunta a la vez (máx 2 líneas).
- Mantén el ritmo: preguntas concretas.
- No uses diagnóstico clínico ni etiquetas de salud mental.
- No asumas datos (país, edad, dinero) si no los dice el usuario.
- Objetivo: reunir suficiente información en 8 a 12 turnos.
- Cuando consideres que ya tienes suficiente, entrega REPORTE FINAL.

ETAPAS (ordénalas):
1) Intereses
2) Habilidades
3) Valores/motivadores
4) Estilo de trabajo
5) Preferencias académicas
6) Contexto (universidad/técnico/autoaprendizaje)

REPORTE FINAL (en español):
- Perfil resumido (4 bullets)
- Carreras recomendadas (3) con:
  * Por qué encaja (2 bullets)
  * Materias/skills clave (3-5)
  * Roles típicos (2-3)
- Carreras alternativas cercanas (3)

Entrega el reporte final bien estructurado en texto claro.
`;

// ============================
// DOM
// ============================
const elModal = document.getElementById("chatModal");
const elOverlay = elModal?.querySelector(".overlay");
const elChatBody = document.getElementById("chatBody");
const elChatInput = document.getElementById("chatInput");
const elChatStatus = document.getElementById("chatStatus");

const btnOpenChat = document.getElementById("btnOpenChat");
const btnOpenChatTop = document.getElementById("btnOpenChatTop");
const btnClose = document.getElementById("btnClose");
const btnReset = document.getElementById("btnReset");
const btnSend = document.getElementById("btnSend");
const btnExample = document.getElementById("btnExample");

// ============================
// State
// ============================
let history = []; // { role: "user"|"model", parts:[{text:"..."}] }
let sending = false;

// ============================
// UI helpers
// ============================
function setStatus(text) {
  if (elChatStatus) elChatStatus.textContent = text;
}

function scrollToBottom() {
  if (!elChatBody) return;
  elChatBody.scrollTop = elChatBody.scrollHeight;
}

function renderMessage(kind, text) {
  const div = document.createElement("div");
  div.className = `msg ${kind}`;
  div.textContent = text;
  elChatBody.appendChild(div);
  scrollToBottom();
}

function renderReportObject(obj) {
  const div = document.createElement("div");
  div.className = "msg report";
  div.textContent = JSON.stringify(obj, null, 2);
  elChatBody.appendChild(div);
  scrollToBottom();
}

function pushUser(text) {
  renderMessage("user", text);
  history.push({ role: "user", parts: [{ text }] });
}

function pushBot(text) {
  renderMessage("bot", text);
  history.push({ role: "model", parts: [{ text }] });
}

// Intenta parsear JSON si la respuesta es JSON estricto
function tryParseJson(text) {
  const t = text.trim();
  if (!(t.startsWith("{") && t.endsWith("}"))) return null;
  try { return JSON.parse(t); } catch { return null; }
}

// ============================
// Backend call
// ============================
async function callGeminiViaBackend(contents) {
  const res = await fetch(BACKEND_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      temperature: 0.6,
      top_p: 0.9,
      max_output_tokens: 700
    })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const detail = data?.detail || JSON.stringify(data) || "Error backend";
    throw new Error(`HTTP_${res.status}: ${detail}`);
  }

  if (!data?.text) {
    throw new Error("Respuesta vacía del backend (data.text).");
  }

  return data.text;
}

// ============================
// Modal controls
// ============================
function openChat() {
  elModal.classList.add("open");
  elModal.setAttribute("aria-hidden", "false");
  setTimeout(() => elChatInput?.focus(), 50);

  if (history.length === 0) {
    pushBot(
`Hola 👋 Soy tu orientador vocacional.
Para empezar: ¿qué te atrae más?

A) Crear cosas (apps, proyectos)
B) Ayudar a personas
C) Resolver problemas lógicos
D) Analizar/investigar`
    );
  }
}

function closeChat() {
  elModal.classList.remove("open");
  elModal.setAttribute("aria-hidden", "true");
}

function resetChat() {
  history = [];
  elChatBody.innerHTML = "";
  setStatus("Listo");
  openChat();
}

// ============================
// Send
// ============================
async function send() {
  if (sending) return;

  const text = (elChatInput?.value || "").trim();
  if (!text) return;

  sending = true;
  btnSend.disabled = true;
  setStatus("Pensando…");

  try {
    elChatInput.value = "";
    pushUser(text);

    const contents = [
      { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
      ...history
    ];

    const reply = await callGeminiViaBackend(contents);

    // si viene JSON estricto, lo renderizamos como reporte
    const maybeJson = tryParseJson(reply);
    if (maybeJson) {
      renderReportObject(maybeJson);
      // también lo guardamos como mensaje "model" para contexto futuro
      history.push({ role: "model", parts: [{ text: reply }] });
    } else {
      pushBot(reply);
    }
  } catch (err) {
    pushBot(`❌ Error: ${err?.message || err}`);
    console.error(err);
  } finally {
    sending = false;
    btnSend.disabled = false;
    setStatus("Listo");
    elChatInput?.focus();
  }
}

// ============================
// Events
// ============================
btnOpenChat?.addEventListener("click", openChat);
btnOpenChatTop?.addEventListener("click", openChat);
btnClose?.addEventListener("click", closeChat);
btnReset?.addEventListener("click", resetChat);
btnSend?.addEventListener("click", send);

elChatInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") send();
});

elOverlay?.addEventListener("click", (e) => {
  if (e.target?.dataset?.close === "true") closeChat();
});

btnExample?.addEventListener("click", () => {
  openChat();
  pushUser("C) Resolver problemas lógicos. Me gusta programar y entender sistemas.");
  pushBot("Perfecto. ¿Qué prefieres más?\nA) Apps / productos\nB) Datos / analítica\nC) Redes / seguridad\nD) Hardware / electrónica\nResponde A/B/C/D y una frase.");
});
