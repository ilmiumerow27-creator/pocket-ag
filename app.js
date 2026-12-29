(() => {
  'use strict';

  const STORAGE_KEYS = {
    settings: 'pocket_ag_settings_v1',
    files: 'pocket_ag_files_v1',
    chat: 'pocket_ag_chat_v1',
    projects: 'pocket_ag_projects_v1',
    activeProject: 'pocket_ag_active_project_v1',
  };

  // Модели из белого списка apils.in (точные ID из GET /v1/models)
  const MODEL_PRESETS = [
    { label: '💎 Qwen 3.8 Max (основная · ₽3.69/4.92)', model: 'qwen3.8-max', note: 'топ для кода' },
    { label: '⚡ Claude Haiku 5.5 (мелкие правки · ₽0.57/2.87)', model: 'claude-haiku-5-5', note: 'самая дешёвая' },
    { label: '✨ Gemini 3.8 Flash (запасная · ₽2.46/11.08)', model: 'gemini-3.8-flash', note: 'баланс' },
    { label: '🧠 GLM 5.4 Tier-1 (сложное 3D/баги · ₽5.33/22.96)', model: 'glm-5.4', note: 'умная' },
    { label: '🛟 Google AI Studio (резерв)', model: '__backup__', note: 'использовать резервный пул' },
  ];

  const DEFAULT_FILES = {
    'index.html': `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Mini Game</title>
  <link rel="stylesheet" href="game.css" />
</head>
<body>
  <canvas id="game"></canvas>
  <div id="hud">Очки: <span id="score">0</span></div>
  <script src="game.js"></script>
</body>
</html>`,
    'game.css': `* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #070b14;
  font-family: system-ui, sans-serif;
  touch-action: none;
}
#game { display: block; width: 100%; height: 100%; }
#hud {
  position: fixed;
  top: 12px;
  left: 12px;
  color: #38bdf8;
  font-weight: 700;
  font-size: 16px;
  text-shadow: 0 0 8px rgba(56,189,248,.6);
  pointer-events: none;
}`,
    'game.js': `const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

let w = 0, h = 0;
function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const player = { x: w / 2, y: h / 2, r: 16, tx: w / 2, ty: h / 2 };
const stars = Array.from({ length: 10 }, () => ({
  x: Math.random() * w,
  y: Math.random() * h,
  r: 8 + Math.random() * 6,
}));
let score = 0;

function setTarget(clientX, clientY) {
  player.tx = clientX;
  player.ty = clientY;
}
window.addEventListener('pointermove', (e) => setTarget(e.clientX, e.clientY));
window.addEventListener('pointerdown', (e) => setTarget(e.clientX, e.clientY));

function loop() {
  ctx.fillStyle = 'rgba(7, 11, 20, 0.3)';
  ctx.fillRect(0, 0, w, h);

  player.x += (player.tx - player.x) * 0.14;
  player.y += (player.ty - player.y) * 0.14;

  // Звёзды
  for (const s of stars) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();

    const dx = player.x - s.x;
    const dy = player.y - s.y;
    if (Math.hypot(dx, dy) < player.r + s.r) {
      score += 1;
      scoreEl.textContent = score;
      s.x = 20 + Math.random() * Math.max(40, w - 40);
      s.y = 20 + Math.random() * Math.max(40, h - 40);
    }
  }

  // Игрок
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  ctx.fill();
  ctx.shadowBlur = 0;

  requestAnimationFrame(loop);
}
loop();`,
  };

  const DEFAULT_SETTINGS = {
    primary: {
      name: 'apils.in',
      baseUrl: 'https://apils.in/v1',
      apiKey: '',
      model: 'qwen3.8-max',
    },
    backups: [
      {
        name: 'Google AI Studio #1',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/',
        apiKey: '',
        model: 'gemini-flash-lite-latest',
      },
    ],
    useToolCalling: true,
    autoRefinePrompt: true,
    maxSteps: 6,
    github: {
      repo: 'ilmiumerow27-creator/pocket-ag',
      token: '',
      appName: 'MyGame',
    },
  };

  const SCULTA_PRESETS = {
    robot: `units("mm")
body = box(36, 44, 18) | bevel(vertical, 3) | mat("armor", color=(0.18, 0.45, 0.85), metallic=0.6, roughness=0.35)
turret = cyl(12, 10, z0=18) | mat("turret", color=(0.24, 0.28, 0.36), metallic=0.8, roughness=0.25)
cannon_l = cyl(3, 24, z0=8) | move(-21, 8, 0) | mat("steel", color=(0.78, 0.84, 0.92), metallic=0.9, roughness=0.2)
cannon_r = cyl(3, 24, z0=8) | move(21, 8, 0) | mat("steel", color=(0.78, 0.84, 0.92), metallic=0.9, roughness=0.2)
bumper = box(34, 8, 8) | move(0, 26, 2) | mat("accent", color=(0.95, 0.65, 0.12), metallic=0.4, roughness=0.4)`,
    tank: `units("mm")
hull = box(40, 56, 14) | bevel(vertical, 2) | mat("olive", color=(0.28, 0.38, 0.24), metallic=0.35, roughness=0.6)
track_l = box(9, 58, 12) | move(-24, 0, -2) | mat("dark", color=(0.16, 0.17, 0.2), metallic=0.4, roughness=0.7)
track_r = box(9, 58, 12) | move(24, 0, -2) | mat("dark", color=(0.16, 0.17, 0.2), metallic=0.4, roughness=0.7)
turret = box(26, 28, 11, z0=14) | bevel(vertical, 3) | mat("olive2", color=(0.34, 0.44, 0.29), metallic=0.35, roughness=0.55)
barrel = cyl(2.6, 36) | rot(90, 0, 0) | move(0, 32, 19) | mat("steel", color=(0.6, 0.64, 0.7), metallic=0.85, roughness=0.25)`,
    turret: `units("mm")
base = cyl(18, 8) | mat("base", color=(0.22, 0.25, 0.32), metallic=0.7, roughness=0.4)
stem = cyl(9, 14, z0=8) | mat("mid", color=(0.32, 0.36, 0.44), metallic=0.75, roughness=0.35)
head = box(22, 26, 14, z0=20) | bevel(vertical, 2) | mat("head", color=(0.82, 0.28, 0.24), metallic=0.45, roughness=0.35)
gun_l = cyl(2.2, 24) | rot(90, 0, 0) | move(-6, 22, 27) | mat("steel", color=(0.8, 0.85, 0.9), metallic=0.9, roughness=0.2)
gun_r = cyl(2.2, 24) | rot(90, 0, 0) | move(6, 22, 27) | mat("steel", color=(0.8, 0.85, 0.9), metallic=0.9, roughness=0.2)`,
    heli: `units("mm")
fuselage = box(20, 44, 16) | bevel(vertical, 4) | mat("body", color=(0.2, 0.52, 0.72), metallic=0.5, roughness=0.35)
tail = box(7, 34, 7) | move(0, -34, 6) | mat("body2", color=(0.16, 0.4, 0.58), metallic=0.5, roughness=0.4)
fin = box(4, 10, 14) | move(0, -48, 12) | mat("accent", color=(0.95, 0.6, 0.15), metallic=0.4, roughness=0.4)
mast = cyl(2.5, 8, z0=16) | mat("dark", color=(0.2, 0.22, 0.28), metallic=0.8, roughness=0.3)
rotor_a = box(72, 4, 1.5, z0=24) | mat("blade", color=(0.15, 0.18, 0.24), metallic=0.6, roughness=0.3)
rotor_b = box(4, 72, 1.5, z0=24) | mat("blade", color=(0.15, 0.18, 0.24), metallic=0.6, roughness=0.3)`,
    chest: `units("mm")
base = box(34, 24, 16) | bevel(vertical, 2) | mat("wood", color=(0.55, 0.34, 0.16), metallic=0.1, roughness=0.7)
lid = box(36, 26, 8, z0=16) | bevel(vertical, 2) | mat("wood2", color=(0.62, 0.39, 0.18), metallic=0.1, roughness=0.65)
band_l = box(3, 27, 25) | move(-11, 0, 0) | mat("gold", color=(0.95, 0.78, 0.2), metallic=0.9, roughness=0.25)
band_r = box(3, 27, 25) | move(11, 0, 0) | mat("gold", color=(0.95, 0.78, 0.2), metallic=0.9, roughness=0.25)
lock = box(7, 4, 7) | move(0, 13, 12) | mat("gold", color=(0.98, 0.84, 0.26), metallic=0.95, roughness=0.2)`,
  };
  const DEFAULT_SCULTA_SCRIPT = SCULTA_PRESETS.robot;

  const AGENT_TOOLS = [
    {
      type: 'function',
      function: {
        name: 'sculta_build',
        description: 'Собрать 3D-модель (робота, танка, оружия, сундука и т.д.) через встроенный движок Sculta WASM (язык Sculta-Pipe), отрендерить превью и сохранить в модель проекта.',
        parameters: {
          type: 'object',
          properties: {
            code: { type: 'string', description: 'Код на языке Sculta-Pipe, например: units("mm")\\nbody = box(30, 40, 15) | bevel(vertical, 3)' },
            save_as: { type: 'string', description: 'Необязательное имя файла, например robot.sculta' },
          },
          required: ['code'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'list_files',
        description: 'Показать список файлов проекта',
        parameters: { type: 'object', properties: {} },
      },
    },
    {
      type: 'function',
      function: {
        name: 'read_file',
        description: 'Прочитать содержимое файла проекта',
        parameters: {
          type: 'object',
          properties: { path: { type: 'string', description: 'Имя файла, например game.js' } },
          required: ['path'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'write_file',
        description: 'Создать или полностью перезаписать файл проекта',
        parameters: {
          type: 'object',
          properties: {
            path: { type: 'string', description: 'Имя файла, например game.js' },
            content: { type: 'string', description: 'Полное содержимое файла' },
          },
          required: ['path', 'content'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'edit_file',
        description: 'Точечно заменить фрагмент текста в файле',
        parameters: {
          type: 'object',
          properties: {
            path: { type: 'string' },
            target: { type: 'string', description: 'Точный существующий текст' },
            replacement: { type: 'string', description: 'Новый текст' },
          },
          required: ['path', 'target', 'replacement'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'delete_file',
        description: 'Удалить файл из проекта',
        parameters: {
          type: 'object',
          properties: { path: { type: 'string' } },
          required: ['path'],
        },
      },
    },
  ];

  // State
  const localCfg = window.POCKET_AG_LOCAL_CONFIG || {};
  const mergedDefaults = {
    ...DEFAULT_SETTINGS,
    primary: { ...DEFAULT_SETTINGS.primary, ...(localCfg.primary || {}) },
    backups: Array.isArray(localCfg.backups) && localCfg.backups.length > 0
      ? localCfg.backups
      : DEFAULT_SETTINGS.backups,
  };
  let settings = loadJSON(STORAGE_KEYS.settings, null);
  if (!settings) {
    settings = mergedDefaults;
  } else {
    // Подставляем ключи из config.local.js, если в браузере они ещё пустые
    if (!settings.primary?.apiKey && localCfg.primary?.apiKey) {
      settings.primary = { ...settings.primary, ...localCfg.primary };
    }
    const hasBackupKey = (settings.backups || []).some((b) => b.apiKey);
    if (!hasBackupKey && Array.isArray(localCfg.backups) && localCfg.backups.length > 0) {
      settings.backups = localCfg.backups;
    }
  }
  // Миграция старых slug-идентификаторов моделей apils.in
  if (settings.primary?.model === 'qwen-3.8-max') settings.primary.model = 'qwen3.8-max';
  if (settings.primary?.model === 'claude-haiku-5.5') settings.primary.model = 'claude-haiku-5-5';
  // Multi-project state (с авто-миграцией старого одиночного проекта)
  const DEFAULT_CHAT = [
    {
      role: 'system',
      text: 'Привет! Это Pocket Antigravity. Нажми ⚙ вверху, вставь ключ apils.in и (по желанию) резервные ключи Google AI Studio — и опиши игру или правку.',
    },
  ];
  let projects = loadJSON(STORAGE_KEYS.projects, null);
  if (!Array.isArray(projects) || projects.length === 0) {
    const legacyFiles = loadJSON(STORAGE_KEYS.files, { ...DEFAULT_FILES });
    const legacyChat = loadJSON(STORAGE_KEYS.chat, DEFAULT_CHAT);
    projects = [{ id: 'proj_1', name: 'Моя игра', files: legacyFiles, chat: legacyChat }];
    saveJSON(STORAGE_KEYS.projects, projects);
  }
  let activeProjectId = localStorage.getItem(STORAGE_KEYS.activeProject) || projects[0].id;
  if (!projects.some((p) => p.id === activeProjectId)) activeProjectId = projects[0].id;
  const currentProject = () => projects.find((p) => p.id === activeProjectId) || projects[0];
  let files = currentProject().files;
  let chat = currentProject().chat;
  let activeFile = Object.keys(files)[0] || 'index.html';
  let lastRuntimeError = null;
  let abortController = null;
  let isRunning = false;
  let runStartedAt = 0;

  function persistProjects() {
    const proj = currentProject();
    proj.files = files;
    proj.chat = chat.map((m) => (m.imageUrl ? { ...m, imageUrl: undefined } : m));
    saveJSON(STORAGE_KEYS.projects, projects);
    localStorage.setItem(STORAGE_KEYS.activeProject, proj.id);
    // Совместимость со старыми ключами
    saveJSON(STORAGE_KEYS.files, files);
  }

  // DOM
  const $ = (id) => document.getElementById(id);
  const el = {
    quickModelSelect: $('quickModelSelect'),
    openSettingsBtn: $('openSettingsBtn'),
    statusBar: $('statusBar'),
    statusText: $('statusText'),
    messages: $('messages'),
    errorBanner: $('errorBanner'),
    errorBannerText: $('errorBannerText'),
    fixErrorBtn: $('fixErrorBtn'),
    dismissErrorBtn: $('dismissErrorBtn'),
    chatForm: $('chatForm'),
    promptInput: $('promptInput'),
    sendBtn: $('sendBtn'),
    stopBtn: $('stopBtn'),
    previewFrame: $('previewFrame'),
    previewWrap: $('previewWrap'),
    previewErrorDot: $('previewErrorDot'),
    reloadPreviewBtn: $('reloadPreviewBtn'),
    fullscreenPreviewBtn: $('fullscreenPreviewBtn'),
    exportHtmlBtn: $('exportHtmlBtn'),
    cloudApkBtn: $('cloudApkBtn'),
    scultaBuildBtn: $('scultaBuildBtn'),
    scultaViewSelect: $('scultaViewSelect'),
    scultaGlbBtn: $('scultaGlbBtn'),
    scultaStlBtn: $('scultaStlBtn'),
    scultaPreviewImg: $('scultaPreviewImg'),
    scultaViewerFrame: $('scultaViewerFrame'),
    scultaPlaceholder: $('scultaPlaceholder'),
    scultaStats: $('scultaStats'),
    scultaEditor: $('scultaEditor'),
    projectSelect: $('projectSelect'),
    newProjectBtn: $('newProjectBtn'),
    renameProjectBtn: $('renameProjectBtn'),
    deleteProjectBtn: $('deleteProjectBtn'),
    fileList: $('fileList'),
    activeFileName: $('activeFileName'),
    fileEditor: $('fileEditor'),
    saveFileBtn: $('saveFileBtn'),
    deleteFileBtn: $('deleteFileBtn'),
    newFileBtn: $('newFileBtn'),
    resetProjectBtn: $('resetProjectBtn'),
    settingsModal: $('settingsModal'),
    settingsBackdrop: $('settingsBackdrop'),
    closeSettingsBtn: $('closeSettingsBtn'),
    primaryName: $('primaryName'),
    primaryBaseUrl: $('primaryBaseUrl'),
    primaryApiKey: $('primaryApiKey'),
    primaryModel: $('primaryModel'),
    backupList: $('backupList'),
    addBackupBtn: $('addBackupBtn'),
    autoRefinePrompt: $('autoRefinePrompt'),
    useToolCalling: $('useToolCalling'),
    maxSteps: $('maxSteps'),
    ghRepo: $('ghRepo'),
    ghToken: $('ghToken'),
    ghAppName: $('ghAppName'),
    testApiBtn: $('testApiBtn'),
    saveSettingsBtn: $('saveSettingsBtn'),
    settingsStatus: $('settingsStatus'),
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn('localStorage error:', e);
    }
  }

  function showStatus(text) {
    if (!text) {
      el.statusBar.classList.add('hidden');
      return;
    }
    el.statusText.textContent = text;
    el.statusBar.classList.remove('hidden');
  }

  function normalizeBaseUrl(url) {
    return (url || '').trim().replace(/\/+$/, '');
  }

  // Build quick model select
  function renderModelPicker() {
    el.quickModelSelect.innerHTML = '';
    const current = settings.primary.model;
    let found = false;

    for (const p of MODEL_PRESETS) {
      const opt = document.createElement('option');
      opt.value = p.model;
      opt.textContent = p.label;
      if (p.model === current) {
        opt.selected = true;
        found = true;
      }
      el.quickModelSelect.appendChild(opt);
    }
    if (current && !found && current !== '__backup__') {
      const opt = document.createElement('option');
      opt.value = current;
      opt.textContent = `Custom: ${current}`;
      opt.selected = true;
      el.quickModelSelect.prepend(opt);
    }
  }

  el.quickModelSelect.addEventListener('change', () => {
    settings.primary.model = el.quickModelSelect.value;
    saveJSON(STORAGE_KEYS.settings, settings);
    showStatus(`Модель: ${settings.primary.model === '__backup__' ? 'Резервный пул Google AI Studio' : settings.primary.model}`);
    setTimeout(() => { if (!isRunning) showStatus(''); }, 1800);
  });

  // Tabs
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.view;
      document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
      btn.classList.add('active');
      $(target).classList.add('active');
      if (target === 'viewPreview') {
        el.previewErrorDot.classList.add('hidden');
        renderPreview();
      } else if (target === 'viewFiles') {
        renderFiles();
      }
    });
  });

  // Quick prompt chips
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      el.promptInput.value = chip.dataset.prompt;
      autoResizeTextarea();
      el.promptInput.focus();
    });
  });

  function autoResizeTextarea() {
    el.promptInput.style.height = 'auto';
    el.promptInput.style.height = Math.min(el.promptInput.scrollHeight, 120) + 'px';
  }
  el.promptInput.addEventListener('input', autoResizeTextarea);

  // Chat rendering
  function renderChat() {
    el.messages.innerHTML = '';
    const hasConversation = chat.some((m) => m.role === 'user' || m.role === 'assistant');
    if (!hasConversation) {
      const hero = document.createElement('div');
      hero.className = 'hero-card';
      hero.innerHTML = `
        <div class="hero-badge">✦</div>
        <h1>Pocket Antigravity</h1>
        <p>Опиши идею игры или правку — агент сам обновит файлы, запустит превью и поможет починить ошибки.</p>
        <div class="hero-pills">
          <span class="hero-pill">apils.in + резерв Google</span>
          <span class="hero-pill">Живое превью</span>
          <span class="hero-pill">Экспорт в HTML</span>
        </div>
      `;
      el.messages.appendChild(hero);
      return;
    }
    for (const m of chat) {
      const div = document.createElement('div');
      div.className = `msg ${m.role}`;
      div.textContent = m.text;
      if (m.imageUrl) {
        const img = document.createElement('img');
        img.className = 'msg-img';
        img.src = m.imageUrl;
        img.alt = '3D превью';
        div.appendChild(img);
      }
      if (m.meta) {
        const meta = document.createElement('span');
        meta.className = 'msg-meta';
        meta.textContent = m.meta;
        div.appendChild(meta);
      }
      el.messages.appendChild(div);
    }
    el.messages.scrollTop = el.messages.scrollHeight;
  }

  function pushChat(role, text, meta, imageUrl) {
    chat.push({ role, text, meta, imageUrl });
    if (chat.length > 60) chat = chat.slice(-60);
    persistProjects();
    renderChat();
  }

  // Projects UI
  function renderProjects() {
    el.projectSelect.innerHTML = '';
    for (const p of projects) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `🎮 ${p.name}`;
      if (p.id === activeProjectId) opt.selected = true;
      el.projectSelect.appendChild(opt);
    }
  }

  function switchProject(id) {
    const next = projects.find((p) => p.id === id);
    if (!next) return;
    persistProjects();
    activeProjectId = next.id;
    files = next.files;
    chat = next.chat;
    activeFile = Object.keys(files)[0] || 'index.html';
    el.scultaEditor.value = files['model.sculta'] || DEFAULT_SCULTA_SCRIPT;
    localStorage.setItem(STORAGE_KEYS.activeProject, activeProjectId);
    renderProjects();
    renderChat();
    renderFiles();
    renderPreview();
  }

  el.projectSelect.addEventListener('change', () => switchProject(el.projectSelect.value));

  el.newProjectBtn.addEventListener('click', () => {
    const name = prompt('Название новой игры:', `Игра ${projects.length + 1}`);
    if (!name || !name.trim()) return;
    const id = 'proj_' + Date.now();
    projects.push({
      id,
      name: name.trim(),
      files: { ...DEFAULT_FILES },
      chat: [...DEFAULT_CHAT],
    });
    saveJSON(STORAGE_KEYS.projects, projects);
    switchProject(id);
  });

  el.renameProjectBtn.addEventListener('click', () => {
    const proj = currentProject();
    const name = prompt('Новое название игры:', proj.name);
    if (!name || !name.trim()) return;
    proj.name = name.trim();
    persistProjects();
    renderProjects();
  });

  el.deleteProjectBtn.addEventListener('click', () => {
    if (projects.length <= 1) {
      alert('Нельзя удалить единственный проект.');
      return;
    }
    const proj = currentProject();
    if (!confirm(`Удалить проект «${proj.name}»?`)) return;
    projects = projects.filter((p) => p.id !== proj.id);
    saveJSON(STORAGE_KEYS.projects, projects);
    switchProject(projects[0].id);
  });

  // Files UI
  function renderFiles() {
    const names = Object.keys(files).sort();
    if (!names.includes(activeFile)) activeFile = names[0] || '';
    el.fileList.innerHTML = '';
    for (const name of names) {
      const btn = document.createElement('button');
      btn.className = `file-pill ${name === activeFile ? 'active' : ''}`;
      btn.textContent = name;
      btn.addEventListener('click', () => {
        activeFile = name;
        renderFiles();
      });
      el.fileList.appendChild(btn);
    }
    el.activeFileName.textContent = activeFile || 'нет файлов';
    el.fileEditor.value = activeFile ? (files[activeFile] || '') : '';
  }

  el.saveFileBtn.addEventListener('click', () => {
    if (!activeFile) return;
    files[activeFile] = el.fileEditor.value;
    persistProjects();
    showStatus(`Сохранено: ${activeFile}`);
    setTimeout(() => { if (!isRunning) showStatus(''); }, 1500);
  });

  el.deleteFileBtn.addEventListener('click', () => {
    if (!activeFile || Object.keys(files).length <= 1) return;
    if (!confirm(`Удалить файл ${activeFile}?`)) return;
    delete files[activeFile];
    persistProjects();
    activeFile = Object.keys(files)[0];
    renderFiles();
  });

  el.newFileBtn.addEventListener('click', () => {
    const name = prompt('Имя нового файла (например weapons.js):');
    if (!name) return;
    const clean = name.trim().replace(/^\/+/, '');
    if (!clean) return;
    if (!(clean in files)) files[clean] = '';
    activeFile = clean;
    persistProjects();
    renderFiles();
  });

  el.resetProjectBtn.addEventListener('click', () => {
    if (!confirm('Сбросить файлы игры к стартовому шаблону?')) return;
    files = { ...DEFAULT_FILES };
    activeFile = 'index.html';
    persistProjects();
    renderFiles();
    renderPreview();
  });

  // Preview bundling
  function buildBundledHtml(withErrorBridge = true) {
    let html = files['index.html'] || '<!DOCTYPE html><html><body></body></html>';

    // Inline local CSS <link href="...">
    html = html.replace(/<link[^>]+href=["']([^"']+)["'][^>]*>/gi, (tag, href) => {
      if (/^https?:\/\//i.test(href) || !tag.toLowerCase().includes('stylesheet')) return tag;
      const key = href.replace(/^\.?\//, '');
      if (key in files) {
        return `<style>/* ${key} */\n${files[key]}\n</style>`;
      }
      return tag;
    });

    // Inline local JS <script src="..."></script>
    html = html.replace(/<script[^>]+src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (tag, src) => {
      if (/^https?:\/\//i.test(src)) return tag;
      const key = src.replace(/^\.?\//, '');
      if (key in files) {
        const safeJs = files[key].replace(/<\/script>/gi, '<\\/script>');
        return `<script>/* ${key} */\n${safeJs}\n</script>`;
      }
      return tag;
    });

    if (withErrorBridge) {
      const bridge = `<script>
(function(){
  function send(msg){
    try { parent.postMessage({ type: 'pocket-ag-error', message: String(msg) }, '*'); } catch(e){}
  }
  window.addEventListener('error', function(e){
    send((e.message || 'Runtime error') + (e.lineno ? ' (строка ' + e.lineno + ')' : ''));
  });
  window.addEventListener('unhandledrejection', function(e){
    send('Promise error: ' + (e.reason && e.reason.message ? e.reason.message : e.reason));
  });
})();
</script>`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (m) => m + '\n' + bridge);
      } else {
        html = bridge + html;
      }
    }

    // Авто-инжект собранных Sculta .glb моделей в игру (работает и в превью, и в «Скачать HTML»)
    const modelEntries = Object.entries(scultaModels);
    if (modelEntries.length > 0) {
      const jsonMap = JSON.stringify(Object.fromEntries(modelEntries));
      const scultaBridge = `<script>
window.SCULTA_MODELS = ${jsonMap};
window.getScultaModelUrl = function(name) {
  var key = String(name || '').replace(/^\\.\\//, '');
  var b64 = window.SCULTA_MODELS[key] || window.SCULTA_MODELS[key.replace(/\\.sculta$/i, '.glb')];
  if (!b64) return null;
  var bin = atob(b64);
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
};
</script>`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (m) => m + '\n' + scultaBridge);
      } else {
        html = scultaBridge + html;
      }
    }

    return html;
  }

  function renderPreview() {
    el.previewFrame.srcdoc = buildBundledHtml(true);
  }

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'pocket-ag-error') {
      lastRuntimeError = e.data.message;
      el.errorBannerText.textContent = `Ошибка игры: ${lastRuntimeError}`;
      el.errorBanner.classList.remove('hidden');
      el.previewErrorDot.classList.remove('hidden');
    }
  });

  el.reloadPreviewBtn.addEventListener('click', () => {
    lastRuntimeError = null;
    el.errorBanner.classList.add('hidden');
    el.previewErrorDot.classList.add('hidden');
    renderPreview();
  });

  el.fullscreenPreviewBtn.addEventListener('click', () => {
    if (el.previewWrap.requestFullscreen) {
      el.previewWrap.requestFullscreen().catch(() => {});
    }
  });

  el.exportHtmlBtn.addEventListener('click', () => {
    const html = buildBundledHtml(false);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-game.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  el.cloudApkBtn.addEventListener('click', async () => {
    const gh = settings.github || {};
    const repo = (gh.repo || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
    const token = (gh.token || '').trim();
    const appName = (gh.appName || 'MyGame').trim();

    if (!repo || !token) {
      openSettings();
      el.settingsStatus.textContent = 'Для облачной сборки APK укажи GitHub репозиторий и Token (PAT).';
      return;
    }

    el.cloudApkBtn.disabled = true;
    el.cloudApkBtn.textContent = '⏳ Загружаю...';
    showStatus('Отправляю игру в GitHub Actions для сборки APK...');

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      };
      const filePath = 'builds/latest-game.html';
      const contentApi = `https://api.github.com/repos/${repo}/contents/${filePath}`;

      // Получаем sha, если файл уже существует
      let sha;
      const getRes = await fetch(contentApi, { headers });
      if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing.sha;
      }

      const html = buildBundledHtml(false);
      const putBody = {
        message: `Update game build for APK (${appName})`,
        content: utf8ToBase64(html),
        branch: 'main',
      };
      if (sha) putBody.sha = sha;

      const putRes = await fetch(contentApi, {
        method: 'PUT',
        headers,
        body: JSON.stringify(putBody),
      });
      if (!putRes.ok) {
        const errTxt = await putRes.text().catch(() => '');
        throw new Error(`Ошибка загрузки в GitHub (${putRes.status}): ${errTxt.slice(0, 140)}`);
      }

      // Запускаем workflow сборки APK
      const dispatchRes = await fetch(
        `https://api.github.com/repos/${repo}/actions/workflows/build-game-apk.yml/dispatches`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            ref: 'main',
            inputs: {
              app_name: appName,
              package_id: 'com.pocketag.game',
            },
          }),
        }
      );
      if (!dispatchRes.ok) {
        const errTxt = await dispatchRes.text().catch(() => '');
        throw new Error(`Не удалось запустить сборку (${dispatchRes.status}): ${errTxt.slice(0, 140)}`);
      }

      const actionsUrl = `https://github.com/${repo}/actions`;
      pushChat('system', `📦 Облачная сборка APK («${appName}») запущена! Через 2–3 минуты скачай Game-APK в разделе Actions:\n${actionsUrl}`);
      showStatus('Сборка APK запущена в GitHub Actions!');
      window.open(actionsUrl, '_blank', 'noopener');
    } catch (err) {
      pushChat('error', `Облачная сборка APK: ${err.message}`);
      showStatus('');
    } finally {
      el.cloudApkBtn.disabled = false;
      el.cloudApkBtn.textContent = '📦 APK';
    }
  });

  // Sculta WASM 3D engine
  let scultaEnginePromise = null;
  let lastScultaGlb = null;
  let lastScultaStl = null;
  let lastScultaPngUrl = null;
  // Карта имя.glb -> base64 (автоматически инжектится в игру через window.SCULTA_MODELS)
  const scultaModels = {};

  function uint8ToBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function scultaGlbName(saveAs) {
    const clean = String(saveAs || 'model.sculta').replace(/^\.?\//, '');
    return clean.toLowerCase().endsWith('.glb')
      ? clean
      : clean.replace(/\.sculta$/i, '') + '.glb';
  }

  async function getScultaEngine() {
    if (!scultaEnginePromise) {
      scultaEnginePromise = (async () => {
        const mod = await import('./vendor/sculta/lib/edge.mjs');
        return mod.loadSculta(fetch('./vendor/sculta/wasm/sculta.wasm'));
      })();
    }
    return scultaEnginePromise;
  }

  function bytesToBlobUrl(bytes, mime) {
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  }

  function downloadBytes(bytes, filename, mime) {
    const url = bytesToBlobUrl(bytes, mime);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function buildInteractiveViewerHtml(glbBase64) {
    return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no" />
<style>
  html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#070b14; touch-action:none; font-family:system-ui,sans-serif; }
  canvas { display:block; width:100%; height:100%; }
  #hint { position:fixed; top:8px; left:8px; font-size:11px; color:#93c5fd; background:rgba(7,11,20,.65); padding:3px 8px; border-radius:999px; border:1px solid rgba(56,189,248,.25); pointer-events:none; }
</style>
</head>
<body>
<div id="hint">Вращай пальцем · зум щипком</div>
<script type="module">
import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#090e1c');

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(6, 5, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.6;
renderer.domElement.addEventListener('pointerdown', () => { controls.autoRotate = false; }, { once: true });

scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.3));
const dir = new THREE.DirectionalLight(0xffffff, 2.2);
dir.position.set(8, 12, 6);
scene.add(dir);
const rim = new THREE.DirectionalLight(0x38bdf8, 1.1);
rim.position.set(-8, 4, -8);
scene.add(rim);

const grid = new THREE.GridHelper(12, 12, 0x334155, 0x1e293b);
scene.add(grid);

const bin = atob('${glbBase64}');
const bytes = new Uint8Array(bin.length);
for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
const blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));

new GLTFLoader().load(blobUrl, (gltf) => {
  const root = gltf.scene;
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = 4.2 / maxDim;
  root.scale.setScalar(scale);
  root.rotation.x = -Math.PI / 2;
  const box2 = new THREE.Box3().setFromObject(root);
  const center = box2.getCenter(new THREE.Vector3());
  root.position.sub(center);
  root.position.y += box2.getSize(new THREE.Vector3()).y / 2;
  scene.add(root);
  controls.target.set(0, box2.getSize(new THREE.Vector3()).y / 2, 0);
  controls.update();
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

(function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
})();
</script>
</body>
</html>`;
  }

  async function runScultaBuild(code, view = 'interactive', saveAs = 'model.sculta') {
    const engine = await getScultaEngine();
    const session = engine.createSession();
    try {
      const obs = session.eval(code, { strict: false });
      const pngView = view === 'interactive' ? 'iso' : (view || 'iso');
      const pngBytes = session.exportScenePngBytes(384, pngView);
      const glbBytes = session.exportSceneBytes('glb');
      const stlBytes = session.exportSceneBytes('stl');

      lastScultaGlb = glbBytes;
      lastScultaStl = stlBytes;
      const glbName = scultaGlbName(saveAs);
      const glbB64 = uint8ToBase64(glbBytes);
      scultaModels[glbName] = glbB64;

      if (lastScultaPngUrl) URL.revokeObjectURL(lastScultaPngUrl);
      lastScultaPngUrl = bytesToBlobUrl(pngBytes, 'image/png');

      el.scultaPlaceholder.classList.add('hidden');
      if (view === 'interactive') {
        el.scultaPreviewImg.classList.add('hidden');
        el.scultaViewerFrame.classList.remove('hidden');
        el.scultaViewerFrame.srcdoc = buildInteractiveViewerHtml(glbB64);
      } else {
        el.scultaViewerFrame.classList.add('hidden');
        el.scultaPreviewImg.src = lastScultaPngUrl;
        el.scultaPreviewImg.classList.remove('hidden');
      }

      const statsText = `OK · ${glbName} (${(glbBytes.length / 1024).toFixed(1)} KB) · STL ${(stlBytes.length / 1024).toFixed(1)} KB · ${obs.elapsed_ms || 0} ms`;
      el.scultaStats.textContent = statsText;

      return { obs, statsText, pngUrl: lastScultaPngUrl, glbBytes, stlBytes, glbName };
    } finally {
      session.free();
    }
  }

  el.scultaEditor.value = files['model.sculta'] || DEFAULT_SCULTA_SCRIPT;

  document.querySelectorAll('.sculta-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      if (!SCULTA_PRESETS[key]) return;
      el.scultaEditor.value = SCULTA_PRESETS[key];
      el.scultaBuildBtn.click();
    });
  });

  el.scultaBuildBtn.addEventListener('click', async () => {
    const code = el.scultaEditor.value;
    files['model.sculta'] = code;
    persistProjects();
    el.scultaStats.textContent = 'Собираю 3D-модель в WASM...';
    try {
      await runScultaBuild(code, el.scultaViewSelect.value);
    } catch (err) {
      el.scultaStats.textContent = `Ошибка Sculta: ${err.message}`;
    }
  });

  el.scultaViewSelect.addEventListener('change', () => {
    if (lastScultaPngUrl) el.scultaBuildBtn.click();
  });

  el.scultaGlbBtn.addEventListener('click', async () => {
    if (!lastScultaGlb) {
      await el.scultaBuildBtn.click();
    }
    if (lastScultaGlb) downloadBytes(lastScultaGlb, 'model.glb', 'model/gltf-binary');
  });

  el.scultaStlBtn.addEventListener('click', async () => {
    if (!lastScultaStl) {
      await el.scultaBuildBtn.click();
    }
    if (lastScultaStl) downloadBytes(lastScultaStl, 'model.stl', 'model/stl');
  });

  el.dismissErrorBtn.addEventListener('click', () => {
    el.errorBanner.classList.add('hidden');
  });

  el.fixErrorBtn.addEventListener('click', () => {
    if (!lastRuntimeError) return;
    el.errorBanner.classList.add('hidden');
    const promptText = `В превью игры возникла ошибка: ${lastRuntimeError}. Прочитай нужный файл и почини её.`;
    sendUserMessage(promptText);
  });

  // Settings Modal
  function renderBackupList() {
    el.backupList.innerHTML = '';
    settings.backups.forEach((b, idx) => {
      const card = document.createElement('div');
      card.className = 'backup-item';
      card.innerHTML = `
        <div class="backup-item-head">
          <strong>Резерв #${idx + 1}</strong>
          <button type="button" class="btn-sm btn-danger-outline" data-remove="${idx}">Удалить</button>
        </div>
        <label class="field"><span>Название</span><input type="text" data-field="name" data-idx="${idx}" value="${escapeAttr(b.name)}" /></label>
        <label class="field"><span>Base URL</span><input type="url" data-field="baseUrl" data-idx="${idx}" value="${escapeAttr(b.baseUrl)}" /></label>
        <label class="field"><span>API Key</span><input type="password" data-field="apiKey" data-idx="${idx}" value="${escapeAttr(b.apiKey)}" placeholder="AIza... / sk-..." /></label>
        <label class="field"><span>Model ID</span><input type="text" data-field="model" data-idx="${idx}" value="${escapeAttr(b.model)}" /></label>
      `;
      el.backupList.appendChild(card);
    });

    el.backupList.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.remove);
        settings.backups.splice(idx, 1);
        renderBackupList();
      });
    });

    el.backupList.querySelectorAll('input[data-field]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.idx);
        settings.backups[idx][inp.dataset.field] = inp.value;
      });
    });
  }

  function escapeAttr(v) {
    return String(v || '').replace(/"/g, '&quot;');
  }

  function openSettings() {
    el.primaryName.value = settings.primary.name || 'apils.in';
    el.primaryBaseUrl.value = settings.primary.baseUrl || '';
    el.primaryApiKey.value = settings.primary.apiKey || '';
    el.primaryModel.value = settings.primary.model === '__backup__' ? '' : (settings.primary.model || '');
    el.autoRefinePrompt.checked = settings.autoRefinePrompt !== false;
    el.useToolCalling.checked = settings.useToolCalling !== false;
    el.maxSteps.value = settings.maxSteps || 6;
    el.ghRepo.value = settings.github?.repo || 'ilmiumerow27-creator/pocket-ag';
    el.ghToken.value = settings.github?.token || '';
    el.ghAppName.value = settings.github?.appName || 'MyGame';
    el.settingsStatus.textContent = '';
    renderBackupList();
    el.settingsModal.classList.remove('hidden');
  }

  function closeSettings() {
    el.settingsModal.classList.add('hidden');
  }

  function readSettingsFromForm() {
    settings.primary.name = el.primaryName.value.trim() || 'apils.in';
    settings.primary.baseUrl = el.primaryBaseUrl.value.trim();
    settings.primary.apiKey = el.primaryApiKey.value.trim();
    if (el.primaryModel.value.trim()) {
      settings.primary.model = el.primaryModel.value.trim();
    }
    settings.autoRefinePrompt = el.autoRefinePrompt.checked;
    settings.useToolCalling = el.useToolCalling.checked;
    settings.maxSteps = Math.max(1, Math.min(12, Number(el.maxSteps.value) || 6));
    settings.github = {
      repo: el.ghRepo.value.trim(),
      token: el.ghToken.value.trim(),
      appName: el.ghAppName.value.trim() || 'MyGame',
    };
  }

  el.openSettingsBtn.addEventListener('click', openSettings);
  el.closeSettingsBtn.addEventListener('click', closeSettings);
  el.settingsBackdrop.addEventListener('click', closeSettings);

  el.addBackupBtn.addEventListener('click', () => {
    settings.backups.push({
      name: `Google AI Studio #${settings.backups.length + 1}`,
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/',
      apiKey: '',
      model: 'gemini-flash-lite-latest',
    });
    renderBackupList();
  });

  el.saveSettingsBtn.addEventListener('click', () => {
    readSettingsFromForm();
    saveJSON(STORAGE_KEYS.settings, settings);
    renderModelPicker();
    el.settingsStatus.textContent = 'Настройки сохранены в браузере.';
    setTimeout(closeSettings, 500);
  });

  el.testApiBtn.addEventListener('click', async () => {
    readSettingsFromForm();
    el.settingsStatus.textContent = 'Проверяю связь...';
    try {
      const res = await callWithFailover({
        messages: [{ role: 'user', content: 'Ответь одним словом: OK' }],
        allowTools: false,
      });
      el.settingsStatus.textContent = `Успешно через ${res.providerName} (${res.model}): ${res.message.content || 'OK'}`;
    } catch (err) {
      el.settingsStatus.textContent = `Ошибка: ${err.message}`;
    }
  });

  // Provider queue & failover
  function getProviderQueue() {
    const queue = [];
    const preferBackupOnly = settings.primary.model === '__backup__';
    if (!preferBackupOnly && settings.primary.baseUrl && settings.primary.apiKey && settings.primary.model) {
      queue.push({ ...settings.primary });
    }
    for (const b of settings.backups) {
      if (b.baseUrl && b.apiKey && b.model) {
        queue.push({ ...b });
      }
    }
    return queue;
  }

  async function callSingleProvider(provider, messages, allowTools, signal, onDelta) {
    const url = `${normalizeBaseUrl(provider.baseUrl)}/chat/completions`;
    const wantStream = typeof onDelta === 'function';
    const body = {
      model: provider.model,
      messages,
      temperature: 0.4,
      stream: wantStream,
    };
    if (allowTools) {
      body.tools = AGENT_TOOLS;
      body.tool_choice = 'auto';
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`,
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      const err = new Error(`${res.status} ${res.statusText}: ${txt.slice(0, 180)}`);
      err.status = res.status;
      throw err;
    }

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (wantStream && ct.includes('text/event-stream') && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let content = '';
      const toolCallsMap = {};

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const chunk = JSON.parse(payload);
            const delta = chunk.choices?.[0]?.delta;
            if (!delta) continue;
            if (typeof delta.content === 'string' && delta.content) {
              content += delta.content;
              onDelta(content);
            }
            if (Array.isArray(delta.tool_calls)) {
              for (const tc of delta.tool_calls) {
                const idx = tc.index ?? 0;
                if (!toolCallsMap[idx]) {
                  toolCallsMap[idx] = {
                    id: tc.id || `call_${idx}`,
                    type: 'function',
                    function: { name: '', arguments: '' },
                  };
                }
                if (tc.id) toolCallsMap[idx].id = tc.id;
                if (tc.function?.name) toolCallsMap[idx].function.name += tc.function.name;
                if (tc.function?.arguments) toolCallsMap[idx].function.arguments += tc.function.arguments;
              }
            }
          } catch {
            // Игнорируем неполные чанки
          }
        }
      }

      const toolCalls = Object.keys(toolCallsMap)
        .sort((a, b) => Number(a) - Number(b))
        .map((k) => toolCallsMap[k]);
      return {
        role: 'assistant',
        content,
        ...(toolCalls.length > 0 ? { tool_calls: toolCalls } : {}),
      };
    }

    const data = await res.json();
    const message = data.choices?.[0]?.message;
    if (!message) throw new Error('Пустой ответ от модели');
    return message;
  }

  async function callWithFailover({ messages, allowTools, signal, onDelta }) {
    const queue = getProviderQueue();
    if (queue.length === 0) {
      throw new Error('Не указан ни один API ключ. Открой ⚙ Настройки и добавь ключ apils.in или Google AI Studio.');
    }

    const errors = [];
    for (const provider of queue) {
      showStatus(`Запрос → ${provider.name} (${provider.model})...`);
      try {
        const message = await callSingleProvider(provider, messages, allowTools, signal, onDelta);
        return { message, providerName: provider.name, model: provider.model };
      } catch (err) {
        if (err.name === 'AbortError') throw err;

        // Если прокси/модель не поддерживает tools — пробуем ещё раз без tools
        if (allowTools && err.status === 400) {
          try {
            const message = await callSingleProvider(provider, messages, false, signal, onDelta);
            return { message, providerName: provider.name, model: provider.model, toolsFallback: true };
          } catch (err2) {
            errors.push(`${provider.name}: ${err2.message}`);
            continue;
          }
        }

        errors.push(`${provider.name}: ${err.message}`);
      }
    }

    throw new Error(`Все провайдеры недоступны:\n${errors.join('\n')}`);
  }

  // Tool execution
  async function executeTool(name, args) {
    if (name === 'sculta_build') {
      const code = String(args.code || '');
      const saveAs = (args.save_as || 'model.sculta').replace(/^\.?\//, '');
      if (!code.trim()) return 'ERROR: пустой код Sculta-Pipe';
      files[saveAs] = code;
      el.scultaEditor.value = code;
      saveJSON(STORAGE_KEYS.files, files);
      try {
        const res = await runScultaBuild(code, el.scultaViewSelect.value || 'iso', saveAs);
        pushChat('tool', `◆ Sculta 3D: ${res.glbName} готов для игры (${res.statsText})`, undefined, res.pngUrl);
        return `OK: 3D-модель собрана, сохранена в ${saveAs} и АВТОМАТИЧЕСКИ подключена к игре как "${res.glbName}" через window.getScultaModelUrl("${res.glbName}"). Используй Three.js GLTFLoader, чтобы сразу загрузить её в сцену. ${res.statsText}`.slice(0, 600);
      } catch (err) {
        return `ERROR Sculta: ${err.message}`;
      }
    }
    if (name === 'list_files') {
      return Object.keys(files).sort().join('\n') || '(пусто)';
    }
    if (name === 'read_file') {
      const p = (args.path || '').replace(/^\.?\//, '');
      if (!(p in files)) return `ERROR: файл ${p} не найден`;
      return files[p];
    }
    if (name === 'write_file') {
      const p = (args.path || '').replace(/^\.?\//, '');
      if (!p) return 'ERROR: пустое имя файла';
      files[p] = String(args.content ?? '');
      activeFile = p;
      saveJSON(STORAGE_KEYS.files, files);
      return `OK: записан ${p} (${files[p].length} символов)`;
    }
    if (name === 'edit_file') {
      const p = (args.path || '').replace(/^\.?\//, '');
      if (!(p in files)) return `ERROR: файл ${p} не найден`;
      const target = String(args.target ?? '');
      if (!target || !files[p].includes(target)) {
        return `ERROR: фрагмент не найден в ${p}`;
      }
      files[p] = files[p].replace(target, String(args.replacement ?? ''));
      saveJSON(STORAGE_KEYS.files, files);
      return `OK: обновлён ${p}`;
    }
    if (name === 'delete_file') {
      const p = (args.path || '').replace(/^\.?\//, '');
      if (p in files) {
        delete files[p];
        saveJSON(STORAGE_KEYS.files, files);
        return `OK: удалён ${p}`;
      }
      return `ERROR: файл ${p} не найден`;
    }
    return `ERROR: неизвестный инструмент ${name}`;
  }

  // Fallback parser for responses without tool calls
  // Supports: ```lang file="game.js" ... ```  or  ```js:game.js ... ```
  function applyCodeBlocksFallback(text) {
    const applied = [];
    const re = /```([a-zA-Z0-9_-]+)?(?::([^\s`]+)|\s+file=["']?([^"'\s`]+)["']?)?\s*\n([\s\S]*?)```/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const explicitFile = m[2] || m[3];
      const content = m[4];
      if (explicitFile) {
        const clean = explicitFile.trim().replace(/^\.?\//, '');
        files[clean] = content;
        applied.push(clean);
      }
    }
    if (applied.length > 0) {
      saveJSON(STORAGE_KEYS.files, files);
    }
    return applied;
  }

  function buildSystemPrompt() {
    const fileList = Object.keys(files).sort().join(', ');
    const modelList = Object.keys(scultaModels).sort().join(', ') || '(пока нет)';
    return `Ты — Pocket Antigravity, мобильный AI-агент для создания и доработки 2D/3D HTML5 игр прямо в браузере телефона.
Текущие файлы проекта: ${fileList}.
Собранные 3D-модели Sculta (доступны в игре): ${modelList}.
Правила:
1. Пиши чистый, рабочий код без внешних картинок/аудио (используй Canvas, SVG, Web Audio API, Three.js по CDN).
2. Всегда делай игру удобной для телефона (touch / pointer события, адаптивный размер Canvas).
3. Используй инструменты list_files, read_file, write_file, edit_file, sculta_build.
4. Для 3D-объектов (роботов, танков, турелей, вертолётов, пушек, сундуков) ВСЕГДА сначала вызывай sculta_build(code, save_as="robot.sculta"). После этого модель АВТОМАТИЧЕСКИ инжектится в превью и в скачанный HTML как "robot.glb".
   Как загрузить её в игру (Three.js + GLTFLoader):
   - Подключи в index.html (ES module):
     import * as THREE from 'https://esm.sh/three@0.170.0';
     import { GLTFLoader } from 'https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
   - Загрузи модель:
     const url = window.getScultaModelUrl('robot.glb');
     if (url) new GLTFLoader().load(url, (gltf) => scene.add(gltf.scene));
   (Учти: Sculta строит в mm, поэтому обычно нужен масштаб вроде mesh.scale.setScalar(0.05) и поворот при необходимости.)
   Пример Sculta-Pipe:
   units("mm")
   body = box(36, 44, 18) | bevel(vertical, 3) | mat("armor", color=(0.2, 0.45, 0.8), metallic=0.6, roughness=0.35)
   turret = cyl(12, 10, z0=18) | mat("steel", color=(0.75, 0.8, 0.88), metallic=0.9, roughness=0.2)
5. Если инструменты недоступны, возвращай файлы блоками вида \`\`\`js:game.js ... \`\`\` или \`\`\`html:index.html ... \`\`\`.
6. Отвечай кратко и по-русски. После правок коротко напиши, что изменил.`;
  }

  function setRunning(running) {
    isRunning = running;
    if (running) runStartedAt = Date.now();
    el.sendBtn.classList.toggle('hidden', running);
    el.stopBtn.classList.toggle('hidden', !running);
    el.promptInput.disabled = running;
    if (!running) showStatus('');
  }

  async function refineUserPrompt(rawText, signal) {
    showStatus('Разбираю идею в чёткое ТЗ...');
    const refinerMessages = [
      {
        role: 'system',
        content: `Ты — опытный геймдизайнер-редактор. Пользователь пишет сбивчиво (часто голосовым вводом, с опечатками и словами-паразитами).
Твоя задача: вытащить ВСЁ самое важное, исправить очевидные опечатки голосового ввода (например «рисовая/реализовая пушка» → рельсотрон) и переписать запрос в короткое, чёткое, выполнимое ТЗ для разработчика браузерной игры.
Формат ответа (только по делу, кратко, по-русски):
- Жанр и камера: ...
- Управление (под телефон): ...
- Ключевые механики: ...
- Оружие / прокачка / враги / лут (если упоминались): ...
- Визуал и стиль: ...
- Что сделать в первую очередь (приоритет для текущей правки): ...
Не выдумывай лишнего, но если чего-то важного не хватает для играбельности — добавь короткое разумное допущение.`,
      },
      { role: 'user', content: rawText },
    ];

    const res = await callWithFailover({
      messages: refinerMessages,
      allowTools: false,
      signal,
    });
    const text = typeof res.message.content === 'string'
      ? res.message.content.trim()
      : Array.isArray(res.message.content)
        ? res.message.content.map((c) => c.text || '').join('').trim()
        : '';
    return { text, providerName: res.providerName, model: res.model };
  }

  async function sendUserMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || isRunning) return;

    pushChat('user', trimmed);
    el.promptInput.value = '';
    autoResizeTextarea();

    setRunning(true);
    abortController = new AbortController();

    let effectivePrompt = trimmed;
    const shouldRefine = settings.autoRefinePrompt !== false && trimmed.length >= 90;

    if (shouldRefine) {
      try {
        const refined = await refineUserPrompt(trimmed, abortController.signal);
        if (refined.text) {
          effectivePrompt = refined.text;
          pushChat('spec', refined.text, `${refined.providerName} · ${refined.model}`);
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          pushChat('system', 'Остановлено.');
          abortController = null;
          setRunning(false);
          return;
        }
        // Если рефайнер не сработал — продолжаем с исходным текстом
        pushChat('system', 'Не удалось переписать промпт — передаю агенту как есть.');
      }
    }

    // Компактная история для экономии токенов (15-30 ₽)
    const recentChat = chat
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-7)
      .map((m) => ({ role: m.role, content: m.text }));

    // Подменяем последнее сообщение пользователя на очищенное ТЗ
    if (shouldRefine && recentChat.length > 0) {
      const lastUserIdx = [...recentChat].map((m) => m.role).lastIndexOf('user');
      if (lastUserIdx >= 0) {
        recentChat[lastUserIdx] = { role: 'user', content: effectivePrompt };
      }
    }

    const apiMessages = [
      { role: 'system', content: buildSystemPrompt() },
      ...recentChat,
    ];

    let filesTouched = false;

    try {
      const maxSteps = settings.maxSteps || 6;
      for (let step = 0; step < maxSteps; step++) {
        // Живой стриминг ответа в отдельный пузырь
        let streamBubble = null;
        const onDelta = (partialText) => {
          if (!streamBubble) {
            streamBubble = document.createElement('div');
            streamBubble.className = 'msg assistant';
            el.messages.appendChild(streamBubble);
          }
          streamBubble.textContent = partialText;
          el.messages.scrollTop = el.messages.scrollHeight;
        };

        const res = await callWithFailover({
          messages: apiMessages,
          allowTools: settings.useToolCalling !== false,
          signal: abortController.signal,
          onDelta,
        });

        if (streamBubble) {
          streamBubble.remove();
          streamBubble = null;
        }

        const msg = res.message;
        const toolCalls = msg.tool_calls;

        if (toolCalls && toolCalls.length > 0) {
          apiMessages.push(msg);
          for (const tc of toolCalls) {
            const name = tc.function?.name;
            let args = {};
            try {
              args = tc.function?.arguments ? JSON.parse(tc.function.arguments) : {};
            } catch {
              args = {};
            }
            const result = await executeTool(name, args);
            if (name === 'write_file' || name === 'edit_file' || name === 'delete_file' || name === 'sculta_build') {
              filesTouched = true;
            }
            if (name !== 'sculta_build') {
              const summary = result.length > 90 ? result.slice(0, 90) + '…' : result;
              pushChat('tool', `⚙ ${name}(${args.path || ''}) → ${summary}`);
            }
            apiMessages.push({
              role: 'tool',
              tool_call_id: tc.id,
              content: result,
            });
          }
          continue;
        }

        // Обычный текстовый ответ
        const content = typeof msg.content === 'string'
          ? msg.content
          : Array.isArray(msg.content) ? msg.content.map((c) => c.text || '').join('') : '';

        const applied = applyCodeBlocksFallback(content);
        if (applied.length > 0) {
          filesTouched = true;
          pushChat('tool', `⚙ Применены блоки кода: ${applied.join(', ')}`);
        }

        pushChat('assistant', content || '(готово)', `${res.providerName} · ${res.model}`);
        break;
      }

      if (filesTouched) {
        renderFiles();
        renderPreview();
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        pushChat('system', 'Остановлено.');
      } else {
        pushChat('error', err.message);
      }
    } finally {
      abortController = null;
      setRunning(false);
    }
  }

  el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendUserMessage(el.promptInput.value);
  });

  el.stopBtn.addEventListener('click', () => {
    if (!abortController) return;
    // Защита от случайного двойного тапа после отправки (первые 1.5 сек)
    if (Date.now() - runStartedAt < 1500) return;
    if (!confirm('Остановить текущую генерацию?')) return;
    abortController.abort();
  });

  // Init
  renderModelPicker();
  renderProjects();
  renderChat();
  renderFiles();
  renderPreview();
})();
