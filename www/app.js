// WakeAI — ElevenLabs, OpenAI (ChatGPT) TTS, Gemini 3.8 Flash TTS, YouTube Music + Ducking, AI Rephrase, Weather, Tasks & Gym

const APP_VERSION = '1.0.5';
const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && Boolean(window.speechSynthesis);
function getNativeTTS() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech
    ? window.Capacitor.Plugins.TextToSpeech
    : null;
}
function safeCancelSpeech() {
  if (hasWebSpeech) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  const nativeTts = getNativeTTS();
  if (nativeTts && typeof nativeTts.stop === 'function') {
    try { nativeTts.stop().catch(() => {}); } catch (_) {}
  }
}
const liveClockEl = document.getElementById('liveClock');
const weatherPillEl = document.getElementById('weatherPill');
const appVersionBadgeEl = document.getElementById('appVersionBadge');
const checkUpdateBtn = document.getElementById('checkUpdateBtn');
const updateBannerEl = document.getElementById('updateBanner');
const updateBannerTextEl = document.getElementById('updateBannerText');
const githubRepoInputEl = document.getElementById('githubRepoInput');
const downloadUpdateLinkEl = document.getElementById('downloadUpdateLink');
const closeUpdateBannerBtn = document.getElementById('closeUpdateBannerBtn');
const saveStatusEl = document.getElementById('saveStatus');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const alarmTimeEl = document.getElementById('alarmTime');
const toggleAlarmBtn = document.getElementById('toggleAlarmBtn');
const testNowBtn = document.getElementById('testNowBtn');
const alarmStatusEl = document.getElementById('alarmStatus');
const dayPills = document.querySelectorAll('.day-pill');

const musicSourceEl = document.getElementById('musicSource');
const audioFileInput = document.getElementById('audioFileInput');
const uploadAudioBtn = document.getElementById('uploadAudioBtn');
const videoFileInput = document.getElementById('videoFileInput');
const uploadVideoBtn = document.getElementById('uploadVideoBtn');
const showVideoVisualEl = document.getElementById('showVideoVisual');
const selectedFileNameEl = document.getElementById('selectedFileName');
const youtubePanelEl = document.getElementById('youtubePanel');
const youtubeUrlEl = document.getElementById('youtubeUrl');
const youtubeStatusEl = document.getElementById('youtubeStatus');

const musicVolEl = document.getElementById('musicVol');
const musicVolValEl = document.getElementById('musicVolVal');
const duckVolEl = document.getElementById('duckVol');
const duckVolValEl = document.getElementById('duckVolVal');
const fadeDurationEl = document.getElementById('fadeDuration');
const fadeDurationValEl = document.getElementById('fadeDurationVal');
const voiceDelayEl = document.getElementById('voiceDelay');
const voiceDelayValEl = document.getElementById('voiceDelayVal');
const voiceBoostEl = document.getElementById('voiceBoost');
const voiceBoostValEl = document.getElementById('voiceBoostVal');
const snoozeMinsEl = document.getElementById('snoozeMins');

const dualHostModeEl = document.getElementById('dualHostMode');
const aiScriptWriterEl = document.getElementById('aiScriptWriter');
const autoVaryScriptEl = document.getElementById('autoVaryScript');
const voiceEngineEl = document.getElementById('voiceEngine');

const elevenlabsSettingsEl = document.getElementById('elevenlabsSettings');
const elevenApiKeyEl = document.getElementById('elevenApiKey');
const elevenVoice1El = document.getElementById('elevenVoice1');
const elevenVoice2El = document.getElementById('elevenVoice2');

const openaiSettingsEl = document.getElementById('openaiSettings');
const openaiApiKeyEl = document.getElementById('openaiApiKey');
const openaiVoice1El = document.getElementById('openaiVoice1');
const openaiVoice2El = document.getElementById('openaiVoice2');
const openaiStyleEl = document.getElementById('openaiStyle');

const geminiVoiceSettingsEl = document.getElementById('geminiVoiceSettings');
const geminiApiKeyEl = document.getElementById('geminiApiKey');
const geminiVoice1El = document.getElementById('geminiVoice1');
const geminiStyle1El = document.getElementById('geminiStyle1');
const geminiVoice2El = document.getElementById('geminiVoice2');
const geminiStyle2El = document.getElementById('geminiStyle2');
const geminiHost2RowEl = document.getElementById('geminiHost2Row');

const browserVoiceSettingsEl = document.getElementById('browserVoiceSettings');
const voiceSelect1El = document.getElementById('voiceSelect1');
const voiceSelect2El = document.getElementById('voiceSelect2');
const previewVoiceBtn = document.getElementById('previewVoiceBtn');
const voiceRateEl = document.getElementById('voiceRate');
const voiceRateValEl = document.getElementById('voiceRateVal');
const voicePitchEl = document.getElementById('voicePitch');
const voicePitchValEl = document.getElementById('voicePitchVal');
const voiceStatusMsgEl = document.getElementById('voiceStatusMsg');

const rephraseBtn = document.getElementById('rephraseBtn');
const wakeScriptEl = document.getElementById('wakeScript');
const includeTimeDateEl = document.getElementById('includeTimeDate');
const includeWeatherEl = document.getElementById('includeWeather');
const includeScheduleEl = document.getElementById('includeSchedule');
const includeTasksEl = document.getElementById('includeTasks');
const includeGymEl = document.getElementById('includeGym');

const gymFocusEl = document.getElementById('gymFocus');
const gymToneEl = document.getElementById('gymTone');
const extraContextEl = document.getElementById('extraContext');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const notesHistoryListEl = document.getElementById('notesHistoryList');

const cityInputEl = document.getElementById('cityInput');
const tempUnitEl = document.getElementById('tempUnit');
const fetchWeatherBtn = document.getElementById('fetchWeatherBtn');
const useLocationBtn = document.getElementById('useLocationBtn');
const weatherDetailsEl = document.getElementById('weatherDetails');

const taskInputEl = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksListEl = document.getElementById('tasksList');

const eventTimeEl = document.getElementById('eventTime');
const eventTitleEl = document.getElementById('eventTitle');
const addEventBtn = document.getElementById('addEventBtn');
const scheduleListEl = document.getElementById('scheduleList');
const icsInput = document.getElementById('icsInput');
const importIcsBtn = document.getElementById('importIcsBtn');

const alarmOverlayEl = document.getElementById('alarmOverlay');
const overlayMediaBgEl = document.getElementById('overlayMediaBg');
const bgVideoEl = document.getElementById('bgVideoEl');
const ytPlayerMountEl = document.getElementById('ytPlayerMount');
const overlayTimeEl = document.getElementById('overlayTime');
const overlayStatusEl = document.getElementById('overlayStatus');
const overlayTranscriptEl = document.getElementById('overlayTranscript');
const snoozeBtn = document.getElementById('snoozeBtn');
const dismissBtn = document.getElementById('dismissBtn');

let alarmActive = false;
let alarmRinging = false;
let playbackCancelled = false;
let lastTriggeredMinute = null;
let customAudioUrl = null;
let customAudioEl = null;
let customVideoUrl = null;
let videoPlaying = false;
let activeSpeechAudio = null;

let audioCtx = null;
let masterGain = null;
let synthInterval = null;
let speechCtx = null;
let activeSpeechSource = null;

function unlockSpeechAudio() {
  if (!speechCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) speechCtx = new AC();
  }
  if (speechCtx && speechCtx.state === 'suspended') {
    speechCtx.resume().catch(() => {});
  }
}

async function playArrayBufferViaContext(arrayBuffer, fallbackDataUrl = null) {
  unlockSpeechAudio();
  if (!speechCtx) throw new Error('AudioContext unavailable');
  let decoded;
  try {
    decoded = await speechCtx.decodeAudioData(arrayBuffer);
  } catch (decodeErr) {
    if (fallbackDataUrl) {
      return new Promise((resolve, reject) => {
        activeSpeechAudio = new Audio(fallbackDataUrl);
        activeSpeechAudio.onended = () => { activeSpeechAudio = null; resolve(); };
        activeSpeechAudio.onerror = reject;
        activeSpeechAudio.play().catch(reject);
      });
    }
    throw decodeErr;
  }
  return new Promise((resolve) => {
    const src = speechCtx.createBufferSource();
    src.buffer = decoded;
    const gainNode = speechCtx.createGain();
    const boost = voiceBoostEl ? parseInt(voiceBoostEl.value, 10) / 100 : 1.5;
    gainNode.gain.value = Math.max(1.0, Math.min(3.0, boost));
    const compressor = speechCtx.createDynamicsCompressor();
    compressor.threshold.value = -6;
    compressor.ratio.value = 8;
    src.connect(gainNode);
    gainNode.connect(compressor);
    compressor.connect(speechCtx.destination);
    activeSpeechSource = src;
    src.onended = () => {
      activeSpeechSource = null;
      resolve();
    };
    src.start(0);
  });
}

let ytPlayer = null;
let ytApiReady = false;
let ytPlaying = false;
let ytVolumeTimer = null;

let weatherSummaryText = '';
let scheduleItems = [
  { time: '09:00', title: 'Morning standup' },
  { time: '11:30', title: 'Focus block: Deep work' }
];
let googleTasks = [
  { title: 'Pack gym bag & water bottle', done: false },
  { title: 'Reply to priority emails', done: false }
];
let notesHistory = [];

// --- Save Status & Notes History ---
function setSaveState(saved) {
  if (!saveStatusEl) return;
  saveStatusEl.textContent = saved ? 'Saved ✓' : 'Unsaved changes';
  saveStatusEl.classList.toggle('saved', saved);
  saveStatusEl.classList.toggle('unsaved', !saved);
}

function renderNotesHistory() {
  if (!notesHistoryListEl) return;
  notesHistoryListEl.innerHTML = '';
  if (notesHistory.length === 0) {
    notesHistoryListEl.innerHTML = '<li class="muted">No saved notes yet.</li>';
    return;
  }
  notesHistory.forEach((note, idx) => {
    const li = document.createElement('li');
    li.className = 'note-item';
    const textSpan = document.createElement('span');
    textSpan.className = 'note-text';
    textSpan.title = note.text;
    textSpan.textContent = note.text;

    const dateSpan = document.createElement('span');
    dateSpan.className = 'note-date';
    dateSpan.textContent = note.savedAt;

    const useBtn = document.createElement('button');
    useBtn.type = 'button';
    useBtn.className = 'btn btn-secondary btn-sm';
    useBtn.textContent = 'Use';
    useBtn.addEventListener('click', () => {
      extraContextEl.value = note.text;
      saveSettings();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-secondary btn-sm';
    delBtn.textContent = '×';
    delBtn.title = 'Delete note';
    delBtn.addEventListener('click', () => {
      notesHistory.splice(idx, 1);
      renderNotesHistory();
      saveSettings();
    });

    li.appendChild(textSpan);
    li.appendChild(dateSpan);
    li.appendChild(useBtn);
    li.appendChild(delBtn);
    notesHistoryListEl.appendChild(li);
  });
}

function saveNoteToHistory(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return false;
  if (notesHistory.length > 0 && notesHistory[0].text === trimmed) return false;
  const now = new Date();
  const savedAt = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' +
    now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  notesHistory.unshift({ id: Date.now(), text: trimmed, savedAt });
  if (notesHistory.length > 20) notesHistory = notesHistory.slice(0, 20);
  renderNotesHistory();
  return true;
}

// --- LocalStorage Persistence ---
function saveSettings(snapshotNote = false) {
  if (snapshotNote) saveNoteToHistory(extraContextEl.value);
  const activeDays = [...dayPills].filter(p => p.classList.contains('active')).map(p => p.dataset.day);
  localStorage.setItem('wakeai_settings_v6', JSON.stringify({
    alarmTime: alarmTimeEl.value,
    activeDays,
    musicSource: musicSourceEl.value,
    youtubeUrl: youtubeUrlEl.value,
    showVideoVisual: showVideoVisualEl ? showVideoVisualEl.checked : true,
    musicVol: musicVolEl.value,
    duckVol: duckVolEl.value,
    fadeDuration: fadeDurationEl.value,
    voiceDelay: voiceDelayEl.value,
    voiceBoost: voiceBoostEl ? voiceBoostEl.value : '150',
    snoozeMins: snoozeMinsEl.value,
    dualHostMode: dualHostModeEl.checked,
    aiScriptWriter: aiScriptWriterEl.checked,
    autoVaryScript: autoVaryScriptEl.checked,
    voiceEngine: voiceEngineEl.value,
    elevenApiKey: elevenApiKeyEl.value,
    elevenVoice1: elevenVoice1El.value,
    elevenVoice2: elevenVoice2El.value,
    openaiApiKey: openaiApiKeyEl.value,
    openaiVoice1: openaiVoice1El.value,
    openaiVoice2: openaiVoice2El.value,
    openaiStyle: openaiStyleEl.value,
    geminiApiKey: geminiApiKeyEl.value,
    geminiVoice1: geminiVoice1El.value,
    geminiStyle1: geminiStyle1El.value,
    geminiVoice2: geminiVoice2El.value,
    geminiStyle2: geminiStyle2El.value,
    wakeScript: wakeScriptEl.value,
    includeTimeDate: includeTimeDateEl.checked,
    includeWeather: includeWeatherEl.checked,
    includeSchedule: includeScheduleEl.checked,
    includeTasks: includeTasksEl.checked,
    includeGym: includeGymEl.checked,
    gymFocus: gymFocusEl.value,
    gymTone: gymToneEl.value,
    extraContext: extraContextEl.value,
    notesHistory,
    githubRepo: githubRepoInputEl ? githubRepoInputEl.value.trim() : '',
    city: cityInputEl.value,
    tempUnit: tempUnitEl.value,
    scheduleItems,
    googleTasks
  }));
  setSaveState(true);
}

function loadSettings() {
  try {
    const rawV6 = localStorage.getItem('wakeai_settings_v6');
    const rawV5 = localStorage.getItem('wakeai_settings_v5');
    const rawV4 = localStorage.getItem('wakeai_settings_v4');
    const raw = rawV6 || rawV5 || rawV4 || localStorage.getItem('wakeai_settings_v3') || localStorage.getItem('wakeai_settings_v2');
    if (!raw) return;
    const s = JSON.parse(raw);
    if (s.alarmTime) alarmTimeEl.value = s.alarmTime;
    if (s.activeDays) dayPills.forEach(p => p.classList.toggle('active', s.activeDays.includes(p.dataset.day)));
    if (s.musicSource && s.musicSource !== 'custom' && s.musicSource !== 'video') musicSourceEl.value = s.musicSource;
    if (s.youtubeUrl) youtubeUrlEl.value = s.youtubeUrl;
    if (typeof s.showVideoVisual === 'boolean' && showVideoVisualEl) showVideoVisualEl.checked = s.showVideoVisual;
    if (s.musicVol) musicVolEl.value = s.musicVol;
    if (s.duckVol) duckVolEl.value = s.duckVol;
    if (s.fadeDuration) fadeDurationEl.value = s.fadeDuration;
    if (s.voiceDelay) voiceDelayEl.value = s.voiceDelay;
    if (s.voiceBoost && voiceBoostEl) voiceBoostEl.value = s.voiceBoost;
    if (s.snoozeMins) snoozeMinsEl.value = s.snoozeMins;
    if (typeof s.dualHostMode === 'boolean') dualHostModeEl.checked = s.dualHostMode;
    if (typeof s.aiScriptWriter === 'boolean') aiScriptWriterEl.checked = s.aiScriptWriter;
    if (typeof s.autoVaryScript === 'boolean') autoVaryScriptEl.checked = s.autoVaryScript;
    if (rawV6 && s.voiceEngine) voiceEngineEl.value = s.voiceEngine;
    else if (!s.elevenApiKey && !s.openaiApiKey) voiceEngineEl.value = 'gemini';
    else if (s.voiceEngine) voiceEngineEl.value = s.voiceEngine;
    if (s.elevenApiKey) elevenApiKeyEl.value = s.elevenApiKey;
    if ((rawV6 || rawV5) && s.elevenVoice1) elevenVoice1El.value = s.elevenVoice1;
    if ((rawV6 || rawV5) && s.elevenVoice2) elevenVoice2El.value = s.elevenVoice2;
    if (s.openaiApiKey) openaiApiKeyEl.value = s.openaiApiKey;
    if (s.openaiVoice1) openaiVoice1El.value = s.openaiVoice1;
    if (s.openaiVoice2) openaiVoice2El.value = s.openaiVoice2;
    if (s.openaiStyle) openaiStyleEl.value = s.openaiStyle;
    if (s.geminiApiKey) geminiApiKeyEl.value = s.geminiApiKey;
    if (s.geminiVoice1) geminiVoice1El.value = s.geminiVoice1;
    if (s.geminiStyle1) geminiStyle1El.value = s.geminiStyle1;
    if (s.geminiVoice2) geminiVoice2El.value = s.geminiVoice2;
    if (s.geminiStyle2) geminiStyle2El.value = s.geminiStyle2;
    if ((rawV6 || rawV5 || rawV4) && s.wakeScript) wakeScriptEl.value = s.wakeScript;
    if (typeof s.includeTimeDate === 'boolean') includeTimeDateEl.checked = s.includeTimeDate;
    if (typeof s.includeWeather === 'boolean') includeWeatherEl.checked = s.includeWeather;
    if (typeof s.includeSchedule === 'boolean') includeScheduleEl.checked = s.includeSchedule;
    if (typeof s.includeTasks === 'boolean') includeTasksEl.checked = s.includeTasks;
    if (typeof s.includeGym === 'boolean') includeGymEl.checked = s.includeGym;
    if (s.gymFocus) gymFocusEl.value = s.gymFocus;
    if (s.gymTone) gymToneEl.value = s.gymTone;
    if (typeof s.extraContext === 'string') extraContextEl.value = s.extraContext;
    if (Array.isArray(s.notesHistory)) notesHistory = s.notesHistory;
    if (s.githubRepo && githubRepoInputEl) githubRepoInputEl.value = s.githubRepo;
    if ((rawV6 || rawV5) && s.city) cityInputEl.value = s.city;
    if (s.tempUnit) tempUnitEl.value = s.tempUnit;
    if (Array.isArray(s.scheduleItems)) scheduleItems = s.scheduleItems;
    if (Array.isArray(s.googleTasks)) googleTasks = s.googleTasks;
  } catch (e) {
    console.warn('Could not load settings', e);
  }
}
loadSettings();
renderNotesHistory();

// --- Live Clock ---
function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const currentHM = `${hh}:${mm}`;
  liveClockEl.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });

  const todayDay = String(now.getDay());
  const isDayEnabled = [...dayPills].some(p => p.classList.contains('active') && p.dataset.day === todayDay);

  if (alarmActive && isDayEnabled && !alarmRinging && currentHM === alarmTimeEl.value && lastTriggeredMinute !== currentHM) {
    lastTriggeredMinute = currentHM;
    triggerAlarm();
  }
}
setInterval(updateClock, 500);
updateClock();

// --- UI Sync ---
dayPills.forEach(pill => {
  pill.addEventListener('click', () => {
    pill.classList.toggle('active');
    saveSettings();
  });
});

function syncLabels() {
  musicVolValEl.textContent = `${musicVolEl.value}%`;
  duckVolValEl.textContent = `${duckVolEl.value}%`;
  fadeDurationValEl.textContent = `${fadeDurationEl.value}s`;
  voiceDelayValEl.textContent = `${voiceDelayEl.value}s`;
  if (voiceBoostEl && voiceBoostValEl) voiceBoostValEl.textContent = `${voiceBoostEl.value}%`;
  voiceRateValEl.textContent = `${voiceRateEl.value}x`;
  voicePitchValEl.textContent = voicePitchEl.value;

  youtubePanelEl.classList.toggle('hidden', musicSourceEl.value !== 'youtube');

  const eng = voiceEngineEl.value;
  elevenlabsSettingsEl.classList.toggle('hidden', eng !== 'elevenlabs');
  openaiSettingsEl.classList.toggle('hidden', eng !== 'openai');
  geminiVoiceSettingsEl.classList.toggle('hidden', eng !== 'gemini');
  browserVoiceSettingsEl.classList.toggle('hidden', eng !== 'browser');
  geminiHost2RowEl.classList.toggle('hidden', !dualHostModeEl.checked);
}
syncLabels();

[
  alarmTimeEl, musicSourceEl, youtubeUrlEl, showVideoVisualEl, musicVolEl, duckVolEl, fadeDurationEl, voiceDelayEl, voiceBoostEl, snoozeMinsEl,
  dualHostModeEl, aiScriptWriterEl, autoVaryScriptEl, voiceEngineEl,
  elevenApiKeyEl, elevenVoice1El, elevenVoice2El,
  openaiApiKeyEl, openaiVoice1El, openaiVoice2El, openaiStyleEl,
  geminiApiKeyEl, geminiVoice1El, geminiStyle1El, geminiVoice2El, geminiStyle2El,
  wakeScriptEl, includeTimeDateEl, includeWeatherEl, includeScheduleEl,
  includeTasksEl, includeGymEl, gymFocusEl, gymToneEl, extraContextEl,
  cityInputEl, tempUnitEl, voiceRateEl, voicePitchEl
].forEach(el => {
  el.addEventListener('input', () => { syncLabels(); setSaveState(false); });
  el.addEventListener('change', () => { syncLabels(); saveSettings(); });
});

if (saveSettingsBtn) {
  saveSettingsBtn.addEventListener('click', () => {
    saveSettings(true);
  });
}

if (saveNoteBtn) {
  saveNoteBtn.addEventListener('click', () => {
    saveNoteToHistory(extraContextEl.value);
    saveSettings();
  });
}

// --- In-App Updater (GitHub Releases APK) ---
if (appVersionBadgeEl) appVersionBadgeEl.textContent = `v${APP_VERSION}`;

function compareSemver(a, b) {
  const pa = a.replace(/^v/, '').split('.').map(Number);
  const pb = b.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

async function checkForUpdates() {
  const repo = (githubRepoInputEl?.value || '').trim();
  updateBannerEl.classList.remove('hidden');
  if (!repo || !repo.includes('/')) {
    updateBannerTextEl.textContent = `Current: v${APP_VERSION}. Enter your GitHub repo (owner/repo) to check for APK updates:`;
    downloadUpdateLinkEl.classList.add('hidden');
    return;
  }
  saveSettings();
  updateBannerTextEl.textContent = 'Checking GitHub Releases...';
  downloadUpdateLinkEl.classList.add('hidden');
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const release = await res.json();
    const latestTag = release.tag_name || '';
    if (compareSemver(latestTag, APP_VERSION) > 0) {
      const apkAsset = (release.assets || []).find(a => a.name.endsWith('.apk'));
      updateBannerTextEl.textContent = `New version ${latestTag} available (you have v${APP_VERSION})!`;
      if (apkAsset) {
        downloadUpdateLinkEl.href = apkAsset.browser_download_url;
        downloadUpdateLinkEl.classList.remove('hidden');
      }
    } else {
      updateBannerTextEl.textContent = `You're up to date on v${APP_VERSION}.`;
    }
  } catch (err) {
    updateBannerTextEl.textContent = `Could not check updates (${err.message}).`;
  }
}

if (checkUpdateBtn) checkUpdateBtn.addEventListener('click', checkForUpdates);
if (closeUpdateBannerBtn) closeUpdateBannerBtn.addEventListener('click', () => updateBannerEl.classList.add('hidden'));
if (githubRepoInputEl) githubRepoInputEl.addEventListener('change', () => saveSettings());

// --- Browser Voices (Strictly Prefer en-GB Female) ---
let availableVoices = [];
const isMaleName = (name) => /\b(george|ryan|daniel|oliver|arthur|david|mark|james|thomas|richard|male)\b/i.test(name);
const isFemaleName = (name) => /\b(female|libby|sonia|hazel|susan|kate|serena|martha|maisie|alice|lily|emma|amy)\b/i.test(name);

function loadVoices() {
  if (!hasWebSpeech) {
    [voiceSelect1El, voiceSelect2El].forEach((sel) => {
      if (!sel) return;
      sel.innerHTML = '<option value="">Browser speech unavailable on Android WebView (use Gemini key)</option>';
    });
    return;
  }
  availableVoices = window.speechSynthesis.getVoices();
  const sorted = [...availableVoices].sort((a, b) => {
    const score = (v) => {
      let s = 0;
      if (v.lang.startsWith('en-GB')) s += 20;
      else if (v.lang.startsWith('en')) s += 5;
      if (isFemaleName(v.name)) s += 12;
      if (isMaleName(v.name)) s -= 25;
      return s;
    };
    return score(b) - score(a);
  });

  const gbFemales = sorted.filter(v => v.lang.startsWith('en-GB') && !isMaleName(v.name));

  [voiceSelect1El, voiceSelect2El].forEach((sel, idx) => {
    sel.innerHTML = '';
    sorted.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(opt);
    });
    if (idx === 0 && gbFemales.length > 0) {
      sel.value = gbFemales[0].name;
    } else if (idx === 1) {
      if (gbFemales.length > 1) {
        sel.value = gbFemales[1].name;
      } else if (gbFemales.length === 1) {
        sel.value = gbFemales[0].name;
      }
    }
  });
}
if (hasWebSpeech) {
  window.speechSynthesis.onvoiceschanged = loadVoices;
}
loadVoices();

// --- Weather (Open-Meteo) ---
const WMO_CODES = {
  0: 'clear skies', 1: 'mainly clear skies', 2: 'partly cloudy skies', 3: 'overcast skies',
  45: 'foggy', 48: 'rime fog', 51: 'light drizzle', 53: 'moderate drizzle',
  55: 'dense drizzle', 61: 'slight rain', 63: 'moderate rain', 65: 'heavy rain',
  71: 'slight snow', 73: 'moderate snow', 75: 'heavy snow', 80: 'rain showers',
  95: 'thunderstorms'
};

async function fetchWeatherByCoords(lat, lon, label) {
  const unit = tempUnitEl.value;
  const unitParam = unit === 'fahrenheit' ? '&temperature_unit=fahrenheit' : '';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto${unitParam}`;
  const res = await fetch(url);
  const data = await res.json();
  const curTemp = Math.round(data.current.temperature_2m);
  const desc = WMO_CODES[data.current.weather_code] || 'mild conditions';
  const high = Math.round(data.daily.temperature_2m_max[0]);
  const low = Math.round(data.daily.temperature_2m_min[0]);
  const rain = data.daily.precipitation_probability_max[0];
  const sym = unit === 'fahrenheit' ? '°F' : '°C';
  const spokenUnit = unit === 'fahrenheit' ? 'degrees Fahrenheit' : 'degrees Celsius';

  weatherPillEl.textContent = `${label}: ${curTemp}${sym} (${desc})`;
  weatherDetailsEl.textContent = `${label} — Currently ${curTemp}${sym} with ${desc}. High ${high}${sym}, Low ${low}${sym}. Chance of rain: ${rain}%.`;
  weatherSummaryText = `In ${label}, it's currently ${curTemp} ${spokenUnit} with ${desc}, a high of ${high}, and a ${rain} percent chance of rain.`;
}

async function fetchWeatherByCity() {
  const city = cityInputEl.value.trim();
  if (!city) return;
  weatherDetailsEl.textContent = 'Fetching weather...';
  try {
    if (/westwood\s*cross/i.test(city)) {
      await fetchWeatherByCoords(51.3588, 1.3917, 'Westwood Cross, Kent');
      return;
    }
    const primaryQuery = city.split(',')[0].trim();
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(primaryQuery)}&count=1`);
    const geoData = await geoRes.json();
    if (geoData.results && geoData.results.length > 0) {
      const { latitude, longitude, name } = geoData.results[0];
      await fetchWeatherByCoords(latitude, longitude, name);
      return;
    }
    // Fallback to Nominatim for specific areas/villages/postcodes
    const nomRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(city)}`);
    const nomData = await nomRes.json();
    if (Array.isArray(nomData) && nomData.length > 0) {
      await fetchWeatherByCoords(parseFloat(nomData[0].lat), parseFloat(nomData[0].lon), primaryQuery);
      return;
    }
    weatherDetailsEl.textContent = `Location "${city}" not found.`;
  } catch (err) {
    weatherDetailsEl.textContent = 'Could not load weather (offline or blocked).';
  }
}

fetchWeatherBtn.addEventListener('click', fetchWeatherByCity);
tempUnitEl.addEventListener('change', fetchWeatherByCity);
useLocationBtn.addEventListener('click', () => {
  if (!navigator.geolocation) return;
  weatherDetailsEl.textContent = 'Detecting location...';
  navigator.geolocation.getCurrentPosition(
    async pos => { await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude, 'Your Location'); },
    () => { weatherDetailsEl.textContent = 'Location permission denied. Enter city manually.'; }
  );
});
fetchWeatherByCity();

// --- Custom Audio, Video & YouTube IFrame API ---
uploadAudioBtn.addEventListener('click', () => audioFileInput.click());
audioFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
  customAudioUrl = URL.createObjectURL(file);
  musicSourceEl.value = 'custom';
  selectedFileNameEl.textContent = `Selected audio: ${file.name}`;
  syncLabels();
});

if (uploadVideoBtn && videoFileInput) {
  uploadVideoBtn.addEventListener('click', () => videoFileInput.click());
  videoFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (customVideoUrl) URL.revokeObjectURL(customVideoUrl);
    customVideoUrl = URL.createObjectURL(file);
    musicSourceEl.value = 'video';
    selectedFileNameEl.textContent = `Selected video: ${file.name}`;
    syncLabels();
  });
}

function extractYouTubeId(input) {
  const val = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(val)) return val;
  const match = val.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function loadYouTubeApi() {
  if (window.YT && window.YT.Player) { ytApiReady = true; return Promise.resolve(); }
  return new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      ytApiReady = true;
      resolve();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => resolve();
      document.head.appendChild(tag);
    }
    setTimeout(resolve, 3500);
  });
}

// --- Google Tasks & Schedule ---
function renderTasks() {
  tasksListEl.innerHTML = '';
  if (googleTasks.length === 0) {
    tasksListEl.innerHTML = '<li class="muted">No tasks in your list.</li>';
    return;
  }
  googleTasks.forEach((task, idx) => {
    const li = document.createElement('li');
    li.className = 'schedule-item';
    li.innerHTML = `
      <label class="checkbox-label">
        <input type="checkbox" ${task.done ? 'checked' : ''} />
        <span class="${task.done ? 'task-done' : ''}">${task.title}</span>
      </label>
      <button class="btn btn-secondary btn-sm">Remove</button>
    `;
    li.querySelector('input').addEventListener('change', (e) => {
      googleTasks[idx].done = e.target.checked;
      renderTasks();
      saveSettings();
    });
    li.querySelector('button').addEventListener('click', () => {
      googleTasks.splice(idx, 1);
      renderTasks();
      saveSettings();
    });
    tasksListEl.appendChild(li);
  });
}
renderTasks();

addTaskBtn.addEventListener('click', () => {
  const title = taskInputEl.value.trim();
  if (!title) return;
  googleTasks.push({ title, done: false });
  taskInputEl.value = '';
  renderTasks();
  saveSettings();
});

function renderSchedule() {
  scheduleItems.sort((a, b) => a.time.localeCompare(b.time));
  scheduleListEl.innerHTML = '';
  if (scheduleItems.length === 0) {
    scheduleListEl.innerHTML = '<li class="muted">No events scheduled for today.</li>';
    return;
  }
  scheduleItems.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'schedule-item';
    li.innerHTML = `
      <div><span class="schedule-item-time">${item.time}</span><span>${item.title}</span></div>
      <button class="btn btn-secondary btn-sm">Remove</button>
    `;
    li.querySelector('button').addEventListener('click', () => {
      scheduleItems.splice(idx, 1);
      renderSchedule();
      saveSettings();
    });
    scheduleListEl.appendChild(li);
  });
}
renderSchedule();

addEventBtn.addEventListener('click', () => {
  const title = eventTitleEl.value.trim();
  if (!title) return;
  scheduleItems.push({ time: eventTimeEl.value || '09:00', title });
  eventTitleEl.value = '';
  renderSchedule();
  saveSettings();
});

importIcsBtn.addEventListener('click', () => icsInput.click());
icsInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const text = await file.text();
  const events = text.split('BEGIN:VEVENT').slice(1);
  events.forEach(ev => {
    const summaryMatch = ev.match(/SUMMARY:(.*)/);
    const dtMatch = ev.match(/DTSTART[^:]*:(\d{8}T(\d{2})(\d{2}))/);
    if (summaryMatch && dtMatch) {
      scheduleItems.push({ time: `${dtMatch[2]}:${dtMatch[3]}`, title: summaryMatch[1].trim() });
    }
  });
  renderSchedule();
  saveSettings();
});

// --- Shared AI Text Brain (OpenAI OR Gemini) ---
async function callTextAI(prompt) {
  const openaiKey = openaiApiKeyEl.value.trim();
  const geminiKey = geminiApiKeyEl.value.trim();

  if (openaiKey) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openaiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || '';
  }

  if (geminiKey) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': geminiKey
      },
      body: JSON.stringify({ model: 'gemini-4-hydrogen', input: prompt })
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    let text = data.output_text || '';
    if (!text && Array.isArray(data.steps)) {
      const step = data.steps.find(s => s.type === 'model_output');
      text = step?.content?.find(c => c.type === 'text')?.text || '';
    }
    return text.trim();
  }

  throw new Error('No OpenAI or Gemini API key set for AI writing');
}

// --- 12-Hour Time Helpers & Placeholder Resolver ({time}, {date}) ---
function formatSpokenTime12(date = new Date()) {
  let h = date.getHours();
  const m = date.getMinutes();
  const ampm = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return m === 0 ? `${h} ${ampm}` : `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatHm12(hmStr) {
  const [hh, mm] = (hmStr || '07:00').split(':').map(Number);
  const ampm = hh >= 12 ? 'pm' : 'am';
  const h = hh % 12 || 12;
  return mm === 0 ? `${h} ${ampm}` : `${h}:${String(mm).padStart(2, '0')} ${ampm}`;
}

function resolveScriptPlaceholders(text) {
  const now = new Date();
  const timeStr = formatSpokenTime12(now);
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return text.replace(/\{time\}/gi, timeStr).replace(/\{date\}/gi, dateStr);
}

// --- AI Rephrase Button ---
rephraseBtn.addEventListener('click', async () => {
  const current = wakeScriptEl.value.trim();
  if (!current) return;
  rephraseBtn.disabled = true;
  rephraseBtn.textContent = 'Rephrasing...';
  try {
    const rewritten = await callTextAI(
      `Rephrase this morning wake-up message for Ivan in a candid, casual, matey British female voice. Keep the exact core meaning (wakey wakey Ivan, current time {time}, switch the boiler on first, then get straight into the shower without faffing about), and keep the literal "{time}" placeholder in the output. 2 sentences max. Return ONLY the rewritten text:\n\n"${current}"`
    );
    if (rewritten) {
      wakeScriptEl.value = rewritten.replace(/^"|"$/g, '');
      saveSettings();
      voiceStatusMsgEl.textContent = 'Script rephrased with AI!';
    }
  } catch (err) {
    voiceStatusMsgEl.textContent = `Rephrase needs an OpenAI or Gemini key (${err.message}).`;
  } finally {
    rephraseBtn.disabled = false;
    rephraseBtn.textContent = 'Rephrase with AI';
  }
});

// --- Build Back-and-Forth Dialogue Turns ---
function buildLocalTurns() {
  const turns = [];
  const now = new Date();
  const timeStr = formatSpokenTime12(now);
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const openTasks = googleTasks.filter(t => !t.done);
  const extra = extraContextEl.value.trim();

  const opener = resolveScriptPlaceholders(wakeScriptEl.value.trim());
  turns.push({ speaker: 'Host 1', text: opener });

  if (!dualHostModeEl.checked) {
    const rest = [];
    if (includeTimeDateEl.checked) rest.push(`Today's ${dateStr}.`);
    if (includeWeatherEl.checked && weatherSummaryText) rest.push(weatherSummaryText);
    if (includeScheduleEl.checked && scheduleItems.length) {
      rest.push(`On your schedule: ${scheduleItems.map(i => `${formatHm12(i.time)}, ${i.title}`).join('. ')}.`);
    }
    if (includeTasksEl.checked && openTasks.length) {
      rest.push(`Your Google Tasks: ${openTasks.map(t => t.title).join(', ')}.`);
    }
    if (includeGymEl.checked) rest.push(`Today's gym focus is ${gymFocusEl.value}. Go smash it!`);
    if (extra) rest.push(`Also: ${extra}`);
    if (rest.length) turns.push({ speaker: 'Host 1', text: rest.join(' ') });
    return turns;
  }

  turns.push({
    speaker: 'Host 2',
    text: `Seriously, Ivan, don't even look at your phone yet—boiler on, straight in the shower, and let the hot water do its thing.`
  });

  const timeWeather = [];
  if (includeTimeDateEl.checked) timeWeather.push(`It's ${dateStr} today.`);
  if (includeWeatherEl.checked && weatherSummaryText) timeWeather.push(weatherSummaryText);
  if (timeWeather.length) turns.push({ speaker: 'Host 1', text: timeWeather.join(' ') });

  if (includeScheduleEl.checked && scheduleItems.length) {
    const first = scheduleItems[0];
    const more = scheduleItems.length > 1 ? ` and ${scheduleItems.length - 1} more after that` : '';
    turns.push({
      speaker: 'Host 2',
      text: `Once you're out and dressed, first up is ${first.title} at ${formatHm12(first.time)}${more}. Grab a big glass of water first though—your brain will thank you.`
    });
  }

  if (includeTasksEl.checked && openTasks.length) {
    const list = openTasks.slice(0, 3).map(t => t.title).join(', ');
    turns.push({ speaker: 'Host 1', text: `On your Google Tasks today, you've got: ${list}.` });
  }

  const closingParts = [];
  if (includeGymEl.checked) {
    closingParts.push(`And look, today's ${gymFocusEl.value}—you never once regret going once you're through the door, so get it done!`);
  }
  if (extra) closingParts.push(`Oh, and quick reminder: ${extra}`);
  if (closingParts.length) turns.push({ speaker: 'Host 2', text: closingParts.join(' ') });

  turns.push({ speaker: 'Host 1', text: `Right then, up you get, boiler on! Have a cracking morning, Ivan.` });
  return turns;
}

async function generateDynamicTurns() {
  const hasBrainKey = openaiApiKeyEl.value.trim() || geminiApiKeyEl.value.trim();
  if (!hasBrainKey || !aiScriptWriterEl.checked || !dualHostModeEl.checked) {
    return buildLocalTurns();
  }

  const now = new Date();
  const timeStr = formatSpokenTime12(now);
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const openTasks = googleTasks.filter(t => !t.done).map(t => t.title);

  const resolvedOpener = resolveScriptPlaceholders(wakeScriptEl.value.trim());
  const openerRule = autoVaryScriptEl.checked
    ? `Turn 1 MUST be Host 1 conveying the exact core meaning of "${resolvedOpener}" (wakey wakey Ivan, the time ${timeStr}, switch the boiler on first, then get straight into the shower), naturally phrased in a candid, casual British way.`
    : `Turn 1 MUST be Host 1 saying this exact text: "${resolvedOpener}"`;

  const prompt = `Write a natural, candid, NotebookLM-style back-and-forth morning wake-up show between two matey British female hosts (Host 1 and Host 2) for Ivan. Keep the vibe casual, warm, and unscripted—no stiff or corporate phrasing.
Rules:
- Keep every turn short: 1 to 2 sentences max, alternating Host 1 and Host 2 (6 to 8 turns total).
- ${openerRule}
- Host 1 is calm, warm, and reassuring (handles time/date, weather, tasks).
- Host 2 is upbeat and encouraging, giving practical suggestions, banter, and gym motivation (${gymToneEl.value}).
- Include ONLY the enabled details:
  - Time & Date: ${includeTimeDateEl.checked ? `${timeStr}, ${dateStr}` : 'skip'}
  - Weather: ${includeWeatherEl.checked && weatherSummaryText ? weatherSummaryText : 'skip'}
  - Schedule: ${includeScheduleEl.checked && scheduleItems.length ? scheduleItems.map(i => `${formatHm12(i.time)} ${i.title}`).join('; ') : 'skip'}
  - Google Tasks: ${includeTasksEl.checked && openTasks.length ? openTasks.join('; ') : 'skip'}
  - Gym Motivation: ${includeGymEl.checked ? gymFocusEl.value : 'skip'}
  - Extra Personal Context: ${extraContextEl.value.trim() || 'none'}
Return ONLY a JSON array of objects: [{"speaker": "Host 1", "text": "..."}, {"speaker": "Host 2", "text": "..."}]. No markdown fences.`;

  try {
    voiceStatusMsgEl.textContent = 'Writing fresh two-host morning script...';
    const raw = await callTextAI(prompt);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (err) {
    console.warn('Dynamic script generation failed, using local turns:', err);
  }
  return buildLocalTurns();
}

// --- Render Dialogue Turns ---
function renderTranscriptTurns(turns, activeIdx = -1) {
  overlayTranscriptEl.innerHTML = '';
  turns.forEach((t, idx) => {
    const div = document.createElement('div');
    const isHost2 = t.speaker === 'Host 2';
    div.className = `turn-bubble ${isHost2 ? 'host2' : ''} ${idx === activeIdx ? 'speaking' : ''}`;
    div.innerHTML = `<span class="turn-speaker">${t.speaker}</span>${t.text}`;
    overlayTranscriptEl.appendChild(div);
  });
}

// --- Speech Engines (ElevenLabs, OpenAI, Gemini, Browser) ---
async function playAudioBlobUrl(url) {
  try {
    const res = await fetch(url);
    const buf = await res.arrayBuffer();
    URL.revokeObjectURL(url);
    await playArrayBufferViaContext(buf);
  } catch (err) {
    return new Promise((resolve, reject) => {
      activeSpeechAudio = new Audio(url);
      activeSpeechAudio.onended = () => {
        URL.revokeObjectURL(url);
        activeSpeechAudio = null;
        resolve();
      };
      activeSpeechAudio.onerror = (e) => {
        URL.revokeObjectURL(url);
        activeSpeechAudio = null;
        reject(e);
      };
      activeSpeechAudio.play().catch(reject);
    });
  }
}

async function speakSingleTurnElevenLabs(turn) {
  const apiKey = elevenApiKeyEl.value.trim();
  const isHost2 = turn.speaker === 'Host 2';
  const voiceId = (isHost2 ? elevenVoice2El.value : elevenVoice1El.value).trim() || 'EXAVITQu4vr4xnSDxMaL';

  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': apiKey
    },
    body: JSON.stringify({
      text: turn.text,
      model_id: 'eleven_flash_v2_5',
      voice_settings: {
        stability: isHost2 ? 0.45 : 0.65,
        similarity_boost: 0.78
      }
    })
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}`);
  const blob = await res.blob();
  await playAudioBlobUrl(URL.createObjectURL(blob));
}

async function speakSingleTurnOpenAI(turn) {
  const apiKey = openaiApiKeyEl.value.trim();
  const isHost2 = turn.speaker === 'Host 2';
  const voice = isHost2 ? openaiVoice2El.value : openaiVoice1El.value;
  const baseStyle = openaiStyleEl.value.trim() || 'Speak with a natural British female accent.';
  const toneNote = isHost2
    ? 'Be upbeat, encouraging, and conversational.'
    : 'Be calm, warm, and reassuring.';

  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini-tts',
      voice,
      input: turn.text,
      instructions: `${baseStyle} ${toneNote}`
    })
  });
  if (!res.ok) throw new Error(`OpenAI TTS ${res.status}`);
  const blob = await res.blob();
  await playAudioBlobUrl(URL.createObjectURL(blob));
}

async function speakSingleTurnGemini(turn) {
  const apiKey = geminiApiKeyEl.value.trim();
  const isHost2 = turn.speaker === 'Host 2';
  const voiceName = isHost2 ? geminiVoice2El.value : geminiVoice1El.value;
  const style = isHost2 ? geminiStyle2El.value.trim() : geminiStyle1El.value.trim();

  const response = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      model: 'gemini-3.8-flash-tts',
      input: [
        {
          type: 'text',
          text: turn.text,
          annotations: [
            { type: 'speech_metadata', speaker: turn.speaker, style: style || 'Warm British female host' }
          ]
        }
      ],
      response_modalities: ['audio'],
      generation_config: {
        speech_config: { voice_config: { prebuilt_voice_config: { voice_name: voiceName } } }
      }
    })
  });

  if (!response.ok) throw new Error(`Gemini TTS ${response.status}`);
  const data = await response.json();
  let audioPart = data.output_audio;
  if (!audioPart && Array.isArray(data.steps)) {
    for (const step of data.steps) {
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        const found = step.content.find(c => c.type === 'audio' && c.data);
        if (found) { audioPart = found; break; }
      }
    }
  }
  if (!audioPart?.data) throw new Error('No audio returned');

  const mime = audioPart.mime_type || 'audio/wav';
  const bin = atob(audioPart.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  await playArrayBufferViaContext(bytes.buffer, `data:${mime};base64,${audioPart.data}`);
}

let cachedNativeGbIndices = null;
async function getNativeGbVoiceIndices(nativeTts) {
  if (cachedNativeGbIndices) return cachedNativeGbIndices;
  try {
    const res = await nativeTts.getSupportedVoices();
    const list = res?.voices || [];
    const gbMatches = [];
    list.forEach((v, idx) => {
      const lang = (v.lang || '').replace('_', '-');
      const name = v.name || '';
      if (lang.toLowerCase().startsWith('en-gb') && !isMaleName(name)) {
        gbMatches.push(idx);
      }
    });
    cachedNativeGbIndices = gbMatches;
  } catch (_) {
    cachedNativeGbIndices = [];
  }
  return cachedNativeGbIndices;
}

function speakSingleTurnBrowser(turn) {
  return new Promise(async (resolve) => {
    const isHost2 = turn.speaker === 'Host 2';
    if (!hasWebSpeech || typeof SpeechSynthesisUtterance === 'undefined') {
      const nativeTts = getNativeTTS();
      if (nativeTts && typeof nativeTts.speak === 'function') {
        try {
          const msg = `Speaking (${turn.speaker}) via Android TTS...`;
          voiceStatusMsgEl.textContent = msg;
          if (alarmRinging) overlayStatusEl.textContent = msg;
          const gbIndices = await getNativeGbVoiceIndices(nativeTts);
          const speakOpts = {
            text: turn.text,
            lang: 'en-GB',
            rate: isHost2 ? 1.05 : 0.95,
            pitch: isHost2 ? 1.12 : 1.0,
            volume: 1.0,
            category: 'playback'
          };
          if (gbIndices.length > 0) {
            speakOpts.voice = isHost2 && gbIndices.length > 1 ? gbIndices[1] : gbIndices[0];
          }
          await nativeTts.speak(speakOpts);
          resolve();
          return;
        } catch (err) {
          console.warn('Native Android TTS error:', err);
          if (alarmRinging) overlayStatusEl.textContent = `Android TTS error: ${err.message || err}`;
        }
      }
      const noTtsMsg = 'Offline browser speech unavailable — add a Gemini API key for voice.';
      voiceStatusMsgEl.textContent = noTtsMsg;
      if (alarmRinging) overlayStatusEl.textContent = noTtsMsg;
      setTimeout(resolve, 2400);
      return;
    }
    safeCancelSpeech();
    const utter = new SpeechSynthesisUtterance(turn.text);
    const selName = isHost2 ? voiceSelect2El.value : voiceSelect1El.value;
    const chosen = availableVoices.find(v => v.name === selName);
    if (chosen) utter.voice = chosen;
    utter.lang = 'en-GB';
    const baseRate = parseFloat(voiceRateEl.value);
    utter.rate = isHost2 ? Math.min(1.3, baseRate + 0.06) : baseRate;
    utter.pitch = isHost2 ? parseFloat(voicePitchEl.value) : 1.0;
    utter.onend = resolve;
    utter.onerror = resolve;
    window.speechSynthesis.speak(utter);
  });
}

async function playDialogueTurns(turns, onComplete) {
  playbackCancelled = false;
  const eng = voiceEngineEl.value;

  for (let i = 0; i < turns.length; i++) {
    if (playbackCancelled) return;
    renderTranscriptTurns(turns, i);
    overlayStatusEl.textContent = `${turns[i].speaker} speaking...`;

    try {
      if (eng === 'elevenlabs' && elevenApiKeyEl.value.trim()) {
        voiceStatusMsgEl.textContent = `Speaking (${turns[i].speaker}) via ElevenLabs...`;
        await speakSingleTurnElevenLabs(turns[i]);
      } else if (eng === 'openai' && openaiApiKeyEl.value.trim()) {
        voiceStatusMsgEl.textContent = `Speaking (${turns[i].speaker}) via OpenAI TTS...`;
        await speakSingleTurnOpenAI(turns[i]);
      } else if (eng === 'gemini' && geminiApiKeyEl.value.trim()) {
        voiceStatusMsgEl.textContent = `Speaking (${turns[i].speaker}) via Gemini 3.8 Flash TTS...`;
        await speakSingleTurnGemini(turns[i]);
      } else {
        await speakSingleTurnBrowser(turns[i]);
      }
    } catch (err) {
      console.warn(`${eng} turn error, falling back to browser:`, err);
      voiceStatusMsgEl.textContent = `${eng} error (${err.message}) — using browser fallback.`;
      await speakSingleTurnBrowser(turns[i]);
    }
  }

  if (!playbackCancelled && onComplete) onComplete();
}

previewVoiceBtn.addEventListener('click', async () => {
  unlockSpeechAudio();
  playbackCancelled = true;
  safeCancelSpeech();
  if (activeSpeechSource) { try { activeSpeechSource.stop(); } catch (_) {} activeSpeechSource = null; }
  if (activeSpeechAudio) { activeSpeechAudio.pause(); activeSpeechAudio = null; }
  const turns = await generateDynamicTurns();
  playDialogueTurns(turns, () => {
    voiceStatusMsgEl.textContent = 'Preview finished.';
  });
});

// --- Audio Engine (YouTube + Custom MP3 + Built-in Synth + Ducking) ---
function fadeYouTubeVolume(targetPercent, durationMs) {
  if (!ytPlayer || typeof ytPlayer.getVolume !== 'function') return;
  if (ytVolumeTimer) clearInterval(ytVolumeTimer);
  const start = ytPlayer.getVolume();
  const diff = targetPercent - start;
  const steps = 20;
  let i = 0;
  ytVolumeTimer = setInterval(() => {
    i++;
    if (ytPlayer && typeof ytPlayer.setVolume === 'function') {
      ytPlayer.setVolume(Math.max(0, Math.min(100, Math.round(start + (diff * i) / steps))));
    }
    if (i >= steps) clearInterval(ytVolumeTimer);
  }, durationMs / steps);
}

function startBuiltInSynth(targetVol, fadeMs) {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
  masterGain.gain.linearRampToValueAtTime(targetVol * 0.35, audioCtx.currentTime + fadeMs / 1000);
  masterGain.connect(audioCtx.destination);

  const chords = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 349.23],
    [196.0, 246.94, 293.66, 392.0]
  ];
  let step = 0;

  const playChord = () => {
    if (!audioCtx) return;
    const notes = chords[step % chords.length];
    step++;
    notes.forEach(freq => {
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const now = audioCtx.currentTime;
      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.25, now + 0.8);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 4.0);
    });
  };

  playChord();
  synthInterval = setInterval(playChord, 3800);
}

async function startMusic() {
  const targetVol = parseInt(musicVolEl.value, 10) / 100;
  const fadeMs = parseInt(fadeDurationEl.value, 10) * 1000;

  if (musicSourceEl.value === 'youtube') {
    const videoId = extractYouTubeId(youtubeUrlEl.value);
    const showVisual = !showVideoVisualEl || showVideoVisualEl.checked;
    if (videoId) {
      await loadYouTubeApi();
      if (ytApiReady && window.YT && window.YT.Player) {
        try {
          await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('YouTube load timeout')), 5000);
            if (ytPlayer && typeof ytPlayer.destroy === 'function') ytPlayer.destroy();
            if (showVisual && overlayMediaBgEl && ytPlayerMountEl) {
              overlayMediaBgEl.classList.remove('hidden');
              ytPlayerMountEl.classList.add('visual-active');
            }
            ytPlayer = new YT.Player('ytPlayerMount', {
              height: showVisual ? '100%' : '1',
              width: showVisual ? '100%' : '1',
              videoId,
              playerVars: { autoplay: 1, controls: 0, playsinline: 1, loop: 1, playlist: videoId },
              events: {
                onReady: (e) => {
                  clearTimeout(timeout);
                  e.target.setVolume(2);
                  e.target.playVideo();
                  ytPlaying = true;
                  fadeYouTubeVolume(Math.round(targetVol * 100), fadeMs);
                  youtubeStatusEl.textContent = `Playing YouTube ${showVisual ? 'video' : 'audio'} (${videoId})`;
                  resolve();
                },
                onError: () => {
                  clearTimeout(timeout);
                  reject(new Error('Embed blocked or unavailable'));
                }
              }
            });
          });
          return;
        } catch (err) {
          if (overlayMediaBgEl) overlayMediaBgEl.classList.add('hidden');
          if (ytPlayerMountEl) ytPlayerMountEl.classList.remove('visual-active');
          youtubeStatusEl.textContent = `YouTube fallback (${err.message}) — playing built-in synth.`;
        }
      }
    } else {
      youtubeStatusEl.textContent = 'Invalid YouTube URL — playing built-in synth fallback.';
    }
  }

  if (musicSourceEl.value === 'video' && customVideoUrl && bgVideoEl) {
    const showVisual = !showVideoVisualEl || showVideoVisualEl.checked;
    bgVideoEl.src = customVideoUrl;
    bgVideoEl.volume = 0.02;
    bgVideoEl.muted = false;
    if (showVisual && overlayMediaBgEl) {
      overlayMediaBgEl.classList.remove('hidden');
      bgVideoEl.classList.remove('hidden');
    }
    bgVideoEl.play().catch(() => {});
    videoPlaying = true;
    fadeVolume(bgVideoEl, targetVol, fadeMs);
    return;
  }

  if (musicSourceEl.value === 'custom' && customAudioUrl) {
    customAudioEl = new Audio(customAudioUrl);
    customAudioEl.loop = true;
    customAudioEl.volume = 0.02;
    customAudioEl.play();
    fadeVolume(customAudioEl, targetVol, fadeMs);
    return;
  }

  startBuiltInSynth(targetVol, fadeMs);
}

function setMusicDuck(ducked) {
  const targetVol = parseInt(musicVolEl.value, 10) / 100;
  const duckRatio = parseInt(duckVolEl.value, 10) / 100;
  const desired = ducked ? targetVol * duckRatio : targetVol;

  if (ytPlaying && ytPlayer) fadeYouTubeVolume(Math.round(desired * 100), 700);
  if (videoPlaying && bgVideoEl) fadeVolume(bgVideoEl, desired, 700);
  if (customAudioEl) fadeVolume(customAudioEl, desired, 700);
  if (audioCtx && masterGain) {
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(desired * 0.35, audioCtx.currentTime + 0.7);
  }
}

function fadeVolume(audioEl, target, durationMs) {
  const start = audioEl.volume;
  const diff = target - start;
  const steps = 20;
  let i = 0;
  const timer = setInterval(() => {
    i++;
    audioEl.volume = Math.max(0, Math.min(1, start + (diff * i) / steps));
    if (i >= steps) clearInterval(timer);
  }, durationMs / steps);
}

function stopMusic() {
  if (ytVolumeTimer) { clearInterval(ytVolumeTimer); ytVolumeTimer = null; }
  if (ytPlayer && typeof ytPlayer.stopVideo === 'function') {
    try { ytPlayer.stopVideo(); } catch (_) {}
  }
  ytPlaying = false;
  if (bgVideoEl) {
    bgVideoEl.pause();
    bgVideoEl.removeAttribute('src');
    bgVideoEl.classList.add('hidden');
  }
  videoPlaying = false;
  if (overlayMediaBgEl) overlayMediaBgEl.classList.add('hidden');
  if (ytPlayerMountEl) ytPlayerMountEl.classList.remove('visual-active');
  if (customAudioEl) { customAudioEl.pause(); customAudioEl = null; }
  if (synthInterval) { clearInterval(synthInterval); synthInterval = null; }
  if (audioCtx) { audioCtx.close(); audioCtx = null; }
}

// --- Alarm Lifecycle ---
async function triggerAlarm() {
  unlockSpeechAudio();
  alarmRinging = true;
  const now = new Date();
  overlayTimeEl.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
  overlayStatusEl.textContent = 'Playing wake-up music...';
  snoozeBtn.textContent = `Snooze ${snoozeMinsEl.value}m`;
  alarmOverlayEl.classList.remove('hidden');

  startMusic();

  const turns = await generateDynamicTurns();
  renderTranscriptTurns(turns, -1);

  const delayMs = parseInt(voiceDelayEl.value, 10) * 1000;
  setTimeout(() => {
    if (!alarmRinging) return;
    setMusicDuck(true);
    playDialogueTurns(turns, () => {
      if (!alarmRinging) return;
      overlayStatusEl.textContent = 'Music resumed — tap Dismiss when ready';
      setMusicDuck(false);
    });
  }, delayMs);
}

function stopAlarm() {
  alarmRinging = false;
  playbackCancelled = true;
  safeCancelSpeech();
  if (activeSpeechSource) {
    try { activeSpeechSource.stop(); } catch (_) {}
    activeSpeechSource = null;
  }
  if (activeSpeechAudio) {
    activeSpeechAudio.pause();
    activeSpeechAudio = null;
  }
  stopMusic();
  alarmOverlayEl.classList.add('hidden');
}

toggleAlarmBtn.addEventListener('click', () => {
  alarmActive = !alarmActive;
  alarmStatusEl.textContent = alarmActive ? `Set for ${formatHm12(alarmTimeEl.value)}` : 'Alarm Off';
  alarmStatusEl.classList.toggle('active', alarmActive);
  toggleAlarmBtn.textContent = alarmActive ? 'Cancel Alarm' : 'Set Alarm';
});

testNowBtn.addEventListener('click', triggerAlarm);
dismissBtn.addEventListener('click', stopAlarm);

snoozeBtn.addEventListener('click', () => {
  const mins = parseInt(snoozeMinsEl.value, 10) || 10;
  stopAlarm();
  const snoozeDate = new Date(Date.now() + mins * 60000);
  const hh = String(snoozeDate.getHours()).padStart(2, '0');
  const mm = String(snoozeDate.getMinutes()).padStart(2, '0');
  alarmTimeEl.value = `${hh}:${mm}`;
  alarmActive = true;
  alarmStatusEl.textContent = `Snoozed until ${formatHm12(`${hh}:${mm}`)}`;
  alarmStatusEl.classList.add('active');
  toggleAlarmBtn.textContent = 'Cancel Alarm';
});
