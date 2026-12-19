/* =====================================================================
   RUANG JEDA ⚡ — PART 4: ANTARMUKA 4 LAYAR, GERBANG PIN & PORTAL GURU
   File: app-ui.js
   ===================================================================== */
(function (global) {
  'use strict';

  const D = global.RuangJedaData;
  if (!D) return;
  const S = D.appState;
  const esc = D.escapeHtml;

  let clockTimer = null;
  let toastTimer = null;
  let activeAnalysisReportId = null;
  let overviewSessionFilter = 'all';

  const $ = (id) => document.getElementById(id);

  /* ---------- Toast Notifikasi & Efek Konfeti ---------- */
  function showToast(msg) {
    const el = $('toast-box');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function fireConfetti() {
    const layer = $('confetti-layer');
    if (!layer) return;
    layer.innerHTML = '';
    const colors = ['#5b6cff', '#16a37f', '#f59e0b', '#ff6b6b', '#a855f7', '#38bdf8'];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.45).toFixed(2) + 's';
      piece.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
      layer.appendChild(piece);
    }
    setTimeout(() => { layer.innerHTML = ''; }, 3000);
  }

  function updateAuraColors(emotionIds) {
    const root = document.documentElement;
    if (!emotionIds || !emotionIds.length) {
      root.style.setProperty('--aura-1', '#ffd6a5');
      root.style.setProperty('--aura-2', '#bde0fe');
      root.style.setProperty('--aura-3', '#caffbf');
      return;
    }
    const emo = D.getEmotionById(emotionIds[0]);
    if (emo && emo.aura) {
      root.style.setProperty('--aura-1', emo.aura[0]);
      root.style.setProperty('--aura-2', emo.aura[1]);
      root.style.setProperty('--aura-3', emo.aura[2]);
    }
  }

  /* ---------- Injeksi Elemen Keamanan Dinamis (Tanpa Ubah index.html) ---------- */
  function ensureSecurityContainers() {
    // 1. Kotak Gerbang PIN Siswa tepat di atas Rak Lencana pada Layar 1
    if (!$('student-pin-gate')) {
      const shelf = $('student-badge-shelf');
      if (shelf && shelf.parentNode) {
        const gate = document.createElement('div');
        gate.id = 'student-pin-gate';
        gate.className = 'hidden';
        gate.style.cssText = 'margin:0 0 16px;padding:14px 16px;border-radius:16px;border:2px solid #d5dcff;background:#f5f7ff;';
        shelf.parentNode.insertBefore(gate, shelf);
      }
    }

    // 2. Modal Ganti PIN Pribadi Siswa di dalam #modal-backdrop
    if (!$('modal-change-pin')) {
      const backdrop = $('modal-backdrop');
      if (backdrop) {
        const modal = document.createElement('div');
        modal.id = 'modal-change-pin';
        modal.className = 'modal-card hidden';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.innerHTML = `
          <div class="modal-head">
            <h3>🔐 Ganti PIN Pribadi</h3>
            <button type="button" class="btn-close-x" data-action="close-modals">✕</button>
          </div>
          <p class="helper-small">
            Buat PIN 4–6 angka yang hanya kamu tahu. Setelah diganti, PIN lama otomatis dihapus dan PIN barumu disimpan terenkripsi di server.
          </p>
          <div class="field-group">
            <label for="cp-old-pin">PIN Saat Ini</label>
            <input id="cp-old-pin" type="password" inputmode="numeric" maxlength="6" class="input-fun" placeholder="Masukkan PIN sekarang" />
          </div>
          <div class="field-group">
            <label for="cp-new-pin">PIN Baru (4–6 angka)</label>
            <input id="cp-new-pin" type="password" inputmode="numeric" maxlength="6" class="input-fun" placeholder="Contoh: 4829" />
          </div>
          <div class="field-group">
            <label for="cp-confirm-pin">Ulangi PIN Baru</label>
            <input id="cp-confirm-pin" type="password" inputmode="numeric" maxlength="6" class="input-fun" placeholder="Ketik ulang PIN baru" />
          </div>
          <button id="btn-save-new-pin" type="button" class="btn-primary-fun full" data-action="submit-change-pin">
            Simpan PIN Pribadi 🔐
          </button>
        `;
        backdrop.appendChild(modal);
      }
    }
  }

  /* ---------- Manajemen Tampilan Utama (Siswa vs Portal Guru) ---------- */
  function renderApp() {
    const inTeacherPortal = Boolean(S.ui.loggedInGuruId && !S.ui.isPreviewMode);
    $('student-view').classList.toggle('hidden', inTeacherPortal);
    $('app-topbar').classList.toggle('hidden', inTeacherPortal);
    $('teacher-view').classList.toggle('hidden', !inTeacherPortal);
    $('preview-banner').classList.toggle('hidden', !(S.ui.loggedInGuruId && S.ui.isPreviewMode));

    if (inTeacherPortal) {
      renderTeacherPortal();
    } else {
      renderStudentView();
    }
  }

  /* =====================================================================
     BAGIAN A — TAMPILAN SISWA (4 LAYAR + GERBANG PIN + RECAP MINIMALIS)
     ===================================================================== */
  function renderStudentView() {
    updateStepper();
    for (let i = 1; i <= 4; i++) {
      $('step-' + i).classList.toggle('hidden', S.ui.currentStep !== i);
    }

    if (S.ui.currentStep === 1) renderStep1();
    else if (S.ui.currentStep === 2) renderStep2();
    else if (S.ui.currentStep === 3) renderStep3();
    else if (S.ui.currentStep === 4) renderStep4();
  }

  function updateStepper() {
    const pills = document.querySelectorAll('#progress-bar-wrap .step-pill');
    pills.forEach(p => {
      const num = Number(p.getAttribute('data-step'));
      p.classList.remove('active', 'done');
      if (num === S.ui.currentStep) p.classList.add('active');
      else if (num < S.ui.currentStep) p.classList.add('done');
    });
  }

  function renderStep1() {
    // 1. Dropdown Pilih Pak / Bu Guru
    const guruSelect = $('select-guru');
    const prevGuru = S.ui.activeGuruId;
    let guruOpts = '<option value="">— Pilih Pak / Bu Guru —</option>';
    S.teachers.forEach(t => {
      guruOpts += `<option value="${esc(t.id)}"${t.id === prevGuru ? ' selected' : ''}>${esc(t.nama)} (${esc(t.kelas)})</option>`;
    });
    guruSelect.innerHTML = guruOpts;

    const guru = D.getTeacherById(S.ui.activeGuruId);

    // Perbarui catatan privasi & header pakai nama guru (tanpa istilah wali kelas)
    $('privacy-note-text').innerHTML = guru
      ? `🔒 Ruang aman: ceritamu hanya bisa dibaca oleh <strong>${esc(guru.nama)}</strong> dan tidak memengaruhi nilai rapor, kecuali ada hal yang membahayakan keselamatanmu.`
      : `🔒 Ruang aman: ceritamu hanya dibaca oleh Pak / Bu Guru yang kamu pilih dan tidak memengaruhi nilai rapor, kecuali ada hal yang membahayakan keselamatanmu.`;

    // Social Proof Anonim Golongan
    const proofEl = $('social-proof-pill');
    if (guru) {
      const count = D.getAnonymousClassCount(guru.id);
      if (count > 0) {
        proofEl.textContent = `✨ ${count} teman di ${guru.kelas} sudah sempat mampir ke Ruang Jeda`;
        proofEl.classList.remove('hidden');
      } else {
        proofEl.textContent = `✨ Yuk jadi yang pertama cek stamina di ${guru.kelas}!`;
        proofEl.classList.remove('hidden');
      }
    } else {
      proofEl.classList.add('hidden');
    }

    // 2. Dropdown Pilih Nama Siswa (Terfilter sesuai Guru)
    const siswaSelect = $('select-siswa');
    if (!guru) {
      siswaSelect.disabled = true;
      siswaSelect.innerHTML = '<option value="">— Pilih Pak / Bu Guru dulu —</option>';
      S.ui.activeStudentId = '';
      D.clearStudentAuth();
    } else {
      const list = D.getStudentsByGuru(guru.id);
      siswaSelect.disabled = false;
      let stOpts = '<option value="">— Pilih namamu —</option>';
      list.forEach(st => {
        stOpts += `<option value="${esc(st.id)}"${st.id === S.ui.activeStudentId ? ' selected' : ''}>${esc(st.nama)}</option>`;
      });
      siswaSelect.innerHTML = stOpts;
    }

    // 3. Gerbang PIN & Status Keamanan Siswa
    renderStudentPinGate(guru);

    // 4. Rak Lencana Pribadi (Hanya tampil jika PIN siswa sudah terverifikasi!)
    renderStudentBadges();

    // 5. Jam WIB & Kartu Sesi (Sesi Bebas + 4 Terjadwal)
    updateWibClockUI();
    renderSessionCards(guru);

    // 6. Tombol Lanjut Step 2
    const isVerified = isCurrentStudentVerified();
    $('btn-to-step-2').disabled = !(guru && S.ui.activeStudentId && isVerified && S.ui.selectedSessionId);
  }

  function isCurrentStudentVerified() {
    return Boolean(
      S.ui.activeStudentId &&
      S.ui.studentAuth.verified &&
      S.ui.studentAuth.studentId === S.ui.activeStudentId
    );
  }

  function renderStudentPinGate(guru) {
    const gate = $('student-pin-gate');
    if (!gate) return;

    if (!guru || !S.ui.activeStudentId) {
      gate.classList.add('hidden');
      gate.innerHTML = '';
      return;
    }

    const st = D.getStudentById(S.ui.activeStudentId);
    const firstName = st ? st.nama.split(' ')[0] : 'Kamu';
    gate.classList.remove('hidden');

    if (!isCurrentStudentVerified()) {
      const demoHint = !D.isOnlineMode() && st && st.pinAwalTampil
        ? `<div style="font-size:0.75rem;color:#5b6cff;font-weight:800;margin-top:4px;">💡 Mode Demo Offline — PIN awal ${esc(firstName)}: <code>${esc(st.pinAwalTampil)}</code></div>`
        : '';

      gate.style.background = '#f5f7ff';
      gate.style.borderColor = '#cfd8ff';
      gate.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong style="font-size:0.9rem;">🔐 Masukkan PIN Pribadi ${esc(firstName)}</strong>
          <span style="font-size:0.74rem;color:#5f657d;font-weight:700;">Menjaga catatanmu tidak diintip teman</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="student-pin-input" type="password" inputmode="numeric" maxlength="6" class="input-fun" style="flex:1;min-width:160px;" placeholder="Ketik PIN 4–6 angka..." />
          <button id="btn-verify-student-pin" type="button" class="btn-primary-fun" data-action="verify-student-pin">Buka Ruangku 🔓</button>
        </div>
        ${demoHint}
        <div style="font-size:0.75rem;color:#5f657d;margin-top:6px;">
          Lupa PIN? Minta <strong>${esc(guru.nama)}</strong> untuk reset PIN-mu ya.
        </div>
      `;
      return;
    }

    // Jika sudah terverifikasi: tampilkan status aman + ajakan ganti PIN default
    const isDefaultPin = S.ui.studentAuth.pinStatus !== 'pribadi';
    gate.style.background = isDefaultPin ? '#fff9e6' : '#e7fbf4';
    gate.style.borderColor = isDefaultPin ? '#f5d27a' : '#8ee0c8';
    gate.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div style="font-size:0.84rem;">
          ${isDefaultPin
            ? `<strong>🔓 Ruang ${esc(firstName)} terbuka (masih PIN awal)</strong><div style="color:#7c5800;font-size:0.78rem;">Yuk ganti ke PIN pribadimu sendiri biar catatanmu makin aman!</div>`
            : `<strong>🛡️ Ruang ${esc(firstName)} terbuka • PIN Pribadi Aktif</strong><div style="color:#0e7259;font-size:0.78rem;">Hanya kamu dan ${esc(guru.nama)} yang bisa melihat catatan ini.</div>`
          }
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn-mini-soft" style="${isDefaultPin ? 'background:#5b6cff;color:#fff;border-color:#5b6cff;' : ''}" data-action="open-change-pin">
            🔑 ${isDefaultPin ? 'Ganti PIN Default' : 'Ubah PIN'}
          </button>
          <button type="button" class="btn-mini-soft" data-action="lock-student-session">🔒 Kunci</button>
        </div>
      </div>
    `;
  }

  function renderStudentBadges() {
    const shelf = $('student-badge-shelf');
    if (!isCurrentStudentVerified()) {
      shelf.classList.add('hidden');
      shelf.innerHTML = '';
      return;
    }
    const badges = D.getStudentBadges(S.ui.activeGuruId, S.ui.activeStudentId);
    const unlockedCount = badges.filter(b => b.unlocked).length;
    shelf.classList.remove('hidden');
    shelf.innerHTML = `
      <div class="badge-shelf-head">
        <span>🏅 Koleksi Lencana Pribadimu</span>
        <span>${unlockedCount}/${badges.length} terbuka</span>
      </div>
      <div class="badge-chips">
        ${badges.map(b => `<span class="badge-chip${b.unlocked ? '' : ' locked'}">${b.icon} ${esc(b.label)}</span>`).join('')}
      </div>
    `;
  }

  function updateWibClockUI() {
    const el = $('wib-clock-pill');
    if (!el) return;
    const simTag = S.settings.simulatedDate ? ' (Simulasi)' : '';
    el.textContent = '🕒 ' + D.formatWibClock() + simTag;
  }

  function renderMiniRecapHTML(report, guru) {
    if (!report) return '';
    const guruName = guru ? guru.nama : 'Guru';
    const emoLabels = (report.emotions || []).map(id => D.getEmotionById(id).label).join(', ');
    const snippet = (report.promptAnswer || report.story || '').trim();

    let replyBlock = '';
    if (report.followup === 'reply') {
      if (report.teacherReply) {
        replyBlock = `
          <div class="mini-reply-box">
            <strong>💌 Balasan dari ${esc(guruName)}</strong>
            <div>${esc(report.teacherReply)}</div>
          </div>`;
      } else {
        replyBlock = `<span class="mini-wait-pill">⏳ Menunggu balasan singkat dari ${esc(guruName)}</span>`;
      }
    } else if (report.followup === 'japri') {
      replyBlock = `<span class="mini-wait-pill" style="background:#e9fbf0;color:#15803d;">💬 Kamu memilih jalur japri WA ke ${esc(guruName)}</span>`;
    } else {
      replyBlock = `<div style="font-size:0.73rem;color:#5f657d;font-weight:700;">✅ Cukup dibaca oleh ${esc(guruName)}</div>`;
    }

    return `
      <div class="mini-recap">
        <div class="mini-recap-meta">
          <span>⚡ ${report.energy}%</span>
          <span>• ${esc(emoLabels || 'Refleksi')}</span>
          <span style="margin-left:auto;font-size:0.7rem;color:#6b7280;">${esc(D.formatShortDateTime(report.timestamp))}</span>
        </div>
        ${snippet ? `<div class="mini-recap-quote">“${esc(snippet)}”</div>` : ''}
        ${replyBlock}
      </div>
    `;
  }

  function renderSessionCards(guru) {
    const verified = isCurrentStudentVerified();
    const bebasSession = S.sessions.find(s => s.isBebas);
    const scheduledSessions = S.sessions.filter(s => !s.isBebas);

    // 1. Kartu Ruang Cerita Bebas (Netral sebelum dipilih, baru hijau saat diklik)
    if (bebasSession) {
      const info = D.getSessionStatus(bebasSession, S.ui.activeGuruId, S.ui.activeStudentId);
      const isSelected = verified && S.ui.selectedSessionId === bebasSession.id;
      const historyList = verified ? (info.bebasHistory || []) : [];

      let historyHtml = '';
      if (historyList.length) {
        const shown = historyList.slice(0, 2);
        historyHtml = `
          <div class="mini-bebas-history">
            <div style="font-size:0.74rem;font-weight:800;color:#4151e3;">📝 Recap Bebas Terakhirmu (${historyList.length} catatan):</div>
            ${shown.map(r => renderMiniRecapHTML(r, guru)).join('')}
          </div>`;
      }

      $('session-bebas-slot').innerHTML = `
        <div class="session-card is-bebas${isSelected ? ' is-selected' : ''}" data-action="select-session" data-id="${esc(bebasSession.id)}">
          <div class="session-top">
            <div class="session-title-wrap">
              <span class="session-ico">${bebasSession.ico}</span>
              <div>
                <div class="session-title">${esc(bebasSession.title)}</div>
                <div class="session-desc">${esc(bebasSession.subtitle)}</div>
              </div>
            </div>
            <span class="status-pill ${isSelected ? 'selected' : 'open'}">
              ${isSelected ? '✓ Terpilih' : '👆 Ketuk untuk pilih'}
            </span>
          </div>
          ${historyHtml}
        </div>
      `;
    }

    // 2. Grid 4 Sesi Terjadwal Nataru
    let html = '';
    scheduledSessions.forEach(sess => {
      const info = D.getSessionStatus(sess, S.ui.activeGuruId, S.ui.activeStudentId);
      const isSelected = verified && S.ui.selectedSessionId === sess.id;

      let cardCls = 'session-card';
      let pillCls = 'open';
      let pillTxt = '👆 Ketuk untuk pilih';

      if (info.status === 'done') {
        cardCls += ' is-done';
        pillCls = 'done';
        pillTxt = '✅ Selesai & Terkunci';
      } else if (info.status === 'locked') {
        cardCls += ' is-locked';
        pillCls = 'locked';
        pillTxt = '🔒 Terkunci';
      } else if (isSelected) {
        cardCls += ' is-selected';
        pillCls = 'selected';
        pillTxt = '✓ Terpilih';
      }

      html += `
        <div class="${cardCls}" data-action="select-session" data-id="${esc(sess.id)}">
          <div class="session-top">
            <div class="session-title-wrap">
              <span class="session-ico">${sess.ico}</span>
              <div>
                <div class="session-title">${esc(sess.title)}</div>
                <div class="session-desc">${esc(sess.subtitle)}</div>
              </div>
            </div>
            <span class="status-pill ${pillCls}">${pillTxt}</span>
          </div>
          ${info.status === 'locked' ? `
            <div class="countdown-row">
              <span>⏳ ${esc(info.countdown)}</span>
              <button type="button" class="btn-mini-soft" style="padding:3px 8px;font-size:0.7rem;" data-action="open-reminder">⏰ Alarm</button>
            </div>
          ` : ''}
          ${info.status === 'done' && info.existingReport ? renderMiniRecapHTML(info.existingReport, guru) : ''}
        </div>
      `;
    });
    $('session-scheduled-grid').innerHTML = html;
  }

  /* ---------- Layar 2: Cek Stamina, Emosi & Pemicu ---------- */
  function renderStep2() {
    const sess = D.getSessionById(S.ui.selectedSessionId);
    $('step2-session-pill').textContent = `${sess.ico} ${sess.title}`;

    const slider = $('energy-slider');
    slider.value = S.ui.draft.energy;
    updateBatteryUI(S.ui.draft.energy);

    // 8 Stiker Emosi SVG
    const chosenEmos = S.ui.draft.emotions;
    $('emotion-hint').textContent = `${chosenEmos.length}/2 dipilih`;
    $('emotion-grid').innerHTML = D.EMOTIONS.map(e => {
      const sel = chosenEmos.includes(e.id);
      return `
        <button type="button" class="emotion-btn${sel ? ' selected' : ''}" data-action="toggle-emotion" data-id="${esc(e.id)}">
          ${e.svg}
          <span>${esc(e.label)}</span>
        </button>`;
    }).join('');

    // Tag Pemicu 1-Klik (termasuk Urusan Hati / Gebetan)
    const chosenTrig = S.ui.draft.triggers;
    $('trigger-grid').innerHTML = D.TRIGGERS.map(t => {
      const sel = chosenTrig.includes(t.id);
      return `
        <button type="button" class="trigger-chip${sel ? ' selected' : ''}" data-action="toggle-trigger" data-id="${esc(t.id)}">
          ${esc(t.label)}
        </button>`;
    }).join('');

    $('btn-to-step-3').disabled = chosenEmos.length === 0;
  }

  function updateBatteryUI(val) {
    const num = Number(val);
    const fill = $('battery-fill');
    const face = $('battery-face');
    const pct = $('energy-percent-label');
    const status = $('energy-status-text');

    pct.textContent = num + '%';
    fill.style.width = Math.max(8, num) + '%';

    if (num <= 20) {
      fill.style.background = 'linear-gradient(90deg, #f87171, #ef4444)';
      face.textContent = '🪫';
      status.textContent = 'Mode Hemat Daya • Butuh Istirahat';
    } else if (num <= 45) {
      fill.style.background = 'linear-gradient(90deg, #fbbf24, #f59e0b)';
      face.textContent = '😮‍💨';
      status.textContent = 'Agak Lowbat • Pelan-pelan ya';
    } else if (num <= 75) {
      fill.style.background = 'linear-gradient(90deg, #34d399, #10b981)';
      face.textContent = '🙂';
      status.textContent = 'Lumayan Fit! ⚡';
    } else {
      fill.style.background = 'linear-gradient(90deg, #38bdf8, #5b6cff)';
      face.textContent = '🤩';
      status.textContent = 'Penuh Energi! Siap Tanding ⚡';
    }
  }

  /* ---------- Layar 3: Time-Out (Pertanyaan Refleksi + Cerita Opsional) ---------- */
  function renderStep3() {
    const sess = D.getSessionById(S.ui.selectedSessionId);
    $('step3-session-pill').textContent = `${sess.ico} ${sess.title}`;

    const rerollBtn = $('btn-reroll-prompt');
    const badge = $('step3-prompt-badge');

    if (sess.isBebas) {
      if (!S.ui.draft.promptText) {
        const picked = D.pickRandomPrompt('');
        S.ui.draft.promptId = picked.id;
        S.ui.draft.promptText = picked.text;
      }
      badge.textContent = '🎲 Pertanyaan Acak Sesi Bebas';
      rerollBtn.classList.remove('hidden');
    } else {
      S.ui.draft.promptId = sess.id;
      S.ui.draft.promptText = sess.prompt;
      badge.textContent = `📅 Momen ${sess.dateLabel}`;
      rerollBtn.classList.add('hidden');
    }

    $('step3-prompt-text').textContent = S.ui.draft.promptText;
    $('prompt-answer-input').value = S.ui.draft.promptAnswer || '';
    $('story-input').value = S.ui.draft.story || '';

    $('starter-chips-wrap').innerHTML = D.STARTER_CHIPS.map((txt, idx) =>
      `<button type="button" class="starter-chip" data-action="use-starter" data-index="${idx}">+ ${esc(txt)}</button>`
    ).join('');
  }

  /* ---------- Layar 4: Finish! (Cermin Diri + Opsi Tindak Lanjut / Japri) ---------- */
  function renderStep4() {
    const guru = D.getTeacherById(S.ui.activeGuruId);
    const guruName = guru ? guru.nama : 'Pak / Bu Guru';
    const report = S.reports.find(r => r.id === S.ui.lastSavedReportId);
    if (!report) {
      S.ui.currentStep = 1;
      renderStudentView();
      return;
    }

    const emoNames = (report.emotions || []).map(id => D.getEmotionById(id).label).join(' & ');
    const trigNames = (report.triggers || []).map(id => D.getTriggerById(id).label).join(', ');
    const validation = D.buildEmpatheticValidation(report, guru);

    $('mirror-card-content').innerHTML = `
      <div class="mirror-top">
        <span class="pill-nudge">🏆 Pit Stop Selesai!</span>
        <span style="font-size:0.78rem;font-weight:800;color:#0e7259;">Tersimpan aman untuk ${esc(guruName)}</span>
      </div>
      <h3>Kartu Cermin Diri — ${esc(report.studentName)}</h3>
      <div class="mirror-validation">${esc(validation)}</div>
      <div class="mirror-stats">
        <span class="stat-tag">⚡ Baterai ${report.energy}%</span>
        <span class="stat-tag">🎭 ${esc(emoNames)}</span>
        ${trigNames ? `<span class="stat-tag">🎯 ${esc(trigNames)}</span>` : ''}
      </div>
    `;

    $('followup-heading').textContent = `Setelah catatan ini masuk ke ${guruName}, kamu maunya bagaimana?`;

    const opts = [
      { id: 'read_only', title: `👀 Cukup dibaca ${guruName}`, desc: 'Tidak perlu dibalas, lega sudah bercerita.' },
      { id: 'reply', title: `💌 Boleh dibalas singkat`, desc: `Balasan ${guruName} akan muncul di kartu sesimu.` },
      { id: 'japri', title: `💬 Ingin ngobrol / japri`, desc: `Langsung muncul tombol WhatsApp ke ${guruName}.` }
    ];

    $('followup-options-wrap').innerHTML = opts.map(o => `
      <button type="button" class="followup-btn${report.followup === o.id ? ' selected' : ''}" data-action="choose-followup" data-id="${o.id}">
        <strong>${esc(o.title)}</strong>
        <span>${esc(o.desc)}</span>
      </button>
    `).join('');

    const waBox = $('wa-action-box');
    if (report.followup === 'japri') {
      const waUrl = D.buildWaLink(guru, report.studentName);
      waBox.classList.remove('hidden');
      waBox.innerHTML = waUrl
        ? `<div>
            <strong style="font-size:0.86rem;">Jalur WhatsApp ke ${esc(guruName)} siap dipakai</strong>
            <div style="font-size:0.78rem;color:#166534;">Pesan pembuka sudah disiapkan biar kamu nggak bingung mulai chat.</div>
          </div>
          <a href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn-wa-direct">💬 Chat ${esc(guruName)} Sekarang</a>`
        : `<div style="font-size:0.82rem;">Nomor WhatsApp ${esc(guruName)} belum diisi, tapi status permintaan japrimu sudah ditandai prioritas!</div>`;
    } else {
      waBox.classList.add('hidden');
      waBox.innerHTML = '';
    }
  }

  /* =====================================================================
     BAGIAN B — PORTAL PAK / BU GURU (4 TAB + ISOLASI DATA + ANALISIS)
     ===================================================================== */
  function renderTeacherPortal() {
    const guru = D.getTeacherById(S.ui.loggedInGuruId);
    if (!guru) return;

    $('teacher-name-title').textContent = `Ruang ${guru.nama}`;
    $('teacher-class-sub').textContent = `${guru.kelas} • ${D.isOnlineMode() ? '🟢 Terhubung Server Google Sheets' : '🟡 Mode Demo Offline'}`;
    $('btn-anon-mode').textContent = `🎭 Mode Presentasi: ${S.ui.anonMode ? 'ON' : 'OFF'}`;

    document.querySelectorAll('#teacher-tabs .tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === S.ui.activeTab);
    });

    ['overview', 'roster', 'prompts', 'database'].forEach(t => {
      $('tab-panel-' + t).classList.toggle('hidden', S.ui.activeTab !== t);
    });

    if (S.ui.activeTab === 'overview') renderTabOverview(guru);
    else if (S.ui.activeTab === 'roster') renderTabRoster(guru);
    else if (S.ui.activeTab === 'prompts') renderTabPrompts(guru);
    else if (S.ui.activeTab === 'database') renderTabDatabase(guru);
  }

  function displayStudentName(name, studentId) {
    if (!S.ui.anonMode) return name;
    const list = D.getStudentsByGuru(S.ui.loggedInGuruId);
    const idx = list.findIndex(s => s.id === studentId);
    return `Murid #${idx >= 0 ? idx + 1 : '?'}`;
  }

  /* ---------- Tab 1: Ringkasan, Simulasi Jadwal & Analisis Laporan ---------- */
  function renderTabOverview(guru) {
    const students = D.getStudentsByGuru(guru.id);
    const reports = D.getReportsByGuru(guru.id);
    const uniqueReporters = new Set(reports.map(r => r.studentId)).size;
    const avgEnergy = reports.length ? Math.round(reports.reduce((a, b) => a + Number(b.energy || 0), 0) / reports.length) : 0;

    // Hitung analisis untuk setiap laporan
    const enriched = reports.map(r => {
      const stHistory = reports.filter(x => x.studentId === r.studentId);
      return { report: r, analysis: D.analyzeReport(r, stHistory, guru) };
    });

    const redCount = enriched.filter(x => x.analysis.risk === 'red').length;

    // Hitung sebaran emosi & pemicu
    const emoCounts = {};
    const trigCounts = {};
    reports.forEach(r => {
      (r.emotions || []).forEach(e => { emoCounts[e] = (emoCounts[e] || 0) + 1; });
      (r.triggers || []).forEach(t => { trigCounts[t] = (trigCounts[t] || 0) + 1; });
    });

    const maxEmo = Math.max(1, ...Object.values(emoCounts));
    const emoBars = Object.entries(emoCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, cnt]) => `
        <div class="bar-row">
          <span>${esc(D.getEmotionById(id).label)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / maxEmo) * 100)}%"></div></div>
          <span>${cnt}</span>
        </div>`).join('') || '<p class="helper-small">Belum ada data emosi.</p>';

    const maxTrig = Math.max(1, ...Object.values(trigCounts));
    const trigBars = Object.entries(trigCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, cnt]) => `
        <div class="bar-row">
          <span>${esc(D.getTriggerById(id).label)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / maxTrig) * 100)}%;background:#16a37f;"></div></div>
          <span>${cnt}</span>
        </div>`).join('') || '<p class="helper-small">Belum ada data pemicu.</p>';

    // Filter laporan per sesi & urutkan prioritas (Merah -> Kuning -> Hijau -> terbaru)
    const filtered = enriched
      .filter(x => overviewSessionFilter === 'all' || x.report.sessionId === overviewSessionFilter)
      .sort((a, b) => b.analysis.riskScore - a.analysis.riskScore || new Date(b.report.timestamp) - new Date(a.report.timestamp));

    const triageHtml = filtered.map(({ report: r, analysis: an }) => {
      const sess = D.getSessionById(r.sessionId);
      const emos = (r.emotions || []).map(id => D.getEmotionById(id).label).join(', ');
      const trigs = (r.triggers || []).map(id => D.getTriggerById(id).label).join(', ');
      const statusBalas = r.followup === 'read_only'
        ? '👀 Minta cukup dibaca'
        : r.teacherReply
          ? '✅ Sudah dibalas'
          : r.followup === 'japri'
            ? '📱 Minta Japri WA'
            : '⏳ Menunggu balasan singkat';

      return `
        <div class="triage-item risk-${an.risk}">
          <div style="flex:1;min-width:240px;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:5px;">
              <strong>${esc(displayStudentName(r.studentName, r.studentId))}</strong>
              <span class="risk-badge ${an.risk}">${an.riskLabel}</span>
              <span class="status-pill open">${esc(sess.title)}</span>
              <span style="font-size:0.74rem;color:#6b7280;">${esc(D.formatShortDateTime(r.timestamp))}</span>
            </div>
            <div style="font-size:0.82rem;margin-bottom:4px;">
              <strong>⚡ ${r.energy}%</strong> • 🎭 ${esc(emos)} ${trigs ? `• 🎯 ${esc(trigs)}` : ''}
            </div>
            <div style="font-size:0.83rem;color:#4b5563;">
              “${esc((r.promptAnswer || r.story || '(Tidak menulis teks)').slice(0, 140))}”
            </div>
            <div style="font-size:0.76rem;font-weight:800;margin-top:5px;color:#4151e3;">${statusBalas}</div>
          </div>
          <div>
            <button type="button" class="btn-primary-fun" style="padding:9px 14px;font-size:0.84rem;" data-action="open-analysis" data-id="${esc(r.id)}">
              🧠 Analisis &amp; Balas
            </button>
          </div>
        </div>
      `;
    }).join('') || '<p class="helper-small">Belum ada laporan refleksi masuk pada filter ini.</p>';

    // Kontrol Simulasi Tanggal & Override Kunci Jadwal WIB
    const scheduled = S.sessions.filter(s => !s.isBebas);
    const overrideControls = scheduled.map(s => {
      const cur = (S.settings.sessionOverrides || {})[s.id] || 'auto';
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #f0eef7;font-size:0.82rem;">
          <span><strong>${esc(s.title)}</strong> (${esc(s.dateLabel)})</span>
          <select class="input-fun" style="width:auto;padding:5px 10px;font-size:0.78rem;" data-action="override-session" data-id="${esc(s.id)}">
            <option value="auto"${cur === 'auto' ? ' selected' : ''}>Otomatis WIB</option>
            <option value="open"${cur === 'open' ? ' selected' : ''}>🔓 Paksa Buka</option>
            <option value="locked"${cur === 'locked' ? ' selected' : ''}>🔒 Paksa Kunci</option>
          </select>
        </div>`;
    }).join('');

    $('tab-panel-overview').innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><span>Murid Terdaftar</span><strong>${students.length}</strong></div>
        <div class="kpi-card"><span>Sudah Melapor</span><strong>${uniqueReporters}/${students.length}</strong></div>
        <div class="kpi-card"><span>Prioritas Merah 🔴</span><strong style="color:#dc2626;">${redCount}</strong></div>
        <div class="kpi-card"><span>Rata-rata Energi</span><strong>${avgEnergy}%</strong></div>
      </div>

      <div class="form-grid-2">
        <div class="panel-card">
          <h3 style="margin-bottom:10px;">🎭 Sebaran Emosi Terbanyak</h3>
          ${emoBars}
        </div>
        <div class="panel-card">
          <h3 style="margin-bottom:10px;">🎯 Pemicu Paling Sering</h3>
          ${trigBars}
        </div>
      </div>

      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <h3>🧠 Daftar Laporan &amp; Prioritas Pendampingan</h3>
          <select id="filter-overview-session" class="input-fun" style="width:auto;padding:7px 12px;font-size:0.82rem;">
            <option value="all"${overviewSessionFilter === 'all' ? ' selected' : ''}>Semua Sesi (${reports.length})</option>
            ${S.sessions.map(s => `<option value="${esc(s.id)}"${overviewSessionFilter === s.id ? ' selected' : ''}>${esc(s.title)}</option>`).join('')}
          </select>
        </div>
        ${triageHtml}
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:8px;">⏰ Kontrol Kunci Jadwal WIB &amp; Pratinjau Tanggal</h3>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <label style="font-size:0.82rem;font-weight:800;">Simulasi Tanggal (untuk uji coba):</label>
          <select id="select-sim-date" class="input-fun" style="width:auto;padding:6px 12px;font-size:0.82rem;">
            <option value=""${!S.settings.simulatedDate ? ' selected' : ''}>Waktu Nyata WIB Sekarang</option>
            <option value="2026-12-19"${S.settings.simulatedDate === '2026-12-19' ? ' selected' : ''}>19 Des 2026 (Semua terjadwal terkunci)</option>
            <option value="2026-12-21"${S.settings.simulatedDate === '2026-12-21' ? ' selected' : ''}>21 Des 2026 (Sesi 1 terbuka)</option>
            <option value="2026-12-25"${S.settings.simulatedDate === '2026-12-25' ? ' selected' : ''}>25 Des 2026 (Sesi 1–2 terbuka)</option>
            <option value="2026-12-29"${S.settings.simulatedDate === '2026-12-29' ? ' selected' : ''}>29 Des 2026 (Sesi 1–3 terbuka)</option>
            <option value="2027-01-02"${S.settings.simulatedDate === '2027-01-02' ? ' selected' : ''}>2 Jan 2027 (Semua sesi terbuka)</option>
          </select>
        </div>
        ${overrideControls}
      </div>
    `;
  }

  /* ---------- Tab 2: Daftar Murid, Manajemen PIN & Link Khusus ---------- */
  function renderTabRoster(guru) {
    const students = D.getStudentsByGuru(guru.id);
    const reports = D.getReportsByGuru(guru.id);
    const shareUrl = `${global.location.origin}${global.location.pathname}?guruId=${encodeURIComponent(guru.id)}`;

    const rows = students.map((st, idx) => {
      const stReps = reports.filter(r => r.studentId === st.id);
      const countScheduled = new Set(stReps.filter(r => r.sessionId !== 'bebas').map(r => r.sessionId)).size;
      const countBebas = stReps.filter(r => r.sessionId === 'bebas').length;
      const isPrivate = st.pinStatus === 'pribadi';
      const pinBadge = isPrivate
        ? `<span class="risk-badge green">🔐 Pribadi (Terenkripsi)</span>`
        : `<span class="risk-badge yellow">PIN Awal: <strong>${esc(st.pinAwalTampil || st.pin || '—')}</strong></span>`;

      const waShareText = isPrivate
        ? `Halo ${st.nama}, ini tautan Ruang Jeda dari ${guru.nama}: ${shareUrl} — silakan masuk pakai PIN pribadimu ya!`
        : `Halo ${st.nama}, ini tautan Ruang Jeda dari ${guru.nama}: ${shareUrl} — PIN awalmu: ${st.pinAwalTampil || st.pin}. Setelah masuk, langsung ganti ke PIN pribadimu ya!`;
      const waReminderUrl = `https://wa.me/?text=${encodeURIComponent(waShareText)}`;

      return `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${esc(displayStudentName(st.nama, st.id))}</strong></td>
          <td>${pinBadge}</td>
          <td>${countScheduled}/4 Sesi • ${countBebas} Bebas</td>
          <td style="white-space:nowrap;">
            <button type="button" class="btn-mini-soft" data-action="reset-student-pin" data-id="${esc(st.id)}">🔄 Reset PIN</button>
            <a href="${esc(waReminderUrl)}" target="_blank" rel="noopener noreferrer" class="btn-mini-soft" style="text-decoration:none;display:inline-block;">📩 Kirim WA</a>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="5">Belum ada murid terdaftar.</td></tr>';

    $('tab-panel-roster').innerHTML = `
      <div class="panel-card">
        <h3 style="margin-bottom:6px;">🔗 Tautan Khusus Golongan ${esc(guru.nama)} (${esc(guru.kelas)})</h3>
        <p class="helper-small">Bagikan link ini ke grup kelas agar pilihan <strong>${esc(guru.nama)}</strong> langsung terpilih otomatis.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="share-guru-link" type="text" readonly class="input-fun" style="flex:1;min-width:220px;" value="${esc(shareUrl)}" />
          <button type="button" class="btn-primary-fun" data-action="copy-guru-link">📋 Salin Link</button>
        </div>
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:6px;">➕ Tambah Murid ke Golongan ${esc(guru.nama)}</h3>
        <p class="helper-small">Tulis 1 nama per baris. PIN awal 4 angka otomatis dibuatkan acak, atau tentukan manual dengan format <code>Nama | 1234</code> (misal 4 digit terakhir NIS).</p>
        <textarea id="bulk-add-students" rows="3" class="textarea-fun" placeholder="Nadia Putri&#10;Raka Pratama | 4021"></textarea>
        <div style="margin-top:10px;">
          <button type="button" class="btn-primary-fun" data-action="add-students-bulk">+ Tambahkan Murid</button>
        </div>
      </div>

      <div class="panel-card" style="overflow-x:auto;">
        <h3 style="margin-bottom:10px;">👥 Monitoring &amp; Keamanan PIN Murid (${students.length} Anak)</h3>
        <table class="roster-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nama Murid</th>
              <th>Status PIN</th>
              <th>Progres</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  /* ---------- Tab 3: Kelola Bank Pertanyaan (Terplot & Acak) ---------- */
  function renderTabPrompts() {
    const scheduled = S.sessions.filter(s => !s.isBebas);
    const schedHtml = scheduled.map(s => `
      <div class="field-group">
        <label>${s.ico} ${esc(s.title)} (${esc(s.subtitle)})</label>
        <textarea class="textarea-fun scheduled-prompt-input" rows="2" data-session-id="${esc(s.id)}">${esc(s.prompt)}</textarea>
      </div>
    `).join('');

    const randomHtml = S.randomPrompts.map(p => `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:9px 11px;border:1.5px solid #eceaf4;border-radius:12px;margin-bottom:8px;">
        <div>
          <span class="status-pill open" style="margin-bottom:4px;display:inline-block;">${esc(p.category)}</span>
          <div style="font-size:0.85rem;">${esc(p.text)}</div>
        </div>
        <button type="button" class="btn-mini-danger" data-action="delete-random-prompt" data-id="${esc(p.id)}">Hapus</button>
      </div>
    `).join('');

    $('tab-panel-prompts').innerHTML = `
      <div class="panel-card">
        <h3 style="margin-bottom:10px;">📅 4 Pertanyaan Terplot (Sesi Terjadwal)</h3>
        ${schedHtml}
        <button type="button" class="btn-primary-fun" data-action="save-scheduled-prompts">💾 Simpan Pertanyaan Terjadwal</button>
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:10px;">🎲 Bank Pertanyaan Acak — Ruang Cerita Bebas (${S.randomPrompts.length})</h3>
        <div class="form-grid-2">
          <div class="field-group">
            <label for="new-prompt-cat">Kategori</label>
            <select id="new-prompt-cat" class="input-fun">
              <option value="Mengenal Diri">Mengenal Diri</option>
              <option value="Energi &amp; Kebiasaan">Energi &amp; Kebiasaan</option>
              <option value="Relasi &amp; Lingkungan">Relasi &amp; Lingkungan</option>
              <option value="Imajinasi &amp; Harapan">Imajinasi &amp; Harapan</option>
            </select>
          </div>
          <div class="field-group">
            <label for="new-prompt-text">Pertanyaan Baru</label>
            <input id="new-prompt-text" type="text" class="input-fun" placeholder="Tulis pertanyaan refleksi ringan..." />
          </div>
        </div>
        <button type="button" class="btn-primary-fun" style="margin-bottom:14px;" data-action="add-random-prompt">+ Tambah ke Bank Acak</button>
        <div>${randomHtml}</div>
      </div>
    `;
  }

  /* ---------- Tab 4: Koneksi Google Sheets (4 Sheet) & Ekspor CSV ---------- */
  function renderTabDatabase() {
    const curUrl = D.getActiveSheetUrl();
    $('tab-panel-database').innerHTML = `
      <div class="panel-card">
        <h3 style="margin-bottom:6px;">🔌 Koneksi Server Google Apps Script (Verifikasi PIN Server)</h3>
        <p class="helper-small">
          Tempel URL Web App (<code>https://script.google.com/macros/s/.../exec</code>) hasil deploy <strong>Part 5 (Code.gs)</strong>.
          Untuk permanen di GitHub Pages agar semua HP siswa otomatis tersambung, tempel juga URL ini di baris <code>DEFAULT_SHEET_URL</code> pada file <code>app-data.js</code>.
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <input id="sheet-url-input" type="url" class="input-fun" style="flex:1;min-width:240px;" value="${esc(curUrl)}" placeholder="https://script.google.com/macros/s/.../exec" />
          <button type="button" class="btn-primary-fun" data-action="save-sheet-url">💾 Simpan &amp; Sambungkan</button>
        </div>
        <div style="margin-top:10px;font-size:0.8rem;font-weight:800;color:${D.isOnlineMode() ? '#0e7259' : '#a16207'};">
          Status saat ini: ${D.isOnlineMode() ? '🟢 Mode Online Server (PIN & data terisolasi di server)' : '🟡 Mode Demo Offline (tersimpan di browser ini saja)'}
        </div>
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:6px;">📑 Unduh Backup / Template 4 Sheet CSV</h3>
        <p class="helper-small">Struktur 4 Sheet sudah disesuaikan dengan keamanan <code>pin_hash</code> (SHA-256) dan <code>pin_status</code>.</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          <button type="button" class="btn-mini-soft" data-action="download-csv" data-sheet="1">📥 1_Data_Guru.csv</button>
          <button type="button" class="btn-mini-soft" data-action="download-csv" data-sheet="2">📥 2_Daftar_Siswa.csv</button>
          <button type="button" class="btn-mini-soft" data-action="download-csv" data-sheet="3">📥 3_Laporan_Refleksi.csv</button>
          <button type="button" class="btn-mini-soft" data-action="download-csv" data-sheet="4">📥 4_Bank_Pertanyaan.csv</button>
        </div>
      </div>
    `;
  }

  /* ---------- Modal Analisis Psikologis & Balasan Guru ---------- */
  function openAnalysisModal(reportId) {
    const guru = D.getTeacherById(S.ui.loggedInGuruId);
    const report = S.reports.find(r => r.id === reportId);
    if (!guru || !report) return;

    activeAnalysisReportId = reportId;
    const allStReports = D.getStudentReports(guru.id, report.studentId);
    const an = D.analyzeReport(report, allStReports, guru);
    const sess = D.getSessionById(report.sessionId);
    const emos = (report.emotions || []).map(id => D.getEmotionById(id).label).join(', ');
    const trigs = (report.triggers || []).map(id => D.getTriggerById(id).label).join(', ');

    const waReplyUrl = `https://wa.me/?text=${encodeURIComponent(an.drafts[0].text)}`;

    $('analysis-modal-body').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;">
        <strong style="font-size:1.05rem;">${esc(displayStudentName(report.studentName, report.studentId))}</strong>
        <span class="risk-badge ${an.risk}">${an.riskLabel}</span>
        <span class="status-pill open">${esc(sess.title)}</span>
      </div>

      <div style="background:#f8f8fd;border:1.5px solid #e6e4f2;border-radius:14px;padding:12px;margin-bottom:12px;font-size:0.85rem;">
        <div><strong>⚡ Energi:</strong> ${report.energy}% &nbsp;|&nbsp; <strong>🎭 Emosi:</strong> ${esc(emos)}</div>
        ${trigs ? `<div style="margin-top:3px;"><strong>🎯 Pemicu:</strong> ${esc(trigs)}</div>` : ''}
        <div style="margin-top:8px;"><strong>💭 Pertanyaan:</strong> ${esc(report.promptText)}</div>
        <div style="margin-top:4px;background:#fff;padding:8px 10px;border-radius:10px;border:1px solid #eceaf4;">
          ${esc(report.promptAnswer || '(Tidak diisi)')}
        </div>
        ${report.story ? `<div style="margin-top:6px;"><strong>📝 Cerita Tambahan:</strong><div style="background:#fff;padding:8px 10px;border-radius:10px;border:1px solid #eceaf4;margin-top:3px;">${esc(report.story)}</div></div>` : ''}
      </div>

      <div style="background:#f4f7ff;border-left:4px solid #5b6cff;border-radius:12px;padding:12px;margin-bottom:12px;font-size:0.83rem;">
        <strong style="display:block;margin-bottom:5px;">🔍 3 Insight Psikologis Otomatis</strong>
        <ul style="padding-left:18px;margin:0;">
          ${an.insights.map(i => `<li style="margin-bottom:4px;">${esc(i)}</li>`).join('')}
        </ul>
        <strong style="display:block;margin:8px 0 4px;">🧭 Rekomendasi Penanganan</strong>
        <ul style="padding-left:18px;margin:0;">
          ${an.actions.map(a => `<li style="margin-bottom:3px;">${esc(a)}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-bottom:10px;">
        <strong style="font-size:0.86rem;display:block;margin-bottom:6px;">✨ Draf Balasan 1-Klik (Klik untuk masukkan, lalu bebas diedit sendiri):</strong>
        ${an.drafts.map((d, idx) => `
          <button type="button" class="draft-reply-btn" data-action="apply-draft-reply" data-index="${idx}">
            <strong style="color:#4151e3;display:block;font-size:0.76rem;margin-bottom:2px;">${esc(d.tone)}</strong>
            <span>${esc(d.text)}</span>
          </button>
        `).join('')}
      </div>

      <div class="field-group">
        <label for="teacher-reply-textarea">💌 Balasan Versi ${esc(guru.nama)}</label>
        ${report.followup === 'read_only'
          ? `<div class="helper-small" style="color:#b45309;font-weight:700;">⚠️ Catatan: Siswa memilih "Cukup dibaca saja". Balasan di sini tersimpan sebagai catatan internal, tidak muncul di kartu siswa.</div>`
          : `<div class="helper-small">Balasan ini akan langsung tampil di kartu sesi milik siswa saat ia membuka aplikasinya.</div>`
        }
        <textarea id="teacher-reply-textarea" rows="3" class="textarea-fun" placeholder="Tulis balasan hangat versi ${esc(guru.nama)} sendiri...">${esc(report.teacherReply || '')}</textarea>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
        <a href="${esc(waReplyUrl)}" target="_blank" rel="noopener noreferrer" class="btn-mini-soft" style="text-decoration:none;display:inline-flex;align-items:center;">💬 Salin ke WA</a>
        <button id="btn-save-teacher-reply" type="button" class="btn-primary-fun" data-action="save-teacher-reply">Simpan Balasan 💌</button>
      </div>
    `;

    // Simpan draf sementara di elemen modal untuk event klik
    $('analysis-modal-body').dataset.drafts = JSON.stringify(an.drafts.map(d => d.text));
    openModal('modal-analysis');
  }

  /* ---------- Modal Helper ---------- */
  function openModal(modalId) {
    $('modal-backdrop').classList.remove('hidden');
    ['modal-reminder', 'modal-auth', 'modal-analysis', 'modal-change-pin'].forEach(id => {
      const el = $(id);
      if (el) el.classList.toggle('hidden', id !== modalId);
    });
  }

  function closeAllModals() {
    $('modal-backdrop').classList.add('hidden');
    ['modal-reminder', 'modal-auth', 'modal-analysis', 'modal-change-pin'].forEach(id => {
      const el = $(id);
      if (el) el.classList.add('hidden');
    });
  }

  function openReminderModal() {
    const scheduled = S.sessions.filter(s => !s.isBebas);
    $('reminder-list').innerHTML = scheduled.map(s => `
      <div class="reminder-item">
        <div>
          <strong style="font-size:0.88rem;">${s.ico} ${esc(s.title)}</strong>
          <div style="font-size:0.78rem;color:#5f657d;">${esc(s.subtitle)} • Saran pukul 17.30 WIB</div>
        </div>
        <a href="${esc(D.buildGoogleCalendarUrl(s))}" target="_blank" rel="noopener noreferrer" class="btn-mini-soft" style="text-decoration:none;">+ Google Cal</a>
      </div>
    `).join('');
    openModal('modal-reminder');
  }

  function openAuthModal(defaultMode) {
    const select = $('login-guru-select');
    select.innerHTML = S.teachers.map(t =>
      `<option value="${esc(t.id)}">${esc(t.nama)} (${esc(t.kelas)})</option>`
    ).join('');
    $('login-pin-input').value = '';
    switchAuthTab(defaultMode || 'login');
    openModal('modal-auth');
  }

  function switchAuthTab(mode) {
    $('auth-tab-login').classList.toggle('active', mode === 'login');
    $('auth-tab-register').classList.toggle('active', mode === 'register');
    $('auth-pane-login').classList.toggle('hidden', mode !== 'login');
    $('auth-pane-register').classList.toggle('hidden', mode !== 'register');
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* =====================================================================
     EVENT DELEGATION TERPUSAT (STABIL, TANPA INLINE ONCLICK)
     ===================================================================== */
  function bindEvents() {
    // 1. Perubahan Input & Select
    document.addEventListener('change', (ev) => {
      const target = ev.target;
      if (!target) return;

      if (target.id === 'select-guru') {
        S.ui.activeGuruId = target.value;
        S.ui.activeStudentId = '';
        D.clearStudentAuth();
        renderStep1();
      } else if (target.id === 'select-siswa') {
        S.ui.activeStudentId = target.value;
        D.clearStudentAuth();
        renderStep1();
        const pinInput = $('student-pin-input');
        if (pinInput) setTimeout(() => pinInput.focus(), 60);
      } else if (target.id === 'filter-overview-session') {
        overviewSessionFilter = target.value;
        renderTeacherPortal();
      } else if (target.id === 'select-sim-date') {
        S.settings.simulatedDate = target.value;
        D.saveState();
        showToast(target.value ? `Simulasi tanggal diatur ke ${target.value}` : 'Kembali ke waktu nyata WIB');
        renderTeacherPortal();
      } else if (target.getAttribute('data-action') === 'override-session') {
        const sid = target.getAttribute('data-id');
        S.settings.sessionOverrides[sid] = target.value;
        D.saveState();
        showToast('Pengaturan kunci sesi diperbarui.');
      }
    });

    // 2. Slider Energi & Input Teks Real-time
    document.addEventListener('input', (ev) => {
      const t = ev.target;
      if (!t) return;
      if (t.id === 'energy-slider') {
        S.ui.draft.energy = Number(t.value);
        updateBatteryUI(t.value);
      } else if (t.id === 'prompt-answer-input') {
        S.ui.draft.promptAnswer = t.value;
      } else if (t.id === 'story-input') {
        S.ui.draft.story = t.value;
      }
    });

    // 3. Enter pada Input PIN
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter') return;
      if (ev.target && ev.target.id === 'student-pin-input') {
        ev.preventDefault();
        handleVerifyStudentPin();
      } else if (ev.target && ev.target.id === 'login-pin-input') {
        ev.preventDefault();
        handleTeacherLogin();
      }
    });

    // 4. Klik Tombol & Kartu via data-action
    document.addEventListener('click', async (ev) => {
      const actionEl = ev.target.closest('[data-action]');
      if (!actionEl) {
        if (ev.target && ev.target.id === 'modal-backdrop') closeAllModals();
        return;
      }

      const action = actionEl.getAttribute('data-action');
      const id = actionEl.getAttribute('data-id');

      switch (action) {
        case 'open-reminder':
          ev.stopPropagation();
          openReminderModal();
          break;

        case 'download-all-ics':
          triggerDownload('Ruang_Jeda_Nataru.ics', D.buildIcsContent(), 'text/calendar;charset=utf-8');
          showToast('File kalender (.ics) berhasil diunduh!');
          break;

        case 'close-modals':
          closeAllModals();
          break;

        case 'verify-student-pin':
          await handleVerifyStudentPin();
          break;

        case 'lock-student-session':
          D.clearStudentAuth();
          S.ui.activeStudentId = '';
          showToast('Ruang pribadimu berhasil dikunci kembali 🔒');
          renderStep1();
          break;

        case 'open-change-pin':
          if (!isCurrentStudentVerified()) return;
          $('cp-old-pin').value = '';
          $('cp-new-pin').value = '';
          $('cp-confirm-pin').value = '';
          openModal('modal-change-pin');
          break;

        case 'submit-change-pin':
          await handleSubmitChangePin();
          break;

        case 'select-session':
          handleSelectSession(id);
          break;

        case 'go-step-1':
          S.ui.currentStep = 1;
          renderStudentView();
          break;

        case 'go-step-2':
          if (!isCurrentStudentVerified()) {
            showToast('Masukkan PIN pribadimu terlebih dahulu ya 🔐');
            return;
          }
          if (!S.ui.selectedSessionId) {
            showToast('Pilih salah satu sesi yang terbuka dulu ya!');
            return;
          }
          S.ui.currentStep = 2;
          renderStudentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
          break;

        case 'toggle-emotion': {
          const arr = S.ui.draft.emotions;
          const idx = arr.indexOf(id);
          if (idx >= 0) arr.splice(idx, 1);
          else if (arr.length < 2) arr.push(id);
          else { arr.shift(); arr.push(id); }
          updateAuraColors(arr);
          renderStep2();
          break;
        }

        case 'toggle-trigger': {
          const arr = S.ui.draft.triggers;
          const idx = arr.indexOf(id);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(id);
          renderStep2();
          break;
        }

        case 'go-step-3':
          if (!S.ui.draft.emotions.length) {
            showToast('Pilih minimal 1 stiker perasaan dulu ya!');
            return;
          }
          S.ui.currentStep = 3;
          renderStudentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
          break;

        case 'reroll-prompt': {
          const picked = D.pickRandomPrompt(S.ui.draft.promptId);
          S.ui.draft.promptId = picked.id;
          S.ui.draft.promptText = picked.text;
          $('step3-prompt-text').textContent = picked.text;
          showToast('Pertanyaan acak diganti 🎲');
          break;
        }

        case 'use-starter': {
          const idx = Number(actionEl.getAttribute('data-index'));
          const starter = D.STARTER_CHIPS[idx] || '';
          const box = $('story-input');
          box.value = box.value ? `${box.value.trim()} ${starter} ` : `${starter} `;
          S.ui.draft.story = box.value;
          box.focus();
          break;
        }

        case 'submit-reflection':
          await handleSubmitReflection();
          break;

        case 'choose-followup':
          await handleChooseFollowup(id);
          break;

        case 'finish-home':
          resetDraft();
          S.ui.selectedSessionId = null;
          S.ui.currentStep = 1;
          updateAuraColors([]);
          renderStudentView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
          break;

        /* ----- Portal Pak / Bu Guru ----- */
        case 'open-auth':
          openAuthModal('login');
          break;

        case 'open-register-modal':
          openAuthModal('register');
          break;

        case 'auth-tab':
          switchAuthTab(actionEl.getAttribute('data-mode'));
          break;

        case 'do-login':
          await handleTeacherLogin();
          break;

        case 'do-register':
          await handleTeacherRegister();
          break;

        case 'logout-teacher':
          S.ui.loggedInGuruId = null;
          S.ui.teacherToken = '';
          S.ui.isPreviewMode = false;
          if (D.isOnlineMode()) S.reports = [];
          showToast('Berhasil keluar dari portal.');
          renderApp();
          break;

        case 'preview-student':
          S.ui.isPreviewMode = true;
          S.ui.activeGuruId = S.ui.loggedInGuruId;
          S.ui.activeStudentId = '';
          D.clearStudentAuth();
          S.ui.currentStep = 1;
          renderApp();
          break;

        case 'exit-preview':
          S.ui.isPreviewMode = false;
          renderApp();
          break;

        case 'toggle-anon':
          S.ui.anonMode = !S.ui.anonMode;
          renderTeacherPortal();
          break;

        case 'switch-tab':
          S.ui.activeTab = actionEl.getAttribute('data-tab');
          renderTeacherPortal();
          break;

        case 'open-analysis':
          openAnalysisModal(id);
          break;

        case 'apply-draft-reply': {
          const idx = Number(actionEl.getAttribute('data-index'));
          const drafts = JSON.parse($('analysis-modal-body').dataset.drafts || '[]');
          if (drafts[idx]) {
            $('teacher-reply-textarea').value = drafts[idx];
            $('teacher-reply-textarea').focus();
            showToast('Draf dimasukkan — silakan sesuaikan gaya bahasamu ✨');
          }
          break;
        }

        case 'save-teacher-reply':
          await handleSaveTeacherReply();
          break;

        case 'copy-guru-link': {
          const val = $('share-guru-link').value;
          try {
            await navigator.clipboard.writeText(val);
            showToast('Tautan khusus berhasil disalin! 📋');
          } catch (e) {
            $('share-guru-link').select();
            showToast('Silakan salin tautan yang tersorot.');
          }
          break;
        }

        case 'add-students-bulk':
          await handleAddStudentsBulk();
          break;

        case 'reset-student-pin':
          await handleResetStudentPin(id);
          break;

        case 'save-scheduled-prompts':
          await handleSaveScheduledPrompts();
          break;

        case 'add-random-prompt':
          await handleAddRandomPrompt();
          break;

        case 'delete-random-prompt':
          S.randomPrompts = S.randomPrompts.filter(p => p.id !== id);
          await D.savePromptChanges();
          showToast('Pertanyaan dihapus.');
          renderTeacherPortal();
          break;

        case 'save-sheet-url':
          await handleSaveSheetUrl();
          break;

        case 'download-csv': {
          const num = Number(actionEl.getAttribute('data-sheet'));
          const out = D.exportSheetCsv(num);
          triggerDownload(out.filename, out.csvText, 'text/csv;charset=utf-8');
          showToast(`Berhasil mengunduh ${out.filename}`);
          break;
        }
      }
    });
  }

  /* ---------- Handler Aksi Async & Validasi ---------- */
  async function handleVerifyStudentPin() {
    const input = $('student-pin-input');
    const btn = $('btn-verify-student-pin');
    if (!input || !btn) return;
    btn.disabled = true;
    btn.textContent = 'Memeriksa...';

    const res = await D.verifyStudentPin(S.ui.activeGuruId, S.ui.activeStudentId, input.value);
    if (!res.ok) {
      btn.disabled = false;
      btn.textContent = 'Buka Ruangku 🔓';
      showToast(res.message || 'PIN tidak cocok.');
      return;
    }

    showToast('Ruang pribadimu terbuka! ✨');
    renderStep1();
  }

  async function handleSubmitChangePin() {
    const oldPin = $('cp-old-pin').value.trim();
    const newPin = $('cp-new-pin').value.trim();
    const confirmPin = $('cp-confirm-pin').value.trim();
    if (newPin !== confirmPin) {
      showToast('Konfirmasi PIN baru tidak sama.');
      return;
    }

    const btn = $('btn-save-new-pin');
    btn.disabled = true;
    btn.textContent = 'Menyimpan ke server...';
    const res = await D.changeStudentPin(S.ui.activeStudentId, oldPin, newPin);
    btn.disabled = false;
    btn.textContent = 'Simpan PIN Pribadi 🔐';

    if (!res.ok) {
      showToast(res.message);
      return;
    }
    closeAllModals();
    showToast(res.message);
    renderStep1();
  }

  function handleSelectSession(sessionId) {
    if (!S.ui.activeGuruId || !S.ui.activeStudentId) {
      showToast('Pilih Pak / Bu Guru dan namamu terlebih dahulu ya!');
      return;
    }
    if (!isCurrentStudentVerified()) {
      showToast('Masukkan PIN pribadimu dulu untuk memilih sesi 🔐');
      const pinInput = $('student-pin-input');
      if (pinInput) pinInput.focus();
      return;
    }

    const sess = D.getSessionById(sessionId);
    const info = D.getSessionStatus(sess, S.ui.activeGuruId, S.ui.activeStudentId);
    if (info.status === 'locked') {
      showToast(`🔒 ${info.lockedReason}`);
      return;
    }
    if (info.status === 'done') {
      showToast('✅ Sesi ini sudah selesai & terkunci otomatis.');
      return;
    }

    S.ui.selectedSessionId = sessionId;
    resetDraft();
    renderStep1();
  }

  function resetDraft() {
    S.ui.draft = {
      energy: 65,
      emotions: [],
      triggers: [],
      promptId: '',
      promptText: '',
      promptAnswer: '',
      story: '',
      followup: 'read_only'
    };
  }

  async function handleSubmitReflection() {
    const st = D.getStudentById(S.ui.activeStudentId);
    const answer = ($('prompt-answer-input').value || '').trim();
    const story = ($('story-input').value || '').trim();

    if (!answer && !story) {
      showToast('Tulis minimal 1 kalimat singkat refleksimu ya ✨');
      $('prompt-answer-input').focus();
      return;
    }

    const btn = $('btn-submit-reflection');
    btn.disabled = true;
    btn.textContent = 'Menyimpan...';

    const res = await D.submitStudentReport({
      guruId: S.ui.activeGuruId,
      studentId: S.ui.activeStudentId,
      studentName: st ? st.nama : 'Siswa',
      sessionId: S.ui.selectedSessionId,
      energy: S.ui.draft.energy,
      emotions: [...S.ui.draft.emotions],
      triggers: [...S.ui.draft.triggers],
      promptText: S.ui.draft.promptText,
      promptAnswer: answer,
      story,
      followup: 'read_only'
    });

    btn.disabled = false;
    btn.textContent = 'Simpan Refleksi 🏆';

    if (!res.ok) {
      showToast(res.message || 'Gagal menyimpan refleksi.');
      return;
    }

    S.ui.lastSavedReportId = res.report.id;
    S.ui.currentStep = 4;
    fireConfetti();
    renderStudentView();
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleChooseFollowup(followupId) {
    if (!S.ui.lastSavedReportId) return;
    await D.updateReportFollowup(S.ui.lastSavedReportId, followupId);
    renderStep4();
    showToast('Pilihan tindak lanjut disimpan ✨');
  }

  async function handleTeacherLogin() {
    const guruId = $('login-guru-select').value;
    const pin = $('login-pin-input').value;
    const btn = $('btn-do-login');
    btn.disabled = true;
    btn.textContent = 'Memeriksa PIN...';

    const res = await D.verifyTeacherPin(guruId, pin);
    btn.disabled = false;
    btn.textContent = 'Masuk Portal →';

    if (!res.ok) {
      showToast(res.message);
      return;
    }
    closeAllModals();
    S.ui.isPreviewMode = false;
    S.ui.activeTab = 'overview';
    showToast(`Selamat datang, ${res.teacher.nama}!`);
    renderApp();
  }

  async function handleTeacherRegister() {
    const btn = $('btn-do-register');
    btn.disabled = true;
    btn.textContent = 'Mendaftarkan...';

    const res = await D.registerNewTeacher({
      nama: $('reg-nama').value,
      kelas: $('reg-kelas').value,
      wa: $('reg-wa').value,
      pin: $('reg-pin').value,
      studentLines: $('reg-siswa-list').value
    });

    btn.disabled = false;
    btn.textContent = 'Simpan & Buka Portal ✨';

    if (!res.ok) {
      showToast(res.message);
      return;
    }
    closeAllModals();
    S.ui.isPreviewMode = false;
    S.ui.activeTab = 'roster';
    showToast(`Akun ${res.teacher.nama} berhasil dibuat! Cek PIN awal murid di tabel.`);
    renderApp();
  }

  async function handleSaveTeacherReply() {
    if (!activeAnalysisReportId) return;
    const text = $('teacher-reply-textarea').value.trim();
    if (!text) {
      showToast('Tulis balasan singkat terlebih dahulu.');
      return;
    }
    const btn = $('btn-save-teacher-reply');
    btn.disabled = true;
    btn.textContent = 'Menyimpan...';

    const res = await D.saveTeacherReply(activeAnalysisReportId, text);
    btn.disabled = false;
    btn.textContent = 'Simpan Balasan 💌';

    if (!res.ok) {
      showToast(res.message);
      return;
    }
    closeAllModals();
    showToast('Balasan berhasil disimpan & terkirim 💌');
    renderTeacherPortal();
  }

  async function handleAddStudentsBulk() {
    const raw = $('bulk-add-students').value;
    const res = await D.addStudentsToGuru(S.ui.loggedInGuruId, raw);
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    $('bulk-add-students').value = '';
    showToast(`${res.count} murid ditambahkan beserta PIN awal unik!`);
    renderTeacherPortal();
  }

  async function handleResetStudentPin(studentId) {
    const res = await D.resetStudentPin(S.ui.loggedInGuruId, studentId);
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    showToast(`PIN berhasil direset! PIN awal baru: ${res.newPin}`);
    renderTeacherPortal();
  }

  async function handleSaveScheduledPrompts() {
    document.querySelectorAll('.scheduled-prompt-input').forEach(el => {
      const sid = el.getAttribute('data-session-id');
      const sess = S.sessions.find(s => s.id === sid);
      if (sess && el.value.trim()) sess.prompt = el.value.trim();
    });
    await D.savePromptChanges();
    showToast('4 pertanyaan terjadwal berhasil disimpan!');
  }

  async function handleAddRandomPrompt() {
    const cat = $('new-prompt-cat').value;
    const text = ($('new-prompt-text').value || '').trim();
    if (!text) {
      showToast('Tulis teks pertanyaan terlebih dahulu.');
      return;
    }
    S.randomPrompts.unshift({ id: 'p_' + Date.now(), category: cat, text });
    await D.savePromptChanges();
    showToast('Pertanyaan baru ditambahkan ke bank acak!');
    renderTeacherPortal();
  }

  async function handleSaveSheetUrl() {
    const url = ($('sheet-url-input').value || '').trim();
    S.settings.sheetUrl = url;
    D.saveState();
    const init = await D.initAppData();
    if (!init.ok) {
      showToast(init.message || 'Gagal tersambung ke Google Sheets.');
      return;
    }
    showToast(url ? 'Terhubung ke Server Google Sheets! Silakan masuk ulang untuk muat data server.' : 'Kembali ke Mode Demo Offline.');
    if (url) {
      S.ui.loggedInGuruId = null;
      S.ui.teacherToken = '';
      renderApp();
    } else {
      renderTeacherPortal();
    }
  }

  /* ---------- Inisialisasi Aplikasi ---------- */
  async function boot() {
    ensureSecurityContainers();
    bindEvents();

    if (D.isOnlineMode()) {
      const res = await D.initAppData();
      if (!res.ok) showToast(res.message);
    }

    renderApp();

    // Perbarui jam WIB & hitung mundur setiap 30 detik
    clearInterval(clockTimer);
    clockTimer = setInterval(() => {
      if (!S.ui.loggedInGuruId && S.ui.currentStep === 1) {
        updateWibClockUI();
        renderSessionCards(D.getTeacherById(S.ui.activeGuruId));
      }
    }, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
