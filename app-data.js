/* =====================================================================
   RUANG JEDA ⚡ — REVISI PART 3: DATA AMAN, PIN SERVER, ANALISIS & WIB
   File: app-data.js
   ===================================================================== */
(function (global) {
  'use strict';

  /* -------------------------------------------------------------------
     TEMPEL URL WEB APP GOOGLE APPS SCRIPT (/exec) DI SINI SEBELUM UPLOAD
     KE GITHUB PAGES agar semua HP siswa otomatis terhubung ke server!
     Kosongkan '' jika masih ingin uji coba Mode Demo Offline.
     ------------------------------------------------------------------- */
  const DEFAULT_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxE8aIvAmmUwEK5siwHN51rIZXqGYTQPbVKWtoWb1hDEZs-l0MSOh-pm8gqEnk5X-BI/exec';

  const STORAGE_KEY = 'ruang_jeda_nataru_v6_secure';

  /* ---------- Safe Storage ---------- */
  const memoryFallback = new Map();
  const safeStorage = {
    get(key) {
      try {
        return global.localStorage.getItem(key);
      } catch (e) {
        return memoryFallback.has(key) ? memoryFallback.get(key) : null;
      }
    },
    set(key, val) {
      try {
        global.localStorage.setItem(key, val);
      } catch (e) {
        memoryFallback.set(key, val);
      }
    }
  };

  /* ---------- 8 Stiker Emosi SVG (Lucu + Sporty) & Aura Pastel ---------- */
  const EMOTIONS = [
    {
      id: 'senang',
      label: 'Senang',
      valence: 'pos',
      aura: ['#ffd6a5', '#caffbf', '#a0c4ff'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#FFE082" stroke="#262A3D" stroke-width="2.5"/>
        <path d="M9 19C14 15 34 15 39 19" stroke="#FF6B6B" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="18" cy="25" r="2.2" fill="#262A3D"/>
        <circle cx="30" cy="25" r="2.2" fill="#262A3D"/>
        <path d="M18 30.5C20 34.5 28 34.5 30 30.5" stroke="#262A3D" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="13.5" cy="28.5" r="2.2" fill="#FF8FA3" opacity="0.75"/>
        <circle cx="34.5" cy="28.5" r="2.2" fill="#FF8FA3" opacity="0.75"/>
      </svg>`
    },
    {
      id: 'tenang',
      label: 'Tenang',
      valence: 'pos',
      aura: ['#caffbf', '#bde0fe', '#d8f3dc'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#B9F6CA" stroke="#262A3D" stroke-width="2.5"/>
        <path d="M10 19C15 16 33 16 38 19" stroke="#16A37F" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M15.5 25C17 23.2 19.5 23.2 21 25" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M27 25C28.5 23.2 31 23.2 32.5 25" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M20 31.5C22 33 26 33 28 31.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'semangat',
      label: 'Semangat',
      valence: 'pos',
      aura: ['#fdffb6', '#ffd6a5', '#ffadad'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#FFD180" stroke="#262A3D" stroke-width="2.5"/>
        <path d="M9 19C15 15 33 15 39 19" stroke="#5B6CFF" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M16 24L18.5 21.5L21 24L18.5 26.5Z" fill="#262A3D"/>
        <path d="M27 24L29.5 21.5L32 24L29.5 26.5Z" fill="#262A3D"/>
        <path d="M18 30C21 34 27 34 30 30Z" fill="#FF6B6B" stroke="#262A3D" stroke-width="2"/>
        <path d="M38 7L34.5 14H39L35.5 20" stroke="#FF8A00" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'bosan',
      label: 'Bosan',
      valence: 'neu',
      aura: ['#e2e8f0', '#bde0fe', '#e9d8fd'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#E2E8F0" stroke="#262A3D" stroke-width="2.5"/>
        <path d="M10 19C16 17 32 17 38 19" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
        <line x1="15.5" y1="25" x2="21" y2="25" stroke="#262A3D" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="27" y1="25" x2="32.5" y2="25" stroke="#262A3D" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M19 32.5C21.5 31.5 26.5 31.5 29 32.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'lelah',
      label: 'Lelah',
      valence: 'neu',
      aura: ['#d8e2dc', '#cdb4db', '#bde0fe'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#D8E2DC" stroke="#262A3D" stroke-width="2.5"/>
        <path d="M10 19C16 17 32 17 38 19" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>
        <path d="M15.5 24.5C17 26.2 19.5 26.2 21 24.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M27 24.5C28.5 26.2 31 26.2 32.5 24.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
        <ellipse cx="24" cy="32.5" rx="3.2" ry="2.2" fill="#262A3D"/>
        <path d="M36 16C37.5 18 38 19.8 36 21C34 19.8 34.5 18 36 16Z" fill="#60A5FA" stroke="#262A3D" stroke-width="1.6"/>
      </svg>`
    },
    {
      id: 'kesal',
      label: 'Kesal',
      valence: 'neg',
      aura: ['#ffadad', '#ffd6a5', '#ffc6ff'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#FFCDD2" stroke="#262A3D" stroke-width="2.5"/>
        <path d="M15 21.5L21 24" stroke="#262A3D" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M33 21.5L27 24" stroke="#262A3D" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="18.5" cy="26" r="2" fill="#262A3D"/>
        <circle cx="29.5" cy="26" r="2" fill="#262A3D"/>
        <path d="M19 33C21 30.5 27 30.5 29 33" stroke="#262A3D" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'cemas',
      label: 'Cemas',
      valence: 'neg',
      aura: ['#cdb4db', '#bde0fe', '#ffccd5'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#E9D8FD" stroke="#262A3D" stroke-width="2.5"/>
        <circle cx="18" cy="25" r="2.4" fill="#262A3D"/>
        <circle cx="30" cy="25" r="2.4" fill="#262A3D"/>
        <path d="M17 32.5C19 30.8 21 33.8 24 31.8C27 33.8 29 30.8 31 32.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M35.5 14C37 16.5 37.5 18.5 35.5 19.5C33.5 18.5 34 16.5 35.5 14Z" fill="#60A5FA" stroke="#262A3D" stroke-width="1.6"/>
      </svg>`
    },
    {
      id: 'sedih',
      label: 'Sedih / Kosong',
      valence: 'neg',
      aura: ['#a0c4ff', '#bdb2ff', '#d8e2dc'],
      svg: `<svg viewBox="0 0 48 48" width="42" height="42" fill="none">
        <circle cx="24" cy="25" r="17" fill="#CFE2FF" stroke="#262A3D" stroke-width="2.5"/>
        <circle cx="18" cy="25.5" r="2.1" fill="#262A3D"/>
        <circle cx="30" cy="25.5" r="2.1" fill="#262A3D"/>
        <path d="M19 33.5C21.5 31 26.5 31 29 33.5" stroke="#262A3D" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M17.5 29.5C18.5 31 18.5 32.2 17.5 32.8C16.5 32.2 16.5 31 17.5 29.5Z" fill="#3B82F6"/>
      </svg>`
    }
  ];

  /* ---------- Tag Pemicu 1-Klik (Urusan Hati / Gebetan HANYA di sini) ---------- */
  const TRIGGERS = [
    { id: 'keluarga', label: '🏠 Keluarga / Rumah' },
    { id: 'teman', label: '🤝 Teman / Pergaulan' },
    { id: 'hati', label: '💘 Urusan Hati / Gebetan' },
    { id: 'hp', label: '📱 HP / Game / Medsos' },
    { id: 'tidur', label: '😴 Tidur / Fisik Capek' },
    { id: 'hobi', label: '🎨 Hobi / Olahraga' },
    { id: 'sendiri', label: '🎧 Waktu Sendirian' },
    { id: 'diri', label: '🪞 Pikiran tentang Diri Sendiri' }
  ];

  /* ---------- Starter Chips Layar 3 (Tanpa Topik Cinta) ---------- */
  const STARTER_CHIPS = [
    'Hal kecil yang paling kerasa hari ini adalah...',
    'Sebenarnya aku lagi capek sama...',
    'Yang bikin aku cukup lega belakangan ini adalah...',
    'Aku belum tahu kenapa, tapi rasanya lagi...'
  ];

  /* ---------- 4 Sesi Terjadwal Nataru + 1 Sesi Bebas ---------- */
  const DEFAULT_SESSIONS = [
    {
      id: 'bebas',
      title: 'Ruang Cerita Bebas',
      subtitle: 'Terbuka 24 jam kapan saja • Tanpa batas pengisian',
      ico: '✨',
      isBebas: true,
      unlockAt: null,
      dateLabel: 'Kapan Saja',
      prompt: ''
    },
    {
      id: 'sesi1',
      title: 'Sesi 1 • Lepas Penat',
      subtitle: 'Senin, 21 Des 2026',
      ico: '👟',
      isBebas: false,
      unlockAt: '2026-12-21T00:00:00+07:00',
      dateLabel: '21 Des',
      prompt: 'Setelah melewati semester kemarin, hal apa yang paling ingin kamu istirahatkan dari pikiranmu minggu ini?'
    },
    {
      id: 'sesi2',
      title: 'Sesi 2 • Suasana Rumah',
      subtitle: 'Jumat, 25 Des 2026',
      ico: '🏡',
      isBebas: false,
      unlockAt: '2026-12-25T00:00:00+07:00',
      dateLabel: '25 Des',
      prompt: 'Di momen libur tengah pekan ini, momen apa yang membuatmu merasa paling nyaman — atau justru paling menguras energimu?'
    },
    {
      id: 'sesi3',
      title: 'Sesi 3 • Cek Ritme Diri',
      subtitle: 'Selasa, 29 Des 2026',
      ico: '⚡',
      isBebas: false,
      unlockAt: '2026-12-29T00:00:00+07:00',
      dateLabel: '29 Des',
      prompt: 'Saat liburan mulai terasa sepi atau berulang, kebiasaan apa yang paling sering kamu lakukan untuk mengisi waktu?'
    },
    {
      id: 'sesi4',
      title: 'Sesi 4 • Siap Masuk Lagi',
      subtitle: 'Sabtu, 2 Jan 2027',
      ico: '🏆',
      isBebas: false,
      unlockAt: '2027-01-02T00:00:00+07:00',
      dateLabel: '2 Jan',
      prompt: 'Menjelang masuk sekolah lagi di awal tahun, satu hal baik apa tentang dirimu sendiri yang baru kamu sadari selama liburan ini?'
    }
  ];

  /* ---------- 12 Bank Pertanyaan Acak Sesi Bebas (Tanpa Topik Cinta) ---------- */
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

  /* ---------- Data Demo Awal (Mode Offline — Dengan PIN Unik Per Siswa) ---------- */
  const DEFAULT_TEACHERS = [
    { id: 'guru_ratna', nama: 'Bu Ratna', kelas: 'Kelas 8B', wa: '6281234567890', pin: '1234' },
    { id: 'guru_hendra', nama: 'Pak Hendra', kelas: 'Kelas 7A', wa: '6285678901234', pin: '5678' }
  ];

  const DEFAULT_STUDENTS = [
    { id: 's_r1', guruId: 'guru_ratna', nama: 'Alya Putri', pin: '1111', pinStatus: 'default', pinAwalTampil: '1111' },
    { id: 's_r2', guruId: 'guru_ratna', nama: 'Bima Pratama', pin: '2222', pinStatus: 'default', pinAwalTampil: '2222' },
    { id: 's_r3', guruId: 'guru_ratna', nama: 'Citra Lestari', pin: '3333', pinStatus: 'default', pinAwalTampil: '3333' },
    { id: 's_r4', guruId: 'guru_ratna', nama: 'Dimas Aditya', pin: '4444', pinStatus: 'default', pinAwalTampil: '4444' },
    { id: 's_r5', guruId: 'guru_ratna', nama: 'Eka Saputra', pin: '5555', pinStatus: 'default', pinAwalTampil: '5555' },
    { id: 's_r6', guruId: 'guru_ratna', nama: 'Fira Rahmadani', pin: '6666', pinStatus: 'default', pinAwalTampil: '6666' },
    { id: 's_h1', guruId: 'guru_hendra', nama: 'Galih Nugroho', pin: '1212', pinStatus: 'default', pinAwalTampil: '1212' },
    { id: 's_h2', guruId: 'guru_hendra', nama: 'Hana Salsabila', pin: '2323', pinStatus: 'default', pinAwalTampil: '2323' },
    { id: 's_h3', guruId: 'guru_hendra', nama: 'Ilham Kurniawan', pin: '3434', pinStatus: 'default', pinAwalTampil: '3434' },
    { id: 's_h4', guruId: 'guru_hendra', nama: 'Jihan Aulia', pin: '4545', pinStatus: 'default', pinAwalTampil: '4545' }
  ];

  const DEFAULT_REPORTS = [
    {
      id: 'rep_1',
      guruId: 'guru_ratna',
      studentId: 's_r1',
      studentName: 'Alya Putri',
      sessionId: 'sesi1',
      timestamp: '2026-12-21T17:45:00+07:00',
      energy: 80,
      emotions: ['senang', 'tenang'],
      triggers: ['keluarga', 'hobi'],
      promptText: DEFAULT_SESSIONS[1].prompt,
      promptAnswer: 'Pengen istirahat dari stres nilai matematika kemarin, hari ini akhirnya sempat gambar lagi.',
      story: 'Senang banget akhirnya bisa tidur siang tanpa mikirin PR.',
      followup: 'reply',
      teacherReply: 'Wah keren banget Alya! Selamat menikmati waktu menggambarnya ya, jangan lupa jaga jam tidur biar tetap segar ✨',
      teacherReplyAt: '2026-12-21T19:10:00+07:00'
    },
    {
      id: 'rep_2',
      guruId: 'guru_ratna',
      studentId: 's_r1',
      studentName: 'Alya Putri',
      sessionId: 'bebas',
      timestamp: '2026-12-19T18:20:00+07:00',
      energy: 75,
      emotions: ['semangat'],
      triggers: ['hobi'],
      promptText: DEFAULT_RANDOM_PROMPTS[0].text,
      promptAnswer: 'Lagu pop akustik yang santai soalnya suasana sore ini adem banget.',
      story: '',
      followup: 'reply',
      teacherReply: 'Asyik banget vibes-nya! Semoga liburan kali ini benar-benar bikin energimu penuh lagi ya, Alya.',
      teacherReplyAt: '2026-12-19T19:00:00+07:00'
    },
    {
      id: 'rep_3',
      guruId: 'guru_ratna',
      studentId: 's_r2',
      studentName: 'Bima Pratama',
      sessionId: 'sesi1',
      timestamp: '2026-12-21T18:10:00+07:00',
      energy: 55,
      emotions: ['bosan'],
      triggers: ['hp', 'tidur'],
      promptText: DEFAULT_SESSIONS[1].prompt,
      promptAnswer: 'Lagi santai aja sih, cuma kebanyakan scroll HP jadi agak bosan.',
      story: '',
      followup: 'read_only',
      teacherReply: '',
      teacherReplyAt: ''
    },
    {
      id: 'rep_4',
      guruId: 'guru_ratna',
      studentId: 's_r3',
      studentName: 'Citra Lestari',
      sessionId: 'sesi1',
      timestamp: '2026-12-21T20:15:00+07:00',
      energy: 20,
      emotions: ['sedih', 'cemas'],
      triggers: ['keluarga', 'sendiri'],
      promptText: DEFAULT_SESSIONS[1].prompt,
      promptAnswer: 'Pengen tenang, tapi di rumah lagi agak berisik karena orang tua sering beda pendapat.',
      story: 'Sebenarnya aku lagi capek banget dengerin omelan terus, rasanya pengen di kamar aja.',
      followup: 'reply',
      teacherReply: '',
      teacherReplyAt: ''
    },
    {
      id: 'rep_5',
      guruId: 'guru_ratna',
      studentId: 's_r4',
      studentName: 'Dimas Aditya',
      sessionId: 'bebas',
      timestamp: '2026-12-19T21:05:00+07:00',
      energy: 35,
      emotions: ['cemas', 'kesal'],
      triggers: ['hati', 'teman'],
      promptText: DEFAULT_RANDOM_PROMPTS[3].text,
      promptAnswer: 'Main futsal biasanya bikin lega, tapi hari ini lagi kepikiran terus.',
      story: 'Lagi agak bingung soal salah paham sama teman dekat di grup, boleh japri sebentar?',
      followup: 'japri',
      teacherReply: '',
      teacherReplyAt: ''
    },
    {
      id: 'rep_6',
      guruId: 'guru_hendra',
      studentId: 's_h1',
      studentName: 'Galih Nugroho',
      sessionId: 'bebas',
      timestamp: '2026-12-19T16:40:00+07:00',
      energy: 85,
      emotions: ['semangat', 'senang'],
      triggers: ['hobi', 'teman'],
      promptText: DEFAULT_RANDOM_PROMPTS[11].text,
      promptAnswer: 'Hari ini berhasil lari pagi 3 km bareng kakak!',
      story: 'Badan jadi enteng banget.',
      followup: 'reply',
      teacherReply: 'Mantap Galih! Konsistensi olahraga pagi itu keren banget buat jaga mood 💪',
      teacherReplyAt: '2026-12-19T17:15:00+07:00'
    }
  ];

  /* ---------- State Aplikasi ---------- */
  const appState = {
    teachers: [],
    students: [],
    reports: [],
    sessions: [],
    randomPrompts: [],
    classCounts: {}, // Hitungan anonim per guruId untuk social proof
    settings: {
      sheetUrl: DEFAULT_SHEET_URL,
      simulatedDate: '',
      sessionOverrides: {}
    },
    ui: {
      activeGuruId: '',
      activeStudentId: '',
      selectedSessionId: null, // Sesi Bebas TIDAK langsung terpilih
      currentStep: 1,
      loggedInGuruId: null,
      teacherToken: '',
      studentAuth: {
        verified: false,
        token: '',
        studentId: '',
        pinStatus: 'default' // 'default' | 'pribadi'
      },
      activeTab: 'overview',
      anonMode: false,
      isPreviewMode: false,
      lastSavedReportId: null,
      draft: {
        energy: 65,
        emotions: [],
        triggers: [],
        promptId: '',
        promptText: '',
        promptAnswer: '',
        story: '',
        followup: 'read_only'
      }
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getActiveSheetUrl() {
    return String(appState.settings.sheetUrl || DEFAULT_SHEET_URL || '').trim();
  }

  function isOnlineMode() {
    return Boolean(getActiveSheetUrl());
  }

  function generateRandomPin() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function loadState() {
    const raw = safeStorage.get(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        appState.teachers = Array.isArray(parsed.teachers) && parsed.teachers.length ? parsed.teachers : clone(DEFAULT_TEACHERS);
        appState.students = Array.isArray(parsed.students) ? parsed.students : clone(DEFAULT_STUDENTS);
        appState.reports = Array.isArray(parsed.reports) ? parsed.reports : clone(DEFAULT_REPORTS);
        appState.sessions = Array.isArray(parsed.sessions) && parsed.sessions.length ? parsed.sessions : clone(DEFAULT_SESSIONS);
        appState.randomPrompts = Array.isArray(parsed.randomPrompts) && parsed.randomPrompts.length ? parsed.randomPrompts : clone(DEFAULT_RANDOM_PROMPTS);
        appState.settings = Object.assign({ sheetUrl: DEFAULT_SHEET_URL, simulatedDate: '', sessionOverrides: {} }, parsed.settings || {});
        if (DEFAULT_SHEET_URL && !appState.settings.sheetUrl) {
          appState.settings.sheetUrl = DEFAULT_SHEET_URL;
        }
      } catch (e) {
        resetDefaults();
      }
    } else {
      resetDefaults();
    }

    try {
      const params = new URLSearchParams(global.location.search);
      const urlGuru = params.get('guruId');
      if (urlGuru) appState.ui.activeGuruId = urlGuru;
    } catch (e) { /* abaikan */ }
  }

  function resetDefaults() {
    appState.teachers = clone(DEFAULT_TEACHERS);
    appState.students = clone(DEFAULT_STUDENTS);
    appState.reports = clone(DEFAULT_REPORTS);
    appState.sessions = clone(DEFAULT_SESSIONS);
    appState.randomPrompts = clone(DEFAULT_RANDOM_PROMPTS);
    appState.settings = { sheetUrl: DEFAULT_SHEET_URL, simulatedDate: '', sessionOverrides: {} };
    saveState();
  }

  function saveState() {
    if (isOnlineMode()) {
      // Di Mode Online, JANGAN simpan laporan/PIN sensitif ke localStorage!
      safeStorage.set(STORAGE_KEY, JSON.stringify({
        settings: appState.settings
      }));
      return;
    }
    safeStorage.set(STORAGE_KEY, JSON.stringify({
      teachers: appState.teachers,
      students: appState.students,
      reports: appState.reports,
      sessions: appState.sessions,
      randomPrompts: appState.randomPrompts,
      settings: appState.settings
    }));
  }

  /* ---------- Helper Umum & Keamanan HTML ---------- */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTeacherById(id) {
    return appState.teachers.find(t => t.id === id) || null;
  }

  function getStudentsByGuru(guruId) {
    return appState.students.filter(s => s.guruId === guruId);
  }

  function getStudentById(studentId) {
    return appState.students.find(s => s.id === studentId) || null;
  }

  function getReportsByGuru(guruId) {
    const allowedIds = new Set(getStudentsByGuru(guruId).map(s => s.id));
    return appState.reports
      .filter(r => r.guruId === guruId && (allowedIds.size === 0 || allowedIds.has(r.studentId)))
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function getStudentReports(guruId, studentId) {
    return appState.reports
      .filter(r => r.guruId === guruId && r.studentId === studentId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function getAnonymousClassCount(guruId) {
    if (isOnlineMode() && typeof appState.classCounts[guruId] === 'number') {
      return appState.classCounts[guruId];
    }
    return new Set(getReportsByGuru(guruId).map(r => r.studentId)).size;
  }

  function getEmotionById(id) {
    return EMOTIONS.find(e => e.id === id) || EMOTIONS[0];
  }

  function getTriggerById(id) {
    return TRIGGERS.find(t => t.id === id) || { id, label: id };
  }

  function getSessionById(id) {
    return appState.sessions.find(s => s.id === id) || appState.sessions[0];
  }

  function clearStudentAuth() {
    appState.ui.studentAuth = { verified: false, token: '', studentId: '', pinStatus: 'default' };
    appState.ui.selectedSessionId = null;
    if (isOnlineMode() && !appState.ui.loggedInGuruId) {
      appState.reports = []; // Hapus laporan siswa sebelumnya dari memori browser
    }
  }

  /* ---------- Jam WIB (UTC+7) & Kunci Jadwal Otomatis ---------- */
  function getNowDate() {
    if (appState.settings.simulatedDate) {
      const sim = new Date(appState.settings.simulatedDate + 'T12:00:00+07:00');
      if (!isNaN(sim.getTime())) return sim;
    }
    return new Date();
  }

  function formatWibClock(dateObj) {
    const d = dateObj || getNowDate();
    try {
      return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }).format(d) + ' WIB';
    } catch (e) {
      return d.toLocaleDateString('id-ID') + ' WIB';
    }
  }

  function formatShortDateTime(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    try {
      return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }).format(d);
    } catch (e) {
      return d.toLocaleDateString('id-ID');
    }
  }

  function getCountdownText(targetIso, nowDate) {
    const diffMs = new Date(targetIso).getTime() - nowDate.getTime();
    if (diffMs <= 0) return 'Sudah dibuka!';
    const totalMins = Math.ceil(diffMs / 60000);
    const days = Math.floor(totalMins / 1440);
    const hours = Math.floor((totalMins % 1440) / 60);
    const mins = totalMins % 60;
    if (days > 0) return `Buka ${days} hari ${hours} jam lagi`;
    if (hours > 0) return `Buka ${hours} jam ${mins} mnt lagi`;
    return `Buka ${mins} menit lagi`;
  }

  function getSessionStatus(session, guruId, studentId) {
    const isVerifiedOwner = appState.ui.studentAuth.verified && appState.ui.studentAuth.studentId === studentId;
    if (session.isBebas) {
      const history = isVerifiedOwner ? getStudentReports(guruId, studentId).filter(r => r.sessionId === 'bebas') : [];
      return { status: 'open', lockedReason: '', countdown: '', existingReport: history[0] || null, bebasHistory: history };
    }

    const existing = isVerifiedOwner
      ? getStudentReports(guruId, studentId).find(r => r.sessionId === session.id)
      : null;

    if (existing) {
      return {
        status: 'done',
        lockedReason: 'Sudah kamu isi & terkunci otomatis',
        countdown: '',
        existingReport: existing,
        bebasHistory: []
      };
    }

    const override = (appState.settings.sessionOverrides || {})[session.id] || 'auto';
    const now = getNowDate();

    if (override === 'open') {
      return { status: 'open', lockedReason: '', countdown: '', existingReport: null, bebasHistory: [] };
    }
    if (override === 'locked') {
      return { status: 'locked', lockedReason: 'Dikunci sementara', countdown: 'Menunggu dibuka', existingReport: null, bebasHistory: [] };
    }

    const unlockTime = new Date(session.unlockAt).getTime();
    if (now.getTime() < unlockTime) {
      return {
        status: 'locked',
        lockedReason: `Baru dibuka ${session.subtitle} pukul 00.00 WIB`,
        countdown: getCountdownText(session.unlockAt, now),
        existingReport: null,
        bebasHistory: []
      };
    }

    return { status: 'open', lockedReason: '', countdown: '', existingReport: null, bebasHistory: [] };
  }

  function pickRandomPrompt(excludeId) {
    const pool = appState.randomPrompts.length ? appState.randomPrompts : DEFAULT_RANDOM_PROMPTS;
    const filtered = pool.length > 1 ? pool.filter(p => p.id !== excludeId) : pool;
    return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
  }

  function getStudentBadges(guruId, studentId) {
    const reps = getStudentReports(guruId, studentId);
    const hasBebas = reps.some(r => r.sessionId === 'bebas');
    const scheduledCount = new Set(reps.filter(r => r.sessionId !== 'bebas').map(r => r.sessionId)).size;
    const hasStory = reps.some(r => (r.story || '').trim().length >= 15);
    return [
      { id: 'b1', icon: '👟', label: 'Langkah Pertama', unlocked: reps.length >= 1 },
      { id: 'b2', icon: '✨', label: 'Penulis Bebas', unlocked: hasBebas },
      { id: 'b3', icon: '💬', label: 'Berani Jujur', unlocked: hasStory },
      { id: 'b4', icon: '🏆', label: 'Penjaga Ritme (2+ Sesi)', unlocked: scheduledCount >= 2 }
    ];
  }

  /* ---------- WhatsApp wa.me Builder ---------- */
  function normalizeWaNumber(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    else if (digits.startsWith('8')) digits = '62' + digits;
    return digits;
  }

  function buildWaLink(guru, studentName, customText) {
    const phone = normalizeWaNumber(guru && guru.wa);
    if (!phone) return '';
    const guruName = guru ? guru.nama : 'Pak/Bu Guru';
    const kelas = guru ? guru.kelas : '';
    const defaultMsg = `Halo ${guruName}, saya ${studentName || 'siswa'} (${kelas}). Saya baru saja mengisi Ruang Jeda dan ingin ngobrol sebentar jika ${guruName} berkenan.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(customText || defaultMsg)}`;
  }

  /* ---------- Validasi Empatik Siswa (Layar 4) ---------- */
  function buildEmpatheticValidation(report, guru) {
    const guruName = guru ? guru.nama : 'gurumu';
    const emotions = report.emotions || [];
    const triggers = report.triggers || [];
    const hasHeavy = emotions.some(e => ['sedih', 'cemas', 'kesal'].includes(e));

    if (triggers.includes('hati')) {
      return `Terima kasih sudah jujur tentang perasaanmu hari ini, ${report.studentName}. Urusan hati di usia sekarang memang kadang bikin pikiran penuh — nggak apa-apa banget kalau kamu butuh ruang buat menenangkan diri. Catatanmu aman di ${guruName}.`;
    }
    if (report.energy <= 25 || hasHeavy) {
      return `Pelan-pelan ya, ${report.studentName}. Energi lagi rendah atau hati lagi berat itu tanda kamu sedang butuh istirahat dan ruang aman — bukan tanda kamu lemah. Terima kasih sudah berani mampir ke Ruang Jeda hari ini.`;
    }
    if (emotions.includes('bosan') || emotions.includes('lelah')) {
      return `Wajar banget kalau di tengah libur kadang rasanya hambar atau capek, ${report.studentName}. Coba jeda sebentar dari layar, minum air, atau lakukan satu hal kecil yang kamu suka hari ini ya!`;
    }
    return `Keren banget ${report.studentName}! Kamu baru saja meluangkan 2 menit buat mengenali diri sendiri. Semoga energi baikmu hari ini awet terus sepanjang liburan ya ✨`;
  }

  /* ---------- MESIN ANALISIS PSIKOLOGIS & REKOMENDASI BALASAN ---------- */
  function analyzeReport(report, allStudentReports, guru) {
    const guruName = guru ? guru.nama : 'Guru';
    const emotions = report.emotions || [];
    const triggers = report.triggers || [];
    const textAll = `${report.promptAnswer || ''} ${report.story || ''}`.toLowerCase();

    const heavyList = ['sedih', 'cemas', 'kesal'];
    const hasHeavy = emotions.some(e => heavyList.includes(e));
    const heavyCountRecent = (allStudentReports || []).slice(0, 3).filter(r =>
      (r.emotions || []).some(e => heavyList.includes(e)) || r.energy <= 25
    ).length;

    const sensitiveKeywords = ['sendirian', 'capek banget', 'bertengkar', 'marah', 'omelan', 'nangis', 'menangis', 'takut', 'kosong', 'menyerah', 'gak kuat', 'bingung'];
    const matchedKeywords = sensitiveKeywords.filter(k => textAll.includes(k));

    let risk = 'green';
    let riskLabel = '🟢 Klaster Hijau • Stabil';
    let riskScore = 1;

    if (report.followup === 'japri' || report.energy <= 25 || heavyCountRecent >= 2 || (hasHeavy && matchedKeywords.length >= 1)) {
      risk = 'red';
      riskLabel = '🔴 Klaster Merah • Prioritas Pendampingan';
      riskScore = 3;
    } else if (hasHeavy || report.energy <= 45 || triggers.includes('hati') || report.followup === 'reply') {
      risk = 'yellow';
      riskLabel = '🟡 Klaster Kuning • Perlu Sapaan Hangat';
      riskScore = 2;
    }

    const insights = [];
    if (report.energy <= 25) {
      insights.push(`Baterai energi sangat rendah (${report.energy}%), menandakan kelelahan emosional atau istirahat yang belum pulih.`);
    } else if (report.energy <= 50) {
      insights.push(`Energi di zona sedang-rendah (${report.energy}%), kemungkinan kejenuhan ritme liburan atau jam tidur bergeser.`);
    } else {
      insights.push(`Stamina psikologis terjaga baik (${report.energy}%), menandakan regulasi istirahat dan aktivitas cukup seimbang.`);
    }

    if (triggers.includes('keluarga')) {
      insights.push('Pemicu mengarah ke dinamika keluarga — hindari menyalahkan siapa pun, validasi perasaan anak lebih dulu.');
    } else if (triggers.includes('hati')) {
      insights.push('Ada dinamika urusan hati/gebetan (wajar di usia SMP); anak butuh ruang aman tanpa diledek atau diceramahi.');
    } else if (triggers.includes('hp') || triggers.includes('tidur')) {
      insights.push('Kelelahan terkait gawai/tidur; cocok dibantu ajakan transisi rutinitas ringan sebelum masuk sekolah.');
    } else if (triggers.includes('teman') || triggers.includes('sendiri')) {
      insights.push('Sorotan pada relasi teman/rasa sendiri; penting memberi sinyal hangat bahwa ia diperhatikan.');
    } else {
      insights.push('Siswa cukup reflektif dalam mengenali pemicu perasaannya secara mandiri.');
    }

    if (heavyCountRecent >= 2) {
      insights.push(`Pola berulang terdeteksi: ${heavyCountRecent} catatan terakhir menunjukkan emosi berat/energi rendah.`);
    } else if (report.followup === 'japri') {
      insights.push(`Siswa aktif meminta jalur japri ke ${guruName}, menandakan kepercayaan tinggi dan butuh didengarkan segera.`);
    } else if (report.followup === 'read_only') {
      insights.push('Siswa memilih "Cukup dibaca saja" — hormati otonominya (balasan aplikasi tidak ditampilkan ke siswa).');
    } else {
      insights.push('Siswa terbuka menerima balasan singkat sebagai penguatan emosional.');
    }

    const actions = [];
    if (risk === 'red') {
      actions.push('Prioritaskan sapaan hangat hari ini (validasi rasa dulu, hindari langsung menasihati).');
      actions.push(report.followup === 'japri'
        ? 'Sapa via WhatsApp dengan pembuka santai; beri ruang apakah ia nyaman cerita lewat chat atau tatap muka saat masuk.'
        : 'Pantau sesi berikutnya; bila kondisi berat berlanjut, jadwalkan obrolan empat mata santai di minggu pertama masuk.');
    } else if (risk === 'yellow') {
      actions.push('Kirim balasan 2–3 kalimat yang memvalidasi usahanya bercerita dan menormalkan perasaannya.');
      actions.push('Tandai untuk disapa personal saat hari pertama masuk kelas.');
    } else {
      actions.push('Apresiasi hal spesifik yang ia tulis agar kebiasaan refleksi sehat terus terjaga.');
    }

    const firstName = (report.studentName || 'Nak').split(' ')[0];
    let drafts = [];
    if (risk === 'red') {
      drafts = [
        { tone: 'Validasi Lembut (Tanpa Menasihati)', text: `Hai ${firstName}, terima kasih ya sudah mau jujur cerita ke ${guruName}. Kedengarannya hari ini cukup berat buatmu. Nggak apa-apa banget merasa capek atau sedih. Kalau mau cerita pelan-pelan lewat chat, ${guruName} siap dengerin tanpa menghakimi ya.` },
        { tone: 'Buka Pintu Ngobrol Santai', text: `Terima kasih sudah mampir ke Ruang Jeda, ${firstName}. ${guruName} baca catatanmu dan ikut merasakan betapa lelahnya kamu. Ambil napas dulu ya — kalau sudah lebih nyaman dan mau ngobrol sebentar, kabari ${guruName} kapan saja.` },
        { tone: 'Fokus Rasa Aman', text: `${firstName}, kamu hebat sudah berani mengenali perasaanmu sendiri. Kamu nggak harus memendam semuanya sendirian. Istirahat dulu secukupnya, dan ingat ${guruName} selalu ada kalau kamu butuh teman cerita.` }
      ];
    } else if (triggers.includes('hati')) {
      drafts = [
        { tone: 'Hangat & Tidak Menggurui', text: `Hai ${firstName}, makasih ya sudah cerita ke ${guruName}. Wajar banget kok di usia SMP mulai kepikiran soal perasaan atau teman dekat. Yang penting tetap jaga hati dan istirahatmu ya — kalau mau curhat santai, ${guruName} siap dengerin.` },
        { tone: 'Ringan & Menenangkan', text: `Terima kasih sudah jujur, ${firstName}! Kadang pikiran soal orang lain memang bikin energi ikut naik turun. Nggak usah buru-buru, nikmati dulu waktu istirahatmu biar pikiran makin jernih ya.` },
        { tone: 'Penguatan Diri', text: `Keren lho ${firstName} bisa menyadari apa yang lagi bikin pikiran ramai. Ingat ya, perasaanmu valid dan kamu tetap berharga apa adanya. Semangat menikmati sisa liburannya!` }
      ];
    } else {
      drafts = [
        { tone: 'Apresiasi Spesifik', text: `Terima kasih sudah meluangkan waktu refleksi hari ini, ${firstName}! Senang banget melihatmu makin peka sama kondisi energimu sendiri. Nikmati sisa libur Nataru dengan sehat dan santai ya ✨` },
        { tone: 'Ajak Jaga Ritme', text: `Hai ${firstName}, makasih ya sudah cerita! Wajar banget kalau di tengah liburan kadang terasa naik-turun. Semoga besok ada satu aktivitas seru non-layar yang bikin energimu makin segar lagi 💪` },
        { tone: 'Singkat & Hangat', text: `Mantap ${firstName}, terima kasih sudah cek stamina di Ruang Jeda! ${guruName} ikut senang baca kabarmu. Jaga kesehatan dan sampai jumpa di sesi berikutnya ya!` }
      ];
    }

    return { risk, riskLabel, riskScore, insights, actions, drafts };
  }

  /* ---------- Kalender (.ics & Google Calendar) ---------- */
  function buildIcsContent(sessionsList) {
    const scheduled = (sessionsList || appState.sessions).filter(s => !s.isBebas && s.unlockAt);
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ruang Jeda//Refleksi Nataru//ID', 'CALSCALE:GREGORIAN'];
    scheduled.forEach(s => {
      const base = s.unlockAt.slice(0, 10).replace(/-/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${s.id}-ruangjeda@nataru`,
        `DTSTART:${base}T103000Z`,
        `DTEND:${base}T104000Z`,
        `SUMMARY:Ruang Jeda ⚡ ${s.title}`,
        `DESCRIPTION:Waktunya Pit Stop 2 menit! ${s.prompt}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT10M',
        'ACTION:DISPLAY',
        `DESCRIPTION:Pengingat ${s.title}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function buildGoogleCalendarUrl(session) {
    if (!session || !session.unlockAt) return '#';
    const base = session.unlockAt.slice(0, 10).replace(/-/g, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Ruang Jeda ⚡ ' + session.title)}&dates=${base}T103000Z/${base}T104000Z&details=${encodeURIComponent('Pit Stop 2 menit: ' + session.prompt)}`;
  }

  /* ---------- Ekspor CSV 4 Sheet ---------- */
  function toCsvCell(val) {
    return `"${String(val == null ? '' : val).replace(/"/g, '""')}"`;
  }

  function exportSheetCsv(sheetNumber) {
    let filename = '';
    let rows = [];
    if (sheetNumber === 1) {
      filename = '1_Data_Guru.csv';
      rows.push(['guru_id', 'nama_guru', 'kelas', 'no_wa', 'pin_hash', 'pin_awal_opsional']);
      appState.teachers.forEach(t => rows.push([t.id, t.nama, t.kelas, t.wa, '', t.pin || '']));
    } else if (sheetNumber === 2) {
      filename = '2_Daftar_Siswa.csv';
      rows.push(['siswa_id', 'guru_id', 'nama_siswa', 'pin_hash', 'pin_status', 'pin_awal_tampil']);
      appState.students.forEach(s => rows.push([s.id, s.guruId, s.nama, '', s.pinStatus || 'default', s.pinStatus === 'pribadi' ? '' : (s.pinAwalTampil || '')]));
    } else if (sheetNumber === 3) {
      filename = '3_Laporan_Refleksi.csv';
      rows.push(['laporan_id', 'guru_id', 'siswa_id', 'nama_siswa', 'sesi_id', 'waktu_wib', 'energi', 'emosi', 'pemicu', 'pertanyaan', 'jawaban_refleksi', 'cerita_opsional', 'opsi_tindak_lanjut', 'balasan_guru', 'waktu_balas']);
      appState.reports.forEach(r => rows.push([
        r.id, r.guruId, r.studentId, r.studentName, r.sessionId, r.timestamp, r.energy,
        (r.emotions || []).join(', '), (r.triggers || []).join(', '),
        r.promptText, r.promptAnswer, r.story, r.followup, r.teacherReply || '', r.teacherReplyAt || ''
      ]));
    } else {
      filename = '4_Bank_Pertanyaan.csv';
      rows.push(['prompt_id', 'tipe', 'sesi_atau_kategori', 'teks_pertanyaan']);
      appState.sessions.filter(s => !s.isBebas).forEach(s => rows.push([s.id, 'terjadwal', s.title, s.prompt]));
      appState.randomPrompts.forEach(p => rows.push([p.id, 'bebas_acak', p.category, p.text]));
    }
    return { filename, csvText: '\uFEFF' + rows.map(r => r.map(toCsvCell).join(',')).join('\r\n') };
  }

  /* =====================================================================
     API TERPADU (OTOMATIS SERVER CODE.GS JIKA ONLINE / LOKAL JIKA DEMO)
     ===================================================================== */
  async function apiPost(action, body) {
    const url = getActiveSheetUrl();
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action }, body || {}))
    });
    const json = await res.json();
    return json || { ok: false, message: 'Respons server kosong.' };
  }

  /* 1. Muat Direktori Publik (HANYA daftar guru, nama murid, bank pertanyaan — TANPA PIN & TANPA LAPORAN!) */
  async function initAppData() {
    if (!isOnlineMode()) return { ok: true, mode: 'offline' };
    try {
      const res = await fetch(`${getActiveSheetUrl()}?action=getPublicDirectory`, { method: 'GET' });
      const json = await res.json();
      if (!json || !json.ok) throw new Error((json && json.message) || 'Gagal memuat direktori.');
      if (Array.isArray(json.teachers)) appState.teachers = json.teachers;
      if (Array.isArray(json.students)) appState.students = json.students;
      if (Array.isArray(json.randomPrompts) && json.randomPrompts.length) appState.randomPrompts = json.randomPrompts;
      if (Array.isArray(json.scheduledPrompts)) {
        json.scheduledPrompts.forEach(sp => {
          const target = appState.sessions.find(s => s.id === sp.id);
          if (target && sp.text) target.prompt = sp.text;
        });
      }
      appState.classCounts = json.classCounts || {};
      appState.reports = []; // Pastikan memori bersih sebelum PIN terverifikasi!
      return { ok: true, mode: 'online' };
    } catch (err) {
      return { ok: false, mode: 'online', message: 'Gagal terhubung ke server Sheet: ' + err.message };
    }
  }

  /* 2. Verifikasi PIN Siswa (Server / Offline) */
  async function verifyStudentPin(guruId, studentId, pin) {
    const cleanPin = String(pin || '').trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      return { ok: false, message: 'PIN harus berupa 4–6 angka.' };
    }

    if (isOnlineMode()) {
      try {
        const json = await apiPost('studentLogin', { guruId, studentId, pin: cleanPin });
        if (!json.ok) return { ok: false, message: json.message || 'PIN salah.' };
        appState.ui.studentAuth = {
          verified: true,
          token: json.token || '',
          studentId,
          pinStatus: json.pinStatus || 'default'
        };
        // Simpan HANYA laporan milik siswa ini saja
        appState.reports = Array.isArray(json.reports) ? json.reports : [];
        return { ok: true, pinStatus: appState.ui.studentAuth.pinStatus };
      } catch (err) {
        return { ok: false, message: 'Koneksi ke server gagal: ' + err.message };
      }
    }

    // Mode Demo Offline
    const st = getStudentById(studentId);
    if (!st || st.guruId !== guruId) return { ok: false, message: 'Data siswa tidak ditemukan.' };
    if (String(st.pin || '') !== cleanPin) return { ok: false, message: 'PIN belum cocok. Coba cek lagi ya!' };
    appState.ui.studentAuth = {
      verified: true,
      token: 'local_student_' + studentId,
      studentId,
      pinStatus: st.pinStatus || 'default'
    };
    return { ok: true, pinStatus: appState.ui.studentAuth.pinStatus };
  }

  /* 3. Siswa Ganti PIN Default -> PIN Pribadi (Masuk & Ter-hash di Server!) */
  async function changeStudentPin(studentId, oldPin, newPin) {
    const cleanOld = String(oldPin || '').trim();
    const cleanNew = String(newPin || '').trim();
    if (!/^\d{4,6}$/.test(cleanNew)) return { ok: false, message: 'PIN baru harus 4–6 angka (tanpa spasi).' };
    if (cleanOld === cleanNew) return { ok: false, message: 'PIN baru tidak boleh sama dengan PIN lama.' };

    if (isOnlineMode()) {
      try {
        const json = await apiPost('changeStudentPin', {
          token: appState.ui.studentAuth.token,
          studentId,
          oldPin: cleanOld,
          newPin: cleanNew
        });
        if (!json.ok) return { ok: false, message: json.message || 'Gagal mengganti PIN.' };
        appState.ui.studentAuth.pinStatus = 'pribadi';
        const st = getStudentById(studentId);
        if (st) { st.pinStatus = 'pribadi'; st.pinAwalTampil = ''; }
        return { ok: true, message: 'PIN pribadimu berhasil disimpan di server! 🔐' };
      } catch (err) {
        return { ok: false, message: 'Gagal terhubung ke server: ' + err.message };
      }
    }

    // Mode Demo Offline
    const st = getStudentById(studentId);
    if (!st) return { ok: false, message: 'Siswa tidak ditemukan.' };
    if (String(st.pin) !== cleanOld) return { ok: false, message: 'PIN lama tidak sesuai.' };
    st.pin = cleanNew;
    st.pinStatus = 'pribadi';
    st.pinAwalTampil = ''; // Hapus PIN awal agar tidak terlihat lagi
    appState.ui.studentAuth.pinStatus = 'pribadi';
    saveState();
    return { ok: true, message: 'PIN pribadimu berhasil diperbarui! 🔐' };
  }

  /* 4. Kirim Refleksi Siswa */
  async function submitStudentReport(reportData) {
    const session = getSessionById(reportData.sessionId);
    const stStatus = getSessionStatus(session, reportData.guruId, reportData.studentId);
    if (stStatus.status !== 'open') {
      return { ok: false, message: stStatus.lockedReason || 'Sesi ini sedang terkunci.' };
    }

    const report = Object.assign({
      id: 'rep_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      teacherReply: '',
      teacherReplyAt: ''
    }, reportData);

    if (isOnlineMode()) {
      try {
        const json = await apiPost('submitReport', {
          token: appState.ui.studentAuth.token,
          payload: report
        });
        if (!json.ok) return { ok: false, message: json.message || 'Gagal menyimpan refleksi.' };
        const saved = json.report || report;
        appState.reports.unshift(saved);
        return { ok: true, report: saved };
      } catch (err) {
        return { ok: false, message: 'Gagal mengirim ke server: ' + err.message };
      }
    }

    appState.reports.unshift(report);
    saveState();
    return { ok: true, report };
  }

  /* 5. Update Pilihan Tindak Lanjut (Layar 4) */
  async function updateReportFollowup(reportId, followup) {
    const target = appState.reports.find(r => r.id === reportId);
    if (target) target.followup = followup;

    if (isOnlineMode()) {
      try {
        const json = await apiPost('updateFollowup', {
          token: appState.ui.studentAuth.token,
          reportId,
          followup
        });
        return json;
      } catch (err) {
        return { ok: false, message: err.message };
      }
    }
    saveState();
    return { ok: true };
  }

  /* 6. Login Pak / Bu Guru (Verifikasi Server + Isolasi Golongan) */
  async function verifyTeacherPin(guruId, pin) {
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) return { ok: false, message: 'Masukkan PIN terlebih dahulu.' };

    if (isOnlineMode()) {
      try {
        const json = await apiPost('teacherLogin', { guruId, pin: cleanPin });
        if (!json.ok) return { ok: false, message: json.message || 'PIN guru tidak sesuai.' };
        appState.ui.loggedInGuruId = guruId;
        appState.ui.teacherToken = json.token || '';
        // Muat data khusus golongan guru ini saja
        if (Array.isArray(json.students)) {
          const others = appState.students.filter(s => s.guruId !== guruId);
          appState.students = others.concat(json.students);
        }
        appState.reports = Array.isArray(json.reports) ? json.reports : [];
        return { ok: true, teacher: getTeacherById(guruId) };
      } catch (err) {
        return { ok: false, message: 'Gagal terhubung ke server: ' + err.message };
      }
    }

    const teacher = getTeacherById(guruId);
    if (!teacher) return { ok: false, message: 'Akun guru tidak ditemukan.' };
    if (String(teacher.pin) !== cleanPin) return { ok: false, message: 'PIN tidak sesuai.' };
    appState.ui.loggedInGuruId = guruId;
    appState.ui.teacherToken = 'local_guru_' + guruId;
    return { ok: true, teacher };
  }

  /* 7. Daftar Pak / Bu Guru Baru (+ Generate PIN Awal Unik Tiap Murid) */
  async function registerNewTeacher({ nama, kelas, wa, pin, studentLines }) {
    const cleanNama = String(nama || '').trim();
    const cleanKelas = String(kelas || '').trim();
    const cleanWa = normalizeWaNumber(wa);
    const cleanPin = String(pin || '').trim();
    if (!cleanNama || !cleanKelas || !/^\d{4,6}$/.test(cleanPin)) {
      return { ok: false, message: 'Lengkapi Nama Guru, Kelas, dan PIN (4–6 angka).' };
    }

    const parsedStudents = parseStudentLines(studentLines);
    const guruId = 'guru_' + Date.now();
    const newTeacher = { id: guruId, nama: cleanNama, kelas: cleanKelas, wa: cleanWa, pin: cleanPin };
    const newStudents = parsedStudents.map((item, idx) => ({
      id: `s_${Date.now()}_${idx}`,
      guruId,
      nama: item.nama,
      pin: item.pin,
      pinStatus: 'default',
      pinAwalTampil: item.pin
    }));

    if (isOnlineMode()) {
      try {
        const json = await apiPost('registerTeacher', { teacher: newTeacher, students: newStudents });
        if (!json.ok) return { ok: false, message: json.message || 'Gagal mendaftar guru.' };
        appState.teachers.push({ id: guruId, nama: cleanNama, kelas: cleanKelas, wa: cleanWa });
        appState.students.push(...newStudents.map(s => ({ id: s.id, guruId, nama: s.nama, pinStatus: 'default', pinAwalTampil: s.pin })));
        appState.ui.loggedInGuruId = guruId;
        appState.ui.teacherToken = json.token || '';
        appState.reports = [];
        return { ok: true, teacher: getTeacherById(guruId) };
      } catch (err) {
        return { ok: false, message: 'Gagal mendaftar ke server: ' + err.message };
      }
    }

    appState.teachers.push(newTeacher);
    appState.students.push(...newStudents);
    appState.ui.loggedInGuruId = guruId;
    appState.ui.teacherToken = 'local_guru_' + guruId;
    saveState();
    return { ok: true, teacher: newTeacher };
  }

  /* Helper Parsing Daftar Murid: dukung "Nama" atau "Nama | 1234" */
  function parseStudentLines(rawText) {
    return String(rawText || '')
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean)
      .map(line => {
        const parts = line.split('|').map(p => p.trim());
        const nama = parts[0];
        const customPin = parts[1] && /^\d{4,6}$/.test(parts[1]) ? parts[1] : generateRandomPin();
        return { nama, pin: customPin };
      });
  }

  /* 8. Tambah Murid ke Golongan Guru */
  async function addStudentsToGuru(guruId, rawText) {
    const parsed = parseStudentLines(rawText);
    if (!parsed.length) return { ok: false, message: 'Masukkan minimal 1 nama murid.' };

    const existingNames = new Set(getStudentsByGuru(guruId).map(s => s.nama.toLowerCase()));
    const fresh = parsed
      .filter(item => !existingNames.has(item.nama.toLowerCase()))
      .map((item, idx) => ({
        id: `s_${Date.now()}_${idx}`,
        guruId,
        nama: item.nama,
        pin: item.pin,
        pinStatus: 'default',
        pinAwalTampil: item.pin
      }));

    if (!fresh.length) return { ok: false, message: 'Semua nama murid tersebut sudah terdaftar.' };

    if (isOnlineMode()) {
      try {
        const json = await apiPost('addStudents', {
          token: appState.ui.teacherToken,
          guruId,
          students: fresh
        });
        if (!json.ok) return { ok: false, message: json.message || 'Gagal menambah murid.' };
        appState.students.push(...fresh.map(s => ({ id: s.id, guruId, nama: s.nama, pinStatus: 'default', pinAwalTampil: s.pin })));
        return { ok: true, count: fresh.length };
      } catch (err) {
        return { ok: false, message: 'Gagal ke server: ' + err.message };
      }
    }

    appState.students.push(...fresh);
    saveState();
    return { ok: true, count: fresh.length };
  }

  /* 9. Reset PIN Siswa oleh Pak / Bu Guru (Jika Siswa Lupa PIN Pribadi) */
  async function resetStudentPin(guruId, studentId) {
    const newPin = generateRandomPin();
    if (isOnlineMode()) {
      try {
        const json = await apiPost('resetStudentPin', {
          token: appState.ui.teacherToken,
          guruId,
          studentId,
          newPin
        });
        if (!json.ok) return { ok: false, message: json.message || 'Gagal reset PIN.' };
        const st = getStudentById(studentId);
        if (st) { st.pinStatus = 'default'; st.pinAwalTampil = newPin; }
        return { ok: true, newPin };
      } catch (err) {
        return { ok: false, message: 'Gagal ke server: ' + err.message };
      }
    }

    const st = getStudentById(studentId);
    if (!st || st.guruId !== guruId) return { ok: false, message: 'Murid tidak ditemukan.' };
    st.pin = newPin;
    st.pinStatus = 'default';
    st.pinAwalTampil = newPin;
    saveState();
    return { ok: true, newPin };
  }

  /* 10. Simpan Balasan Guru */
  async function saveTeacherReply(reportId, replyText) {
    const clean = String(replyText || '').trim();
    const nowIso = new Date().toISOString();
    const rep = appState.reports.find(r => r.id === reportId);
    if (!rep) return { ok: false, message: 'Laporan tidak ditemukan.' };

    if (isOnlineMode()) {
      try {
        const json = await apiPost('saveReply', {
          token: appState.ui.teacherToken,
          reportId,
          replyText: clean,
          replyAt: nowIso
        });
        if (!json.ok) return { ok: false, message: json.message || 'Gagal menyimpan balasan.' };
        rep.teacherReply = clean;
        rep.teacherReplyAt = nowIso;
        return { ok: true };
      } catch (err) {
        return { ok: false, message: 'Gagal ke server: ' + err.message };
      }
    }

    rep.teacherReply = clean;
    rep.teacherReplyAt = nowIso;
    saveState();
    return { ok: true };
  }

  /* 11. Kelola Bank Pertanyaan */
  async function savePromptChanges() {
    saveState();
    if (isOnlineMode()) {
      try {
        await apiPost('savePrompts', {
          token: appState.ui.teacherToken,
          scheduledPrompts: appState.sessions.filter(s => !s.isBebas).map(s => ({ id: s.id, title: s.title, text: s.prompt })),
          randomPrompts: appState.randomPrompts
        });
      } catch (e) { /* biarkan tetap tersimpan */ }
    }
    return { ok: true };
  }

  /* ---------- Ekspos API ---------- */
  loadState();

  global.RuangJedaData = {
    DEFAULT_SHEET_URL,
    EMOTIONS,
    TRIGGERS,
    STARTER_CHIPS,
    appState,
    getActiveSheetUrl,
    isOnlineMode,
    generateRandomPin,
    saveState,
    resetDefaults,
    escapeHtml,
    getTeacherById,
    getStudentsByGuru,
    getStudentById,
    getReportsByGuru,
    getStudentReports,
    getAnonymousClassCount,
    getEmotionById,
    getTriggerById,
    getSessionById,
    clearStudentAuth,
    getNowDate,
    formatWibClock,
    formatShortDateTime,
    getCountdownText,
    getSessionStatus,
    pickRandomPrompt,
    getStudentBadges,
    normalizeWaNumber,
    buildWaLink,
    buildEmpatheticValidation,
    analyzeReport,
    buildIcsContent,
    buildGoogleCalendarUrl,
    exportSheetCsv,
    initAppData,
    verifyStudentPin,
    changeStudentPin,
    submitStudentReport,
    updateReportFollowup,
    verifyTeacherPin,
    registerNewTeacher,
    addStudentsToGuru,
    resetStudentPin,
    saveTeacherReply,
    savePromptChanges
  };
})(window);
