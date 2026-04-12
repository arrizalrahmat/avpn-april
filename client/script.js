// ===== DOM =====
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const sessionList = document.getElementById('session-list');
const btnNewChat = document.getElementById('btn-new-chat');
const chatWidget = document.getElementById('chat-widget');
const chatFab = document.getElementById('chat-fab');
const chatClose = document.getElementById('chat-close');
const cwSessions = document.getElementById('cw-sessions');
const btnSessions = document.getElementById('cw-btn-sessions');
const btnSessionsClose = document.getElementById('cw-sessions-close');
const ctaOpenChat = document.getElementById('cta-open-chat');

const STORAGE_KEY = 'chatbot_sessions';

let sessions = loadSessions();
let activeSessionId = null;

// ===== SESSION PERSISTENCE =====

function loadSessions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function getSession(id) {
  return sessions.find(s => s.id === id);
}

// ===== SESSION MANAGEMENT =====

function createSession() {
  const session = {
    id: Date.now().toString(),
    title: 'New Chat',
    conversation: [],
  };
  sessions.unshift(session);
  saveSessions();
  switchSession(session.id);
  renderSessionList();
}

function deleteSession(id) {
  sessions = sessions.filter(s => s.id !== id);
  saveSessions();
  if (activeSessionId === id) {
    if (sessions.length > 0) {
      switchSession(sessions[0].id);
    } else {
      createSession();
      return;
    }
  }
  renderSessionList();
}

function switchSession(id) {
  activeSessionId = id;
  renderChat();
  renderSessionList();
  cwSessions.classList.remove('open');
}

function updateSessionTitle(session) {
  const firstUserMsg = session.conversation.find(m => m.role === 'user');
  if (firstUserMsg) {
    session.title = firstUserMsg.text.length > 30
      ? firstUserMsg.text.slice(0, 30) + '...'
      : firstUserMsg.text;
  }
}

// ===== RENDERING =====

function renderSessionList() {
  sessionList.innerHTML = '';
  sessions.forEach(session => {
    const item = document.createElement('div');
    item.classList.add('session-item');
    if (session.id === activeSessionId) item.classList.add('active');

    const title = document.createElement('span');
    title.classList.add('session-title');
    title.textContent = session.title;
    title.addEventListener('click', () => switchSession(session.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('session-delete');
    deleteBtn.title = 'Delete chat';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteSession(session.id);
    });

    item.appendChild(title);
    item.appendChild(deleteBtn);
    sessionList.appendChild(item);
  });
}

function renderChat() {
  chatBox.innerHTML = '';
  const session = getSession(activeSessionId);
  if (!session) return;
  session.conversation.forEach(msg => {
    const sender = msg.role === 'user' ? 'user' : 'bot';
    appendMessage(sender, msg.text);
  });
}

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  if (sender === 'bot') {
    msg.innerHTML = marked.parse(text);
  } else {
    msg.textContent = text;
  }
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

// ===== CHAT SUBMIT =====

form.addEventListener('submit', async function (e) {
  e.preventDefault();
  const userMessage = input.value.trim();
  if (!userMessage) return;

  const session = getSession(activeSessionId);
  if (!session) return;

  appendMessage('user', userMessage);
  input.value = '';

  session.conversation.push({ role: 'user', text: userMessage });
  updateSessionTitle(session);
  saveSessions();
  renderSessionList();

  const loading = appendMessage('bot', 'Waiting for response...');
  loading.classList.add('loading');

  try {
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: session.conversation }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Server error');

    const botReply = data.result;
    session.conversation.push({ role: 'model', text: botReply });
    saveSessions();
    loading.classList.remove('loading');
    loading.innerHTML = marked.parse(botReply);
  } catch (error) {
    loading.remove();
    showError(error.message);
  }
});

// ===== ERROR POPUP =====

function showError(message) {
  const popup = document.getElementById('error-popup');
  document.getElementById('error-message').textContent = message;
  popup.classList.remove('hidden');
  setTimeout(() => popup.classList.add('hidden'), 5000);
}

document.getElementById('error-close').addEventListener('click', () => {
  document.getElementById('error-popup').classList.add('hidden');
});

// ===== FLOATING CHAT WIDGET =====

function openChat() {
  chatWidget.classList.add('open');
  input.focus();
}

function closeChat() {
  chatWidget.classList.remove('open');
  cwSessions.classList.remove('open');
}

chatFab.addEventListener('click', () => {
  chatWidget.classList.contains('open') ? closeChat() : openChat();
});

chatClose.addEventListener('click', closeChat);

ctaOpenChat.addEventListener('click', (e) => {
  e.preventDefault();
  openChat();
});

// Sessions panel
btnSessions.addEventListener('click', () => {
  cwSessions.classList.toggle('open');
});

btnSessionsClose.addEventListener('click', () => {
  cwSessions.classList.remove('open');
});

btnNewChat.addEventListener('click', () => {
  createSession();
  cwSessions.classList.remove('open');
});

// ===== NAVBAR =====

const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

// ===== SCROLL REVEAL =====

function initReveal() {
  const cards = document.querySelectorAll(
    '.service-card, .testimonial-card, .about-float-card, .about-feature'
  );
  cards.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ===== COUNTER ANIMATION =====

function animateCounters() {
  const counters = document.querySelectorAll('.stat-number');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const duration = 1800;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target).toLocaleString();
            if (progress < 1) requestAnimationFrame(tick);
          }

          requestAnimationFrame(tick);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => observer.observe(c));
}

// ===== INIT =====

if (sessions.length === 0) {
  createSession();
} else {
  switchSession(sessions[0].id);
}

initReveal();
animateCounters();
