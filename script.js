// Niamh & Conor wedding site

// ---------- Nav background on scroll ----------

const nav = document.querySelector(".nav");
const sentinel = document.getElementById("nav-sentinel");

new IntersectionObserver(([entry]) => {
  nav.classList.toggle("scrolled", !entry.isIntersecting);
}).observe(sentinel);

// ---------- Reveal on scroll ----------

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
}

// ---------- Live countdown ----------

const WEDDING_DATE = new Date("2026-09-05T13:30:00");

const cdEls = {
  days: document.getElementById("cd-days"),
  hours: document.getElementById("cd-hours"),
  mins: document.getElementById("cd-mins"),
  secs: document.getElementById("cd-secs"),
};

function updateCountdown() {
  const diff = WEDDING_DATE - Date.now();

  if (diff <= 0) {
    document.getElementById("countdown").innerHTML =
      '<p class="countdown-done">We did it. Niamh and Conor are married!</p>';
    clearInterval(countdownTimer);
    return;
  }

  const secs = Math.floor(diff / 1000);
  cdEls.days.textContent = Math.floor(secs / 86400);
  cdEls.hours.textContent = String(Math.floor((secs % 86400) / 3600)).padStart(2, "0");
  cdEls.mins.textContent = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  cdEls.secs.textContent = String(secs % 60).padStart(2, "0");
}

const countdownTimer = setInterval(updateCountdown, 1000);
updateCountdown();

// ---------- Guestbook ----------
// Demo storage: messages live in the visitor's browser (localStorage).
// A production build would post these to a small backend or form service.

const GB_KEY = "nc-guestbook";

const seedMessages = [
  {
    name: "Aoife and Paddy Brennan",
    message: "We still talk about the night you two met at Roisin's party. Cannot wait to celebrate with you both in September.",
    date: "2026-06-28",
  },
  {
    name: "Seamus Walsh",
    message: "Proud of you, Conor. Niamh, you are very welcome to the family. See you at the front pew.",
    date: "2026-07-02",
  },
  {
    name: "Claire Dunne",
    message: "Niamh, I have been waiting for this day since college. Counting down right along with you.",
    date: "2026-07-09",
  },
];

function loadMessages() {
  try {
    const stored = JSON.parse(localStorage.getItem(GB_KEY));
    if (Array.isArray(stored)) return stored;
  } catch (e) { /* fall through to seed */ }
  return seedMessages.slice();
}

function saveMessages(messages) {
  try {
    localStorage.setItem(GB_KEY, JSON.stringify(messages));
  } catch (e) { /* storage full or blocked: message still shows this session */ }
}

function formatDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" });
}

const gbList = document.getElementById("gb-list");
const gbEmpty = document.getElementById("gb-empty");

function renderMessages(messages) {
  gbList.textContent = "";
  gbEmpty.hidden = messages.length > 0;

  for (const msg of messages) {
    const li = document.createElement("li");

    const text = document.createElement("p");
    text.className = "gb-msg-text";
    text.textContent = "“" + msg.message + "”";

    const meta = document.createElement("p");
    meta.className = "gb-msg-meta";
    meta.textContent = msg.name + ", " + formatDate(msg.date);

    li.append(text, meta);
    gbList.append(li);
  }
}

let messages = loadMessages();
renderMessages(messages);

const gbForm = document.getElementById("gb-form");
const gbName = document.getElementById("gb-name");
const gbMessage = document.getElementById("gb-message");
const gbNameError = document.getElementById("gb-name-error");
const gbMessageError = document.getElementById("gb-message-error");
const gbSuccess = document.getElementById("gb-success");

gbForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = gbName.value.trim();
  const message = gbMessage.value.trim();

  gbNameError.hidden = name.length > 0;
  gbMessageError.hidden = message.length > 0;
  gbSuccess.hidden = true;

  if (!name || !message) return;

  messages.unshift({
    name,
    message,
    date: new Date().toISOString().slice(0, 10),
  });

  saveMessages(messages);
  renderMessages(messages);

  gbForm.reset();
  gbSuccess.hidden = false;
});
