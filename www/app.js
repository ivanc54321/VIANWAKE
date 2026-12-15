// WakeAI — ElevenLabs, OpenAI (ChatGPT) TTS, Gemini 3.8 Flash TTS, YouTube Music + Ducking, AI Rephrase, Weather, Tasks & Gym

const APP_VERSION = '1.1.9';
const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && Boolean(window.speechSynthesis);
function getNativeTTS() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech
    ? window.Capacitor.Plugins.TextToSpeech
    : null;
}
function getNativeAlarm() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.WakeAlarm
    ? window.Capacitor.Plugins.WakeAlarm
    : null;
}
function getCurrentHMString() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
async function syncNativeAlarms(askPermissions = false) {
  const nativeAlarm = getNativeAlarm();
  if (!nativeAlarm) return;
  try {
    const anyEnabled = alarms.some(a => a.enabled);
    if (askPermissions && anyEnabled && typeof nativeAlarm.ensurePermissions === 'function') {
      await nativeAlarm.ensurePermissions();
    }
    if (typeof nativeAlarm.syncAlarms === 'function') {
      const payload = alarms.map(a => {
        const [hStr, mStr] = (a.time || '07:00').split(':');
        return {
          id: a.id,
          enabled: Boolean(a.enabled),
          hour: parseInt(hStr, 10) || 0,
          minute: parseInt(mStr, 10) || 0,
          days: Array.isArray(a.days) ? a.days : [],
          title: a.title || 'VIANWAKE Alarm',
          vibrate: a.vibrate !== false
        };
      });
      await nativeAlarm.syncAlarms({ alarms: payload });
    }
  } catch (err) {
    console.warn('Could not sync native alarms', err);
  }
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
const homeClockRingEl = document.getElementById('homeClockRing');
const homeClockAmPmEl = document.getElementById('homeClockAmPm');
const homeDateLabelEl = document.getElementById('homeDateLabel');
const homeGreetingEl = document.getElementById('homeGreeting');
const homeNextAlarmTimeEl = document.getElementById('homeNextAlarmTime');
const homeNextCountdownEl = document.getElementById('homeNextCountdown');
const use24HourToggleEl = document.getElementById('use24HourToggle');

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
const aiChooseOpenerEl = document.getElementById('aiChooseOpener');
const wakeScriptGroupEl = document.getElementById('wakeScriptGroup');
const userNameInputEl = document.getElementById('userNameInput');
const host1NameInputEl = document.getElementById('host1NameInput');
const host2NameInputEl = document.getElementById('host2NameInput');
const showMoodEl = document.getElementById('showMood');
const briefingLengthEl = document.getElementById('briefingLength');
const testHost1Btn = document.getElementById('testHost1Btn');
const testHost2Btn = document.getElementById('testHost2Btn');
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
const museRecordingSettingsEl = document.getElementById('museRecordingSettings');
const museRecordingEnabledEl = document.getElementById('museRecordingEnabled');
const museRecordingUrlEl = document.getElementById('museRecordingUrl');
const DEFAULT_MUSE_RECORDING_URL = 'https://raw.githubusercontent.com/ivanc54321/VIANWAKE/main/morning/today.enc';
function isMuseRecordingMode() {
  return Boolean(museRecordingEnabledEl && museRecordingEnabledEl.checked)
    && (!voiceEngineEl || voiceEngineEl.value === 'muse_recording');
}
async function syncMorningRecordingConfig() {
  const nativeAlarm = getNativeAlarm();
  if (!nativeAlarm || typeof nativeAlarm.setMorningRecordingConfig !== 'function') return;
  try {
    await nativeAlarm.setMorningRecordingConfig({
      enabled: isMuseRecordingMode(),
      url: (museRecordingUrlEl && museRecordingUrlEl.value.trim()) || DEFAULT_MUSE_RECORDING_URL
    });
  } catch (err) {
    console.warn('Could not sync morning recording config', err);
  }
}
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

// VIANWAKE Multi-Alarm, Sleep & Soundscape State
let use24Hour = false;
let alarms = [
  {
    id: 'alarm_1',
    time: '06:00',
    title: 'Morning Rundown',
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    sound: 'sunrise',
    vibrate: true,
    snoozeMins: 10,
    gradual: true,
    dismissMode: 'tap',
    briefing: true
  },
  {
    id: 'alarm_2',
    time: '09:00',
    title: 'Gym',
    days: [6, 0],
    enabled: false,
    sound: 'breeze',
    vibrate: true,
    snoozeMins: 10,
    gradual: true,
    dismissMode: 'tap',
    briefing: true
  }
];
let sleepConfig = {
  bedtime: '23:00',
  wakeTime: '07:00',
  timerMins: 30,
  sound: 'rain',
  volume: 55,
  reminder: true
};
let sleepStats = {
  streakDays: 0,
  totalWakes: 0,
  totalSnoozes: 0,
  lastWakeDate: null
};
let proState = {
  isPro: false,
  plan: 'yearly',
  trialStartedAt: null
};
let currentRingingAlarm = null;
let activeMathAnswer = null;
let selectedDetailAlarmId = null;
let editingAlarmId = null;
let soundPickerTarget = 'global'; // 'global' | 'edit'
let sleepTimerInterval = null;
let sleepTimerRemainingSec = 0;
let sleepAudioCtx = null;
let sleepMasterGain = null;
let sleepSynthInterval = null;
let sleepPlaying = false;
let previewAudioCtx = null;
let previewMasterGain = null;
let previewSynthInterval = null;
let previewingSoundId = null;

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
  localStorage.setItem('wakeai_settings_v6', JSON.stringify({
    alarms,
    use24Hour,
    sleepConfig,
    sleepStats,
    proState,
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
    aiChooseOpener: aiChooseOpenerEl ? aiChooseOpenerEl.checked : false,
    userName: userNameInputEl ? userNameInputEl.value.trim() : 'Ivan',
    host1Name: host1NameInputEl ? host1NameInputEl.value.trim() : 'Lily',
    host2Name: host2NameInputEl ? host2NameInputEl.value.trim() : 'Alice',
    showMood: showMoodEl ? showMoodEl.value : 'warm, candid, matey British',
    briefingLength: briefingLengthEl ? briefingLengthEl.value : 'medium',
    voiceEngine: voiceEngineEl.value,
    museRecordingEnabled: museRecordingEnabledEl ? museRecordingEnabledEl.checked : true,
    museRecordingUrl: museRecordingUrlEl ? museRecordingUrlEl.value.trim() : DEFAULT_MUSE_RECORDING_URL,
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

    if (typeof s.use24Hour === 'boolean') {
      use24Hour = s.use24Hour;
      if (use24HourToggleEl) use24HourToggleEl.checked = use24Hour;
    }

    if (Array.isArray(s.alarms) && s.alarms.length > 0) {
      alarms = s.alarms;
    } else if (s.alarmTime) {
      const migratedDays = Array.isArray(s.activeDays) ? s.activeDays.map(Number).filter(n => !Number.isNaN(n)) : [1, 2, 3, 4, 5];
      alarms = [
        {
          id: 'alarm_migrated',
          time: s.alarmTime,
          title: 'Morning Alarm',
          days: migratedDays,
          enabled: Boolean(s.alarmActive),
          sound: 'sunrise',
          vibrate: true,
          snoozeMins: parseInt(s.snoozeMins || '10', 10) || 10,
          gradual: true,
          dismissMode: 'tap',
          briefing: true
        }
      ];
    }

    if (s.sleepConfig && typeof s.sleepConfig === 'object') {
      sleepConfig = { ...sleepConfig, ...s.sleepConfig };
    }
    if (s.sleepStats && typeof s.sleepStats === 'object') {
      sleepStats = { ...sleepStats, ...s.sleepStats };
    }
    if (s.proState && typeof s.proState === 'object') {
      proState = { ...proState, ...s.proState };
    }

    if (s.musicSource) musicSourceEl.value = s.musicSource;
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
    if (typeof s.aiChooseOpener === 'boolean' && aiChooseOpenerEl) aiChooseOpenerEl.checked = s.aiChooseOpener;
    if (s.userName && userNameInputEl) userNameInputEl.value = s.userName;
    if (s.host1Name && host1NameInputEl) host1NameInputEl.value = s.host1Name;
    if (s.host2Name && host2NameInputEl) host2NameInputEl.value = s.host2Name;
    if (s.showMood && showMoodEl) showMoodEl.value = s.showMood;
    if (s.briefingLength && briefingLengthEl) briefingLengthEl.value = s.briefingLength;
    if (typeof s.museRecordingEnabled === 'boolean' && museRecordingEnabledEl) {
      museRecordingEnabledEl.checked = s.museRecordingEnabled;
    }
    if (s.museRecordingUrl && museRecordingUrlEl) museRecordingUrlEl.value = s.museRecordingUrl;
    if (s.voiceEngine) voiceEngineEl.value = s.voiceEngine;
    else voiceEngineEl.value = 'muse_recording';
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

function computeNextAlarmOccurrence() {
  const now = new Date();
  let best = null;
  for (const alarm of alarms) {
    if (!alarm.enabled || !Array.isArray(alarm.days) || alarm.days.length === 0) continue;
    const [hStr, mStr] = (alarm.time || '07:00').split(':');
    const hour = parseInt(hStr, 10);
    const minute = parseInt(mStr, 10);
    if (Number.isNaN(hour) || Number.isNaN(minute)) continue;
    for (let offset = 0; offset <= 7; offset++) {
      const cand = new Date(now);
      cand.setDate(now.getDate() + offset);
      cand.setHours(hour, minute, 0, 0);
      if (cand.getTime() <= now.getTime()) continue;
      if (alarm.days.includes(cand.getDay())) {
        if (!best || cand.getTime() < best.triggerAt) {
          best = { alarm, triggerAt: cand.getTime() };
        }
        break;
      }
    }
  }
  return best;
}

function formatAlarmDisplay(hm) {
  const [hStr, mStr] = (hm || '07:00').split(':');
  const h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  if (use24Hour) {
    return { main: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, ampm: '24H' };
  }
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return { main: `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}`, ampm };
}

function formatCountdown(ms) {
  if (ms <= 0) return 'now';
  const totalMins = Math.ceil(ms / 60000);
  const days = Math.floor(totalMins / 1440);
  const hrs = Math.floor((totalMins % 1440) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `in ${days}d ${hrs}h`;
  if (hrs > 0) return `in ${hrs}h ${mins}m`;
  return `in ${mins}m`;
}

// --- Live Clock ---
function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const currentHM = `${hh}:${mm}`;

  if (use24Hour) {
    liveClockEl.textContent = `${hh}:${mm}`;
    if (homeClockAmPmEl) homeClockAmPmEl.textContent = '24H';
  } else {
    const h12 = now.getHours() % 12 || 12;
    liveClockEl.textContent = `${String(h12).padStart(2, '0')}:${mm}`;
    if (homeClockAmPmEl) homeClockAmPmEl.textContent = now.getHours() >= 12 ? 'PM' : 'AM';
  }

  if (homeDateLabelEl) {
    homeDateLabelEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  if (homeGreetingEl) {
    const h = now.getHours();
    homeGreetingEl.textContent = h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
  }

  const next = computeNextAlarmOccurrence();
  if (next) {
    const disp = formatAlarmDisplay(next.alarm.time);
    const label = use24Hour ? disp.main : `${disp.main} ${disp.ampm}`;
    const countdown = formatCountdown(next.triggerAt - now.getTime());
    if (homeNextAlarmTimeEl) homeNextAlarmTimeEl.textContent = label;
    if (homeNextCountdownEl) homeNextCountdownEl.textContent = countdown;
    const alarmsTabNextSummaryEl = document.getElementById('alarmsTabNextSummary');
    if (alarmsTabNextSummaryEl) alarmsTabNextSummaryEl.textContent = `${label} (${countdown})`;

    // Killer feature: ring glow intensifies as wake-up time approaches (within 60 mins)
    const minsAway = (next.triggerAt - now.getTime()) / 60000;
    const intensity = minsAway <= 60 ? Math.min(1, 0.45 + (1 - minsAway / 60) * 0.55) : 0.42;
    if (homeClockRingEl) homeClockRingEl.style.setProperty('--ring-glow-intensity', intensity.toFixed(2));
  } else {
    if (homeNextAlarmTimeEl) homeNextAlarmTimeEl.textContent = 'No alarm set';
    if (homeNextCountdownEl) homeNextCountdownEl.textContent = '--';
    const alarmsTabNextSummaryEl = document.getElementById('alarmsTabNextSummary');
    if (alarmsTabNextSummaryEl) alarmsTabNextSummaryEl.textContent = 'No active alarms';
    if (homeClockRingEl) homeClockRingEl.style.setProperty('--ring-glow-intensity', '0.25');
  }

  const todayDay = now.getDay();
  const matching = alarms.find(
    a => a.enabled && Array.isArray(a.days) && a.days.includes(todayDay) && a.time === currentHM
  );
  if (matching && !alarmRinging && lastTriggeredMinute !== currentHM) {
    lastTriggeredMinute = currentHM;
    triggerAlarm(matching);
  }
}
setInterval(updateClock, 500);
updateClock();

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
  if (museRecordingSettingsEl) museRecordingSettingsEl.classList.toggle('hidden', eng !== 'muse_recording');
  elevenlabsSettingsEl.classList.toggle('hidden', eng !== 'elevenlabs');
  openaiSettingsEl.classList.toggle('hidden', eng !== 'openai');
  geminiVoiceSettingsEl.classList.toggle('hidden', eng !== 'gemini' && eng !== 'gemini_live');
  browserVoiceSettingsEl.classList.toggle('hidden', eng !== 'browser');
  geminiHost2RowEl.classList.toggle('hidden', !dualHostModeEl.checked || eng === 'gemini_live');
  if (wakeScriptGroupEl && aiChooseOpenerEl) {
    wakeScriptGroupEl.style.opacity = aiChooseOpenerEl.checked ? '0.55' : '1';
  }
}
syncLabels();

[
  museRecordingEnabledEl, museRecordingUrlEl, musicSourceEl, youtubeUrlEl, showVideoVisualEl, musicVolEl, duckVolEl, fadeDurationEl, voiceDelayEl, voiceBoostEl, snoozeMinsEl,
  dualHostModeEl, aiScriptWriterEl, autoVaryScriptEl, aiChooseOpenerEl,
  userNameInputEl, host1NameInputEl, host2NameInputEl, showMoodEl, briefingLengthEl, voiceEngineEl,
  elevenApiKeyEl, elevenVoice1El, elevenVoice2El,
  openaiApiKeyEl, openaiVoice1El, openaiVoice2El, openaiStyleEl,
  geminiApiKeyEl, geminiVoice1El, geminiStyle1El, geminiVoice2El, geminiStyle2El,
  wakeScriptEl, includeTimeDateEl, includeWeatherEl, includeScheduleEl,
  includeTasksEl, includeGymEl, gymFocusEl, gymToneEl, extraContextEl,
  cityInputEl, tempUnitEl, voiceRateEl, voicePitchEl
].filter(Boolean).forEach(el => {
  el.addEventListener('input', () => { syncLabels(); setSaveState(false); });
  el.addEventListener('change', () => { syncLabels(); saveSettings(); syncMorningRecordingConfig(); });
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

async function loadVoices() {
  if (!hasWebSpeech) {
    const nativeTts = getNativeTTS();
    if (nativeTts && typeof nativeTts.getSupportedVoices === 'function') {
      try {
        const res = await nativeTts.getSupportedVoices();
        const list = res?.voices || [];
        if (list.length > 0) {
          const enVoices = list
            .map((v, idx) => ({ idx, name: v.name || `Voice ${idx + 1}`, lang: (v.lang || '').replace('_', '-') }))
            .sort((a, b) => {
              const score = (x) => (x.lang.toLowerCase().startsWith('en-gb') ? 20 : x.lang.toLowerCase().startsWith('en') ? 10 : 0) + (!isMaleName(x.name) ? 5 : 0);
              return score(b) - score(a);
            });
          [voiceSelect1El, voiceSelect2El].forEach((sel, sIdx) => {
            if (!sel) return;
            const prev = sel.value;
            sel.innerHTML = '';
            enVoices.forEach(v => {
              const opt = document.createElement('option');
              opt.value = String(v.idx);
              opt.textContent = `${v.name} (${v.lang || 'default'})`;
              sel.appendChild(opt);
            });
            if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
            else if (enVoices.length > sIdx) sel.value = String(enVoices[sIdx].idx);
          });
          return;
        }
      } catch (err) {
        console.warn('Could not load native Android TTS voices', err);
      }
    }
    [voiceSelect1El, voiceSelect2El].forEach((sel) => {
      if (!sel) return;
      sel.innerHTML = '<option value="">Default System Voice</option>';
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
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = '';
    sorted.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(opt);
    });
    if (prev && [...sel.options].some(o => o.value === prev)) {
      sel.value = prev;
    } else if (idx === 0 && gbFemales.length > 0) {
      sel.value = gbFemales[0].name;
    } else if (idx === 1) {
      if (gbFemales.length > 1) sel.value = gbFemales[1].name;
      else if (gbFemales.length === 1) sel.value = gbFemales[0].name;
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
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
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
  const userName = (userNameInputEl && userNameInputEl.value.trim()) || 'Ivan';
  const aiChooses = aiChooseOpenerEl && aiChooseOpenerEl.checked;

  const opener = aiChooses
    ? `Good morning ${userName}! It's ${timeStr} on ${dateStr}. Time to rise and shine—let's make today a great one!`
    : resolveScriptPlaceholders(wakeScriptEl.value.trim());
  turns.push({ speaker: 'Host 1', text: opener });

  if (!dualHostModeEl.checked) {
    const rest = [];
    if (includeTimeDateEl.checked && !aiChooses) rest.push(`Today's ${dateStr}.`);
    if (includeWeatherEl.checked && weatherSummaryText) rest.push(weatherSummaryText);
    if (includeScheduleEl.checked && scheduleItems.length) {
      rest.push(`On your schedule: ${scheduleItems.map(i => `${formatHm12(i.time)}, ${i.title}`).join('. ')}.`);
    }
    if (includeTasksEl.checked && openTasks.length) {
      rest.push(`Your tasks: ${openTasks.map(t => t.title).join(', ')}.`);
    }
    if (includeGymEl.checked) rest.push(`Today's gym focus is ${gymFocusEl.value}. Go smash it!`);
    if (extra) rest.push(`Also: ${extra}`);
    if (rest.length) turns.push({ speaker: 'Host 1', text: rest.join(' ') });
    return turns;
  }

  turns.push({
    speaker: 'Host 2',
    text: aiChooses
      ? `Morning ${userName}! Grab a glass of water, stretch it out, and let's ease right into your day.`
      : `Seriously, ${userName}, don't even look at your phone yet—boiler on, straight in the shower, and let the hot water do its thing.`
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
      text: `First up on your schedule is ${first.title} at ${formatHm12(first.time)}${more}.`
    });
  }

  if (includeTasksEl.checked && openTasks.length) {
    const list = openTasks.slice(0, 3).map(t => t.title).join(', ');
    turns.push({ speaker: 'Host 1', text: `On your tasks today, you've got: ${list}.` });
  }

  const closingParts = [];
  if (includeGymEl.checked) {
    closingParts.push(`And look, today's ${gymFocusEl.value}—you never once regret going once you're through the door, so get it done!`);
  }
  if (extra) closingParts.push(`Oh, and quick reminder: ${extra}`);
  if (closingParts.length) turns.push({ speaker: 'Host 2', text: closingParts.join(' ') });

  turns.push({ speaker: 'Host 1', text: `Right then, up you get! Have a cracking morning, ${userName}.` });
  return turns;
}

async function generateDynamicTurns() {
  const hasBrainKey = openaiApiKeyEl.value.trim() || geminiApiKeyEl.value.trim();
  if (!hasBrainKey || !aiScriptWriterEl.checked) {
    return buildLocalTurns();
  }

  const now = new Date();
  const timeStr = formatSpokenTime12(now);
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const openTasks = googleTasks.filter(t => !t.done).map(t => t.title);
  const userName = (userNameInputEl && userNameInputEl.value.trim()) || 'Ivan';
  const host1Name = (host1NameInputEl && host1NameInputEl.value.trim()) || 'Lily';
  const host2Name = (host2NameInputEl && host2NameInputEl.value.trim()) || 'Alice';
  const mood = (showMoodEl && showMoodEl.value) || 'warm, candid, matey British';
  const len = (briefingLengthEl && briefingLengthEl.value) || 'medium';
  const turnCountRule = len === 'short' ? '2 to 3 turns total' : len === 'long' ? '8 to 10 turns total' : '5 to 6 turns total';
  const aiChooses = aiChooseOpenerEl && aiChooseOpenerEl.checked;

  const resolvedOpener = resolveScriptPlaceholders(wakeScriptEl.value.trim());
  const openerRule = aiChooses
    ? `Turn 1 MUST be Host 1 inventing a fresh, creative, natural morning wake-up message for ${userName} at ${timeStr} tailored to today's date, weather, and mood (do NOT reuse any fixed template).`
    : (autoVaryScriptEl.checked
      ? `Turn 1 MUST be Host 1 conveying the exact core meaning of "${resolvedOpener}" naturally phrased in the show's mood.`
      : `Turn 1 MUST be Host 1 saying this exact text: "${resolvedOpener}"`);

  const hostModeRule = dualHostModeEl.checked
    ? `Write a natural, unscripted back-and-forth morning wake-up show between two hosts (${host1Name} as "Host 1" and ${host2Name} as "Host 2") for ${userName}.`
    : `Write a natural, unscripted solo morning wake-up briefing by ${host1Name} (all turns labeled "Host 1") for ${userName}.`;

  const prompt = `${hostModeRule} Tone/mood: ${mood}.
Rules:
- Keep every turn short: 1 to 2 sentences max, ${turnCountRule}.
- ${openerRule}
- Host 1 (${host1Name}) is calm, warm, and reassuring (handles time/date, weather, tasks).
${dualHostModeEl.checked ? `- Host 2 (${host2Name}) is upbeat and encouraging, giving practical suggestions, banter, and gym motivation (${gymToneEl.value}).` : ''}
- Include ONLY the enabled details:
  - Time & Date: ${includeTimeDateEl.checked ? `${timeStr}, ${dateStr}` : 'skip'}
  - Weather: ${includeWeatherEl.checked && weatherSummaryText ? weatherSummaryText : 'skip'}
  - Schedule: ${includeScheduleEl.checked && scheduleItems.length ? scheduleItems.map(i => `${formatHm12(i.time)} ${i.title}`).join('; ') : 'skip'}
  - Tasks: ${includeTasksEl.checked && openTasks.length ? openTasks.join('; ') : 'skip'}
  - Gym Motivation: ${includeGymEl.checked ? gymFocusEl.value : 'skip'}
  - Extra Personal Context: ${extraContextEl.value.trim() || 'none'}
Return ONLY a JSON array of objects: [{"speaker": "Host 1", "text": "..."}]. Use ONLY "Host 1" and "Host 2" as speaker values. No markdown fences.`;

  try {
    voiceStatusMsgEl.textContent = 'Writing fresh morning script...';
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
  const voiceName = (isHost2 ? geminiVoice2El.value : geminiVoice1El.value) || 'Aoede';
  const style = (isHost2 ? geminiStyle2El.value.trim() : geminiStyle1El.value.trim()) || 'Warm, natural morning host';

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Speak naturally in this style (${style}): ${turn.text}` }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          }
        }
      })
    }
  );

  if (!response.ok) throw new Error(`Gemini TTS ${response.status}`);
  const data = await response.json();
  const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData && p.inlineData.data);
  const inline = part?.inlineData;
  if (!inline?.data) throw new Error('No audio returned');

  const mime = (inline.mimeType || 'audio/L16;rate=24000').toLowerCase();
  if (mime.includes('l16') || mime.includes('pcm')) {
    await playPcm24kBase64AndWait(inline.data);
    return;
  }

  const bin = atob(inline.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  await playArrayBufferViaContext(bytes.buffer, `data:${mime};base64,${inline.data}`);
}

function playPcm24kBase64AndWait(b64) {
  return new Promise((resolve) => {
    unlockSpeechAudio();
    if (!speechCtx) { resolve(); return; }
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

    const buf = speechCtx.createBuffer(1, float32.length, 24000);
    buf.getChannelData(0).set(float32);
    const src = speechCtx.createBufferSource();
    src.buffer = buf;

    const boostGain = speechCtx.createGain();
    const boostRatio = voiceBoostEl ? parseInt(voiceBoostEl.value, 10) / 100 : 1.5;
    boostGain.gain.value = Math.max(1.0, Math.min(3.0, boostRatio));
    src.connect(boostGain);
    boostGain.connect(speechCtx.destination);

    activeSpeechSource = src;
    src.onended = () => {
      if (activeSpeechSource === src) activeSpeechSource = null;
      resolve();
    };
    src.start();
  });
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
          const baseRate = voiceRateEl ? parseFloat(voiceRateEl.value) : 0.95;
          const basePitch = voicePitchEl ? parseFloat(voicePitchEl.value) : 1.08;
          const speakOpts = {
            text: turn.text,
            lang: 'en-GB',
            rate: isHost2 ? Math.min(1.3, baseRate + 0.06) : baseRate,
            pitch: isHost2 ? basePitch : 1.0,
            volume: 1.0,
            category: 'playback'
          };
          const selectedIdxStr = isHost2 ? (voiceSelect2El && voiceSelect2El.value) : (voiceSelect1El && voiceSelect1El.value);
          const parsedIdx = selectedIdxStr !== '' && selectedIdxStr != null ? parseInt(selectedIdxStr, 10) : NaN;
          if (!Number.isNaN(parsedIdx)) {
            speakOpts.voice = parsedIdx;
          } else {
            const gbIndices = await getNativeGbVoiceIndices(nativeTts);
            if (gbIndices.length > 0) {
              speakOpts.voice = isHost2 && gbIndices.length > 1 ? gbIndices[1] : gbIndices[0];
            }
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

let isPreviewPlaying = false;

function stopVoicePreview() {
  isPreviewPlaying = false;
  playbackCancelled = true;
  safeCancelSpeech();
  if (activeSpeechSource) { try { activeSpeechSource.stop(); } catch (_) {} activeSpeechSource = null; }
  if (activeSpeechAudio) { activeSpeechAudio.pause(); activeSpeechAudio = null; }
  if (previewVoiceBtn) previewVoiceBtn.textContent = 'Preview';
  if (voiceStatusMsgEl) voiceStatusMsgEl.textContent = 'Preview stopped.';
}

async function runVoicePreview(customTurns = null) {
  unlockSpeechAudio();
  stopVoicePreview();
  isPreviewPlaying = true;
  if (previewVoiceBtn) previewVoiceBtn.textContent = 'Stop Preview';
  const turns = customTurns || await generateDynamicTurns();
  if (!isPreviewPlaying) return;
  await playDialogueTurns(turns, () => {
    isPreviewPlaying = false;
    if (previewVoiceBtn) previewVoiceBtn.textContent = 'Preview';
    voiceStatusMsgEl.textContent = 'Preview finished.';
  });
}

previewVoiceBtn?.addEventListener('click', () => {
  if (isPreviewPlaying) {
    stopVoicePreview();
    return;
  }
  runVoicePreview();
});

testHost1Btn?.addEventListener('click', () => {
  const h1 = (host1NameInputEl && host1NameInputEl.value.trim()) || 'Lily';
  const userName = (userNameInputEl && userNameInputEl.value.trim()) || 'Ivan';
  runVoicePreview([{ speaker: 'Host 1', text: `Good morning ${userName}, this is ${h1}. Ready to start your day!` }]);
});

testHost2Btn?.addEventListener('click', () => {
  const h2 = (host2NameInputEl && host2NameInputEl.value.trim()) || 'Alice';
  const userName = (userNameInputEl && userNameInputEl.value.trim()) || 'Ivan';
  runVoicePreview([{ speaker: 'Host 2', text: `Hey ${userName}! ${h2} here—let's make today awesome!` }]);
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

const SOUNDSCAPE_CATALOG = [
  { id: 'sunrise', name: 'Morning Sunrise', category: 'ambient', subtitle: 'Warm harmonic chords' },
  { id: 'breeze', name: 'Morning Breeze', category: 'nature', subtitle: 'Airy pad & soft shimmer' },
  { id: 'ocean', name: 'Ocean Waves', category: 'nature', subtitle: 'Slow rolling surf' },
  { id: 'rain', name: 'Soft Rain', category: 'nature', subtitle: 'Gentle steady rainfall' },
  { id: 'rainforest', name: 'Rainforest', category: 'nature', subtitle: 'Rain & warm canopy tones' },
  { id: 'birdsong', name: 'Birdsong', category: 'nature', subtitle: 'Melodic dawn chirps' },
  { id: 'deepspace', name: 'Deep Space', category: 'ambient', subtitle: 'Sub-harmonic ambient drone' },
  { id: 'chime', name: 'Classic Chime', category: 'classic', subtitle: 'Crisp resonant alarm bell' }
];

function getSoundDisplayName(soundId) {
  const found = SOUNDSCAPE_CATALOG.find(s => s.id === soundId);
  return found ? found.name : 'Morning Sunrise';
}

function createSoundscapeOnContext(ctx, gainNode, soundId = 'sunrise') {
  let intervalId = null;

  const playNoiseSurf = (filterType, freq, q, lfoHz, baseGain) => {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;

    const surfGain = ctx.createGain();
    surfGain.gain.value = baseGain;

    if (lfoHz > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = lfoHz;
      lfoGain.gain.value = baseGain * 0.6;
      lfo.connect(lfoGain);
      lfoGain.connect(surfGain.gain);
      lfo.start();
    }

    src.connect(filter);
    filter.connect(surfGain);
    surfGain.connect(gainNode);
    src.start();
  };

  if (soundId === 'ocean') {
    playNoiseSurf('lowpass', 420, 0.8, 0.14, 0.7);
  } else if (soundId === 'rain') {
    playNoiseSurf('bandpass', 1400, 0.7, 0, 0.55);
  } else if (soundId === 'rainforest') {
    playNoiseSurf('bandpass', 1100, 0.9, 0.08, 0.45);
    const chime = () => {
      if (ctx.state === 'closed') return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = [523.25, 659.25, 783.99, 880][Math.floor(Math.random() * 4)];
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
      osc.connect(g);
      g.connect(gainNode);
      osc.start(t);
      osc.stop(t + 2.3);
    };
    chime();
    intervalId = setInterval(chime, 3200);
  } else if (soundId === 'birdsong') {
    playNoiseSurf('lowpass', 600, 0.5, 0, 0.15);
    const chirp = () => {
      if (ctx.state === 'closed') return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const base = 1800 + Math.random() * 1400;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.35, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, t + 0.18);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(gainNode);
      osc.start(t);
      osc.stop(t + 0.25);
    };
    chirp();
    intervalId = setInterval(chirp, 1400);
  } else if (soundId === 'deepspace') {
    [55, 82.41, 110, 164.81].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      g.gain.value = 0.18 / (idx + 1);
      osc.connect(g);
      g.connect(gainNode);
      osc.start();
    });
  } else if (soundId === 'chime') {
    const ringBell = () => {
      if (ctx.state === 'closed') return;
      const t = ctx.currentTime;
      [880, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, t + i * 0.18);
        g.gain.linearRampToValueAtTime(0.32, t + i * 0.18 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.18 + 1.1);
        osc.connect(g);
        g.connect(gainNode);
        osc.start(t + i * 0.18);
        osc.stop(t + i * 0.18 + 1.15);
      });
    };
    ringBell();
    intervalId = setInterval(ringBell, 1800);
  } else if (soundId === 'breeze') {
    playNoiseSurf('lowpass', 750, 0.6, 0.18, 0.28);
    const chords = [[293.66, 369.99, 440.0], [261.63, 329.63, 392.0]];
    let step = 0;
    const playPad = () => {
      if (ctx.state === 'closed') return;
      const notes = chords[step++ % chords.length];
      notes.forEach(freq => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 1.0);
        g.gain.exponentialRampToValueAtTime(0.001, t + 4.2);
        osc.connect(g);
        g.connect(gainNode);
        osc.start(t);
        osc.stop(t + 4.3);
      });
    };
    playPad();
    intervalId = setInterval(playPad, 4000);
  } else {
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0]
    ];
    let step = 0;
    const playChord = () => {
      if (ctx.state === 'closed') return;
      const notes = chords[step % chords.length];
      step++;
      notes.forEach(freq => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const now = ctx.currentTime;
        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.linearRampToValueAtTime(0.25, now + 0.8);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
        osc.connect(noteGain);
        noteGain.connect(gainNode);
        osc.start(now);
        osc.stop(now + 4.0);
      });
    };
    playChord();
    intervalId = setInterval(playChord, 3800);
  }

  return intervalId;
}

function startBuiltInSynth(targetVol, fadeMs, soundId = 'sunrise') {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
  masterGain.gain.linearRampToValueAtTime(targetVol * 0.4, audioCtx.currentTime + fadeMs / 1000);
  masterGain.connect(audioCtx.destination);
  synthInterval = createSoundscapeOnContext(audioCtx, masterGain, soundId);
}

async function startMusic(soundId = 'sunrise', useGradual = true) {
  const targetVol = parseInt(musicVolEl.value, 10) / 100;
  const fadeMs = useGradual ? parseInt(fadeDurationEl.value, 10) * 1000 : 400;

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

  startBuiltInSynth(targetVol, fadeMs, soundId);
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
let morningFallbackAudio = null;
function playMorningFallbackWeb(statusText) {
  try {
    if (morningFallbackAudio) { morningFallbackAudio.pause(); }
    morningFallbackAudio = new Audio('morning_fallback.mp3');
    morningFallbackAudio.volume = 1;
    const p = morningFallbackAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(err => {
        overlayStatusEl.textContent = 'Could not play recording: ' + (err && err.message ? err.message : err);
      });
    }
    overlayStatusEl.textContent = statusText || 'Playing bundled Muse recording...';
  } catch (err) {
    overlayStatusEl.textContent = 'Could not play recording: ' + (err && err.message ? err.message : err);
  }
}
async function triggerAlarm(alarmObj = null) {
  stopSoundPreview();
  stopSleepAudio();
  unlockSpeechAudio();
  alarmRinging = true;

  const targetAlarm = alarmObj || alarms.find(a => a.enabled) || alarms[0] || {
    id: 'test',
    title: 'Wake Up',
    sound: 'sunrise',
    vibrate: true,
    snoozeMins: parseInt(snoozeMinsEl.value, 10) || 10,
    gradual: true,
    dismissMode: 'tap',
    briefing: true
  };
  currentRingingAlarm = targetAlarm;

  const now = new Date();
  const disp = formatAlarmDisplay(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
  overlayTimeEl.textContent = disp.main;
  const overlayAmPmEl = document.getElementById('overlayAmPm');
  const overlayAlarmTitleEl = document.getElementById('overlayAlarmTitle');
  if (overlayAmPmEl) overlayAmPmEl.textContent = disp.ampm;
  if (overlayAlarmTitleEl) overlayAlarmTitleEl.textContent = targetAlarm.title || 'Wake Up';

  overlayStatusEl.textContent = 'Playing wake-up sound...';
  const sMins = targetAlarm.snoozeMins || parseInt(snoozeMinsEl.value, 10) || 10;
  snoozeBtn.textContent = `Snooze ${sMins}m`;

  const mathBox = document.getElementById('mathChallengeBox');
  const mathQuestionText = document.getElementById('mathQuestionText');
  const mathAnswerInput = document.getElementById('mathAnswerInput');
  if (targetAlarm.dismissMode === 'math' && mathBox && mathQuestionText && mathAnswerInput) {
    const a = 7 + Math.floor(Math.random() * 14);
    const b = 4 + Math.floor(Math.random() * 12);
    activeMathAnswer = a + b;
    mathQuestionText.textContent = `${a} + ${b} = ?`;
    mathAnswerInput.value = '';
    mathBox.classList.remove('hidden');
  } else {
    activeMathAnswer = null;
    if (mathBox) mathBox.classList.add('hidden');
  }

  alarmOverlayEl.classList.remove('hidden');

  if (targetAlarm.vibrate !== false) {
    const nativeAlarm = getNativeAlarm();
    if (nativeAlarm && typeof nativeAlarm.startVibration === 'function') {
      try { nativeAlarm.startVibration().catch(() => {}); } catch (_) {}
    }
  }

  if (isMuseRecordingMode()) {
    // Muse daily recording mode: the native alarm receiver has already
    // started autoplaying today's encrypted-then-decrypted recording
    // (voice over music). No robotic TTS, no extra music layer.
    // If this was a manual test trigger, start playback from here instead.
    overlayStatusEl.textContent = 'Playing your Muse morning rundown at maximum alarm volume...';
    if (overlayTranscriptEl) overlayTranscriptEl.innerHTML = '';
    const nativeAlarm = getNativeAlarm();
    const nativeAlreadyFired = window.__vianwakeNativeAlarmFired === true;
    window.__vianwakeNativeAlarmFired = false;
    if (nativeAlreadyFired) return; // native receiver already autoplaying
    if (nativeAlarm && typeof nativeAlarm.playMorningRecording === 'function') {
      try {
        await nativeAlarm.playMorningRecording();
        overlayStatusEl.textContent = 'Playing your Muse morning rundown at maximum alarm volume...';
      } catch (err) {
        console.warn('Native morning recording failed, using web fallback', err);
        playMorningFallbackWeb('Native playback failed (' + (err && err.message ? err.message : err) + ') — playing bundled recording...');
      }
    } else {
      // No Capacitor bridge/plugin (e.g. bridge JS missing): never fail
      // silently — play the bundled recording in the web layer instead.
      playMorningFallbackWeb('Playing bundled Muse recording...');
    }
    return;
  }

  startMusic(targetAlarm.sound || 'sunrise', targetAlarm.gradual !== false);

  if (targetAlarm.briefing !== false) {
    if (voiceEngineEl.value === 'gemini_live' && geminiApiKeyEl.value.trim()) {
      const delayMs = parseInt(voiceDelayEl.value, 10) * 1000;
      setTimeout(() => {
        if (!alarmRinging) return;
        setMusicDuck(true);
        startGeminiLiveWakeUp(targetAlarm).catch(async (err) => {
          console.warn('Gemini Live failed, falling back to TTS briefing:', err);
          if (!alarmRinging) return;
          const turns = await generateDynamicTurns();
          renderTranscriptTurns(turns, -1);
          playDialogueTurns(turns, () => {
            if (!alarmRinging) return;
            overlayStatusEl.textContent = 'Music resumed — tap Stop when ready';
            setMusicDuck(false);
          });
        });
      }, delayMs);
    } else {
      const turns = await generateDynamicTurns();
      renderTranscriptTurns(turns, -1);

      const delayMs = parseInt(voiceDelayEl.value, 10) * 1000;
      setTimeout(() => {
        if (!alarmRinging) return;
        setMusicDuck(true);
        playDialogueTurns(turns, () => {
          if (!alarmRinging) return;
          overlayStatusEl.textContent = 'Music resumed — tap Stop when ready';
          setMusicDuck(false);
        });
      }, delayMs);
    }
  } else {
    if (overlayTranscriptEl) overlayTranscriptEl.innerHTML = '';
  }
}

function stopAlarm() {
  if (morningFallbackAudio) { try { morningFallbackAudio.pause(); } catch (_) {} morningFallbackAudio = null; }
  alarmRinging = false;
  playbackCancelled = true;
  activeMathAnswer = null;
  stopGeminiLive();
  safeCancelSpeech();
  const nativeAlarm = getNativeAlarm();
  if (nativeAlarm) {
    if (typeof nativeAlarm.stopVibration === 'function') {
      try { nativeAlarm.stopVibration().catch(() => {}); } catch (_) {}
    }
    if (typeof nativeAlarm.clearNotification === 'function') {
      try { nativeAlarm.clearNotification().catch(() => {}); } catch (_) {}
    }
    if (typeof nativeAlarm.stopMorningRecording === 'function') {
      try { nativeAlarm.stopMorningRecording().catch(() => {}); } catch (_) {}
    }
  }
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

function attemptDismissAlarm() {
  if (activeMathAnswer !== null) {
    const mathAnswerInput = document.getElementById('mathAnswerInput');
    const val = parseInt(mathAnswerInput ? mathAnswerInput.value : '', 10);
    if (val !== activeMathAnswer) {
      overlayStatusEl.textContent = 'Solve the math problem to stop the alarm';
      if (mathAnswerInput) mathAnswerInput.focus();
      return;
    }
  }
  // Record wake-up streak & stats
  const todayStr = new Date().toISOString().slice(0, 10);
  sleepStats.totalWakes = (sleepStats.totalWakes || 0) + 1;
  if (sleepStats.lastWakeDate !== todayStr) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    sleepStats.streakDays = sleepStats.lastWakeDate === yesterday ? (sleepStats.streakDays || 0) + 1 : 1;
    sleepStats.lastWakeDate = todayStr;
  }
  saveSettings();
  if (typeof renderSleepInsights === 'function') renderSleepInsights();
  stopAlarm();
}

if (testNowBtn) testNowBtn.addEventListener('click', () => triggerAlarm(alarms.find(a => a.enabled) || alarms[0]));
if (dismissBtn) dismissBtn.addEventListener('click', attemptDismissAlarm);

const mathSubmitBtn = document.getElementById('mathSubmitBtn');
if (mathSubmitBtn) {
  mathSubmitBtn.addEventListener('click', attemptDismissAlarm);
}

if (snoozeBtn) {
  snoozeBtn.addEventListener('click', () => {
    const mins = (currentRingingAlarm && currentRingingAlarm.snoozeMins) || parseInt(snoozeMinsEl.value, 10) || 10;
    const baseAlarm = currentRingingAlarm || alarms[0];
    sleepStats.totalSnoozes = (sleepStats.totalSnoozes || 0) + 1;
    stopAlarm();
    const snoozeDate = new Date(Date.now() + mins * 60000);
    const hh = String(snoozeDate.getHours()).padStart(2, '0');
    const mm = String(snoozeDate.getMinutes()).padStart(2, '0');
    const snoozeTime = `${hh}:${mm}`;
    const existingSnooze = alarms.find(a => a.id === 'alarm_snooze');
    if (existingSnooze) {
      existingSnooze.time = snoozeTime;
      existingSnooze.days = [snoozeDate.getDay()];
      existingSnooze.enabled = true;
    } else {
      alarms.unshift({
        id: 'alarm_snooze',
        time: snoozeTime,
        title: `Snooze: ${(baseAlarm && baseAlarm.title) || 'Wake Up'}`,
        days: [snoozeDate.getDay()],
        enabled: true,
        sound: (baseAlarm && baseAlarm.sound) || 'sunrise',
        vibrate: baseAlarm ? baseAlarm.vibrate !== false : true,
        snoozeMins: mins,
        gradual: baseAlarm ? baseAlarm.gradual !== false : true,
        dismissMode: (baseAlarm && baseAlarm.dismissMode) || 'tap',
        briefing: baseAlarm ? baseAlarm.briefing !== false : true
      });
    }
    saveSettings();
    renderAllAlarmsUI();
    syncNativeAlarms(false);
  });
}

async function checkPendingNativeAlarm() {
  const nativeAlarm = getNativeAlarm();
  if (!nativeAlarm || typeof nativeAlarm.consumePendingTrigger !== 'function') return;
  try {
    const res = await nativeAlarm.consumePendingTrigger();
    if (res && res.triggered && !alarmRinging) {
      window.__vianwakeNativeAlarmFired = true;
      lastTriggeredMinute = getCurrentHMString();
      const matched = res.alarmId ? alarms.find(a => a.id === res.alarmId) : null;
      triggerAlarm(matched || alarms.find(a => a.enabled) || alarms[0]);
    }
  } catch (err) {
    console.warn('Failed to check pending native alarm', err);
  }
}

(function initNativeAlarm() {
  const nativeAlarm = getNativeAlarm();
  if (nativeAlarm) {
    if (typeof nativeAlarm.addListener === 'function') {
      nativeAlarm.addListener('alarmFired', (data) => {
        window.__vianwakeNativeAlarmFired = true;
        if (!alarmRinging) {
          lastTriggeredMinute = getCurrentHMString();
          const matched = data && data.alarmId ? alarms.find(a => a.id === data.alarmId) : null;
          triggerAlarm(matched || alarms.find(a => a.enabled) || alarms[0]);
        }
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        checkPendingNativeAlarm();
      }
    });
    syncMorningRecordingConfig();
    syncNativeAlarms(false);
    if (isMuseRecordingMode() && typeof nativeAlarm.prefetchMorningRecording === 'function') {
      try { nativeAlarm.prefetchMorningRecording().catch(() => {}); } catch (_) {}
    }
    checkPendingNativeAlarm();
  }
})();

// ==================== VIANWAKE MULTI-SCREEN UI ====================
const DAY_SHORT_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function formatDaysSummary(days) {
  if (!Array.isArray(days) || days.length === 0) return 'No repeat';
  if (days.length === 7) return 'Every day';
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.join(',') === '1,2,3,4,5') return 'Mon - Fri';
  if (sorted.join(',') === '0,6') return 'Sat, Sun';
  return sorted.map(d => DAY_SHORT_NAMES[d]).join(', ');
}

function navigateTo(screenName) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(`screen-${screenName}`);
  if (target) target.classList.add('active');

  const navTab = ['home', 'alarms', 'sleep', 'settings'].includes(screenName) ? screenName : null;
  if (navTab) {
    document.querySelectorAll('.bottom-nav .nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.screen === navTab);
    });
  }
  if (screenName === 'settings') refreshPermissionStatus();
  if (screenName === 'sounds') renderSoundLibrary();
}

document.querySelectorAll('.bottom-nav .nav-item').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.screen));
});

document.getElementById('homeBriefingBtn')?.addEventListener('click', () => navigateTo('briefing'));
document.getElementById('homeSettingsBtn')?.addEventListener('click', () => navigateTo('settings'));
document.getElementById('quickSleepBtn')?.addEventListener('click', () => navigateTo('sleep'));
document.getElementById('quickSoundsBtn')?.addEventListener('click', () => {
  soundPickerTarget = 'global';
  navigateTo('sounds');
});
document.getElementById('homeAddAlarmBtn')?.addEventListener('click', () => openAlarmEditor(null));
document.getElementById('alarmsTabAddBtn')?.addEventListener('click', () => openAlarmEditor(null));
document.getElementById('alarmsTabSoundsBtn')?.addEventListener('click', () => {
  soundPickerTarget = 'global';
  navigateTo('sounds');
});
document.getElementById('settingsOpenBriefingBtn')?.addEventListener('click', () => navigateTo('briefing'));
document.getElementById('briefingBackBtn')?.addEventListener('click', () => navigateTo('settings'));
document.getElementById('detailBackBtn')?.addEventListener('click', () => navigateTo('alarms'));
document.getElementById('editBackBtn')?.addEventListener('click', () => navigateTo('alarms'));
document.getElementById('soundsBackBtn')?.addEventListener('click', () => {
  stopSoundPreview();
  navigateTo(soundPickerTarget === 'edit' ? 'alarm-edit' : 'alarms');
});

function renderAlarmRowHTML(alarm) {
  const disp = formatAlarmDisplay(alarm.time);
  const timeText = use24Hour ? disp.main : `${disp.main} ${disp.ampm}`;
  return `
    <div class="alarm-row ${alarm.enabled ? '' : 'inactive'}" data-alarm-id="${alarm.id}">
      <div class="alarm-row-left">
        <div class="alarm-row-top">
          <span class="alarm-row-time">${timeText}</span>
          <span class="alarm-row-title">${alarm.title || 'Alarm'}</span>
        </div>
        <div class="alarm-row-days">${formatDaysSummary(alarm.days)} • ${getSoundDisplayName(alarm.sound)}</div>
      </div>
      <div class="alarm-row-actions">
        <label class="neu-switch" onclick="event.stopPropagation()">
          <input type="checkbox" class="alarm-toggle-input" data-alarm-id="${alarm.id}" ${alarm.enabled ? 'checked' : ''} />
          <span class="neu-slider"></span>
        </label>
        <button class="circle-btn sm" type="button" aria-label="Alarm Options">
          <svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>
        </button>
      </div>
    </div>
  `;
}

function renderAllAlarmsUI() {
  const homeList = document.getElementById('homeAlarmList');
  const tabList = document.getElementById('alarmsTabList');
  const html = alarms.length
    ? alarms.map(renderAlarmRowHTML).join('')
    : '<p class="muted" style="text-align:center; padding:12px 0;">No alarms yet. Tap + to create one.</p>';
  if (homeList) homeList.innerHTML = html;
  if (tabList) tabList.innerHTML = html;

  document.querySelectorAll('.alarm-row').forEach(row => {
    row.addEventListener('click', () => openAlarmDetail(row.dataset.alarmId));
  });
  document.querySelectorAll('.alarm-toggle-input').forEach(chk => {
    chk.addEventListener('change', (e) => {
      const target = alarms.find(a => a.id === e.target.dataset.alarmId);
      if (!target) return;
      target.enabled = e.target.checked;
      saveSettings();
      renderAllAlarmsUI();
      updateClock();
      syncNativeAlarms(target.enabled);
    });
  });
}

function openAlarmDetail(alarmId) {
  const alarm = alarms.find(a => a.id === alarmId);
  if (!alarm) return;
  selectedDetailAlarmId = alarmId;
  const disp = formatAlarmDisplay(alarm.time);
  document.getElementById('detailTime').textContent = disp.main;
  document.getElementById('detailAmPm').textContent = disp.ampm;
  document.getElementById('detailTitle').textContent = alarm.title || 'Alarm';
  document.getElementById('detailDays').textContent = formatDaysSummary(alarm.days);
  document.getElementById('detailSound').textContent = getSoundDisplayName(alarm.sound);
  document.getElementById('detailVibrate').textContent = alarm.vibrate !== false ? 'On' : 'Off';
  document.getElementById('detailBriefing').textContent = alarm.briefing !== false ? 'Enabled' : 'Off';
  document.getElementById('detailActiveLabel').textContent = alarm.enabled ? 'Active' : 'Paused';
  const ring = document.getElementById('detailClockRing');
  if (ring) ring.style.setProperty('--ring-glow-intensity', alarm.enabled ? '0.85' : '0.25');
  navigateTo('alarm-detail');
}

document.getElementById('detailToggleActiveBtn')?.addEventListener('click', () => {
  const alarm = alarms.find(a => a.id === selectedDetailAlarmId);
  if (!alarm) return;
  alarm.enabled = !alarm.enabled;
  saveSettings();
  renderAllAlarmsUI();
  openAlarmDetail(alarm.id);
  syncNativeAlarms(alarm.enabled);
});

document.getElementById('detailToggleVibrateBtn')?.addEventListener('click', () => {
  const alarm = alarms.find(a => a.id === selectedDetailAlarmId);
  if (!alarm) return;
  alarm.vibrate = alarm.vibrate === false;
  saveSettings();
  openAlarmDetail(alarm.id);
  syncNativeAlarms(false);
});

document.getElementById('detailSoundBtn')?.addEventListener('click', () => {
  const alarm = alarms.find(a => a.id === selectedDetailAlarmId);
  if (!alarm) return;
  openAlarmEditor(alarm.id);
  soundPickerTarget = 'edit';
  navigateTo('sounds');
});

document.getElementById('detailEditBtn')?.addEventListener('click', () => openAlarmEditor(selectedDetailAlarmId));
document.getElementById('detailEditQuickBtn')?.addEventListener('click', () => openAlarmEditor(selectedDetailAlarmId));

document.getElementById('detailDeleteBtn')?.addEventListener('click', () => {
  if (!selectedDetailAlarmId) return;
  alarms = alarms.filter(a => a.id !== selectedDetailAlarmId);
  selectedDetailAlarmId = null;
  saveSettings();
  renderAllAlarmsUI();
  syncNativeAlarms(false);
  navigateTo('alarms');
});

// Create / Edit Alarm Wheel State
let editorHour24 = 7;
let editorMinute = 30;
let editorSound = 'sunrise';

function syncEditorWheelUI() {
  const hValEl = document.getElementById('editHourVal');
  const mValEl = document.getElementById('editMinVal');
  const amPmCol = document.getElementById('editAmPmCol');
  const amBtn = document.getElementById('editAmBtn');
  const pmBtn = document.getElementById('editPmBtn');
  if (!hValEl || !mValEl) return;

  if (use24Hour) {
    hValEl.textContent = String(editorHour24).padStart(2, '0');
    if (amPmCol) amPmCol.classList.add('hidden');
  } else {
    const h12 = editorHour24 % 12 || 12;
    hValEl.textContent = String(h12).padStart(2, '0');
    if (amPmCol) amPmCol.classList.remove('hidden');
    if (amBtn) amBtn.classList.toggle('active', editorHour24 < 12);
    if (pmBtn) pmBtn.classList.toggle('active', editorHour24 >= 12);
  }
  mValEl.textContent = String(editorMinute).padStart(2, '0');
}

function openAlarmEditor(alarmId) {
  editingAlarmId = alarmId;
  const existing = alarmId ? alarms.find(a => a.id === alarmId) : null;
  document.getElementById('editScreenTitle').textContent = existing ? 'EDIT ALARM' : 'CREATE ALARM';

  const [hStr, mStr] = ((existing && existing.time) || '07:30').split(':');
  editorHour24 = parseInt(hStr, 10) || 0;
  editorMinute = parseInt(mStr, 10) || 0;
  editorSound = (existing && existing.sound) || 'sunrise';

  syncEditorWheelUI();
  document.getElementById('editAlarmTitle').value = (existing && existing.title) || 'Work Day';
  document.getElementById('editAlarmVibrate').checked = existing ? existing.vibrate !== false : true;
  document.getElementById('editAlarmSnooze').value = String((existing && existing.snoozeMins) || 10);
  document.getElementById('editAlarmGradual').checked = existing ? existing.gradual !== false : true;
  document.getElementById('editAlarmDismiss').value = (existing && existing.dismissMode) || 'tap';
  document.getElementById('editAlarmBriefing').checked = existing ? existing.briefing !== false : true;
  document.getElementById('editSoundLabel').textContent = getSoundDisplayName(editorSound);

  const activeDays = existing ? existing.days : [1, 2, 3, 4, 5];
  document.querySelectorAll('#editDaysRow .day-circle').forEach(btn => {
    btn.classList.toggle('active', activeDays.includes(parseInt(btn.dataset.day, 10)));
  });

  navigateTo('alarm-edit');
}

document.getElementById('editHourUp')?.addEventListener('click', () => { editorHour24 = (editorHour24 + 1) % 24; syncEditorWheelUI(); });
document.getElementById('editHourDown')?.addEventListener('click', () => { editorHour24 = (editorHour24 + 23) % 24; syncEditorWheelUI(); });
document.getElementById('editMinUp')?.addEventListener('click', () => { editorMinute = (editorMinute + 1) % 60; syncEditorWheelUI(); });
document.getElementById('editMinDown')?.addEventListener('click', () => { editorMinute = (editorMinute + 59) % 60; syncEditorWheelUI(); });
document.getElementById('editAmBtn')?.addEventListener('click', () => { if (editorHour24 >= 12) editorHour24 -= 12; syncEditorWheelUI(); });
document.getElementById('editPmBtn')?.addEventListener('click', () => { if (editorHour24 < 12) editorHour24 += 12; syncEditorWheelUI(); });

document.querySelectorAll('#editDaysRow .day-circle').forEach(btn => {
  btn.addEventListener('click', () => btn.classList.toggle('active'));
});

document.getElementById('editSoundRow')?.addEventListener('click', () => {
  soundPickerTarget = 'edit';
  navigateTo('sounds');
});

document.getElementById('editSaveAlarmBtn')?.addEventListener('click', () => {
  const time = `${String(editorHour24).padStart(2, '0')}:${String(editorMinute).padStart(2, '0')}`;
  const days = [...document.querySelectorAll('#editDaysRow .day-circle.active')]
    .map(b => parseInt(b.dataset.day, 10));
  const newObj = {
    id: editingAlarmId || `alarm_${Date.now()}`,
    time,
    title: document.getElementById('editAlarmTitle').value.trim() || 'Alarm',
    days: days.length ? days : [new Date().getDay()],
    enabled: true,
    sound: editorSound,
    vibrate: document.getElementById('editAlarmVibrate').checked,
    snoozeMins: parseInt(document.getElementById('editAlarmSnooze').value, 10) || 10,
    gradual: document.getElementById('editAlarmGradual').checked,
    dismissMode: document.getElementById('editAlarmDismiss').value,
    briefing: document.getElementById('editAlarmBriefing').checked
  };

  if (editingAlarmId) {
    const idx = alarms.findIndex(a => a.id === editingAlarmId);
    if (idx >= 0) alarms[idx] = newObj;
    else alarms.push(newObj);
  } else {
    alarms.push(newObj);
  }

  saveSettings();
  renderAllAlarmsUI();
  updateClock();
  syncNativeAlarms(true);
  navigateTo('home');
});

// Sound Library & Preview
let selectedSoundCategory = 'all';
function stopSoundPreview() {
  if (previewSynthInterval) { clearInterval(previewSynthInterval); previewSynthInterval = null; }
  if (previewAudioCtx) { previewAudioCtx.close().catch(() => {}); previewAudioCtx = null; }
  previewingSoundId = null;
}

function toggleSoundPreview(soundId) {
  if (previewingSoundId === soundId) {
    stopSoundPreview();
    renderSoundLibrary();
    return;
  }
  stopSoundPreview();
  const vol = (parseInt(document.getElementById('soundPreviewVol')?.value || musicVolEl.value, 10) || 80) / 100;
  previewAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (previewAudioCtx.state === 'suspended') previewAudioCtx.resume().catch(() => {});
  previewMasterGain = previewAudioCtx.createGain();
  previewMasterGain.gain.value = vol * 0.4;
  previewMasterGain.connect(previewAudioCtx.destination);
  previewSynthInterval = createSoundscapeOnContext(previewAudioCtx, previewMasterGain, soundId);
  previewingSoundId = soundId;
  renderSoundLibrary();
}

function renderSoundLibrary() {
  const listEl = document.getElementById('soundLibraryList');
  if (!listEl) return;
  const activeId = soundPickerTarget === 'edit' ? editorSound : (alarms[0] && alarms[0].sound) || 'sunrise';
  const items = selectedSoundCategory === 'all'
    ? SOUNDSCAPE_CATALOG
    : SOUNDSCAPE_CATALOG.filter(s => s.category === selectedSoundCategory);

  listEl.innerHTML = items.map(item => {
    const isSelected = item.id === activeId;
    const isPlaying = item.id === previewingSoundId;
    return `
      <div class="sound-card ${isSelected ? 'selected' : ''}" data-sound-id="${item.id}">
        <div class="sound-card-left">
          <div class="sound-thumb">♪</div>
          <div>
            <div class="sound-name">${item.name}</div>
            <div class="sound-cat">${item.subtitle}</div>
          </div>
        </div>
        <button class="circle-btn sm ${isPlaying ? 'circle-btn-green' : 'recessed'} sound-preview-btn" data-sound-id="${item.id}" type="button">
          ${isPlaying ? '■' : '▶'}
        </button>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('.sound-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.sound-preview-btn')) return;
      const sid = card.dataset.soundId;
      musicSourceEl.value = 'builtin';
      if (soundPickerTarget === 'edit') {
        editorSound = sid;
        const lbl = document.getElementById('editSoundLabel');
        if (lbl) lbl.textContent = getSoundDisplayName(sid);
      } else if (alarms[0]) {
        alarms[0].sound = sid;
        saveSettings();
      }
      renderSoundLibrary();
    });
  });

  listEl.querySelectorAll('.sound-preview-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSoundPreview(btn.dataset.soundId);
    });
  });
}

document.querySelectorAll('#soundCategoryPills .cat-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    selectedSoundCategory = pill.dataset.cat;
    document.querySelectorAll('#soundCategoryPills .cat-pill').forEach(p => p.classList.toggle('active', p === pill));
    renderSoundLibrary();
  });
});

document.getElementById('soundPreviewVol')?.addEventListener('input', (e) => {
  const valEl = document.getElementById('soundPreviewVolVal');
  if (valEl) valEl.textContent = `${e.target.value}%`;
  if (previewMasterGain && previewAudioCtx) {
    previewMasterGain.gain.value = (parseInt(e.target.value, 10) / 100) * 0.4;
  }
});

// Sleep Dashboard
function updateSleepDurationUI() {
  const bedEl = document.getElementById('sleepBedtime');
  const wakeEl = document.getElementById('sleepWakeTime');
  const durEl = document.getElementById('sleepDurationDisplay');
  if (!bedEl || !wakeEl || !durEl) return;

  const [bh, bm] = (bedEl.value || '23:00').split(':').map(Number);
  const [wh, wm] = (wakeEl.value || '07:00').split(':').map(Number);
  let mins = (wh * 60 + wm) - (bh * 60 + bm);
  if (mins <= 0) mins += 1440;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  durEl.textContent = `${hrs}:${String(rem).padStart(2, '0')}`;
  sleepConfig.bedtime = bedEl.value;
  sleepConfig.wakeTime = wakeEl.value;
}

function stopSleepAudio() {
  if (sleepSynthInterval) { clearInterval(sleepSynthInterval); sleepSynthInterval = null; }
  if (sleepAudioCtx) { sleepAudioCtx.close().catch(() => {}); sleepAudioCtx = null; }
  sleepPlaying = false;
  const playBtn = document.getElementById('sleepPlayBtn');
  if (playBtn) playBtn.innerHTML = '<svg viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
}

function startSleepAudio() {
  stopSleepAudio();
  const soundSel = document.getElementById('sleepSoundSelect')?.value || sleepConfig.sound || 'rain';
  const vol = (parseInt(document.getElementById('sleepVol')?.value || sleepConfig.volume, 10) || 55) / 100;
  sleepAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (sleepAudioCtx.state === 'suspended') sleepAudioCtx.resume().catch(() => {});
  sleepMasterGain = sleepAudioCtx.createGain();
  sleepMasterGain.gain.value = vol * 0.35;
  sleepMasterGain.connect(sleepAudioCtx.destination);
  sleepSynthInterval = createSoundscapeOnContext(sleepAudioCtx, sleepMasterGain, soundSel);
  sleepPlaying = true;
  const playBtn = document.getElementById('sleepPlayBtn');
  if (playBtn) playBtn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/></svg>';
}

document.getElementById('sleepBedtime')?.addEventListener('change', () => { updateSleepDurationUI(); saveSettings(); });
document.getElementById('sleepWakeTime')?.addEventListener('change', () => { updateSleepDurationUI(); saveSettings(); });
document.getElementById('sleepSoundSelect')?.addEventListener('change', (e) => {
  sleepConfig.sound = e.target.value;
  const nameEl = document.getElementById('sleepSoundName');
  if (nameEl) nameEl.textContent = getSoundDisplayName(e.target.value);
  if (sleepPlaying) startSleepAudio();
  saveSettings();
});
document.getElementById('sleepVol')?.addEventListener('input', (e) => {
  sleepConfig.volume = parseInt(e.target.value, 10) || 55;
  const valEl = document.getElementById('sleepVolVal');
  if (valEl) valEl.textContent = `${sleepConfig.volume}%`;
  if (sleepMasterGain) sleepMasterGain.gain.value = (sleepConfig.volume / 100) * 0.35;
});
document.getElementById('sleepPlayBtn')?.addEventListener('click', () => {
  if (sleepPlaying) stopSleepAudio();
  else startSleepAudio();
});

document.querySelectorAll('#sleepTimerPresets .timer-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    sleepConfig.timerMins = parseInt(chip.dataset.mins, 10) || 30;
    document.querySelectorAll('#sleepTimerPresets .timer-chip').forEach(c => c.classList.toggle('active', c === chip));
    saveSettings();
  });
});

document.getElementById('toggleSleepTimerBtn')?.addEventListener('click', (e) => {
  const countdownEl = document.getElementById('sleepCountdownLabel');
  if (sleepTimerInterval) {
    clearInterval(sleepTimerInterval);
    sleepTimerInterval = null;
    e.target.textContent = 'Start Sleep Timer';
    if (countdownEl) countdownEl.textContent = 'Timer idle';
    stopSleepAudio();
    return;
  }
  sleepTimerRemainingSec = (sleepConfig.timerMins || 30) * 60;
  if (!sleepPlaying) startSleepAudio();
  e.target.textContent = 'Stop Sleep Timer';
  const tick = () => {
    const mins = Math.floor(sleepTimerRemainingSec / 60);
    const secs = sleepTimerRemainingSec % 60;
    if (countdownEl) countdownEl.textContent = `${mins}:${String(secs).padStart(2, '0')} remaining`;
    if (sleepTimerRemainingSec <= 0) {
      clearInterval(sleepTimerInterval);
      sleepTimerInterval = null;
      e.target.textContent = 'Start Sleep Timer';
      if (countdownEl) countdownEl.textContent = 'Timer finished';
      stopSleepAudio();
    }
    sleepTimerRemainingSec--;
  };
  tick();
  sleepTimerInterval = setInterval(tick, 1000);
});

// Settings: 24-Hour & Native Permissions
if (use24HourToggleEl) {
  use24HourToggleEl.addEventListener('change', () => {
    use24Hour = use24HourToggleEl.checked;
    saveSettings();
    updateClock();
    renderAllAlarmsUI();
  });
}

async function refreshPermissionStatus() {
  const nativeAlarm = getNativeAlarm();
  const exactEl = document.getElementById('permExactStatus');
  const battEl = document.getElementById('permBatteryStatus');
  if (!nativeAlarm || typeof nativeAlarm.getPermissionStatus !== 'function') {
    if (exactEl) exactEl.textContent = 'Web mode (Android native permissions on APK)';
    return;
  }
  try {
    const st = await nativeAlarm.getPermissionStatus();
    if (exactEl) {
      exactEl.textContent = st.canScheduleExact && st.hasNotifications
        ? 'Granted — Exact alarms & notifications active'
        : 'Tap to grant Exact Alarm / Notification permission';
    }
    if (battEl) {
      battEl.textContent = st.ignoringBatteryOptimizations
        ? 'Unrestricted — Battery Saver won’t block alarms'
        : 'Restricted — Tap to allow unrestricted background alarms';
    }
  } catch (_) {}
}

document.getElementById('permExactRow')?.addEventListener('click', async () => {
  const nativeAlarm = getNativeAlarm();
  if (nativeAlarm && typeof nativeAlarm.ensurePermissions === 'function') {
    await nativeAlarm.ensurePermissions();
    setTimeout(refreshPermissionStatus, 600);
  }
});
document.getElementById('permBatteryRow')?.addEventListener('click', async () => {
  const nativeAlarm = getNativeAlarm();
  if (nativeAlarm && typeof nativeAlarm.openBatterySettings === 'function') {
    await nativeAlarm.openBatterySettings();
  }
});

// Swipe-up to dismiss on Active Alarm Overlay
(function initSwipeDismiss() {
  const hint = document.getElementById('swipeDismissHint');
  if (!hint) return;
  let startY = null;
  hint.addEventListener('touchstart', (e) => {
    startY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
  }, { passive: true });
  hint.addEventListener('touchend', (e) => {
    if (startY === null) return;
    const endY = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : startY;
    if (startY - endY > 45) {
      attemptDismissAlarm();
    }
    startY = null;
  }, { passive: true });
})();

// Initialize VIANWAKE UI on load
(function initVianwakeUI() {
  if (document.getElementById('sleepBedtime')) document.getElementById('sleepBedtime').value = sleepConfig.bedtime || '23:00';
  if (document.getElementById('sleepWakeTime')) document.getElementById('sleepWakeTime').value = sleepConfig.wakeTime || '07:00';
  if (document.getElementById('sleepSoundSelect')) document.getElementById('sleepSoundSelect').value = sleepConfig.sound || 'rain';
  if (document.getElementById('sleepSoundName')) document.getElementById('sleepSoundName').textContent = getSoundDisplayName(sleepConfig.sound || 'rain');
  if (document.getElementById('sleepVol')) document.getElementById('sleepVol').value = String(sleepConfig.volume || 55);
  if (document.getElementById('sleepVolVal')) document.getElementById('sleepVolVal').textContent = `${sleepConfig.volume || 55}%`;
  updateSleepDurationUI();
  renderAllAlarmsUI();

  // First-open Welcome Landing Screen
  const landingEl = document.getElementById('landingOverlay');
  const getStartedBtn = document.getElementById('landingGetStartedBtn');
  const replayIntroBtn = document.getElementById('settingsReplayIntroBtn');

  function showLandingScreen() {
    if (!landingEl) return;
    landingEl.classList.remove('hidden', 'exiting');
  }

  function dismissLandingScreen() {
    if (!landingEl) return;
    localStorage.setItem('vianwake_onboarded_v1', '1');
    landingEl.classList.add('exiting');
    setTimeout(() => {
      landingEl.classList.add('hidden');
      landingEl.classList.remove('exiting');
    }, 340);
  }

  if (landingEl && localStorage.getItem('vianwake_onboarded_v1') !== '1') {
    showLandingScreen();
  }

  if (getStartedBtn) {
    getStartedBtn.addEventListener('click', dismissLandingScreen);
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', showLandingScreen);
  }

  // Sleep & Wake Insights
  window.renderSleepInsights = function renderSleepInsights() {
    const streakEl = document.getElementById('insightStreakVal');
    const onTimeEl = document.getElementById('insightOnTimeVal');
    const wakesEl = document.getElementById('insightWakesVal');
    const snoozesEl = document.getElementById('insightSnoozesVal');
    const wakes = sleepStats.totalWakes || 0;
    const snoozes = sleepStats.totalSnoozes || 0;
    const rate = wakes + snoozes > 0 ? Math.round((wakes / (wakes + snoozes)) * 100) : 100;
    if (streakEl) streakEl.textContent = String(sleepStats.streakDays || 0);
    if (onTimeEl) onTimeEl.textContent = `${rate}%`;
    if (wakesEl) wakesEl.textContent = String(wakes);
    if (snoozesEl) snoozesEl.textContent = String(snoozes);
  };
  renderSleepInsights();

  // VIANWAKE Pro Paywall & Legal Modals
  const proModal = document.getElementById('proPaywallModal');
  const proBannerCard = document.getElementById('proBannerCard');
  const closeProModalBtn = document.getElementById('closeProModalBtn');
  const activateProTrialBtn = document.getElementById('activateProTrialBtn');
  const legalModal = document.getElementById('legalModal');
  const legalModalTitle = document.getElementById('legalModalTitle');
  const legalModalBody = document.getElementById('legalModalBody');

  function updateProUI() {
    const badge = document.getElementById('proStatusBadge');
    const action = document.getElementById('proBannerAction');
    const sub = document.getElementById('proBannerSub');
    if (proState.isPro) {
      if (badge) badge.textContent = 'ACTIVE';
      if (action) action.textContent = `${proState.plan === 'yearly' ? 'Yearly' : 'Monthly'} Plan ✓`;
      if (sub) sub.textContent = 'VIANWAKE Pro is active. All soundscapes, AI voices, and wake insights unlocked.';
    } else {
      if (badge) badge.textContent = 'PRO';
      if (action) action.textContent = '7-Day Free Trial ›';
      if (sub) sub.textContent = 'Unlock AI Dual-Host Cloud Voices, Full Sound Library, Math Dismissal & Wake Insights.';
    }
  }
  updateProUI();

  proBannerCard?.addEventListener('click', () => proModal?.classList.remove('hidden'));
  closeProModalBtn?.addEventListener('click', () => proModal?.classList.add('hidden'));

  document.querySelectorAll('#proPaywallModal .plan-card').forEach(card => {
    card.addEventListener('click', () => {
      proState.plan = card.dataset.plan || 'yearly';
      document.querySelectorAll('#proPaywallModal .plan-card').forEach(c => c.classList.toggle('active', c === card));
    });
  });

  activateProTrialBtn?.addEventListener('click', () => {
    proState.isPro = true;
    proState.trialStartedAt = Date.now();
    saveSettings();
    updateProUI();
    proModal?.classList.add('hidden');
  });

  function openLegalModal(type) {
    if (!legalModal || !legalModalTitle || !legalModalBody) return;
    if (type === 'terms') {
      legalModalTitle.textContent = 'Terms of Service';
      legalModalBody.innerHTML = `
        <h4>1. Acceptance of Terms</h4>
        <p>By using VIANWAKE, you agree to these Terms of Service. VIANWAKE is provided for personal alarm, sleep timer, and morning briefing use.</p>
        <h4>2. Subscriptions &amp; Free Trial</h4>
        <p>VIANWAKE Pro offers a 7-day free trial followed by monthly ($4.99/mo) or yearly ($29.99/yr) billing through your app store account. Cancel anytime before renewal.</p>
        <h4>3. Alarm Reliability</h4>
        <p>VIANWAKE uses native Android exact alarm scheduling, but please ensure notification and battery-unrestricted permissions remain enabled on your device.</p>
      `;
    } else {
      legalModalTitle.textContent = 'Privacy Policy';
      legalModalBody.innerHTML = `
        <h4>1. Local-First Data</h4>
        <p>Your alarms, sleep timers, notes, tasks, schedule, and API keys are stored locally on your device. VIANWAKE does not sell your personal data.</p>
        <h4>2. Optional Cloud Services</h4>
        <p>When enabled, weather queries use your selected city/coordinates via Open-Meteo, and AI voice/script requests are sent directly to your chosen provider (Gemini, OpenAI, or ElevenLabs).</p>
        <h4>3. Permissions</h4>
        <p>Exact Alarm, Notification, and Wake Lock permissions are used solely to ensure your alarms ring reliably on time.</p>
      `;
    }
    legalModal.classList.remove('hidden');
  }

  document.getElementById('settingsPrivacyBtn')?.addEventListener('click', () => openLegalModal('privacy'));
  document.getElementById('settingsTermsBtn')?.addEventListener('click', () => openLegalModal('terms'));
  document.getElementById('proModalTermsBtn')?.addEventListener('click', () => openLegalModal('terms'));
  document.getElementById('closeLegalModalBtn')?.addEventListener('click', () => legalModal?.classList.add('hidden'));
  document.getElementById('legalOkBtn')?.addEventListener('click', () => legalModal?.classList.add('hidden'));

  function handleRestorePurchases() {
    const sub = document.getElementById('restoreStatusSub');
    if (proState.isPro) {
      if (sub) sub.textContent = 'VIANWAKE Pro subscription restored ✓';
    } else {
      if (sub) sub.textContent = 'No active store purchase found on this device';
    }
  }
  document.getElementById('settingsRestoreBtn')?.addEventListener('click', handleRestorePurchases);
  document.getElementById('proModalRestoreBtn')?.addEventListener('click', () => {
    handleRestorePurchases();
    proModal?.classList.add('hidden');
  });

  document.getElementById('settingsSupportBtn')?.addEventListener('click', () => {
    const repo = (githubRepoInputEl && githubRepoInputEl.value.trim()) || 'ivanc54321/VIANWAKE';
    window.open(`https://github.com/${repo}/issues/new?title=VIANWAKE+v${APP_VERSION}+Feedback`, '_blank');
  });
})();

// ==================== GEMINI LIVE TWO-WAY VOICE WAKE-UP ====================
let geminiLiveWs = null;
let geminiLiveStream = null;
let geminiLiveMicCtx = null;
let geminiLiveProcessor = null;
let geminiLiveMuted = false;
let geminiLiveNextPlayTime = 0;

function base64FromInt16(int16) {
  const bytes = new Uint8Array(int16.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function playPcm24kBase64(b64) {
  unlockSpeechAudio();
  if (!speechCtx) return;
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

  const buf = speechCtx.createBuffer(1, float32.length, 24000);
  buf.getChannelData(0).set(float32);
  const src = speechCtx.createBufferSource();
  src.buffer = buf;

  const boostGain = speechCtx.createGain();
  const boostRatio = voiceBoostEl ? parseInt(voiceBoostEl.value, 10) / 100 : 1.5;
  boostGain.gain.value = Math.max(1.0, Math.min(3.0, boostRatio));
  src.connect(boostGain);
  boostGain.connect(speechCtx.destination);

  const now = speechCtx.currentTime;
  if (geminiLiveNextPlayTime < now) geminiLiveNextPlayTime = now;
  src.start(geminiLiveNextPlayTime);
  geminiLiveNextPlayTime += buf.duration;
}

function stopGeminiLive() {
  const row = document.getElementById('liveMicRow');
  if (row) row.classList.add('hidden');
  if (geminiLiveProcessor) {
    try { geminiLiveProcessor.disconnect(); } catch (_) {}
    geminiLiveProcessor = null;
  }
  if (geminiLiveMicCtx) {
    try { geminiLiveMicCtx.close(); } catch (_) {}
    geminiLiveMicCtx = null;
  }
  if (geminiLiveStream) {
    try { geminiLiveStream.getTracks().forEach(t => t.stop()); } catch (_) {}
    geminiLiveStream = null;
  }
  if (geminiLiveWs) {
    try { geminiLiveWs.close(); } catch (_) {}
    geminiLiveWs = null;
  }
  geminiLiveMuted = false;
  geminiLiveNextPlayTime = 0;
}

document.getElementById('liveMicToggleBtn')?.addEventListener('click', () => {
  geminiLiveMuted = !geminiLiveMuted;
  const pill = document.getElementById('liveMicPill');
  if (pill) pill.textContent = geminiLiveMuted ? '🔇 Mic Muted' : '🎙️ Gemini Live Listening';
});

async function startGeminiLiveWakeUp(alarmObj) {
  stopGeminiLive();
  const apiKey = geminiApiKeyEl.value.trim();
  if (!apiKey) throw new Error('Gemini API key missing');

  const nativeAlarm = getNativeAlarm();
  if (nativeAlarm && typeof nativeAlarm.requestMicPermission === 'function') {
    await nativeAlarm.requestMicPermission().catch(() => {});
  }

  geminiLiveStream = await navigator.mediaDevices.getUserMedia({
    audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true }
  });

  const liveRow = document.getElementById('liveMicRow');
  const livePill = document.getElementById('liveMicPill');
  if (liveRow) liveRow.classList.remove('hidden');
  if (livePill) livePill.textContent = '🎙️ Connecting Gemini Live...';

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: !use24Hour });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const weatherSummary = (weatherDetailsEl && weatherDetailsEl.textContent) || 'Not loaded';
  const tasksSummary = googleTasks.length ? googleTasks.map(t => t.text).join('; ') : 'None';
  const schedSummary = scheduleItems.length ? scheduleItems.map(s => `${s.time} ${s.title}`).join('; ') : 'None';

  const sysPrompt = `You are VIANWAKE, a warm, upbeat British morning AI companion waking up the user (${alarmObj.title || 'Morning Alarm'}).
Current time: ${timeStr}, ${dateStr}.
Weather: ${weatherSummary}.
Tasks: ${tasksSummary}.
Schedule: ${schedSummary}.
Gym focus: ${gymFocusEl ? gymFocusEl.value : 'General'}.
Notes: ${extraContextEl ? extraContextEl.value : ''}.
Greet them naturally, keep responses concise and conversational, and if they say they are awake or ask to stop/dismiss the alarm, call stop_alarm. If they ask to snooze, call snooze_alarm.`;

  const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(apiKey)}`;

  await new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    geminiLiveWs = ws;
    let settled = false;

    ws.onopen = () => {
      ws.send(JSON.stringify({
        setup: {
          model: 'models/gemini-2.0-flash-live-001',
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: (geminiVoice1El && geminiVoice1El.value) || 'Aoede'
                }
              }
            }
          },
          systemInstruction: { parts: [{ text: sysPrompt }] },
          tools: [{
            functionDeclarations: [
              {
                name: 'stop_alarm',
                description: 'Stop and dismiss the ringing alarm when the user says they are awake or asks to stop/dismiss.'
              },
              {
                name: 'snooze_alarm',
                description: 'Snooze the alarm for a number of minutes when the user asks to snooze.',
                parameters: {
                  type: 'OBJECT',
                  properties: { minutes: { type: 'INTEGER', description: 'Minutes to snooze' } }
                }
              }
            ]
          }]
        }
      }));
    };

    ws.onmessage = async (event) => {
      try {
        const text = typeof event.data === 'string' ? event.data : await event.data.text();
        const msg = JSON.parse(text);

        if (msg.setupComplete && !settled) {
          settled = true;
          if (livePill) livePill.textContent = '🎙️ Gemini Live Listening';
          overlayStatusEl.textContent = 'Gemini Live connected — speak anytime';

          // Kick off initial greeting
          ws.send(JSON.stringify({
            clientContent: {
              turns: [{ role: 'user', parts: [{ text: 'Good morning, wake me up!' }] }],
              turnComplete: true
            }
          }));

          // Start 16kHz mic streaming
          geminiLiveMicCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
          const micSource = geminiLiveMicCtx.createMediaStreamSource(geminiLiveStream);
          geminiLiveProcessor = geminiLiveMicCtx.createScriptProcessor(4096, 1, 1);
          geminiLiveProcessor.onaudioprocess = (e) => {
            if (!geminiLiveWs || geminiLiveWs.readyState !== WebSocket.OPEN || geminiLiveMuted || !alarmRinging) return;
            const input = e.inputBuffer.getChannelData(0);
            const pcm16 = new Int16Array(input.length);
            for (let i = 0; i < input.length; i++) {
              const s = Math.max(-1, Math.min(1, input[i]));
              pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
            }
            geminiLiveWs.send(JSON.stringify({
              realtimeInput: {
                mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: base64FromInt16(pcm16) }]
              }
            }));
          };
          micSource.connect(geminiLiveProcessor);
          geminiLiveProcessor.connect(geminiLiveMicCtx.destination);
          resolve();
        }

        if (msg.serverContent && msg.serverContent.modelTurn && Array.isArray(msg.serverContent.modelTurn.parts)) {
          for (const part of msg.serverContent.modelTurn.parts) {
            if (part.inlineData && part.inlineData.data) {
              playPcm24kBase64(part.inlineData.data);
            }
            if (part.text && overlayTranscriptEl) {
              const div = document.createElement('div');
              div.className = 'turn-bubble speaking';
              div.innerHTML = `<div class="turn-speaker">Gemini Live</div><div>${part.text}</div>`;
              overlayTranscriptEl.appendChild(div);
              overlayTranscriptEl.scrollTop = overlayTranscriptEl.scrollHeight;
            }
          }
        }

        if (msg.toolCall && Array.isArray(msg.toolCall.functionCalls)) {
          const responses = [];
          for (const fc of msg.toolCall.functionCalls) {
            if (fc.name === 'stop_alarm') {
              responses.push({ id: fc.id, name: fc.name, response: { result: 'Alarm stopped' } });
              setTimeout(() => attemptDismissAlarm(), 600);
            } else if (fc.name === 'snooze_alarm') {
              responses.push({ id: fc.id, name: fc.name, response: { result: 'Alarm snoozed' } });
              setTimeout(() => snoozeBtn && snoozeBtn.click(), 600);
            }
          }
          if (responses.length && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
          }
        }
      } catch (err) {
        console.warn('Gemini Live message parse error', err);
      }
    };

    ws.onerror = (err) => {
      if (!settled) {
        settled = true;
        stopGeminiLive();
        reject(new Error('Gemini Live connection failed'));
      }
    };

    ws.onclose = () => {
      if (!settled) {
        settled = true;
        stopGeminiLive();
        reject(new Error('Gemini Live closed before setup'));
      }
    };
  });
}
