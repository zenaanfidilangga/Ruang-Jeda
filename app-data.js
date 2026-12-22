/* =====================================================================
   RUANG JEDA ⚡ — PART 3/5: CORE DATA, ENGINE ANALISIS & API CLIENT
   File: app-data.js (Final Lengkap)
   ===================================================================== */
(function (global) {
  'use strict';

  // TEMPEL URL WEB APP APPS SCRIPT (/exec) ANDA DI SINI:
  const DEFAULT_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxE8aIvAmmUwEK5siwHN51rIZXqGYTQPbVKWtoWb1hDEZs-l0MSOh-pm8gqEnk5X-BI/exec';

  const STORAGE_KEY = 'ruang_jeda_nataru_v3';
  const SHEET_URL_KEY = 'ruang_jeda_sheet_url_v3';

  /* ---------- Master Data Sesi ---------- */
  const SESSIONS = [
    {
      id: 'bebas',
      title: 'Ruang Cerita Bebas',
      shortTitle: 'Cerita Bebas',
      ico: '💬',
      desc: 'Terbuka 24 jam kapan saja kamu pengen cerita atau sekadar cek suasana hati.',
      scheduled: false,
      unlockWib: null,
      dateLabel: 'Kapan saja (24 Jam)'
    },
    {
      id: 'sesi1',
      title: 'Sesi 1 • Lepas Penat',
      shortTitle: 'Sesi 1',
      ico: '🌅',
      desc: 'Menarik napas lega setelah semester selesai.',
      scheduled: true,
      unlockWib: '2026-12-21T00:00:00+07:00',
      dateLabel: 'Senin, 21 Des 2026'
    },
    {
      id: 'sesi2',
      title: 'Sesi 2 • Suasana Rumah',
      shortTitle: 'Sesi 2',
      ico: '🏡',
      desc: 'Melihat momen hangat atau yang menguras energi di rumah.',
      scheduled: true,
      unlockWib: '2026-12-25T00:00:00+07:00',
      dateLabel: 'Jumat, 25 Des 2026'
    },
    {
      id: 'sesi3',
      title: 'Sesi 3 • Cek Ritme Diri',
      shortTitle: 'Sesi 3',
      ico: '🎧',
      desc: 'Menjaga kebiasaan & ritme saat liburan mulai terasa berulang.',
      scheduled: true,
      unlockWib: '2026-12-29T00:00:00+07:00',
      dateLabel: 'Selasa, 29 Des 2026'
    },
    {
      id: 'sesi4',
      title: 'Sesi 4 • Siap Masuk Lagi',
      shortTitle: 'Sesi 4',
      ico: '🚀',
      desc: 'Membawa energi baik & harapan kecil menyambut tahun baru.',
      scheduled: true,
      unlockWib: '2027-01-02T00:00:00+07:00',
      dateLabel: 'Sabtu, 2 Jan 2027'
    }
  ];

  /* ---------- Stiker Emosi SVG Kawaii-Sporty ---------- */
  const EMOTIONS = [
    {
      id: 'senang',
      label: 'Senang / Lega',
      ico: '😄',
      tone: 'pos',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#FFE082" stroke="#262A3D" stroke-width="2.4"/><path d="M11 17C16 14 28 14 33 17" stroke="#16A37F" stroke-width="4" stroke-linecap="round"/><path d="M14.5 22C15.8 20 18.2 20 19.5 22" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><path d="M24.5 22C25.8 20 28.2 20 29.5 22" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><path d="M16 26.5C17.5 31.5 26.5 31.5 28 26.5Z" fill="#FF6B6B" stroke="#262A3D" stroke-width="2" stroke-linejoin="round"/><circle cx="12.5" cy="26" r="2" fill="#FF9E9E"/><circle cx="31.5" cy="26" r="2" fill="#FF9E9E"/></svg>`
    },
    {
      id: 'tenang',
      label: 'Tenang / Santai',
      ico: '😌',
      tone: 'pos',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#C8F7E5" stroke="#262A3D" stroke-width="2.4"/><path d="M14.5 22.5C16 24 18 24 19.5 22.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><path d="M24.5 22.5C26 24 28 24 29.5 22.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><path d="M18.5 28C20.5 30 23.5 30 25.5 28" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><circle cx="12.5" cy="26" r="2" fill="#86EFAC"/><circle cx="31.5" cy="26" r="2" fill="#86EFAC"/><path d="M32 9L34 12L37 13L34 14L32 17L30 14L27 13L30 12Z" fill="#5B6CFF"/></svg>`
    },
    {
      id: 'semangat',
      label: 'Semangat',
      ico: '🔥',
      tone: 'pos',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#FFD6A5" stroke="#262A3D" stroke-width="2.4"/><path d="M10 18C15 15 29 15 34 18" stroke="#FF6B6B" stroke-width="4.5" stroke-linecap="round"/><circle cx="17" cy="23" r="2.2" fill="#262A3D"/><circle cx="27" cy="23" r="2.2" fill="#262A3D"/><path d="M17.5 28C20 30.8 24 30.8 26.5 28" stroke="#262A3D" stroke-width="2.4" stroke-linecap="round"/><path d="M35 6L31.5 13H36L32.5 19" stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    {
      id: 'biasa',
      label: 'Biasa Saja',
      ico: '🙂',
      tone: 'neu',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#E9ECFF" stroke="#262A3D" stroke-width="2.4"/><circle cx="17" cy="22" r="2.1" fill="#262A3D"/><circle cx="27" cy="22" r="2.1" fill="#262A3D"/><path d="M18 28.5C20 29.8 24 29.8 26 28.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><circle cx="13" cy="26" r="1.8" fill="#C7D2FE"/><circle cx="31" cy="26" r="1.8" fill="#C7D2FE"/></svg>`
    },
    {
      id: 'capek',
      label: 'Capek / Mager',
      ico: '😴',
      tone: 'low',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#E2E8F0" stroke="#262A3D" stroke-width="2.4"/><path d="M14.5 23H19.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><path d="M24.5 23H29.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><ellipse cx="22" cy="29" rx="2.6" ry="2" fill="#94A3B8" stroke="#262A3D" stroke-width="1.8"/><path d="M31 9H36L31 14H36" stroke="#5B6CFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    {
      id: 'bosan',
      label: 'Bosan / Sepi',
      ico: '🫥',
      tone: 'low',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#EDE9FE" stroke="#262A3D" stroke-width="2.4"/><circle cx="17" cy="22.5" r="2" fill="#262A3D"/><circle cx="27" cy="22.5" r="2" fill="#262A3D"/><path d="M17.5 29H26.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><path d="M11 12C13 9 18 9 19.5 11.5C21.5 10.5 24 12 24 14H10.5C9.5 14 9.5 12.2 11 12Z" fill="#CBD5E1" stroke="#64748B" stroke-width="1.4"/></svg>`
    },
    {
      id: 'cemas',
      label: 'Cemas / Overthinking',
      ico: '😟',
      tone: 'distress',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#FEF3C7" stroke="#262A3D" stroke-width="2.4"/><path d="M14.5 19L19 17.5" stroke="#262A3D" stroke-width="2" stroke-linecap="round"/><path d="M29.5 19L25 17.5" stroke="#262A3D" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="23" r="2.1" fill="#262A3D"/><circle cx="27" cy="23" r="2.1" fill="#262A3D"/><path d="M17 29.5C18.5 27.5 20.2 30.5 22 28.8C23.8 27.2 25.5 30.5 27 28.8" stroke="#262A3D" stroke-width="2.1" stroke-linecap="round"/><path d="M33 14C34.8 16.5 34.8 18.8 33 18.8C31.2 18.8 31.2 16.5 33 14Z" fill="#60A5FA" stroke="#262A3D" stroke-width="1.4"/></svg>`
    },
    {
      id: 'sedih',
      label: 'Sedih / Kesal',
      ico: '😢',
      tone: 'distress',
      svg: `<svg viewBox="0 0 44 44" width="42" height="42" fill="none"><circle cx="22" cy="23" r="16" fill="#FFE4E6" stroke="#262A3D" stroke-width="2.4"/><circle cx="17" cy="22.5" r="2.1" fill="#262A3D"/><circle cx="27" cy="22.5" r="2.1" fill="#262A3D"/><path d="M17.5 30.2C19.5 27.5 24.5 27.5 26.5 30.2" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/><path d="M15 26.5C16.3 28.5 16.3 30.3 15 30.3C13.7 30.3 13.7 28.5 15 26.5Z" fill="#60A5FA"/></svg>`
    }
  ];

  const TRIGGERS = [
    '🏠 Suasana Rumah',
    '👫 Teman / Tongkrongan',
    '💘 Urusan Hati / Gebetan',
    '📱 Layar / Medsos',
    '😴 Jam Tidur & Istirahat',
    '🎮 Game / Hobi',
    '📚 Beban / Nilai Sekolah',
    '🧠 Pikiran Sendiri'
  ];

  const STARTER_CHIPS = [
    'Hari ini sebenarnya aku cuma pengen bilang...',
    'Hal yang bikin aku paling kepikiran belakangan ini adalah...',
    'Di rumah rasanya agak...',
    'Aku bangga sama diriku karena hari ini berhasil...',
    'Sebenarnya aku lagi butuh...'
  ];

  const FOLLOWUP_OPTIONS = [
    {
      id: 'read_only',
      title: '📖 Cukup Dibaca Saja',
      desc: 'Biar Pak/Bu Guru tahu kabarku, nggak perlu dibalas.'
    },
    {
      id: 'reply',
      title: '💌 Boleh Dibalas Singkat',
      desc: 'Balasannya nanti muncul rapi di kartu sesiku di sini.'
    },
    {
      id: 'japri',
      title: '💬 Mau Japri WhatsApp',
      desc: 'Aku pengen ngobrol langsung lewat WA dengan Pak/Bu Guru.'
    }
  ];

  const DEFAULT_SCHEDULED_PROMPTS = [
    { id: 'sesi1', title: 'Sesi 1 • Lepas Penat', text: 'Setelah melewati semester kemarin, hal apa yang paling ingin kamu istirahatkan dari pikiranmu minggu ini?' },
    { id: 'sesi2', title: 'Sesi 2 • Suasana Rumah', text: 'Di momen libur tengah pekan ini, momen apa yang membuatmu merasa paling nyaman — atau justru paling menguras energimu?' },
    { id: 'sesi3', title: 'Sesi 3 • Cek Ritme Diri', text: 'Saat liburan mulai terasa sepi atau berulang, kebiasaan apa yang paling sering kamu lakukan untuk mengisi waktu?' },
    { id: 'sesi4', title: 'Sesi 4 • Siap Masuk Lagi', text: 'Menjelang masuk sekolah lagi di awal tahun, satu hal baik apa tentang dirimu sendiri yang baru kamu sadari selama liburan ini?' }
  ];

  const DEFAULT_RANDOM_PROMPTS = [
    { id: 'p1', category: 'Mengenal Diri', text: 'Kalau suasana hatimu hari ini adalah sebuah lagu atau genre musik, lagu apa yang paling cocok?' },
    { id: 'p2', category: 'Mengenal Diri', text: 'Hal kecil apa hari ini yang diam-diam bikin kamu tersenyum atau sedikit lega?' },
    { id: 'p3', category: 'Mengenal Diri', text: 'Kalau hari ini digambarkan seperti cuaca, cuacanya cerah, mendung, gerimis, atau berangin? Kenapa?' },
    { id: 'p4', category: 'Energi & Kebiasaan', text: 'Aktivitas apa belakangan ini yang paling cepat bikin baterai energimu terisi lagi?' },
    { id: 'p5', category: 'Energi & Kebiasaan', text: 'Kebiasaan liburan apa yang menurutmu seru, tapi diam-diam bikin badanmu cepat capek?' },
    { id: 'p6', category: 'Energi & Kebiasaan', text: 'Kalau kamu punya tombol "Pause" buat menghentikan satu hal yang bikin ribet hari ini, apa yang mau kamu pause?' },
    { id: 'p7', category: 'Relasi & Lingkungan', text: 'Siapa orang di sekitarmu yang kehadirannya paling bikin kamu merasa jadi diri sendiri?' },
    { id: 'p8', category: 'Relasi & Lingkungan', text: 'Kapan terakhir kali kamu merasa benar-benar didengarkan tanpa langsung dihakimi?' },
    { id: 'p9', category: 'Relasi & Lingkungan', text: 'Di rumah atau saat main, hal apa yang paling kamu harap orang lain lebih mengerti tentang dirimu?' },
    { id: 'p10', category: 'Imajinasi & Harapan', text: 'Satu skill atau hobi ringan apa yang sebenarnya ingin kamu coba pelajari selama liburan ini?' },
    { id: 'p11', category: 'Imajinasi & Harapan', text: 'Kalau kamu boleh menitipkan satu pesan singkat buat dirimu sendiri di awal tahun depan, isinya apa?' },
    { id: 'p12', category: 'Imajinasi & Harapan', text: 'Satu pencapaian kecil apa (sekecil merapikan kamar atau tidur lebih awal) yang bikin kamu bangga hari ini?' }
  ];

  const RED_FLAG_KEYWORDS = [
    'bunuh diri', 'mengakhiri hidup', 'nyakitin diri', 'lukai diri', 'self harm', 'cut',
    'dipukul', 'kekerasan', 'dibully', 'diancam', 'putus asa', 'tidak berguna', 'gak kuat lagi', 'nggak kuat lagi'
  ];

  /* ---------- Data Demo Lokal (Jika URL Apps Script Belum Diisi) ---------- */
  function createDemoStore() {
    const now = Date.now();
    return {
      teachers: [
        { id: 'guru_ratna', nama: 'Bu Ratna', kelas: 'Kelas 8B', wa: '6281234567890', pin: '1234' },
        { id: 'guru_budi', nama: 'Pak Budi', kelas: 'Kelas 9A', wa: '6281298765432', pin: '5678' }
      ],
      students: [
        { id: 's_r1', guruId: 'guru_ratna', nama: 'Alya Putri', pin: '1111', pinStatus: 'default', pinAwalTampil: '1111' },
        { id: 's_r2', guruId: 'guru_ratna', nama: 'Bima Pratama', pin: '2222', pinStatus: 'default', pinAwalTampil: '2222' },
        { id: 's_r3', guruId: 'guru_ratna', nama: 'Citra Lestari', pin: '3333', pinStatus: 'default', pinAwalTampil: '3333' },
        { id: 's_b1', guruId: 'guru_budi', nama: 'Dimas Arya', pin: '4444', pinStatus: 'default', pinAwalTampil: '4444' },
        { id: 's_b2', guruId: 'guru_budi', nama: 'Eka Nabila', pin: '5555', pinStatus: 'default', pinAwalTampil: '5555' }
      ],
      reports: [
        {
          id: 'rep_demo_1',
          guruId: 'guru_ratna',
          studentId: 's_r1',
          studentName: 'Alya Putri',
          sessionId: 'bebas',
          timestamp: new Date(now - 3600 * 1000 * 5).toISOString(),
          energy: 80,
          emotions: ['Senang / Lega', 'Tenang / Santai'],
          triggers: ['🏠 Suasana Rumah', '🎮 Game / Hobi'],
          promptText: DEFAULT_RANDOM_PROMPTS[1].text,
          promptAnswer: 'Bisa bangun agak siang terus bikin mi bareng adik sambil nonton kartun.',
          story: 'Lumayan lega habis UAS kemarin, sekarang lagi pengen rajin gambar lagi.',
          followup: 'reply',
          teacherReply: 'Ikut senang bacanya, Alya! Nikmati waktu gambarnya ya, itu cara keren buat isi ulang energi ✨',
          teacherReplyAt: new Date(now - 3600 * 1000 * 2).toISOString()
        },
        {
          id: 'rep_demo_2',
          guruId: 'guru_ratna',
          studentId: 's_r2',
          studentName: 'Bima Pratama',
          sessionId: 'bebas',
          timestamp: new Date(now - 3600 * 1000 * 26).toISOString(),
          energy: 60,
          emotions: ['Biasa Saja'],
          triggers: ['🎮 Game / Hobi'],
          promptText: DEFAULT_RANDOM_PROMPTS[0].text,
          promptAnswer: 'Lagu santai lo-fi sore hari.',
          story: '',
          followup: 'read_only',
          teacherReply: '',
          teacherReplyAt: ''
        },
        {
          id: 'rep_demo_3',
          guruId: 'guru_ratna',
          studentId: 's_r2',
          studentName: 'Bima Pratama',
          sessionId: 'sesi1',
          timestamp: new Date(now - 3600 * 1000 * 3).toISOString(),
          energy: 25,
          emotions: ['Cemas / Overthinking', 'Capek / Mager'],
          triggers: ['🏠 Suasana Rumah', '😴 Jam Tidur & Istirahat'],
          promptText: DEFAULT_SCHEDULED_PROMPTS[0].text,
          promptAnswer: 'Pengen istirahat dari omongan soal nilai rapor kemarin.',
          story: 'Di rumah lagi sering dibandingin sama kakak soal nilai rapor, jadinya susah tidur.',
          followup: 'japri',
          teacherReply: '',
          teacherReplyAt: ''
        }
      ],
      scheduledPrompts: JSON.parse(JSON.stringify(DEFAULT_SCHEDULED_PROMPTS)),
      randomPrompts: JSON.parse(JSON.stringify(DEFAULT_RANDOM_PROMPTS))
    };
  }

  /* ---------- State Global (Memori Guru & Siswa Terisolasi Penuh) ---------- */
  const appState = {
    teachers: [],
    students: [],
    teacherReports: [],
    studentReports: [],
    classCounts: {},
    scheduledPrompts: JSON.parse(JSON.stringify(DEFAULT_SCHEDULED_PROMPTS)),
    randomPrompts: JSON.parse(JSON.stringify(DEFAULT_RANDOM_PROMPTS)),
    ui: {
      currentStep: 1,
      activeGuruId: '',
      activeStudentId: '',
      lockedGuruFromUrl: false,
      studentAuth: {
        verified: false,
        studentId: '',
        guruId: '',
        token: '',
        pinStatus: 'default'
      },
      loggedInGuruId: '',
      teacherToken: '',
      isPreviewMode: false,
      anonMode: false,
      activeTab: 'overview',
      lastSavedReport: null,
      draft: {
        sessionId: '',
        energy: 65,
        emotions: [],
        triggers: [],
        promptText: '',
        promptCategory: '',
        promptAnswer: '',
        story: '',
        followup: 'read_only'
      },
      notifications: {
        soundEnabled: true,
        teacher: { items: [], knownReportIds: [] },
        student: { items: [], knownReportIds: [], knownReplies: {} }
      }
    }
  };

  /* ---------- Konfigurasi URL & Mode Online/Lokal ---------- */
  function getSheetUrl() {
    const saved = (localStorage.getItem(SHEET_URL_KEY) || '').trim();
    return saved || DEFAULT_SHEET_URL.trim();
  }

  function setSheetUrl(url) {
    const clean = String(url || '').trim();
    if (clean) localStorage.setItem(SHEET_URL_KEY, clean);
    else localStorage.removeItem(SHEET_URL_KEY);
  }

  function isOnlineMode() {
    return /^https:\/\/script\.google\.com\/macros\/s\//.test(getSheetUrl());
  }

  function loadLocalDemo() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.teachers)) return parsed;
      }
    } catch (e) {}
    const demo = createDemoStore();
    saveLocalDemo(demo);
    return demo;
  }

  function saveLocalDemo(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  function syncLocalCounts(store) {
    const map = {};
    (store.reports || []).forEach(r => {
      if (!map[r.guruId]) map[r.guruId] = new Set();
      map[r.guruId].add(r.studentId);
    });
    const out = {};
    Object.keys(map).forEach(k => { out[k] = map[k].size; });
    return out;
  }

  /* ---------- Helper HTTP ke Google Apps Script ---------- */
  async function apiGet(params) {
    const url = getSheetUrl();
    const qs = new URLSearchParams(params || {}).toString();
    const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}${qs}`, {
      method: 'GET',
      redirect: 'follow'
    });
    const txt = await res.text();
    return JSON.parse(txt);
  }

  async function apiPost(action, body) {
    const url = getSheetUrl();
    const payload = Object.assign({ action }, body || {});
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });
    const txt = await res.text();
    return JSON.parse(txt);
  }

  /* ---------- Muat Direktori Publik ---------- */
  async function loadPublicDirectory() {
    if (isOnlineMode()) {
      try {
        const json = await apiGet({ action: 'getPublicDirectory' });
        if (json && json.ok) {
          appState.teachers = json.teachers || [];
          appState.students = json.students || [];
          appState.classCounts = json.classCounts || {};
          if (json.scheduledPrompts && json.scheduledPrompts.length) {
            appState.scheduledPrompts = json.scheduledPrompts;
          }
          if (json.randomPrompts && json.randomPrompts.length) {
            appState.randomPrompts = json.randomPrompts;
          }
          return { ok: true, online: true };
        }
        return { ok: false, online: true, message: (json && json.message) || 'Gagal memuat server.' };
      } catch (err) {
        return { ok: false, online: true, message: 'Tidak bisa terhubung ke Apps Script. Pastikan URL /exec & akses Anyone sudah benar.' };
      }
    }

    const demo = loadLocalDemo();
    appState.teachers = demo.teachers.map(t => ({ id: t.id, nama: t.nama, kelas: t.kelas, wa: t.wa }));
    appState.students = demo.students.map(s => ({ id: s.id, guruId: s.guruId, nama: s.nama }));
    appState.classCounts = syncLocalCounts(demo);
    appState.scheduledPrompts = demo.scheduledPrompts || DEFAULT_SCHEDULED_PROMPTS;
    appState.randomPrompts = demo.randomPrompts || DEFAULT_RANDOM_PROMPTS;
    return { ok: true, online: false };
  }

  /* ---------- Helper Waktu WIB & Jadwal ---------- */
  function getWibClockText() {
    try {
      const fmt = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      return `🕒 ${fmt} WIB`;
    } catch (e) {
      return '🕒 WIB';
    }
  }

  function formatShortDateTime(iso) {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date(iso));
    } catch (e) {
      return String(iso).slice(0, 16);
    }
  }

  function isSessionUnlocked(session) {
    if (!session || !session.scheduled || !session.unlockWib) return true;
    return Date.now() >= new Date(session.unlockWib).getTime();
  }

  function getSessionCountdown(session) {
    if (!session || !session.unlockWib) return '';
    const diff = new Date(session.unlockWib).getTime() - Date.now();
    if (diff <= 0) return 'Terbuka sekarang!';
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    if (days > 0) return `Buka ${days} hari ${hrs} jam lagi`;
    return `Buka ${hrs} jam ${mins} menit lagi`;
  }

  /* ---------- Helper Getter ---------- */
  function getSessionById(id) {
    return SESSIONS.find(s => s.id === id) || SESSIONS[0];
  }

  function getTeacherById(id) {
    return appState.teachers.find(t => t.id === id) || null;
  }

  function getStudentById(id) {
    return appState.students.find(s => s.id === id) || null;
  }

  function getStudentsByGuru(guruId) {
    return appState.students.filter(s => s.guruId === guruId);
  }

  function getReportsByGuru(guruId) {
    return appState.teacherReports
      .filter(r => r.guruId === guruId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function getStudentReports(guruId, studentId) {
    return appState.studentReports
      .filter(r => r.guruId === guruId && r.studentId === studentId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function getStudentSessionReports(guruId, studentId, sessionId) {
    return getStudentReports(guruId, studentId).filter(r => r.sessionId === sessionId);
  }

  function getPromptForSession(sessionId, excludeText) {
    if (sessionId !== 'bebas') {
      const found = appState.scheduledPrompts.find(p => p.id === sessionId)
        || DEFAULT_SCHEDULED_PROMPTS.find(p => p.id === sessionId);
      return {
        category: found ? found.title : 'Refleksi Terjadwal',
        text: found ? found.text : 'Apa satu hal yang paling kamu rasakan hari ini?'
      };
    }
    const pool = appState.randomPrompts.length ? appState.randomPrompts : DEFAULT_RANDOM_PROMPTS;
    const candidates = pool.filter(p => p.text !== excludeText);
    const list = candidates.length ? candidates : pool;
    const pick = list[Math.floor(Math.random() * list.length)];
    return { category: pick.category || 'Acak', text: pick.text };
  }

  function normalizeWaNumber(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    else if (digits.startsWith('8')) digits = '62' + digits;
    return digits;
  }

  function generateRandomPin() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function buildClassLink(guruId) {
    const base = global.location.href.split('?')[0].split('#')[0];
    return `${base}?guruId=${encodeURIComponent(guruId)}`;
  }

  /* ---------- Lencana Pribadi Siswa ---------- */
  function computeStudentBadges(reports) {
    const total = reports.length;
    const scheduledDone = new Set(reports.filter(r => r.sessionId !== 'bebas').map(r => r.sessionId)).size;
    const bebasCount = reports.filter(r => r.sessionId === 'bebas').length;
    return [
      { id: 'b1', label: '👟 Langkah Pertama', unlocked: total >= 1 },
      { id: 'b2', label: '💬 Pencerita Jujur', unlocked: bebasCount >= 1 },
      { id: 'b3', label: '⚡ Penjaga Stamina', unlocked: scheduledDone >= 2 },
      { id: 'b4', label: '🏆 Finisher Nataru', unlocked: scheduledDone >= 4 }
    ];
  }

  /* ---------- Mesin Analisis Psikologis, Tren Energi & Draf WA ---------- */
  function analyzeReport(report, studentHistory, teacher) {
    const energy = Number(report.energy || 0);
    const emoText = (report.emotions || []).join(' ').toLowerCase();
    const combinedText = `${report.promptAnswer || ''} ${report.story || ''}`.toLowerCase();

    const hasRedKeyword = RED_FLAG_KEYWORDS.some(k => combinedText.includes(k));
    const hasDistressEmo = /cemas|overthinking|sedih|kesal/.test(emoText);
    const hasLowEmo = /capek|mager|bosan|sepi/.test(emoText);

    const sorted = (studentHistory || []).slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const idx = sorted.findIndex(x => x.id === report.id);
    const prev = idx >= 0 && sorted[idx + 1] ? sorted[idx + 1] : null;
    const energyDelta = prev ? energy - Number(prev.energy || 0) : null;

    let trendLabel = 'Catatan pertama';
    if (energyDelta !== null) {
      if (energyDelta <= -20) trendLabel = `📉 Turun ${Math.abs(energyDelta)}% dari sesi sebelumnya`;
      else if (energyDelta >= 20) trendLabel = `📈 Naik +${energyDelta}% dari sesi sebelumnya`;
      else if (energyDelta < 0) trendLabel = `↘️ Turun ringan ${Math.abs(energyDelta)}%`;
      else if (energyDelta > 0) trendLabel = `↗️ Naik ringan +${energyDelta}%`;
      else trendLabel = '➡️ Stabil dari sesi sebelumnya';
    }

    let risk = 'green';
    let riskLabel = 'Stabil & Positif';
    const reasons = [];

    if (hasRedKeyword) {
      risk = 'red';
      riskLabel = 'Prioritas Tinggi (Sinyal Krisis)';
      reasons.push('Terdeteksi kata kunci yang mengarah pada tekanan berat atau keselamatan diri. Disarankan segera kontak personal & koordinasi orang tua secara bijak.');
    } else if (energy <= 30 || (energy <= 40 && hasDistressEmo) || report.followup === 'japri') {
      risk = 'red';
      riskLabel = report.followup === 'japri' ? 'Prioritas (Minta Japri WA)' : 'Perlu Perhatian Hangat';
      if (energy <= 30) reasons.push(`Energi sangat rendah (${energy}%).`);
      if (hasDistressEmo) reasons.push('Mengalami emosi cemas/sedih/kesal.');
      if (report.followup === 'japri') reasons.push('Siswa secara sadar memilih jalur ngobrol lewat WhatsApp.');
    } else if (energy <= 55 || hasDistressEmo || hasLowEmo || (energyDelta !== null && energyDelta <= -25)) {
      risk = 'yellow';
      riskLabel = 'Pantau Ringan';
      if (energy <= 55) reasons.push(`Energi di level sedang-rendah (${energy}%).`);
      if (hasDistressEmo || hasLowEmo) reasons.push('Ada kelelahan, rasa sepi, atau pikiran yang mengganggu.');
      if (energyDelta !== null && energyDelta <= -25) reasons.push(`Energi turun signifikan (${energyDelta}%) dibanding catatan sebelumnya.`);
    } else {
      reasons.push(`Energi terjaga baik (${energy}%) dengan emosi cenderung positif/adaptif.`);
    }

    const firstName = String(report.studentName || 'Kamu').split(' ')[0];
    const guruName = teacher ? teacher.nama : 'Guru';

    const draftReplies = risk === 'red'
      ? [
          `Halo ${firstName}, terima kasih banyak ya sudah mau jujur cerita ke ${guruName} di Ruang Jeda. Wajar banget merasa berat saat situasinya lagi nggak mudah. Kamu nggak sendirian—kalau kamu nyaman ngobrol santai sebentar, ${guruName} siap mendengarkan ya 🤍`,
          `Hai ${firstName}, ${guruName} sudah membaca catatanmu dengan saksama. Hebat banget kamu mau mengenali perasaanmu hari ini. Pelan-pelan dulu ya, nggak perlu memaksakan diri.`
        ]
      : risk === 'yellow'
      ? [
          `Makasih sudah mampir ke Ruang Jeda, ${firstName}! Kalau baterai lagi setengah penuh begitu, coba kasih jeda ringan buat satu hal kecil yang kamu suka hari ini ya ⚡`,
          `Halo ${firstName}, catatanmu sudah ${guruName} baca. Keren kamu sudah peka sama ritme energimu sendiri—semoga istirahatmu makin nyenyak ya!`
        ]
      : [
          `Ikut senang bacanya, ${firstName}! Energi positifmu kerasa banget—simpan baik-baik momen kecil yang bikin kamu lega ini ya ✨`,
          `Mantap ${firstName}! Terima kasih sudah berbagi cerita hangat hari ini. Selamat menikmati sisa liburanmu dengan nyaman 🙌`
        ];

    return {
      risk,
      riskLabel,
      reasons,
      energyDelta,
      trendLabel,
      hasRedKeyword,
      draftReplies
    };
  }

  function buildAnalysisWaMessage(report, teacher, customText) {
    const guruName = teacher ? teacher.nama : 'Guru';
    const firstName = String(report.studentName || 'Kamu').split(' ')[0];
    const sess = getSessionById(report.sessionId);
    const body = String(customText || '').trim();
    if (body) {
      return `Halo ${firstName} 👋\nIni ${guruName} menanggapi catatanmu di Ruang Jeda (${sess.title}):\n\n${body}`;
    }
    return `Halo ${firstName} 👋\n${guruName} sudah membaca catatanmu di Ruang Jeda (${sess.title}). Terima kasih sudah mau berbagi kabar ya. Kalau lagi ingin ngobrol santai sebentar, ${guruName} siap mendengarkan 🤍`;
  }

  function buildUnreportedWaMessage(studentName, teacher, sessionTitle) {
    const firstName = String(studentName || 'Kamu').split(' ')[0];
    const guruName = teacher ? teacher.nama : 'Guru';
    const link = teacher ? buildClassLink(teacher.id) : global.location.href.split('?')[0];
    const sesiPart = sessionTitle ? ` (${sessionTitle})` : '';
    return `Halo ${firstName} 👋 Semoga liburannya menyenangkan ya!\nKalau lagi senggang 2 menit, yuk mampir sebentar ke Ruang Jeda ⚡${sesiPart} buat cek kabar dirimu:\n${link}\n\nSantai aja, bukan tugas kok ✨ — ${guruName}`;
  }

  function buildStudentMirror(report) {
    const e = Number(report.energy || 0);
    const emo = (report.emotions || []).join(' & ') || 'campur aduk';
    let headline = 'Terima kasih sudah meluangkan waktu untuk dirimu sendiri ✨';
    let validation = '';

    if (e <= 30) {
      headline = 'Peluk jauh buat kamu yang lagi lowbat 🔋';
      validation = `Wajar banget merasa ${emo.toLowerCase()} saat bateraimu di angka ${e}%. Kamu nggak harus selalu kuat atau produktif setiap hari—hari ini cukup bernapas pelan dan istirahat ya.`;
    } else if (e <= 60) {
      headline = 'Kamu sudah hebat mau berhenti sejenak 🌤️';
      validation = `Di energi ${e}% dengan rasa ${emo.toLowerCase()}, mengenali batas diri sendiri itu sudah jadi skill keren. Isi ulang pelan-pelan lewat satu hal ringan yang bikin nyaman.`;
    } else {
      headline = 'Mantap! Baterai energimu lagi oke banget ⚡';
      validation = `Senang melihat energimu di ${e}% dan merasa ${emo.toLowerCase()}. Ingat-ingat hal kecil yang membuatmu merasa nyaman hari ini sebagai bekal kalau suatu saat lagi capek.`;
    }

    return { headline, validation };
  }

  /* ---------- Aksi Siswa (Online & Demo Lokal) ---------- */
  async function studentLogin(guruId, studentId, pin) {
    if (isOnlineMode()) {
      const json = await apiPost('studentLogin', { guruId, studentId, pin });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'PIN belum cocok.' };
      appState.ui.studentAuth = {
        verified: true,
        studentId,
        guruId,
        token: json.token,
        pinStatus: json.pinStatus || 'default'
      };
      appState.studentReports = json.reports || [];
      return { ok: true, pinStatus: json.pinStatus || 'default' };
    }

    const demo = loadLocalDemo();
    const st = demo.students.find(s => s.id === studentId && s.guruId === guruId);
    if (!st) return { ok: false, message: 'Siswa tidak ditemukan.' };
    if (String(st.pin) !== String(pin).trim()) return { ok: false, message: 'PIN belum cocok. (Demo: 1111 / 2222 / 3333)' };

    appState.ui.studentAuth = {
      verified: true,
      studentId,
      guruId,
      token: 'local_student_tok',
      pinStatus: st.pinStatus || 'default'
    };
    appState.studentReports = demo.reports.filter(r => r.guruId === guruId && r.studentId === studentId);
    return { ok: true, pinStatus: st.pinStatus || 'default' };
  }

  function logoutStudentPin() {
    appState.ui.studentAuth = { verified: false, studentId: '', guruId: '', token: '', pinStatus: 'default' };
    appState.studentReports = [];
    appState.ui.notifications.student = { items: [], knownReportIds: [], knownReplies: {} };
  }

  async function changeStudentPin(oldPin, newPin) {
    const auth = appState.ui.studentAuth;
    if (!auth.verified) return { ok: false, message: 'Belum login PIN.' };

    if (isOnlineMode()) {
      const json = await apiPost('changeStudentPin', {
        token: auth.token,
        studentId: auth.studentId,
        oldPin,
        newPin
      });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal mengganti PIN.' };
      auth.pinStatus = 'pribadi';
      return { ok: true };
    }

    const demo = loadLocalDemo();
    const st = demo.students.find(s => s.id === auth.studentId && s.guruId === auth.guruId);
    if (!st || String(st.pin) !== String(oldPin).trim()) {
      return { ok: false, message: 'PIN saat ini tidak sesuai.' };
    }
    st.pin = String(newPin).trim();
    st.pinStatus = 'pribadi';
    st.pinAwalTampil = '';
    saveLocalDemo(demo);
    auth.pinStatus = 'pribadi';
    return { ok: true };
  }

  async function submitStudentReport(payload) {
    const auth = appState.ui.studentAuth;
    if (!auth.verified) return { ok: false, message: 'Silakan masukkan PIN dulu.' };

    let saved = null;
    if (isOnlineMode()) {
      const json = await apiPost('submitReport', { token: auth.token, payload });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal menyimpan refleksi.' };
      saved = json.report;
      appState.classCounts[payload.guruId] = Math.max(1, appState.classCounts[payload.guruId] || 0);
    } else {
      const demo = loadLocalDemo();
      if (payload.sessionId !== 'bebas') {
        const dup = demo.reports.some(r => r.guruId === payload.guruId && r.studentId === payload.studentId && r.sessionId === payload.sessionId);
        if (dup) return { ok: false, message: 'Sesi terjadwal ini sudah pernah diisi.' };
      }
      saved = Object.assign({
        id: 'rep_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        timestamp: new Date().toISOString(),
        teacherReply: '',
        teacherReplyAt: ''
      }, payload);
      demo.reports.unshift(saved);
      saveLocalDemo(demo);
      appState.classCounts = syncLocalCounts(demo);
    }

    appState.studentReports.unshift(saved);
    if (appState.ui.loggedInGuruId === saved.guruId) {
      appState.teacherReports.unshift(saved);
    }
    appState.ui.lastSavedReport = saved;
    return { ok: true, report: saved };
  }

  async function updateReportFollowup(reportId, followup) {
    const auth = appState.ui.studentAuth;
    if (isOnlineMode()) {
      const json = await apiPost('updateFollowup', { token: auth.token, reportId, followup });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal memperbarui pilihan.' };
    } else {
      const demo = loadLocalDemo();
      const target = demo.reports.find(r => r.id === reportId);
      if (target) {
        target.followup = followup;
        saveLocalDemo(demo);
      }
    }
    [appState.studentReports, appState.teacherReports].forEach(arr => {
      const hit = arr.find(r => r.id === reportId);
      if (hit) hit.followup = followup;
    });
    if (appState.ui.lastSavedReport && appState.ui.lastSavedReport.id === reportId) {
      appState.ui.lastSavedReport.followup = followup;
    }
    return { ok: true };
  }

  /* ---------- Aksi Pak / Bu Guru (Online & Demo Lokal) ---------- */
  async function teacherLogin(guruId, pin) {
    if (isOnlineMode()) {
      const json = await apiPost('teacherLogin', { guruId, pin });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'PIN guru tidak sesuai.' };
      appState.ui.loggedInGuruId = guruId;
      appState.ui.teacherToken = json.token;
      appState.ui.isPreviewMode = false;
      const others = appState.students.filter(s => s.guruId !== guruId);
      appState.students = others.concat(json.students || []);
      appState.teacherReports = json.reports || [];
      return { ok: true };
    }

    const demo = loadLocalDemo();
    const g = demo.teachers.find(t => t.id === guruId);
    if (!g || String(g.pin) !== String(pin).trim()) {
      return { ok: false, message: 'PIN tidak sesuai. (Demo Bu Ratna: 1234, Pak Budi: 5678)' };
    }
    appState.ui.loggedInGuruId = guruId;
    appState.ui.teacherToken = 'local_teacher_tok';
    appState.ui.isPreviewMode = false;
    const others = appState.students.filter(s => s.guruId !== guruId);
    const myStudents = demo.students
      .filter(s => s.guruId === guruId)
      .map(s => ({
        id: s.id,
        guruId: s.guruId,
        nama: s.nama,
        pinStatus: s.pinStatus || 'default',
        pinAwalTampil: s.pinStatus === 'pribadi' ? '' : (s.pinAwalTampil || s.pin)
      }));
    appState.students = others.concat(myStudents);
    appState.teacherReports = demo.reports.filter(r => r.guruId === guruId);
    return { ok: true };
  }

  function logoutTeacher() {
    appState.ui.loggedInGuruId = '';
    appState.ui.teacherToken = '';
    appState.ui.isPreviewMode = false;
    appState.teacherReports = [];
    appState.ui.notifications.teacher = { items: [], knownReportIds: [] };
  }

  async function refreshTeacherData() {
    const guruId = appState.ui.loggedInGuruId;
    if (!guruId) return { ok: false, message: 'Belum login.' };

    if (isOnlineMode()) {
      const json = await apiPost('pollUpdates', { token: appState.ui.teacherToken, includeStudents: true });
      if (!json || !json.ok) {
        return { ok: false, expired: Boolean(json && json.expired), message: (json && json.message) || 'Gagal menyegarkan data.' };
      }
      if (Array.isArray(json.reports)) appState.teacherReports = json.reports;
      if (Array.isArray(json.students)) {
        const others = appState.students.filter(s => s.guruId !== guruId);
        appState.students = others.concat(json.students);
      }
      return { ok: true };
    }

    const demo = loadLocalDemo();
    appState.teacherReports = demo.reports.filter(r => r.guruId === guruId);
    const others = appState.students.filter(s => s.guruId !== guruId);
    const myStudents = demo.students
      .filter(s => s.guruId === guruId)
      .map(s => ({
        id: s.id,
        guruId: s.guruId,
        nama: s.nama,
        pinStatus: s.pinStatus || 'default',
        pinAwalTampil: s.pinStatus === 'pribadi' ? '' : (s.pinAwalTampil || s.pin)
      }));
    appState.students = others.concat(myStudents);
    return { ok: true };
  }

  function parseStudentLines(rawText, guruId) {
    return String(rawText || '')
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean)
      .map((line, i) => {
        const parts = line.split('|').map(p => p.trim());
        const nama = parts[0];
        const customPin = parts[1] && /^\d{4,6}$/.test(parts[1]) ? parts[1] : generateRandomPin();
        return {
          id: 's_' + Date.now().toString(36) + '_' + i + '_' + Math.floor(Math.random() * 99),
          guruId,
          nama,
          pin: customPin,
          pinStatus: 'default',
          pinAwalTampil: customPin
        };
      })
      .filter(x => x.nama);
  }

  async function registerTeacher({ nama, kelas, wa, pin, siswaRaw }) {
    const slug = nama.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'guru';
    const guruId = 'guru_' + slug + '_' + Date.now().toString(36).slice(-4);
    const cleanWa = normalizeWaNumber(wa);
    const teacherObj = { id: guruId, nama: nama.trim(), kelas: kelas.trim(), wa: cleanWa, pin: String(pin).trim() };
    const newStudents = parseStudentLines(siswaRaw, guruId);

    if (isOnlineMode()) {
      const json = await apiPost('registerTeacher', { teacher: teacherObj, students: newStudents });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal mendaftar guru.' };
      appState.teachers.push({ id: teacherObj.id, nama: teacherObj.nama, kelas: teacherObj.kelas, wa: teacherObj.wa });
      appState.students = appState.students.concat(newStudents);
      appState.teacherReports = [];
      appState.ui.loggedInGuruId = guruId;
      appState.ui.teacherToken = json.token;
      appState.ui.isPreviewMode = false;
      return { ok: true, guruId };
    }

    const demo = loadLocalDemo();
    demo.teachers.push(teacherObj);
    demo.students = demo.students.concat(newStudents);
    saveLocalDemo(demo);
    appState.teachers.push({ id: teacherObj.id, nama: teacherObj.nama, kelas: teacherObj.kelas, wa: teacherObj.wa });
    appState.students = appState.students.concat(newStudents);
    appState.teacherReports = [];
    appState.ui.loggedInGuruId = guruId;
    appState.ui.teacherToken = 'local_teacher_tok';
    appState.ui.isPreviewMode = false;
    return { ok: true, guruId };
  }

  async function updateTeacherProfile(guruId, { kelas, wa }) {
    const cleanKelas = String(kelas || '').trim();
    const cleanWa = normalizeWaNumber(wa);
    if (!cleanKelas) return { ok: false, message: 'Nama kelas tidak boleh kosong.' };

    if (isOnlineMode()) {
      const json = await apiPost('updateTeacherProfile', {
        token: appState.ui.teacherToken,
        guruId,
        kelas: cleanKelas,
        wa: cleanWa
      });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal memperbarui profil.' };
    } else {
      const demo = loadLocalDemo();
      const t = demo.teachers.find(x => x.id === guruId);
      if (t) {
        t.kelas = cleanKelas;
        t.wa = cleanWa;
        saveLocalDemo(demo);
      }
    }
    const localT = getTeacherById(guruId);
    if (localT) {
      localT.kelas = cleanKelas;
      localT.wa = cleanWa;
    }
    return { ok: true };
  }

  async function addStudentsForTeacher(guruId, siswaRaw) {
    const list = parseStudentLines(siswaRaw, guruId);
    if (!list.length) return { ok: false, message: 'Masukkan minimal 1 nama murid.' };

    if (isOnlineMode()) {
      const json = await apiPost('addStudents', {
        token: appState.ui.teacherToken,
        guruId,
        students: list
      });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal menambahkan murid.' };
    } else {
      const demo = loadLocalDemo();
      demo.students = demo.students.concat(list);
      saveLocalDemo(demo);
    }
    appState.students = appState.students.concat(list);
    return { ok: true, added: list.length };
  }

  async function deleteStudentByTeacher(guruId, studentId) {
    if (isOnlineMode()) {
      const json = await apiPost('deleteStudent', {
        token: appState.ui.teacherToken,
        guruId,
        studentId
      });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal menghapus murid.' };
    } else {
      const demo = loadLocalDemo();
      demo.students = demo.students.filter(s => !(s.id === studentId && s.guruId === guruId));
      saveLocalDemo(demo);
    }
    appState.students = appState.students.filter(s => !(s.id === studentId && s.guruId === guruId));
    return { ok: true };
  }

  async function resetStudentPinByTeacher(guruId, studentId) {
    const newPin = generateRandomPin();
    if (isOnlineMode()) {
      const json = await apiPost('resetStudentPin', {
        token: appState.ui.teacherToken,
        guruId,
        studentId,
        newPin
      });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal mereset PIN.' };
    } else {
      const demo = loadLocalDemo();
      const st = demo.students.find(s => s.id === studentId && s.guruId === guruId);
      if (st) {
        st.pin = newPin;
        st.pinStatus = 'default';
        st.pinAwalTampil = newPin;
        saveLocalDemo(demo);
      }
    }
    const localSt = appState.students.find(s => s.id === studentId && s.guruId === guruId);
    if (localSt) {
      localSt.pinStatus = 'default';
      localSt.pinAwalTampil = newPin;
    }
    return { ok: true, newPin };
  }

  async function saveTeacherReply(reportId, replyText) {
    const replyAt = new Date().toISOString();
    if (isOnlineMode()) {
      const json = await apiPost('saveReply', {
        token: appState.ui.teacherToken,
        reportId,
        replyText,
        replyAt
      });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal menyimpan balasan.' };
    } else {
      const demo = loadLocalDemo();
      const rep = demo.reports.find(r => r.id === reportId);
      if (rep) {
        rep.teacherReply = replyText;
        rep.teacherReplyAt = replyAt;
        saveLocalDemo(demo);
      }
    }
    [appState.teacherReports, appState.studentReports].forEach(arr => {
      const target = arr.find(r => r.id === reportId);
      if (target) {
        target.teacherReply = replyText;
        target.teacherReplyAt = replyAt;
      }
    });
    return { ok: true };
  }

  async function savePromptsBank(scheduledPrompts, randomPrompts) {
    if (isOnlineMode()) {
      const json = await apiPost('savePrompts', {
        token: appState.ui.teacherToken,
        scheduledPrompts,
        randomPrompts
      });
      if (!json || !json.ok) return { ok: false, message: (json && json.message) || 'Gagal menyimpan bank pertanyaan.' };
    } else {
      const demo = loadLocalDemo();
      demo.scheduledPrompts = scheduledPrompts;
      demo.randomPrompts = randomPrompts;
      saveLocalDemo(demo);
    }
    appState.scheduledPrompts = scheduledPrompts;
    appState.randomPrompts = randomPrompts;
    return { ok: true };
  }

  /* ---------- Kalender Alarm (.ics) & Ekspor CSV ---------- */
  function buildIcsContent(sessionsList, appLink) {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ruang Jeda Nataru//ID'
    ];
    sessionsList.forEach(s => {
      if (!s.unlockWib) return;
      const datePart = s.unlockWib.slice(0, 10).replace(/-/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${s.id}-ruangjeda@nataru`,
        `DTSTART:${datePart}T103000Z`,
        `DTEND:${datePart}T104500Z`,
        `SUMMARY:Ruang Jeda ⚡ - ${s.title}`,
        `DESCRIPTION:Pit Stop 2 menit cek kabar diri. Buka: ${appLink}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function exportTeacherCsv(guruId) {
    const reports = getReportsByGuru(guruId);
    const headers = ['Waktu', 'Nama Siswa', 'Sesi', 'Energi (%)', 'Emosi', 'Pemicu', 'Jawaban Refleksi', 'Cerita', 'Tindak Lanjut', 'Balasan Guru'];
    const escCsv = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const rows = reports.map(r => [
      formatShortDateTime(r.timestamp),
      r.studentName,
      getSessionById(r.sessionId).title,
      r.energy,
      (r.emotions || []).join('; '),
      (r.triggers || []).join('; '),
      r.promptAnswer,
      r.story,
      r.followup,
      r.teacherReply
    ].map(escCsv).join(','));
    return [headers.map(escCsv).join(',')].concat(rows).join('\n');
  }

  /* ---------- Sistem Riwayat Aktivitas & Polling Real-Time ---------- */
  function getActiveNotificationRole() {
    return (appState.ui.loggedInGuruId && !appState.ui.isPreviewMode) ? 'teacher' : 'student';
  }

  function getNotificationBucket(role) {
    const r = role || getActiveNotificationRole();
    return appState.ui.notifications[r];
  }

  function seedNotificationSnapshot(role) {
    const bucket = getNotificationBucket(role);
    bucket.items = [];
    const list = role === 'teacher'
      ? getReportsByGuru(appState.ui.loggedInGuruId)
      : getStudentReports(appState.ui.activeGuruId, appState.ui.activeStudentId);

    bucket.knownReportIds = list.map(r => r.id);
    if (role === 'student') {
      bucket.knownReplies = {};
      list.forEach(r => { bucket.knownReplies[r.id] = String(r.teacherReply || ''); });
    }

    list.slice(0, 8).forEach(r => {
      const sess = getSessionById(r.sessionId);
      if (role === 'teacher') {
        const guru = getTeacherById(appState.ui.loggedInGuruId);
        const an = analyzeReport(r, list.filter(x => x.studentId === r.studentId), guru);
        bucket.items.push({
          id: 'act_init_' + r.id,
          role: 'teacher',
          title: `${r.studentName} mengisi ${sess.title}`,
          desc: `Energi ${r.energy}% • ${an.riskLabel}`,
          time: r.timestamp,
          read: true,
          urgent: an.risk === 'red',
          reportId: r.id
        });
      } else if (r.teacherReply) {
        const guru = getTeacherById(appState.ui.activeGuruId);
        bucket.items.push({
          id: 'act_init_rep_' + r.id,
          role: 'student',
          title: `💌 Balasan dari ${guru ? guru.nama : 'Guru'}`,
          desc: `${sess.title}: "${r.teacherReply.slice(0, 75)}"`,
          time: r.teacherReplyAt || r.timestamp,
          read: true,
          urgent: false,
          reportId: r.id
        });
      }
    });
  }

  function addActivityItem(role, item) {
    const bucket = getNotificationBucket(role);
    bucket.items.unshift(Object.assign({
      id: 'act_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      role,
      time: new Date().toISOString(),
      read: false,
      urgent: false,
      reportId: ''
    }, item));
    if (bucket.items.length > 25) bucket.items = bucket.items.slice(0, 25);
  }

  function markAllNotificationsRead(role) {
    getNotificationBucket(role).items.forEach(it => { it.read = true; });
  }

  function getUnreadNotificationCount(role) {
    return getNotificationBucket(role).items.filter(it => !it.read).length;
  }

  async function pollRealtimeUpdates() {
    if (!isOnlineMode()) return { ok: true, events: [] };

    const isTeacher = Boolean(appState.ui.loggedInGuruId && !appState.ui.isPreviewMode && appState.ui.teacherToken);
    const isStudent = Boolean(!isTeacher && appState.ui.studentAuth.verified && appState.ui.studentAuth.token);
    if (!isTeacher && !isStudent) return { ok: true, events: [] };

    const role = isTeacher ? 'teacher' : 'student';
    const token = isTeacher ? appState.ui.teacherToken : appState.ui.studentAuth.token;
    const bucket = getNotificationBucket(role);

    try {
      const json = await apiPost('pollUpdates', { token });
      if (!json || !json.ok || !Array.isArray(json.reports)) {
        return { ok: false, expired: Boolean(json && json.expired), events: [] };
      }

      const newEvents = [];
      const knownSet = new Set(bucket.knownReportIds);

      if (isTeacher) {
        const guru = getTeacherById(appState.ui.loggedInGuruId);
        json.reports.forEach(r => {
          if (!knownSet.has(r.id)) {
            const stHist = json.reports.filter(x => x.studentId === r.studentId);
            const an = analyzeReport(r, stHist, guru);
            const sess = getSessionById(r.sessionId);
            const ev = {
              title: `${an.risk === 'red' ? '🚨' : '📝'} Refleksi baru: ${r.studentName}`,
              desc: `${sess.title} • Energi ${r.energy}%${r.followup === 'japri' ? ' • Minta Japri WA' : ''}`,
              time: r.timestamp,
              read: false,
              urgent: an.risk === 'red' || r.followup === 'japri',
              reportId: r.id
            };
            addActivityItem('teacher', ev);
            newEvents.push(ev);
          }
        });
        appState.teacherReports = json.reports;
      } else {
        const guru = getTeacherById(appState.ui.activeGuruId);
        const guruName = guru ? guru.nama : 'Guru';
        json.reports.forEach(r => {
          const prevReply = bucket.knownReplies[r.id] || '';
          const curReply = String(r.teacherReply || '');
          // Munculkan notifikasi untuk balasan baru apa pun opsi tindak lanjutnya
          if (curReply && curReply !== prevReply) {
            const sess = getSessionById(r.sessionId);
            const ev = {
              title: `💌 Balasan baru dari ${guruName}!`,
              desc: `${sess.title}: "${curReply.slice(0, 80)}"`,
              time: r.teacherReplyAt || new Date().toISOString(),
              read: false,
              urgent: false,
              reportId: r.id
            };
            addActivityItem('student', ev);
            newEvents.push(ev);
          }
        });
        appState.studentReports = json.reports;
        bucket.knownReplies = {};
        json.reports.forEach(r => { bucket.knownReplies[r.id] = String(r.teacherReply || ''); });
      }

      bucket.knownReportIds = json.reports.map(r => r.id);
      return { ok: true, role, events: newEvents };
    } catch (e) {
      return { ok: false, events: [] };
    }
  }

  /* ---------- Ekspos API ---------- */
  global.RuangJedaData = {
    SESSIONS,
    EMOTIONS,
    TRIGGERS,
    STARTER_CHIPS,
    FOLLOWUP_OPTIONS,
    state: appState,
    getSheetUrl,
    setSheetUrl,
    isOnlineMode,
    loadPublicDirectory,
    getWibClockText,
    formatShortDateTime,
    isSessionUnlocked,
    getSessionCountdown,
    getSessionById,
    getTeacherById,
    getStudentById,
    getStudentsByGuru,
    getReportsByGuru,
    getStudentReports,
    getStudentSessionReports,
    getPromptForSession,
    normalizeWaNumber,
    buildClassLink,
    computeStudentBadges,
    analyzeReport,
    buildAnalysisWaMessage,
    buildUnreportedWaMessage,
    buildStudentMirror,
    studentLogin,
    logoutStudentPin,
    changeStudentPin,
    submitStudentReport,
    updateReportFollowup,
    teacherLogin,
    logoutTeacher,
    refreshTeacherData,
    registerTeacher,
    updateTeacherProfile,
    addStudentsForTeacher,
    deleteStudentByTeacher,
    resetStudentPinByTeacher,
    saveTeacherReply,
    savePromptsBank,
    buildIcsContent,
    exportTeacherCsv,
    getActiveNotificationRole,
    getNotificationBucket,
    seedNotificationSnapshot,
    addActivityItem,
    markAllNotificationsRead,
    getUnreadNotificationCount,
    pollRealtimeUpdates
  };
})(window);
