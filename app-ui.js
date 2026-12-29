/* =====================================================================
   RUANG JEDA ⚡ — KONTROLER UI, PORTAL GURU, CERITA KELAS & AUDIO
   File: app-ui.js (v2 — Lengkap dengan Fitur Cerita Kelas)
   ===================================================================== */
(function (global) {
  'use strict';

  const D = global.RuangJedaData;
  const S = D.state;

  let clockTimer = null;
  let pollTimer = null;
  let toastTimer = null;
  let audioCtx = null;
  let overviewSessionFilter = 'all';
  let currentAnalysisReportId = '';
  let showAllStudentStories = false;
  let openReplyCommentId = '';

  const $ = id => document.getElementById(id);

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = $('toast-box');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg || 'Berhasil disalin 📋')).catch(() => fallbackCopy(text, successMsg));
    } else fallbackCopy(text, successMsg);
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
    showToast(successMsg || 'Berhasil disalin 📋');
  }

  function fireConfetti() {
    const layer = $('confetti-layer');
    if (!layer) return;
    layer.innerHTML = '';
    const colors = ['#5b6cff', '#16a37f', '#f59e0b', '#ff6b6b', '#a855f7', '#38bdf8'];
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.45) + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(p);
    }
    setTimeout(() => { layer.innerHTML = ''; }, 2800);
  }

  function updateAuraByEnergy(energy) {
    const r = document.documentElement.style;
    if (energy <= 30) { r.setProperty('--aura-1', '#ffd6e0'); r.setProperty('--aura-2', '#c8d6ff'); r.setProperty('--aura-3', '#e2d9ff'); }
    else if (energy <= 65) { r.setProperty('--aura-1', '#ffe3b8'); r.setProperty('--aura-2', '#bde0fe'); r.setProperty('--aura-3', '#d4f8e8'); }
    else { r.setProperty('--aura-1', '#fff0a6'); r.setProperty('--aura-2', '#b9f3dc'); r.setProperty('--aura-3', '#c6e2ff'); }
  }

  function unlockAudio() {
    const AudioCtor = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playNotificationSound(isUrgent) {
    if (!S.ui.notifications || !S.ui.notifications.soundEnabled) return;
    const ctx = unlockAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isUrgent
      ? [{ freq: 659.25, start: 0.0, dur: 0.16 }, { freq: 880.0, start: 0.14, dur: 0.16 }, { freq: 659.25, start: 0.30, dur: 0.16 }, { freq: 880.0, start: 0.44, dur: 0.28 }]
      : [{ freq: 587.33, start: 0.0, dur: 0.18 }, { freq: 880.0, start: 0.13, dur: 0.30 }];
    notes.forEach(n => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = isUrgent ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.18, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now + n.start); osc.stop(now + n.start + n.dur + 0.02);
    });
  }

  function isCurrentStudentVerified() {
    const a = S.ui.studentAuth;
    return Boolean(a.verified && a.guruId === S.ui.activeGuruId && a.studentId === S.ui.activeStudentId);
  }

  function isTeacherPortalActive() { return Boolean(S.ui.loggedInGuruId && !S.ui.isPreviewMode); }

  function isTeacherBebasMode() {
    return Boolean(
      S.ui.loggedInGuruId &&
      S.ui.isPreviewMode &&
      !isCurrentStudentVerified() &&
      S.ui.activeGuruId === S.ui.loggedInGuruId
    );
  }

  function resetDraftState() {
    S.ui.draft = {
      sessionId: '', energy: 65, emotions: [], triggers: [],
      promptText: '', promptCategory: '', promptAnswer: '', story: '', followup: 'read_only',
      teacherSaveMode: 'publish', teacherModMode: 'direct', teacherPin: false
    };
    S.ui.lastTeacherBebasResult = null;
  }

  function renderBellBadges(shouldRing) {
    const studentUnread = D.getUnreadNotificationCount('student');
    const teacherUnread = D.getUnreadNotificationCount('teacher');
    const studentBell = $('btn-bell-student'), studentBadge = $('badge-bell-student');
    const teacherBell = $('btn-bell-teacher'), teacherBadge = $('badge-bell-teacher');

    if (studentBell) studentBell.classList.toggle('hidden', !isCurrentStudentVerified());
    if (studentBadge) { studentBadge.textContent = studentUnread > 9 ? '9+' : String(studentUnread); studentBadge.classList.toggle('hidden', studentUnread === 0); }
    if (teacherBadge) { teacherBadge.textContent = teacherUnread > 9 ? '9+' : String(teacherUnread); teacherBadge.classList.toggle('hidden', teacherUnread === 0); }

    if (shouldRing) {
      const targetBell = isTeacherPortalActive() ? teacherBell : studentBell;
      if (targetBell && !targetBell.classList.contains('hidden')) {
        targetBell.classList.remove('bell-ring'); void targetBell.offsetWidth; targetBell.classList.add('bell-ring');
      }
    }
  }

  const MODAL_IDS = ['modal-reminder', 'modal-auth', 'modal-analysis', 'modal-change-pin', 'modal-activity'];
  function openModal(modalId) {
    $('modal-backdrop').classList.remove('hidden');
    MODAL_IDS.forEach(id => { const el = $(id); if (el) el.classList.toggle('hidden', id !== modalId); });
  }
  function closeAllModals() {
    $('modal-backdrop').classList.add('hidden');
    MODAL_IDS.forEach(id => { const el = $(id); if (el) el.classList.add('hidden'); });
  }

  function openActivityModal() {
    const role = D.getActiveNotificationRole(), bucket = D.getNotificationBucket(role);
    const soundBtn = $('btn-toggle-sound');
    if (soundBtn) soundBtn.textContent = S.ui.notifications.soundEnabled ? '🔊 Suara: ON' : '🔇 Suara: OFF';
    const listEl = $('activity-list');
    if (!bucket.items.length) {
      listEl.innerHTML = `<p class="helper-small" style="text-align:center;padding:16px 0;">Belum ada riwayat aktivitas terbaru.</p>`;
    } else {
      listEl.innerHTML = bucket.items.map(it => `
        <button type="button" class="activity-item${it.read ? '' : ' unread'}${it.urgent ? ' urgent' : ''}" data-action="open-activity-item" data-id="${esc(it.id)}">
          <div class="activity-head"><span>${esc(it.title)}</span><span class="activity-time">${esc(D.formatShortDateTime(it.time))}</span></div>
          <div class="activity-desc">${esc(it.desc)}</div>
        </button>
      `).join('');
    }
    openModal('modal-activity');
  }

  function renderApp() {
    const showTeacher = isTeacherPortalActive();
    $('student-view').classList.toggle('hidden', showTeacher);
    $('app-topbar').classList.toggle('hidden', showTeacher);
    $('app-footer').classList.toggle('hidden', showTeacher);
    $('teacher-view').classList.toggle('hidden', !showTeacher);
    $('preview-banner').classList.toggle('hidden', showTeacher || !S.ui.isPreviewMode);
    if (showTeacher) renderTeacherPortal();
    else renderStudentView();
    renderBellBadges(false);
  }

  function renderStudentView() {
    const step = S.ui.currentStep;
    document.querySelectorAll('#progress-bar-wrap .step-pill').forEach(pill => {
      const n = Number(pill.dataset.step);
      pill.classList.toggle('active', n === step);
      pill.classList.toggle('done', n < step);
    });
    [1, 2, 3, 4].forEach(n => $(`step-${n}`).classList.toggle('hidden', n !== step));
    if (step === 1) renderStep1();
    if (step === 2) renderStep2();
    if (step === 3) renderStep3();
    if (step === 4) renderStep4();
  }

  /* ---------- TAMPILAN SISWA: FEED CERITA DARI PAK / BU GURU ---------- */
  function renderStudentStoriesFeed(verified, activeGuru) {
    const feedEl = $('teacher-stories-feed');
    if (!feedEl) return;
    if (!verified || !activeGuru) { feedEl.classList.add('hidden'); feedEl.innerHTML = ''; return; }

    const stories = D.getStudentStories(activeGuru.id);
    if (!stories.length) { feedEl.classList.add('hidden'); feedEl.innerHTML = ''; return; }

    const visibleStories = showAllStudentStories ? stories : stories.slice(0, 1);
    const hiddenCount = stories.length - visibleStories.length;

    feedEl.classList.remove('hidden');
    feedEl.innerHTML = `
      <div class="stories-feed-head">
        <div>
          <h2>📣 Cerita dari ${esc(activeGuru.nama)}</h2>
          <p class="helper-small" style="margin:0;">Kamu nggak cerita sendirian—baca kabar ${esc(activeGuru.nama)} &amp; tulis tanggapanmu di bawah!</p>
        </div>
        <span class="mini-hint">${stories.length} cerita</span>
      </div>

      ${visibleStories.map(st => {
        const resps = D.getStudentStoryResponses(st.id);
        const reactions = resps.filter(r => r.type === 'reaction');
        const comments = resps.filter(r => r.type === 'comment').sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

        return `
          <article class="story-card${st.isPinned ? ' is-pinned' : ''}">
            <div class="story-card-top">
              <div>
                <strong style="font-size:0.93rem;">${esc(activeGuru.nama)}</strong>
                <span style="font-size:0.75rem;color:var(--ink-soft);margin-left:6px;">${esc(D.formatShortDateTime(st.timestamp))}</span>
              </div>
              <div class="story-meta-badges">
                ${st.isPinned ? `<span class="status-pill selected">📌 Disematkan</span>` : ''}
                <span class="status-pill open">⚡ ${Number(st.energy || 0)}%</span>
                ${(st.emotions || []).map(em => `<span class="status-pill done">${esc(em)}</span>`).join('')}
              </div>
            </div>

            ${st.promptText ? `<div class="story-prompt-quote">💭 ${st.promptSource ? `[${esc(st.promptSource)}] ` : ''}${esc(st.promptText)}</div>` : ''}
            <div class="story-body-text">${esc(st.storyText)}</div>

            <div class="reaction-bar">
              ${D.STORY_REACTIONS.map(rc => {
                const count = reactions.filter(r => r.reactionKey === rc.key).length;
                const mine = reactions.some(r => r.reactionKey === rc.key && r.isMine);
                return `
                  <button type="button" class="reaction-btn${mine ? ' active' : ''}" data-action="toggle-story-reaction" data-id="${esc(st.id)}" data-val="${esc(rc.key)}">
                    <span>${rc.ico}</span><span>${esc(rc.label)}</span>${count ? `<span class="reaction-count">${count}</span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>

            <div class="story-comments-box">
              <div class="story-comments-toggle">
                <strong style="font-size:0.82rem;">💬 Tanggapan Kelas (${comments.length})</strong>
                ${st.moderationMode === 'moderated' ? `<span class="status-pill warn">🛡️ Komentar publik ditinjau guru</span>` : ''}
              </div>

              ${comments.length ? `
                <div class="comment-list">
                  ${comments.map(c => {
                    const isPending = c.approvalStatus === 'pending';
                    const isPriv = c.visibility === 'private';
                    const authorTxt = c.isMine
                      ? `${esc(c.studentName)} <span class="mini-hint">Kamu</span>`
                      : (c.visibility === 'public_anon' ? '🎭 Teman Sekelas' : `👤 ${esc(c.studentName)}`);
                    return `
                      <div class="comment-item${isPending ? ' is-pending' : ''}${isPriv ? ' is-private' : ''}">
                        <div class="comment-head">
                          <span class="comment-author">
                            ${authorTxt}
                            ${c.isMine && c.visibility === 'public_anon' ? `<span class="status-pill open">🎭 Anonim di kelas</span>` : ''}
                            ${isPriv ? `<span class="status-pill priv">🔒 Privat ke ${esc(activeGuru.nama)}</span>` : ''}
                            ${isPending ? `<span class="status-pill warn">⏳ Menunggu persetujuan</span>` : ''}
                          </span>
                          <span class="comment-time">${esc(D.formatShortDateTime(c.timestamp))}</span>
                        </div>
                        <div class="comment-text">${esc(c.commentText)}</div>
                        ${c.teacherReply ? `<div class="comment-teacher-reply"><strong>💌 Balasan ${esc(activeGuru.nama)}:</strong> ${esc(c.teacherReply)}</div>` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `<p class="helper-small" style="margin-bottom:8px;">Belum ada komentar. Jadilah yang pertama merespon cerita ${esc(activeGuru.nama)} ✨</p>`}

              <div class="comment-composer">
                <textarea class="textarea-fun story-comment-input" data-story-id="${esc(st.id)}" rows="2" placeholder="Ketik tanggapan atau ceritamu sendiri di sini..."></textarea>
                <div class="comment-composer-row">
                  <select class="select-fun story-visibility-select" data-story-id="${esc(st.id)}">
                    ${D.COMMENT_VISIBILITY_OPTIONS.map(opt => `<option value="${esc(opt.id)}">${opt.ico} ${esc(opt.label)}</option>`).join('')}
                  </select>
                  <button type="button" class="btn-primary-fun" style="padding:8px 14px;font-size:0.82rem;" data-action="submit-story-comment" data-id="${esc(st.id)}">Kirim 💬</button>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('')}

      ${stories.length > 1 ? `
        <div style="text-align:center;margin-top:8px;">
          <button type="button" class="btn-mini-soft" data-action="toggle-all-stories">
            ${showAllStudentStories ? '⬆️ Ringkas Cerita' : `⬇️ Lihat ${hiddenCount} Cerita Sebelumnya`}
          </button>
        </div>
      ` : ''}
    `;
  }

  function renderStep1() {
    const guruSel = $('select-guru'), siswaSel = $('select-siswa');
    const activeGuru = D.getTeacherById(S.ui.activeGuruId);

    guruSel.innerHTML = [`<option value="">— Pilih Pak / Bu Guru —</option>`]
      .concat(S.teachers.map(t => `<option value="${esc(t.id)}"${t.id === S.ui.activeGuruId ? ' selected' : ''}>${esc(t.nama)} (${esc(t.kelas)})</option>`)).join('');
    guruSel.disabled = Boolean(S.ui.lockedGuruFromUrl && activeGuru);

    if (activeGuru) {
      $('header-brand-sub').textContent = `Ruang ${activeGuru.nama} • ${activeGuru.kelas}`;
      $('privacy-note-text').textContent = `🔒 Ruang aman: refleksi pribadimu hanya dibaca oleh ${activeGuru.nama} dan tidak memengaruhi nilai rapor, kecuali ada hal yang membahayakan keselamatanmu.`;
      const count = S.classCounts[activeGuru.id] || 0;
      const sp = $('social-proof-pill');
      if (count > 0) { sp.textContent = `✨ Sudah ada ${count} teman sekelasmu yang mampir ke Ruang Jeda!`; sp.classList.remove('hidden'); }
      else sp.classList.add('hidden');
    } else {
      $('header-brand-sub').textContent = 'Pit Stop Mengenal Diri • Libur Nataru';
      $('social-proof-pill').classList.add('hidden');
    }

    const students = activeGuru ? D.getStudentsByGuru(activeGuru.id) : [];
    if (!activeGuru) {
      siswaSel.disabled = true; siswaSel.innerHTML = `<option value="">— Pilih Pak / Bu Guru dulu —</option>`;
    } else {
      siswaSel.disabled = false;
      siswaSel.innerHTML = [`<option value="">— Pilih namamu —</option>`]
        .concat(students.map(st => `<option value="${esc(st.id)}"${st.id === S.ui.activeStudentId ? ' selected' : ''}>${esc(st.nama)}</option>`)).join('');
    }

    const gateEl = $('student-pin-gate'), verified = isCurrentStudentVerified(), activeStudent = D.getStudentById(S.ui.activeStudentId);
    if (!activeGuru || !activeStudent) {
      gateEl.classList.add('hidden'); gateEl.innerHTML = '';
    } else if (!verified) {
      gateEl.classList.remove('hidden');
      gateEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <strong style="font-size:0.9rem;">🔐 Buka Ruang Pribadi ${esc(activeStudent.nama)}</strong>
          <span class="mini-hint">Terkunci PIN</span>
        </div>
        <p class="helper-small">Masukkan PIN pribadimu (atau PIN awal dari ${esc(activeGuru.nama)}) untuk melihat cerita kelas &amp; mengisi refleksi.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="student-pin-input" type="password" inputmode="numeric" maxlength="6" class="input-fun" style="flex:1;min-width:160px;" placeholder="Masukkan PIN 4–6 angka" />
          <button id="btn-verify-student-pin" type="button" class="btn-primary-fun" data-action="verify-student-pin">Buka Ruang 🔓</button>
        </div>
      `;
    } else {
      const isDefault = S.ui.studentAuth.pinStatus !== 'pribadi';
      gateEl.classList.remove('hidden');
      gateEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <strong style="font-size:0.9rem;">✅ Ruang ${esc(activeStudent.nama)} Terbuka</strong>
            <div class="helper-small" style="margin:2px 0 0;">${isDefault ? '⚠️ Kamu masih memakai <strong>PIN awal</strong>. Segera ganti ke PIN pribadimu sendiri ya!' : '🛡️ Dilindungi <strong>PIN Pribadi Terenkripsi</strong>.'}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn-mini-soft" data-action="open-change-pin">${isDefault ? '🔑 Ganti PIN Default' : '🔑 Ubah PIN'}</button>
            <button type="button" class="btn-mini-danger" data-action="lock-student-pin">🔒 Kunci</button>
          </div>
        </div>
      `;
    }

    const badgeEl = $('student-badge-shelf'), myReports = verified ? D.getStudentReports(S.ui.activeGuruId, S.ui.activeStudentId) : [];
    if (verified) {
      const badges = D.computeStudentBadges(myReports), earned = badges.filter(b => b.unlocked).length;
      badgeEl.classList.remove('hidden');
      badgeEl.innerHTML = `
        <div class="badge-shelf-head"><span>🏅 Koleksi Lencana ${esc(activeStudent.nama)}</span><span>${earned}/${badges.length} Terbuka</span></div>
        <div class="badge-chips">${badges.map(b => `<span class="badge-chip${b.unlocked ? '' : ' locked'}">${esc(b.label)}</span>`).join('')}</div>
      `;
    } else badgeEl.classList.add('hidden');

    renderStudentStoriesFeed(verified, activeGuru);
    $('wib-clock-pill').textContent = D.getWibClockText();
    renderSessionCards(verified, activeGuru);
    updateStep1NextButton();
    renderBellBadges(false);
  }

  function renderSessionRecapHtml(rep, guruName) {
    const emos = (rep.emotions || []).join(', ') || '-', snippet = rep.promptAnswer || rep.story || '';
    let replyPart = '';
    if (rep.teacherReply) replyPart = `<div class="mini-reply-box"><strong>💌 Balasan ${esc(guruName)}:</strong>${esc(rep.teacherReply)}</div>`;
    else if (rep.followup === 'reply') replyPart = `<span class="mini-wait-pill">⏳ Menunggu balasan singkat ${esc(guruName)}</span>`;
    else if (rep.followup === 'japri') replyPart = `<span class="mini-wait-pill">💬 Jalur Japri WhatsApp dipilih</span>`;
    return `
      <div class="mini-recap">
        <div class="mini-recap-meta"><span>⚡ ${rep.energy}%</span><span>• ${esc(emos)}</span><span style="margin-left:auto;color:var(--ink-soft);font-weight:700;">${esc(D.formatShortDateTime(rep.timestamp))}</span></div>
        ${snippet ? `<div class="mini-recap-quote">"${esc(snippet)}"</div>` : ''}
        ${replyPart}
      </div>
    `;
  }

  function renderSessionCards(verified, activeGuru) {
    const guruName = activeGuru ? activeGuru.nama : 'Guru', bebas = D.getSessionById('bebas');
    const teacherBebas = isTeacherBebasMode();
    const canOpenBebas = verified || teacherBebas;
    const bebasReps = verified ? D.getStudentSessionReports(S.ui.activeGuruId, S.ui.activeStudentId, 'bebas') : [];
    const bebasSelected = S.ui.draft.sessionId === 'bebas';
    const bebasPillCls = bebasSelected ? 'selected' : (canOpenBebas ? 'open' : 'locked');
    const bebasPillTxt = bebasSelected ? '✓ Dipilih' : (verified ? 'Terbuka 24 Jam' : (teacherBebas ? '✍️ Terbuka (Mode Guru)' : '🔒 Masukkan PIN'));

    $('session-bebas-slot').innerHTML = `
      <div class="session-card is-bebas${bebasSelected ? ' is-selected' : ''}${!canOpenBebas ? ' is-locked' : ''}" data-action="select-session" data-id="bebas">
        <div class="session-top">
          <div class="session-title-wrap"><span class="session-ico">${bebas.ico}</span><div><div class="session-title">${esc(bebas.title)}</div><div class="session-desc">${esc(bebas.desc)}</div></div></div>
          <span class="status-pill ${bebasPillCls}">${bebasPillTxt}</span>
        </div>
        ${teacherBebas ? `<div class="helper-small" style="margin:8px 0 0;color:var(--primary-dark);font-weight:700;">💡 Mode Guru aktif: Anda dapat langsung mengisi Ruang Cerita Bebas tanpa PIN siswa, lalu memilih untuk menerbitkannya ke Cerita Kelas atau sekadar simulasi uji coba.</div>` : ''}
        ${verified && bebasReps.length ? `<div class="mini-bebas-history">${bebasReps.slice(0, 2).map(r => renderSessionRecapHtml(r, guruName)).join('')}</div>` : ''}
      </div>
    `;

    $('session-scheduled-grid').innerHTML = D.SESSIONS.filter(s => s.scheduled).map(sess => {
      const unlocked = D.isSessionUnlocked(sess), reps = verified ? D.getStudentSessionReports(S.ui.activeGuruId, S.ui.activeStudentId, sess.id) : [];
      const isDone = reps.length > 0, isSelected = S.ui.draft.sessionId === sess.id;
      let cardCls = 'session-card', pillCls = 'open', pillTxt = 'Terbuka';
      if (!verified) { cardCls += ' is-locked'; pillCls = 'locked'; pillTxt = '🔒 PIN'; }
      else if (isDone) { cardCls += ' is-done'; pillCls = 'done'; pillTxt = '✓ Selesai'; }
      else if (!unlocked) { cardCls += ' is-locked'; pillCls = 'locked'; pillTxt = '⏳ Terkunci'; }
      else if (isSelected) { cardCls += ' is-selected'; pillCls = 'selected'; pillTxt = '✓ Dipilih'; }

      return `
        <div class="${cardCls}" data-action="select-session" data-id="${esc(sess.id)}">
          <div class="session-top">
            <div class="session-title-wrap"><span class="session-ico">${sess.ico}</span><div><div class="session-title">${esc(sess.title)}</div><div class="session-desc">${esc(sess.dateLabel)}</div></div></div>
            <span class="status-pill ${pillCls}">${pillTxt}</span>
          </div>
          <div class="session-desc">${esc(sess.desc)}</div>
          ${!unlocked ? `<div class="countdown-row"><span>⏰ ${esc(D.getSessionCountdown(sess))}</span></div>` : ''}
          ${isDone ? renderSessionRecapHtml(reps[0], guruName) : ''}
        </div>
      `;
    }).join('');
  }

  function updateStep1NextButton() {
    const canProceed = (isCurrentStudentVerified() || (isTeacherBebasMode() && S.ui.draft.sessionId === 'bebas')) && Boolean(S.ui.draft.sessionId);
    $('btn-to-step-2').disabled = !canProceed;
  }

  function renderStep2() {
    const sess = D.getSessionById(S.ui.draft.sessionId);
    $('step2-session-pill').textContent = `${sess.ico} ${sess.title}${isTeacherBebasMode() ? ' • Mode Guru' : ''}`;
    $('energy-slider').value = S.ui.draft.energy;
    updateBatteryVisual(S.ui.draft.energy);
    $('emotion-hint').textContent = `${S.ui.draft.emotions.length}/2 dipilih`;
    $('emotion-grid').innerHTML = D.EMOTIONS.map(em => {
      const sel = S.ui.draft.emotions.includes(em.label);
      return `<button type="button" class="emotion-btn${sel ? ' selected' : ''}" data-action="toggle-emotion" data-val="${esc(em.label)}"><span class="emotion-svg-wrap" aria-hidden="true">${em.svg || em.ico}</span><span>${esc(em.label)}</span></button>`;
    }).join('');
    $('trigger-grid').innerHTML = D.TRIGGERS.map(tr => `<button type="button" class="trigger-chip${S.ui.draft.triggers.includes(tr) ? ' selected' : ''}" data-action="toggle-trigger" data-val="${esc(tr)}">${esc(tr)}</button>`).join('');
    $('btn-to-step-3').disabled = S.ui.draft.emotions.length === 0;
  }

  function updateBatteryVisual(val) {
    const e = Number(val), fill = $('battery-fill'), face = $('battery-face'), pct = $('energy-percent-label'), txt = $('energy-status-text');
    fill.style.width = `${Math.max(6, e)}%`; pct.textContent = `${e}%`; updateAuraByEnergy(e);
    if (e <= 25) { fill.style.background = 'linear-gradient(90deg, #f87171, #ef4444)'; face.textContent = '🪫'; txt.textContent = 'Lowbat Banget — Butuh Jeda 🤍'; }
    else if (e <= 55) { fill.style.background = 'linear-gradient(90deg, #fbbf24, #f59e0b)'; face.textContent = '😌'; txt.textContent = 'Setengah Penuh — Pelan-pelan Aja'; }
    else if (e <= 80) { fill.style.background = 'linear-gradient(90deg, #34d399, #10b981)'; face.textContent = '🙂'; txt.textContent = 'Lumayan Fit! ⚡'; }
    else { fill.style.background = 'linear-gradient(90deg, #2dd4bf, #5b6cff)'; face.textContent = '🚀'; txt.textContent = 'Full Power & Siap Jalan! ✨'; }
  }

  function renderStep3() {
    const sess = D.getSessionById(S.ui.draft.sessionId);
    const teacherBebas = isTeacherBebasMode();
    if (!S.ui.draft.promptText) { const pr = D.getPromptForSession(sess.id, ''); S.ui.draft.promptText = pr.text; S.ui.draft.promptCategory = pr.category; }
    $('step3-session-pill').textContent = `${sess.ico} ${sess.title}${teacherBebas ? ' • Mode Guru' : ''}`;
    $('step3-prompt-badge').textContent = sess.id === 'bebas' ? `🎲 Acak • ${S.ui.draft.promptCategory}` : `📅 Pertanyaan Terjadwal`;
    $('btn-reroll-prompt').classList.toggle('hidden', sess.id !== 'bebas');
    $('step3-prompt-text').textContent = S.ui.draft.promptText;
    $('prompt-answer-input').value = S.ui.draft.promptAnswer || '';
    $('story-input').value = S.ui.draft.story || '';
    $('starter-chips-wrap').innerHTML = D.STARTER_CHIPS.map(st => `<button type="button" class="starter-chip" data-action="insert-starter" data-val="${esc(st)}">+ ${esc(st)}</button>`).join('');

    const optBox = $('teacher-bebas-options');
    const submitBtn = $('btn-submit-reflection');
    if (optBox) {
      if (teacherBebas) {
        const saveMode = S.ui.draft.teacherSaveMode || 'publish';
        const modMode = S.ui.draft.teacherModMode || 'direct';
        const isPin = Boolean(S.ui.draft.teacherPin);
        optBox.classList.remove('hidden');
        optBox.innerHTML = `
          <div style="font-weight:800;font-size:0.88rem;margin-bottom:8px;">🛡️ Pengaturan Simpan (Mode Guru)</div>
          <div class="field-group" style="margin-bottom:8px;">
            <label for="tb-save-mode">Tujuan Simpan</label>
            <select id="tb-save-mode" class="select-fun">
              <option value="publish"${saveMode === 'publish' ? ' selected' : ''}>📣 Terbitkan ke Cerita Kelas (tampil di beranda siswa)</option>
              <option value="simulate"${saveMode === 'simulate' ? ' selected' : ''}>🧪 Simulasi Uji Coba Saja (tidak dikirim ke kelas)</option>
            </select>
          </div>
          ${saveMode === 'publish' ? `
            <div class="field-group" style="margin-bottom:8px;">
              <label for="tb-mod-mode">Kontrol Komentar Siswa</label>
              <select id="tb-mod-mode" class="select-fun">
                <option value="direct"${modMode === 'direct' ? ' selected' : ''}>🟢 Langsung Tampil di Kelas</option>
                <option value="moderated"${modMode === 'moderated' ? ' selected' : ''}>🛡️ Perlu Persetujuan Guru Dulu</option>
              </select>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:0.84rem;font-weight:700;cursor:pointer;">
              <input id="tb-pin-check" type="checkbox"${isPin ? ' checked' : ''} />
              <span>📌 Sematkan di paling atas beranda siswa</span>
            </label>
          ` : `<p class="helper-small" style="margin:0;">Mode simulasi hanya menampilkan pratinjau Mirror Card tanpa menyimpan data ke database.</p>`}
        `;
        if (submitBtn) submitBtn.textContent = saveMode === 'publish' ? 'Terbitkan ke Cerita Kelas 📣' : 'Lihat Hasil Simulasi 🧪';
      } else {
        optBox.classList.add('hidden');
        optBox.innerHTML = '';
        if (submitBtn) submitBtn.textContent = 'Simpan Refleksi 🏆';
      }
    }
  }

  function renderStep4() {
    if (isTeacherBebasMode() && S.ui.lastTeacherBebasResult) {
      const res = S.ui.lastTeacherBebasResult;
      const mirror = D.buildStudentMirror(res);
      const isPub = res.mode === 'publish';
      $('mirror-card-content').innerHTML = `
        <div class="mirror-top">
          <span class="pill-nudge">${isPub ? '📣 Cerita Kelas Diterbitkan!' : '🧪 Simulasi Uji Coba Selesai!'}</span>
          <span class="stat-tag">⚡ ${res.energy}%</span>
        </div>
        <h2>${esc(mirror.headline)}</h2>
        <div class="mirror-validation">${esc(mirror.validation)}</div>
        <div class="mirror-stats">${(res.emotions || []).map(em => `<span class="stat-tag">${esc(em)}</span>`).join('')}${(res.triggers || []).slice(0, 3).map(tr => `<span class="stat-tag">${esc(tr)}</span>`).join('')}</div>
      `;
      $('followup-heading').textContent = isPub
        ? 'Cerita Anda sudah tampil di beranda siswa & Tab Cerita Kelas.'
        : 'Ini adalah tampilan akhir (Mirror Card) yang dilihat siswa saat selesai mengisi.';
      $('followup-options-wrap').innerHTML = `
        ${isPub ? `<button type="button" class="followup-btn selected" data-action="exit-preview-stories"><strong>📣 Buka Tab Cerita Kelas</strong><span>Lihat cerita yang baru diterbitkan &amp; pantau tanggapan murid.</span></button>` : ''}
        <button type="button" class="followup-btn" data-action="exit-preview"><strong>⬅️ Kembali ke Portal Guru</strong><span>Keluar dari Mode Uji Coba Siswa.</span></button>
      `;
      const waBox = $('wa-action-box');
      waBox.classList.add('hidden'); waBox.innerHTML = '';
      return;
    }

    const rep = S.ui.lastSavedReport;
    if (!rep) return;
    const guru = D.getTeacherById(rep.guruId), guruName = guru ? guru.nama : 'Pak / Bu Guru', mirror = D.buildStudentMirror(rep);
    $('mirror-card-content').innerHTML = `
      <div class="mirror-top"><span class="pill-nudge">🏆 Pit Stop Selesai!</span><span class="stat-tag">⚡ ${rep.energy}%</span></div>
      <h2>${esc(mirror.headline)}</h2>
      <div class="mirror-validation">${esc(mirror.validation)}</div>
      <div class="mirror-stats">${(rep.emotions || []).map(em => `<span class="stat-tag">${esc(em)}</span>`).join('')}${(rep.triggers || []).slice(0, 3).map(tr => `<span class="stat-tag">${esc(tr)}</span>`).join('')}</div>
    `;
    $('followup-heading').textContent = `Setelah catatan ini masuk ke ${guruName}, kamu maunya bagaimana?`;
    $('followup-options-wrap').innerHTML = D.FOLLOWUP_OPTIONS.map(opt => `<button type="button" class="followup-btn${rep.followup === opt.id ? ' selected' : ''}" data-action="choose-followup" data-val="${esc(opt.id)}"><strong>${esc(opt.title)}</strong><span>${esc(opt.desc)}</span></button>`).join('');
    const waBox = $('wa-action-box');
    if (rep.followup === 'japri' && guru && guru.wa) {
      const waNum = D.normalizeWaNumber(guru.wa), sess = D.getSessionById(rep.sessionId);
      const msg = `Halo ${guru.nama}, saya ${rep.studentName}. Saya baru saja mengisi Ruang Jeda (${sess.title}) dan ingin ngobrol sebentar lewat WA.`;
      waBox.classList.remove('hidden');
      waBox.innerHTML = `<div><strong style="font-size:0.88rem;display:block;">Jalur Japri Langsung ke ${esc(guru.nama)}</strong><span style="font-size:0.78rem;color:var(--ink-soft);">Pesan pembuka sudah disiapkan otomatis—tinggal kirim.</span></div><a href="https://wa.me/${waNum}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" class="btn-wa-direct">💬 Buka WhatsApp ${esc(guru.nama)}</a>`;
    } else { waBox.classList.add('hidden'); waBox.innerHTML = ''; }
  }

  /* ---------- PORTAL PAK / BU GURU ---------- */
  function renderTeacherPortal() {
    const guru = D.getTeacherById(S.ui.loggedInGuruId);
    if (!guru) return;
    $('teacher-name-title').textContent = `Halo, ${guru.nama} 👋`;
    $('teacher-class-sub').textContent = `${guru.kelas} • ${D.isOnlineMode() ? '🟢 Terhubung Supabase' : '🟡 Mode Demo Lokal'}`;
    $('btn-anon-mode').textContent = S.ui.anonMode ? '🎭 Mode Presentasi: ON' : '🎭 Mode Presentasi: OFF';

    const pendingCount = D.getPendingCommentsCount(guru.id);
    const storiesBtn = $('tab-btn-stories');
    if (storiesBtn) storiesBtn.innerHTML = `📣 Cerita Kelas${pendingCount > 0 ? `<span class="pending-pill">${pendingCount}</span>` : ''}`;

    document.querySelectorAll('#teacher-tabs .tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === S.ui.activeTab));
    ['overview', 'stories', 'roster', 'prompts', 'database'].forEach(tab => $(`tab-panel-${tab}`).classList.toggle('hidden', tab !== S.ui.activeTab));

    if (S.ui.activeTab === 'overview') renderTabOverview(guru);
    if (S.ui.activeTab === 'stories') renderTabStories(guru);
    if (S.ui.activeTab === 'roster') renderTabRoster(guru);
    if (S.ui.activeTab === 'prompts') renderTabPrompts();
    if (S.ui.activeTab === 'database') renderTabDatabase(guru);
    renderBellBadges(false);
  }

  function maskStudentName(name, studentId, guruId) {
    if (!S.ui.anonMode) return name;
    const idx = D.getStudentsByGuru(guruId).findIndex(s => s.id === studentId);
    return `Murid #${idx >= 0 ? idx + 1 : '?'}`;
  }

  /* ---------- TAB BARU PORTAL GURU: CERITA KELAS ---------- */
  function renderTabStories(guru) {
    const sd = S.ui.storyDraft;
    const stories = D.getTeacherStories(guru.id);

    $('tab-panel-stories').innerHTML = `
      <div class="panel-card">
        <h3 style="margin-bottom:4px;">✍️ Bagikan Cerita Anda ke ${esc(guru.kelas)}</h3>
        <p class="helper-small">Cerita ringan &amp; jujur dari guru bikin anak merasa ditemani dan lebih berani berbagi. Semua murid di kelas Anda bisa memberi reaksi maupun mengetik komentar.</p>

        <div class="field-group">
          <label>1. Pilih Pertanyaan Pemantik (Bisa sama persis dengan siswa!)</label>
          <div class="prompt-mode-bar">
            <button type="button" class="prompt-mode-btn${sd.promptMode === 'scheduled' ? ' active' : ''}" data-action="story-prompt-mode" data-val="scheduled">📅 Sesi Siswa (1–4)</button>
            <button type="button" class="prompt-mode-btn${sd.promptMode === 'student_random' ? ' active' : ''}" data-action="story-prompt-mode" data-val="student_random">🎲 Acak Bank Siswa</button>
            <button type="button" class="prompt-mode-btn${sd.promptMode === 'teacher_random' ? ' active' : ''}" data-action="story-prompt-mode" data-val="teacher_random">✨ Acak Pemantik Guru</button>
            <button type="button" class="prompt-mode-btn${sd.promptMode === 'custom' ? ' active' : ''}" data-action="story-prompt-mode" data-val="custom">✏️ Tulis Sendiri</button>
          </div>

          ${sd.promptMode === 'scheduled' ? `
            <select id="story-sched-select" class="select-fun" style="margin-bottom:8px;">
              ${S.scheduledPrompts.map(p => `<option value="${esc(p.id)}"${sd.promptSource === p.title ? ' selected' : ''}>${esc(p.title)}</option>`).join('')}
            </select>
          ` : ''}

          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input id="story-prompt-input" type="text" class="input-fun" style="flex:1;min-width:200px;" value="${esc(sd.promptText)}" placeholder="Tulis atau ubah pertanyaan pemantik..." />
            ${(sd.promptMode === 'student_random' || sd.promptMode === 'teacher_random') ? `<button type="button" class="btn-mini-soft" data-action="reroll-story-prompt">🎲 Acak Lagi</button>` : ''}
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field-group">
            <label for="story-energy-slider">2. Baterai Energi Anda Sekarang: <strong id="story-energy-val" style="color:var(--primary-dark);">${sd.energy}%</strong></label>
            <input id="story-energy-slider" type="range" min="0" max="100" step="5" value="${sd.energy}" class="energy-slider" />
            <div class="slider-labels"><span>0% Lowbat</span><span>50% Sedang</span><span>100% Full</span></div>
          </div>

          <div class="field-group">
            <label for="story-moderation-select">3. Kontrol Komentar Murid</label>
            <select id="story-moderation-select" class="select-fun">
              <option value="direct"${sd.moderationMode === 'direct' ? ' selected' : ''}>🟢 Langsung Tampil (Bisa disembunyikan kapan saja)</option>
              <option value="moderated"${sd.moderationMode === 'moderated' ? ' selected' : ''}>🛡️ Perlu Persetujuan Guru Dulu (Moderasi ketat)</option>
            </select>
          </div>
        </div>

        <div class="field-group">
          <label>4. Perasaan Anda Saat Ini (pilih 1–2 stiker)</label>
          <div class="emotion-grid-compact">
            ${D.EMOTIONS.map(em => {
              const sel = (sd.emotions || []).includes(em.label);
              return `<button type="button" class="emotion-btn-compact${sel ? ' selected' : ''}" data-action="toggle-story-emotion" data-val="${esc(em.label)}"><span>${em.svg || em.ico}</span><span>${esc(em.label)}</span></button>`;
            }).join('')}
          </div>
        </div>

        <div class="field-group">
          <label for="story-text-input">5. Cerita Singkat Anda untuk Murid</label>
          <textarea id="story-text-input" rows="4" class="textarea-fun" placeholder="Contoh: Jujur minggu ini Pak/Bu Guru juga sempat capek banget waktu... Akhirnya coba istirahat sebentar dengan... Kalian sendiri gimana?">${esc(sd.storyText)}</textarea>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.83rem;font-weight:700;cursor:pointer;">
            <input id="story-pin-checkbox" type="checkbox"${sd.isPinned ? ' checked' : ''} />
            📌 Sematkan di paling atas beranda siswa
          </label>
          <button id="btn-publish-story" type="button" class="btn-primary-fun" data-action="publish-story">📣 Terbitkan ke ${esc(guru.kelas)}</button>
        </div>
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:10px;">📚 Cerita Terbit &amp; Tanggapan Murid (${stories.length})</h3>
        ${!stories.length ? `<p class="helper-small">Belum ada cerita kelas yang diterbitkan. Tulis cerita pertama Anda di atas ✨</p>` : stories.map(st => {
          const resps = D.getTeacherStoryResponses(st.id);
          const reactions = resps.filter(r => r.type === 'reaction');
          const comments = resps.filter(r => r.type === 'comment').sort((a, b) => {
            if ((a.approvalStatus === 'pending') !== (b.approvalStatus === 'pending')) return a.approvalStatus === 'pending' ? -1 : 1;
            return new Date(b.timestamp) - new Date(a.timestamp);
          });

          return `
            <div class="story-card${st.isPinned ? ' is-pinned' : ''}" style="margin-bottom:14px;">
              <div class="story-card-top">
                <div class="story-meta-badges">
                  ${st.isPinned ? `<span class="status-pill selected">📌 Disematkan</span>` : ''}
                  <span class="status-pill open">⚡ ${Number(st.energy || 0)}%</span>
                  ${(st.emotions || []).map(em => `<span class="status-pill done">${esc(em)}</span>`).join('')}
                  <span class="status-pill ${st.moderationMode === 'moderated' ? 'warn' : 'open'}">${st.moderationMode === 'moderated' ? '🛡️ Moderasi Ketat' : '🟢 Langsung Tampil'}</span>
                  <span style="font-size:0.74rem;color:var(--ink-soft);font-weight:700;">${esc(D.formatShortDateTime(st.timestamp))}</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn-mini-soft" data-action="toggle-pin-story" data-id="${esc(st.id)}">${st.isPinned ? 'Lepas Pin' : '📌 Sematkan'}</button>
                  <button type="button" class="btn-mini-soft" data-action="toggle-mod-story" data-id="${esc(st.id)}">${st.moderationMode === 'moderated' ? 'Ubah ke Langsung' : 'Ubah ke Moderasi'}</button>
                  <button type="button" class="btn-mini-danger" data-action="delete-story" data-id="${esc(st.id)}">🗑️</button>
                </div>
              </div>

              ${st.promptText ? `<div class="story-prompt-quote">💭 ${st.promptSource ? `[${esc(st.promptSource)}] ` : ''}${esc(st.promptText)}</div>` : ''}
              <div class="story-body-text">${esc(st.storyText)}</div>

              <div class="reaction-bar" style="margin-bottom:8px;">
                ${D.STORY_REACTIONS.map(rc => {
                  const cnt = reactions.filter(r => r.reactionKey === rc.key).length;
                  return `<span class="reaction-btn" style="cursor:default;"><span>${rc.ico}</span><span>${esc(rc.label)}</span><span class="reaction-count">${cnt}</span></span>`;
                }).join('')}
              </div>

              <div class="story-comments-box">
                <strong style="font-size:0.84rem;display:block;margin-bottom:8px;">💬 Komentar Murid (${comments.length})</strong>
                ${!comments.length ? `<p class="helper-small" style="margin:0;">Belum ada komentar dari murid.</p>` : `
                  <div class="comment-list">
                    ${comments.map(c => {
                      const dispName = maskStudentName(c.studentName, c.studentId, guru.id);
                      const isPending = c.approvalStatus === 'pending';
                      const isHidden = c.approvalStatus === 'hidden';
                      const isPriv = c.visibility === 'private';
                      const visBadge = isPriv
                        ? `<span class="status-pill priv">🔒 Privat ke Guru</span>`
                        : (c.visibility === 'public_anon' ? `<span class="status-pill open">🎭 Anonim di Kelas</span>` : `<span class="status-pill done">👤 Nama Asli</span>`);
                      const statusBadge = isPriv ? '' : (isPending ? `<span class="status-pill warn">⏳ Perlu Persetujuan</span>` : (isHidden ? `<span class="status-pill locked">🙈 Disembunyikan</span>` : `<span class="status-pill done">✓ Tampil di Kelas</span>`));

                      return `
                        <div class="comment-item${isPending ? ' is-pending' : ''}${isPriv ? ' is-private' : ''}${isHidden ? ' is-hidden-mod' : ''}">
                          <div class="comment-head">
                            <span class="comment-author"><strong>${esc(dispName)}</strong> ${visBadge} ${statusBadge}</span>
                            <span class="comment-time">${esc(D.formatShortDateTime(c.timestamp))}</span>
                          </div>
                          <div class="comment-text">${S.ui.anonMode ? '<em>(Komentar disembunyikan saat Mode Presentasi)</em>' : esc(c.commentText)}</div>
                          ${c.teacherReply ? `<div class="comment-teacher-reply"><strong>💌 Balasan Anda:</strong> ${esc(c.teacherReply)}</div>` : ''}

                          <div class="mod-actions-row">
                            ${!isPriv && (isPending || isHidden) ? `<button type="button" class="btn-mini-ok" data-action="mod-comment" data-id="${esc(c.id)}" data-val="approve">✅ Setujui &amp; Tampilkan</button>` : ''}
                            ${!isPriv && !isPending && !isHidden ? `<button type="button" class="btn-mini-soft" data-action="mod-comment" data-id="${esc(c.id)}" data-val="hide">🙈 Sembunyikan</button>` : ''}
                            <button type="button" class="btn-mini-soft" data-action="open-comment-reply" data-id="${esc(c.id)}">💌 ${c.teacherReply ? 'Edit Balasan' : 'Balas'}</button>
                            <button type="button" class="btn-mini-danger" data-action="mod-comment" data-id="${esc(c.id)}" data-val="delete">🗑️ Hapus</button>
                          </div>

                          ${openReplyCommentId === c.id ? `
                            <div class="inline-reply-box">
                              <input id="inline-reply-input-${esc(c.id)}" type="text" class="input-fun" value="${esc(c.teacherReply || '')}" placeholder="Tulis balasan singkat untuk ${esc(dispName)}..." />
                              <button type="button" class="btn-primary-fun" style="padding:7px 13px;font-size:0.8rem;" data-action="save-comment-reply" data-id="${esc(c.id)}">Kirim</button>
                            </div>
                          ` : ''}
                        </div>
                      `;
                    }).join('')}
                  </div>
                `}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderTabOverview(guru) {
    const myStudents = D.getStudentsByGuru(guru.id), allReports = D.getReportsByGuru(guru.id);
    const filtered = overviewSessionFilter === 'all' ? allReports : allReports.filter(r => r.sessionId === overviewSessionFilter);
    const reportedSet = new Set(filtered.map(r => r.studentId));
    const unreportedStudents = myStudents.filter(st => !reportedSet.has(st.id));
    const activeFilterTitle = overviewSessionFilter === 'all' ? '' : D.getSessionById(overviewSessionFilter).title;
    const avgEnergy = filtered.length ? Math.round(filtered.reduce((s, r) => s + Number(r.energy || 0), 0) / filtered.length) : 0;
    const analyzed = filtered.map(r => ({ report: r, analysis: D.analyzeReport(r, allReports.filter(x => x.studentId === r.studentId), guru) }));
    const redCount = analyzed.filter(x => x.analysis.risk === 'red').length;
    const rank = { red: 0, yellow: 1, green: 2 };
    analyzed.sort((a, b) => (rank[a.analysis.risk] - rank[b.analysis.risk]) || (new Date(b.report.timestamp) - new Date(a.report.timestamp)));

    const trigCounts = {};
    filtered.forEach(r => (r.triggers || []).forEach(t => { trigCounts[t] = (trigCounts[t] || 0) + 1; }));
    const topTriggers = Object.entries(trigCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxTrig = topTriggers.length ? topTriggers[0][1] : 1;

    $('tab-panel-overview').innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><span>Total Murid</span><strong>${myStudents.length}</strong></div>
        <div class="kpi-card"><span>Sudah Mampir</span><strong>${reportedSet.size}/${myStudents.length}</strong></div>
        <div class="kpi-card"><span>Prioritas / Japri</span><strong style="color:${redCount ? '#dc2626' : '#16a37f'};">${redCount}</strong></div>
        <div class="kpi-card"><span>Rata-rata Energi</span><strong>${avgEnergy}%</strong></div>
      </div>

      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <h3>🧭 Radar Triage Refleksi</h3>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="btn-mini-soft" style="${overviewSessionFilter === 'all' ? 'border-color:var(--primary);background:var(--violet-bg);' : ''}" data-action="filter-session" data-val="all">Semua (${allReports.length})</button>
            ${D.SESSIONS.map(s => `<button type="button" class="btn-mini-soft" style="${overviewSessionFilter === s.id ? 'border-color:var(--primary);background:var(--violet-bg);' : ''}" data-action="filter-session" data-val="${esc(s.id)}">${s.ico} ${esc(s.shortTitle)}</button>`).join('')}
          </div>
        </div>
        ${!analyzed.length ? `<p class="helper-small">Belum ada refleksi masuk pada filter ini.</p>` : analyzed.map(({ report: r, analysis: an }) => {
          const sess = D.getSessionById(r.sessionId), displayName = maskStudentName(r.studentName, r.studentId, guru.id), needReply = r.followup === 'reply' && !r.teacherReply;
          return `
            <div class="triage-item risk-${an.risk}">
              <div style="flex:1;min-width:220px;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                  <strong>${esc(displayName)}</strong><span class="risk-badge ${an.risk}">${esc(an.riskLabel)}</span>
                  <span class="mini-hint">${sess.ico} ${esc(sess.shortTitle)}</span>
                  <span style="font-size:0.75rem;color:var(--ink-soft);font-weight:700;">${esc(D.formatShortDateTime(r.timestamp))}</span>
                </div>
                <div style="font-size:0.84rem;margin-bottom:4px;">⚡ <strong>${r.energy}%</strong> • ${(r.emotions || []).map(esc).join(', ')} <span style="font-size:0.76rem;color:var(--ink-soft);margin-left:6px;">(${esc(an.trendLabel)})</span></div>
                <div class="helper-small" style="margin:0;">${S.ui.anonMode ? '<em>(Isi cerita disembunyikan saat Mode Presentasi aktif)</em>' : esc((r.promptAnswer || r.story || '(Tanpa tulisan tambahan)').slice(0, 140))}</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
                <button type="button" class="btn-mini-soft" data-action="open-analysis" data-id="${esc(r.id)}">${needReply ? '💌 Analisis & Balas' : '🧠 Analisis & WA'}</button>
                ${r.teacherReply ? `<span style="font-size:0.73rem;color:#0e7259;font-weight:800;">✓ Sudah dibalas</span>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      ${unreportedStudents.length ? `
        <div class="panel-card">
          <h3 style="margin-bottom:6px;">👀 Belum Mampir ${activeFilterTitle ? `di ${esc(activeFilterTitle)}` : 'Sama Sekali'} (${unreportedStudents.length})</h3>
          <p class="helper-small">Klik tombol <strong>Sapa WA</strong> untuk mengirim pengingat santai (bukan tagihan tugas).</p>
          <div class="unreported-chips">${unreportedStudents.map(st => `<span class="unreported-chip"><span>${esc(maskStudentName(st.nama, st.id, guru.id))}</span>${!S.ui.anonMode ? `<button type="button" data-action="nudge-wa-unreported" data-id="${esc(st.id)}">💬 Sapa WA</button>` : ''}</span>`).join('')}</div>
        </div>
      ` : ''}

      ${topTriggers.length ? `
        <div class="panel-card">
          <h3 style="margin-bottom:12px;">📌 Faktor Pemicu Terbanyak di ${esc(guru.kelas)}</h3>
          ${topTriggers.map(([label, cnt]) => `<div class="bar-row"><span>${esc(label)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / maxTrig) * 100)}%"></div></div><span>${cnt}x</span></div>`).join('')}
        </div>
      ` : ''}
    `;
  }

  function renderTabRoster(guru) {
    const myStudents = D.getStudentsByGuru(guru.id), link = D.buildClassLink(guru.id);
    $('tab-panel-roster').innerHTML = `
      <div class="panel-card">
        <h3 style="margin-bottom:6px;">🔗 Link Khusus ${esc(guru.kelas)}</h3>
        <p class="helper-small">Bagikan link ini ke grup kelas agar nama ${esc(guru.nama)} langsung terpilih otomatis.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;"><input id="class-link-input" type="text" readonly class="input-fun" style="flex:1;min-width:200px;" value="${esc(link)}" /><button type="button" class="btn-primary-fun" data-action="copy-class-link">📋 Salin Link</button></div>
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:8px;">⚙️ Profil Kelas &amp; Nomor WhatsApp Guru</h3>
        <div class="form-grid-2">
          <div class="field-group" style="margin-bottom:0;"><label for="edit-guru-kelas">Nama Kelas / Golongan</label><input id="edit-guru-kelas" type="text" class="input-fun" value="${esc(guru.kelas)}" /></div>
          <div class="field-group" style="margin-bottom:0;"><label for="edit-guru-wa">Nomor WhatsApp (Tujuan Japri Siswa)</label><input id="edit-guru-wa" type="tel" class="input-fun" value="${esc(guru.wa || '')}" placeholder="081234567890" /></div>
        </div>
        <div style="margin-top:10px;"><button type="button" class="btn-mini-soft" data-action="save-guru-profile">💾 Simpan Profil Guru</button></div>
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:6px;">➕ Tambah Murid Baru</h3>
        <p class="helper-small">Tulis 1 nama per baris (PIN awal 4 angka dibuat otomatis, atau ketik <code>Nama | 1234</code>).</p>
        <textarea id="roster-add-textarea" rows="3" class="textarea-fun" placeholder="Dina Sari&#10;Fajar Nugroho | 4321"></textarea>
        <div style="margin-top:10px;"><button type="button" class="btn-primary-fun" data-action="add-students-roster">+ Tambahkan ke Daftar Murid</button></div>
      </div>

      <div class="panel-card" style="overflow-x:auto;">
        <h3 style="margin-bottom:10px;">👥 Daftar Murid &amp; Status PIN (${myStudents.length})</h3>
        <table class="roster-table">
          <thead><tr><th>Nama Murid</th><th>Status PIN</th><th>Aksi</th></tr></thead>
          <tbody>
            ${myStudents.map(st => {
              const isPrivate = st.pinStatus === 'pribadi';
              const waMsg = `Halo ${st.nama} 👋\nIni PIN awal Ruang Jeda khusus buatmu ya: *${st.pinAwalTampil || '----'}*\n\n🔗 Link: ${link}\n\nJangan dibagikan ke teman lain ya! Setelah masuk, langsung klik *🔑 Ganti PIN Default* supaya jadi PIN pribadimu sendiri 🔐✨\n— ${guru.nama}`;
              return `<tr><td><strong>${esc(st.nama)}</strong></td><td>${isPrivate ? `<span class="status-pill done">🔐 PIN Pribadi (Rahasia)</span>` : `<span class="status-pill open">PIN Awal: <strong>${esc(st.pinAwalTampil || '----')}</strong></span>`}</td><td><div style="display:flex;gap:6px;flex-wrap:wrap;">${!isPrivate && st.pinAwalTampil ? `<a href="https://wa.me/?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener" class="btn-mini-soft" style="text-decoration:none;">📩 Kirim WA</a>` : ''}<button type="button" class="btn-mini-soft" data-action="reset-student-pin" data-id="${esc(st.id)}">🔄 Reset PIN</button><button type="button" class="btn-mini-danger" data-action="delete-student" data-id="${esc(st.id)}">🗑️</button></div></td></tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderTabPrompts() {
    $('tab-panel-prompts').innerHTML = `
      <div class="panel-card">
        <h3 style="margin-bottom:10px;">📅 4 Pertanyaan Sesi Terjadwal</h3>
        ${S.scheduledPrompts.map((p, idx) => `<div class="field-group"><label>${esc(p.title)}</label><input type="text" class="input-fun sched-prompt-input" data-idx="${idx}" value="${esc(p.text)}" /></div>`).join('')}
      </div>
      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3>🎲 Bank Pertanyaan Acak (Ruang Cerita Bebas)</h3>
          <button type="button" class="btn-mini-soft" data-action="add-random-prompt">+ Tambah Pertanyaan</button>
        </div>
        <div id="random-prompts-editor">${S.randomPrompts.map((p, idx) => `<div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;"><input type="text" class="input-fun rand-cat-input" data-idx="${idx}" style="width:165px;" value="${esc(p.category || 'Umum')}" placeholder="Kategori" /><input type="text" class="input-fun rand-text-input" data-idx="${idx}" style="flex:1;min-width:200px;" value="${esc(p.text)}" placeholder="Teks pertanyaan..." /><button type="button" class="btn-mini-danger" data-action="del-random-prompt" data-idx="${idx}">✕</button></div>`).join('')}</div>
        <div style="margin-top:14px;"><button type="button" class="btn-primary-fun" data-action="save-prompts-bank">💾 Simpan Bank Pertanyaan</button></div>
      </div>
    `;
  }

  function renderTabDatabase() {
    const cfg = D.getSupabaseConfig();
    $('tab-panel-database').innerHTML = `
      <div class="panel-card">
        <h3 style="margin-bottom:6px;">⚡ Koneksi Database Supabase (Terisolasi <code>rj_*</code>)</h3>
        <p class="helper-small">Status saat ini: <strong>${D.isOnlineMode() ? '🟢 Online (Supabase RPC Aktif)' : '🟡 Mode Demo Lokal (Offline)'}</strong>. Untuk akses permanen semua siswa, tempel URL &amp; Anon/Publishable Key di baris atas <code>app-data.js</code>. Anda juga bisa menguji koneksi langsung di bawah ini:</p>
        <div class="field-group" style="margin-bottom:8px;">
          <label for="db-url-input">Supabase Project URL</label>
          <input id="db-url-input" type="url" class="input-fun" value="${esc(cfg.url)}" placeholder="https://xxxxxxxxxxxx.supabase.co" />
        </div>
        <div class="field-group" style="margin-bottom:10px;">
          <label for="db-key-input">Supabase Anon / Publishable Key (Bukan Service Role)</label>
          <input id="db-key-input" type="password" class="input-fun" value="${esc(cfg.anonKey)}" placeholder="eyJhbGciOi... atau sb_publishable_..." />
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-primary-fun" data-action="save-db-url">Simpan &amp; Uji Koneksi</button>
          <button type="button" class="btn-mini-soft" data-action="export-csv">📥 Unduh Laporan Kelas (.CSV)</button>
        </div>
      </div>
      <div class="panel-card">
        <h3 style="margin-bottom:8px;">🗂️ Struktur Tabel Terisolasi di Supabase</h3>
        <p class="helper-small" style="margin-bottom:4px;">Seluruh tabel Ruang Jeda memakai awalan <code>rj_</code> dan dikunci RLS (akses aman lewat 1 fungsi RPC <code>public.rj_api</code>), sehingga tidak bentrok dengan aplikasi lain di proyek Supabase yang sama.</p>
        <p class="helper-small" style="margin-bottom:4px;">1. <strong>rj_teachers</strong> — ID guru, nama, kelas, WA, &amp; hash PIN SHA-256.</p>
        <p class="helper-small" style="margin-bottom:4px;">2. <strong>rj_students</strong> — ID siswa, relasi guru, hash PIN, &amp; status default/pribadi.</p>
        <p class="helper-small" style="margin-bottom:4px;">3. <strong>rj_reports</strong> — Refleksi pribadi siswa &amp; balasan guru.</p>
        <p class="helper-small" style="margin-bottom:4px;">4. <strong>rj_prompts</strong> — 4 pertanyaan terjadwal + bank pertanyaan acak.</p>
        <p class="helper-small" style="margin-bottom:4px;">5. <strong>rj_teacher_stories</strong> — Cerita dari Pak/Bu Guru, pemantik, energi, emosi, &amp; mode moderasi.</p>
        <p class="helper-small">6. <strong>rj_story_responses</strong> — Reaksi 1-klik, komentar murid, privasi (Teman Sekelas), moderasi, &amp; balasan guru.</p>
      </div>
    `;
  }

  function openAnalysisModal(reportId) {
    const guru = D.getTeacherById(S.ui.loggedInGuruId), allReports = D.getReportsByGuru(S.ui.loggedInGuruId), rep = allReports.find(r => r.id === reportId);
    if (!rep) return;
    currentAnalysisReportId = reportId;
    const stHist = allReports.filter(x => x.studentId === rep.studentId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const an = D.analyzeReport(rep, stHist, guru), sess = D.getSessionById(rep.sessionId), displayName = maskStudentName(rep.studentName, rep.studentId, guru.id);
    const followupLabel = { read_only: '📖 Cukup dibaca saja', reply: '💌 Bersedia dibalas singkat di aplikasi', japri: '💬 Memilih jalur Japri WhatsApp' }[rep.followup] || rep.followup;

    $('analysis-modal-body').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <div><strong style="font-size:1.1rem;">${esc(displayName)}</strong><div class="helper-small" style="margin:0;">${sess.ico} ${esc(sess.title)} • ${esc(D.formatShortDateTime(rep.timestamp))}</div></div>
        <span class="risk-badge ${an.risk}">${esc(an.riskLabel)}</span>
      </div>
      ${an.hasRedKeyword ? `<div class="crisis-banner">🚨 <strong>Perhatian Keselamatan:</strong> Terdeteksi kata kunci tekanan berat/krisis. Pertimbangkan menghubungi siswa dengan hangat hari ini &amp; koordinasikan dengan BK/orang tua secara bijak.</div>` : ''}
      <div class="panel-card" style="background:#f8f9ff;margin-bottom:12px;">
        <div style="font-weight:800;font-size:0.88rem;margin-bottom:6px;">⚡ Energi ${rep.energy}% • ${(rep.emotions || []).map(esc).join(', ')}</div>
        <div style="font-size:0.82rem;color:var(--primary-dark);font-weight:800;margin-bottom:6px;">📊 Tren: ${esc(an.trendLabel)}</div>
        <div style="font-size:0.82rem;color:var(--ink-soft);margin-bottom:6px;"><strong>Pemicu:</strong> ${(rep.triggers || []).map(esc).join(', ') || '-'}</div>
        <div style="font-size:0.82rem;color:var(--ink-soft);"><strong>Preferensi Siswa:</strong> ${esc(followupLabel)}</div>
      </div>
      <div class="panel-card" style="margin-bottom:12px;">
        <div class="helper-small" style="font-weight:800;color:var(--ink);">💭 ${esc(rep.promptText)}</div>
        <p style="font-size:0.9rem;margin-bottom:10px;">${S.ui.anonMode ? '<em>(Disembunyikan di Mode Presentasi)</em>' : esc(rep.promptAnswer || '-')}</p>
        ${rep.story ? `<div class="helper-small" style="font-weight:800;color:var(--ink);">📝 Cerita Tambahan:</div><p style="font-size:0.9rem;">${S.ui.anonMode ? '<em>(Disembunyikan di Mode Presentasi)</em>' : esc(rep.story)}</p>` : ''}
      </div>
      <div class="panel-card" style="background:#fffdf6;margin-bottom:12px;">
        <strong style="font-size:0.86rem;display:block;margin-bottom:6px;">🧠 Catatan Analisis Singkat</strong>
        <ul style="padding-left:18px;font-size:0.83rem;color:var(--ink-soft);">${an.reasons.map(rs => `<li>${esc(rs)}</li>`).join('')}</ul>
      </div>
      ${stHist.length > 1 ? `<div class="panel-card" style="margin-bottom:12px;"><strong style="font-size:0.86rem;display:block;margin-bottom:8px;">📈 Riwayat Energi ${esc(displayName)} (${stHist.length} catatan)</strong><div class="history-strip">${stHist.slice(0, 5).map(h => { const hs = D.getSessionById(h.sessionId), isCur = h.id === rep.id; return `<div class="history-row" style="${isCur ? 'border-color:var(--primary);background:var(--violet-bg);' : ''}"><span><strong>${hs.ico} ${esc(hs.shortTitle)}</strong> ${isCur ? '(Sedang dilihat)' : ''}</span><span>⚡ <strong>${h.energy}%</strong> • ${(h.emotions || []).slice(0, 1).map(esc).join('')}</span><span style="color:var(--ink-soft);">${esc(D.formatShortDateTime(h.timestamp))}</span></div>`; }).join('')}</div></div>` : ''}
      <div class="field-group">
        <label>💌 Balasan Singkat untuk ${esc(displayName)}:</label>
        ${an.draftReplies.map(dr => `<button type="button" class="draft-reply-btn" data-action="use-draft-reply" data-val="${esc(dr)}">✨ ${esc(dr)}</button>`).join('')}
        <textarea id="teacher-reply-textarea" rows="3" class="textarea-fun" placeholder="Tulis balasan hangat & tidak menghakimi...">${esc(rep.teacherReply || '')}</textarea>
      </div>
      <div class="analysis-action-grid">
        <button type="button" class="btn-primary-fun full" data-action="save-teacher-reply">💾 Simpan Balasan di Aplikasi</button>
        <button type="button" class="btn-wa-direct" data-action="send-analysis-wa">💬 Kirim via WhatsApp</button>
      </div>
      <div class="wa-copy-row"><button type="button" class="btn-mini-soft" data-action="copy-analysis-wa">📋 Salin Teks Pesan WA</button></div>
    `;
    openModal('modal-analysis');
  }

  function openReminderModal() {
    $('reminder-list').innerHTML = D.SESSIONS.filter(s => s.scheduled).map(s => `<div class="reminder-item"><div><strong style="font-size:0.9rem;display:block;">${s.ico} ${esc(s.title)}</strong><span style="font-size:0.78rem;color:var(--ink-soft);">${esc(s.dateLabel)} • ${esc(D.getSessionCountdown(s))}</span></div><button type="button" class="btn-mini-soft" data-action="download-one-ics" data-id="${esc(s.id)}">📥 .ics</button></div>`).join('');
    openModal('modal-reminder');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function openAuthModal(defaultMode) {
    $('login-guru-select').innerHTML = [`<option value="">— Pilih Nama Guru —</option>`].concat(S.teachers.map(t => `<option value="${esc(t.id)}">${esc(t.nama)} (${esc(t.kelas)})</option>`)).join('');
    $('login-pin-input').value = ''; switchAuthTab(defaultMode || 'login'); openModal('modal-auth');
  }

  function switchAuthTab(mode) {
    const isReg = mode === 'register';
    $('auth-tab-login').classList.toggle('active', !isReg); $('auth-tab-register').classList.toggle('active', isReg);
    $('auth-pane-login').classList.toggle('hidden', isReg); $('auth-pane-register').classList.toggle('hidden', !isReg);
  }

  async function handleVerifyStudentPin() {
    const input = $('student-pin-input'), pin = input ? input.value.trim() : '';
    if (!pin) return showToast('Masukkan PIN dulu ya!');
    const btn = $('btn-verify-student-pin'); if (btn) btn.disabled = true;
    const res = await D.studentLogin(S.ui.activeGuruId, S.ui.activeStudentId, pin);
    if (btn) btn.disabled = false;
    if (!res.ok) return showToast(res.message || 'PIN salah.');
    D.seedNotificationSnapshot('student'); renderBellBadges(false); showToast('Ruang pribadimu terbuka! 🔓'); renderStep1();
  }

  async function handleSubmitChangePin() {
    const oldPin = $('cp-old-pin').value.trim(), newPin = $('cp-new-pin').value.trim(), conf = $('cp-confirm-pin').value.trim();
    if (!oldPin || !newPin) return showToast('Lengkapi PIN lama dan PIN baru.');
    if (!/^\d{4,6}$/.test(newPin)) return showToast('PIN baru harus 4–6 angka.');
    if (newPin !== conf) return showToast('Konfirmasi PIN baru belum cocok.');
    const btn = $('btn-save-new-pin'); btn.disabled = true;
    const res = await D.changeStudentPin(oldPin, newPin); btn.disabled = false;
    if (!res.ok) return showToast(res.message || 'Gagal ganti PIN.');
    closeAllModals(); showToast('PIN pribadi baru tersimpan aman 🔐'); renderStep1();
  }

  async function handleSubmitReflection() {
    const answer = $('prompt-answer-input').value.trim(), story = $('story-input').value.trim();
    if (!answer && !story) return showToast('Tulis minimal 1 kalimat singkat ya ✨');
    S.ui.draft.promptAnswer = answer; S.ui.draft.story = story;
    const btn = $('btn-submit-reflection');

    if (isTeacherBebasMode()) {
      const saveMode = S.ui.draft.teacherSaveMode || 'publish';
      const combinedText = [answer, story].filter(Boolean).join('\n\n');
      if (saveMode === 'publish') {
        btn.disabled = true; btn.textContent = 'Menerbitkan...';
        const res = await D.createTeacherStory({
          promptSource: `Ruang Cerita Bebas${S.ui.draft.promptCategory ? ' • ' + S.ui.draft.promptCategory : ''}`,
          promptText: S.ui.draft.promptText || '',
          energy: S.ui.draft.energy,
          emotions: S.ui.draft.emotions.slice(),
          storyText: combinedText,
          moderationMode: S.ui.draft.teacherModMode || 'direct',
          isPinned: Boolean(S.ui.draft.teacherPin)
        });
        btn.disabled = false; btn.textContent = 'Terbitkan ke Cerita Kelas 📣';
        if (!res.ok) return showToast(res.message || 'Gagal menerbitkan cerita.');
        S.ui.lastTeacherBebasResult = {
          mode: 'publish', guruId: S.ui.loggedInGuruId, energy: S.ui.draft.energy,
          emotions: S.ui.draft.emotions.slice(), triggers: S.ui.draft.triggers.slice(),
          promptText: S.ui.draft.promptText, storyText: combinedText, story: res.story
        };
        S.ui.currentStep = 4; renderStudentView(); fireConfetti();
        return showToast('Cerita Bebas berhasil diterbitkan ke Cerita Kelas! 📣');
      }
      S.ui.lastTeacherBebasResult = {
        mode: 'simulate', guruId: S.ui.loggedInGuruId, energy: S.ui.draft.energy,
        emotions: S.ui.draft.emotions.slice(), triggers: S.ui.draft.triggers.slice(),
        promptText: S.ui.draft.promptText, storyText: combinedText
      };
      S.ui.currentStep = 4; renderStudentView(); fireConfetti();
      return showToast('Simulasi Ruang Cerita Bebas selesai! 🧪');
    }

    S.ui.lastTeacherBebasResult = null;
    btn.disabled = true; btn.textContent = 'Menyimpan...';
    const student = D.getStudentById(S.ui.activeStudentId);
    const res = await D.submitStudentReport({
      guruId: S.ui.activeGuruId, studentId: S.ui.activeStudentId, studentName: student ? student.nama : '',
      sessionId: S.ui.draft.sessionId, energy: S.ui.draft.energy, emotions: S.ui.draft.emotions.slice(),
      triggers: S.ui.draft.triggers.slice(), promptText: S.ui.draft.promptText, promptAnswer: answer, story: story, followup: 'read_only'
    });
    btn.disabled = false; btn.textContent = 'Simpan Refleksi 🏆';
    if (!res.ok) return showToast(res.message || 'Gagal menyimpan refleksi.');
    S.ui.currentStep = 4; renderStudentView(); fireConfetti(); showToast('Refleksimu tersimpan aman! 🏆');
  }

  async function handleTeacherLogin() {
    const guruId = $('login-guru-select').value, pin = $('login-pin-input').value.trim();
    if (!guruId || !pin) return showToast('Pilih nama guru dan masukkan PIN.');
    const btn = $('btn-do-login'); btn.disabled = true;
    const res = await D.teacherLogin(guruId, pin); btn.disabled = false;
    if (!res.ok) return showToast(res.message || 'PIN tidak sesuai.');
    closeAllModals(); D.seedNotificationSnapshot('teacher'); S.ui.activeTab = 'overview'; renderApp(); showToast('Selamat datang di Portal Guru 🛡️');
  }

  async function handleRegisterTeacher() {
    const nama = $('reg-nama').value.trim(), kelas = $('reg-kelas').value.trim(), pin = $('reg-pin').value.trim(), wa = $('reg-wa').value.trim(), siswaRaw = $('reg-siswa-list').value;
    if (!nama || !kelas || !/^\d{4,6}$/.test(pin)) return showToast('Isi nama guru, kelas, dan PIN 4–6 angka.');
    const btn = $('btn-do-register'); btn.disabled = true;
    const res = await D.registerTeacher({ nama, kelas, wa, pin, siswaRaw }); btn.disabled = false;
    if (!res.ok) return showToast(res.message || 'Gagal mendaftar.');
    closeAllModals(); D.seedNotificationSnapshot('teacher'); S.ui.activeTab = 'roster'; renderApp(); showToast('Akun guru & daftar murid berhasil dibuat ✨');
  }

  function bindEvents() {
    $('select-guru').addEventListener('change', e => { S.ui.activeGuruId = e.target.value; S.ui.activeStudentId = ''; S.ui.draft.sessionId = ''; D.logoutStudentPin(); renderStep1(); });
    $('select-siswa').addEventListener('change', e => { S.ui.activeStudentId = e.target.value; S.ui.draft.sessionId = ''; D.logoutStudentPin(); renderStep1(); });
    $('energy-slider').addEventListener('input', e => { S.ui.draft.energy = Number(e.target.value); updateBatteryVisual(S.ui.draft.energy); });
    $('prompt-answer-input').addEventListener('input', e => { S.ui.draft.promptAnswer = e.target.value; });
    $('story-input').addEventListener('input', e => { S.ui.draft.story = e.target.value; });

    // Input delegasi untuk Form Cerita Guru (Tab Cerita Kelas)
    document.addEventListener('input', e => {
      if (!e.target) return;
      if (e.target.id === 'story-energy-slider') {
        S.ui.storyDraft.energy = Number(e.target.value);
        const lbl = $('story-energy-val'); if (lbl) lbl.textContent = `${S.ui.storyDraft.energy}%`;
      } else if (e.target.id === 'story-prompt-input') {
        S.ui.storyDraft.promptText = e.target.value;
      } else if (e.target.id === 'story-text-input') {
        S.ui.storyDraft.storyText = e.target.value;
      }
    });

    document.addEventListener('change', e => {
      if (!e.target) return;
      if (e.target.id === 'story-sched-select') {
        const found = S.scheduledPrompts.find(p => p.id === e.target.value);
        if (found) {
          S.ui.storyDraft.promptSource = found.title;
          S.ui.storyDraft.promptText = found.text;
          const inp = $('story-prompt-input'); if (inp) inp.value = found.text;
        }
      } else if (e.target.id === 'story-moderation-select') {
        S.ui.storyDraft.moderationMode = e.target.value;
      } else if (e.target.id === 'story-pin-checkbox') {
        S.ui.storyDraft.isPinned = e.target.checked;
      } else if (e.target.id === 'tb-save-mode') {
        S.ui.draft.teacherSaveMode = e.target.value;
        renderStep3();
      } else if (e.target.id === 'tb-mod-mode') {
        S.ui.draft.teacherModMode = e.target.value;
      } else if (e.target.id === 'tb-pin-check') {
        S.ui.draft.teacherPin = e.target.checked;
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target && e.target.id === 'student-pin-input') handleVerifyStudentPin();
      else if (e.key === 'Enter' && e.target && e.target.id === 'login-pin-input') handleTeacherLogin();
      else if (e.key === 'Escape') closeAllModals();
    });

    document.addEventListener('click', async e => {
      const target = e.target.closest('[data-action]');
      if (!target) { if (e.target && e.target.id === 'modal-backdrop') closeAllModals(); return; }
      const action = target.dataset.action, val = target.dataset.val, id = target.dataset.id;

      switch (action) {
        case 'close-modals': closeAllModals(); break;
        case 'open-reminder': openReminderModal(); break;
        case 'download-one-ics': { const sess = D.getSessionById(id), link = S.ui.activeGuruId ? D.buildClassLink(S.ui.activeGuruId) : global.location.href.split('?')[0]; downloadFile(`ruang-jeda-${sess.id}.ics`, D.buildIcsContent([sess], link), 'text/calendar'); showToast('File alarm .ics diunduh ⏰'); break; }
        case 'download-all-ics': { const link = S.ui.activeGuruId ? D.buildClassLink(S.ui.activeGuruId) : global.location.href.split('?')[0]; downloadFile('ruang-jeda-nataru-semua.ics', D.buildIcsContent(D.SESSIONS.filter(s => s.scheduled), link), 'text/calendar'); showToast('Semua jadwal alarm .ics diunduh ⏰'); break; }
        case 'verify-student-pin': unlockAudio(); await handleVerifyStudentPin(); break;
        case 'lock-student-pin': D.logoutStudentPin(); S.ui.draft.sessionId = ''; renderStep1(); showToast('Ruang pribadimu dikunci kembali 🔒'); break;
        case 'open-change-pin': $('cp-old-pin').value = ''; $('cp-new-pin').value = ''; $('cp-confirm-pin').value = ''; openModal('modal-change-pin'); break;
        case 'submit-change-pin': await handleSubmitChangePin(); break;

        /* --- Aksi Fitur Cerita Kelas (Siswa) --- */
        case 'toggle-all-stories':
          showAllStudentStories = !showAllStudentStories;
          renderStudentStoriesFeed(isCurrentStudentVerified(), D.getTeacherById(S.ui.activeGuruId));
          break;
        case 'toggle-story-reaction': {
          target.disabled = true;
          const res = await D.toggleStoryReaction(id, val);
          target.disabled = false;
          if (!res.ok) return showToast(res.message || 'Gagal mengirim reaksi.');
          renderStudentStoriesFeed(isCurrentStudentVerified(), D.getTeacherById(S.ui.activeGuruId));
          break;
        }
        case 'submit-story-comment': {
          const txtEl = document.querySelector(`.story-comment-input[data-story-id="${id}"]`);
          const visEl = document.querySelector(`.story-visibility-select[data-story-id="${id}"]`);
          const commentText = txtEl ? txtEl.value.trim() : '';
          const visibility = visEl ? visEl.value : 'public_named';
          if (!commentText) return showToast('Ketik tanggapanmu dulu ya ✨');
          target.disabled = true;
          const res = await D.submitStoryComment(id, { commentText, visibility });
          target.disabled = false;
          if (!res.ok) return showToast(res.message || 'Gagal mengirim komentar.');
          showToast(res.approvalStatus === 'pending' ? 'Komentar terkirim! Akan tampil setelah disetujui guru 🛡️' : 'Komentarmu terkirim 💬');
          renderStudentStoriesFeed(isCurrentStudentVerified(), D.getTeacherById(S.ui.activeGuruId));
          break;
        }

        /* --- Aksi Fitur Cerita Kelas (Guru) --- */
        case 'story-prompt-mode': {
          const sd = S.ui.storyDraft;
          sd.promptMode = val;
          if (val === 'scheduled') {
            const first = S.scheduledPrompts[0];
            sd.promptSource = first ? first.title : 'Sesi Terjadwal';
            sd.promptText = first ? first.text : '';
          } else if (val === 'student_random') {
            const pr = D.getPromptForSession('bebas', sd.promptText);
            sd.promptSource = `Bank Siswa • ${pr.category}`;
            sd.promptText = pr.text;
          } else if (val === 'teacher_random') {
            const tp = D.getRandomTeacherPrompt(sd.promptText);
            sd.promptSource = `Pemantik Guru • ${tp.category}`;
            sd.promptText = tp.text;
          } else {
            sd.promptSource = 'Topik Guru';
            sd.promptText = '';
          }
          renderTabStories(D.getTeacherById(S.ui.loggedInGuruId));
          break;
        }
        case 'reroll-story-prompt': {
          const sd = S.ui.storyDraft;
          if (sd.promptMode === 'student_random') {
            const pr = D.getPromptForSession('bebas', sd.promptText);
            sd.promptSource = `Bank Siswa • ${pr.category}`; sd.promptText = pr.text;
          } else {
            const tp = D.getRandomTeacherPrompt(sd.promptText);
            sd.promptSource = `Pemantik Guru • ${tp.category}`; sd.promptText = tp.text;
          }
          renderTabStories(D.getTeacherById(S.ui.loggedInGuruId));
          break;
        }
        case 'toggle-story-emotion': {
          const arr = S.ui.storyDraft.emotions || [], idx = arr.indexOf(val);
          if (idx >= 0) arr.splice(idx, 1); else if (arr.length < 2) arr.push(val); else { arr.shift(); arr.push(val); }
          S.ui.storyDraft.emotions = arr;
          renderTabStories(D.getTeacherById(S.ui.loggedInGuruId));
          break;
        }
        case 'publish-story': {
          const sd = S.ui.storyDraft;
          const promptInp = $('story-prompt-input'), textInp = $('story-text-input');
          if (promptInp) sd.promptText = promptInp.value.trim();
          if (textInp) sd.storyText = textInp.value.trim();
          if (!sd.storyText) return showToast('Tulis cerita singkat Anda dulu ya ✍️');
          target.disabled = true; target.textContent = 'Menerbitkan...';
          const res = await D.createTeacherStory(sd);
          target.disabled = false; target.textContent = '📣 Terbitkan';
          if (!res.ok) return showToast(res.message || 'Gagal menerbitkan cerita.');
          sd.storyText = '';
          renderTeacherPortal();
          showToast('Cerita berhasil diterbitkan ke kelas! 📣');
          break;
        }
        case 'toggle-pin-story': {
          const st = D.getTeacherStories(S.ui.loggedInGuruId).find(x => x.id === id); if (!st) break;
          const res = await D.updateTeacherStory(id, { isPinned: !st.isPinned });
          if (!res.ok) return showToast(res.message || 'Gagal mengubah sematan.');
          renderTeacherPortal(); showToast(st.isPinned ? 'Sematan dilepas.' : 'Cerita disematkan di paling atas 📌'); break;
        }
        case 'toggle-mod-story': {
          const st = D.getTeacherStories(S.ui.loggedInGuruId).find(x => x.id === id); if (!st) break;
          const nextMod = st.moderationMode === 'moderated' ? 'direct' : 'moderated';
          const res = await D.updateTeacherStory(id, { moderationMode: nextMod });
          if (!res.ok) return showToast(res.message || 'Gagal mengubah mode moderasi.');
          renderTeacherPortal(); showToast(nextMod === 'moderated' ? 'Mode Moderasi Ketat diaktifkan 🛡️' : 'Mode Langsung Tampil diaktifkan 🟢'); break;
        }
        case 'delete-story': {
          if (!global.confirm('Hapus cerita ini dari tampilan kelas?')) break;
          const res = await D.updateTeacherStory(id, { status: 'deleted' });
          if (!res.ok) return showToast(res.message || 'Gagal menghapus cerita.');
          renderTeacherPortal(); showToast('Cerita dihapus dari kelas.'); break;
        }
        case 'mod-comment': {
          if (val === 'delete' && !global.confirm('Hapus komentar ini secara permanen?')) break;
          const res = await D.moderateStoryResponse(id, { actionType: val });
          if (!res.ok) return showToast(res.message || 'Gagal memproses komentar.');
          renderTeacherPortal();
          showToast(val === 'approve' ? 'Komentar disetujui & tampil ke kelas ✅' : (val === 'hide' ? 'Komentar disembunyikan 🙈' : 'Komentar dihapus.'));
          break;
        }
        case 'open-comment-reply':
          openReplyCommentId = (openReplyCommentId === id) ? '' : id;
          renderTabStories(D.getTeacherById(S.ui.loggedInGuruId));
          break;
        case 'save-comment-reply': {
          const inp = $(`inline-reply-input-${id}`), replyText = inp ? inp.value.trim() : '';
          if (!replyText) return showToast('Tulis balasan dulu ya.');
          const res = await D.moderateStoryResponse(id, { actionType: 'reply', replyText });
          if (!res.ok) return showToast(res.message || 'Gagal menyimpan balasan.');
          openReplyCommentId = '';
          renderTeacherPortal(); showToast('Balasan komentar terkirim 💌'); break;
        }

        /* --- Aksi Sesi & Refleksi Siswa --- */
        case 'select-session': {
          const sess = D.getSessionById(id);
          const verified = isCurrentStudentVerified();
          const teacherBebas = isTeacherBebasMode() && sess.id === 'bebas';
          if (!verified && !teacherBebas) return showToast('Masukkan PIN dulu untuk membuka sesi 🔐');
          if (!D.isSessionUnlocked(sess)) return showToast(`Belum waktunya: ${D.getSessionCountdown(sess)}`);
          if (verified && sess.scheduled && D.getStudentSessionReports(S.ui.activeGuruId, S.ui.activeStudentId, sess.id).length > 0) return showToast('Sesi terjadwal ini sudah selesai kamu isi ✓');
          S.ui.draft.sessionId = sess.id; S.ui.draft.promptText = '';
          renderSessionCards(verified, D.getTeacherById(S.ui.activeGuruId)); updateStep1NextButton(); break;
        }
        case 'go-step-1': S.ui.currentStep = 1; renderStudentView(); break;
        case 'go-step-2': {
          const canGo = (isCurrentStudentVerified() || (isTeacherBebasMode() && S.ui.draft.sessionId === 'bebas')) && Boolean(S.ui.draft.sessionId);
          if (!canGo) return;
          S.ui.currentStep = 2; renderStudentView(); break;
        }
        case 'go-step-3': if (!S.ui.draft.emotions.length) return showToast('Pilih minimal 1 perasaan dulu ya.'); S.ui.currentStep = 3; renderStudentView(); break;
        case 'toggle-emotion': { const arr = S.ui.draft.emotions, idx = arr.indexOf(val); if (idx >= 0) arr.splice(idx, 1); else if (arr.length < 2) arr.push(val); else { arr.shift(); arr.push(val); } renderStep2(); break; }
        case 'toggle-trigger': { const arr = S.ui.draft.triggers, idx = arr.indexOf(val); if (idx >= 0) arr.splice(idx, 1); else arr.push(val); renderStep2(); break; }
        case 'reroll-prompt': { const pr = D.getPromptForSession('bebas', S.ui.draft.promptText); S.ui.draft.promptText = pr.text; S.ui.draft.promptCategory = pr.category; renderStep3(); break; }
        case 'insert-starter': { const box = $('story-input'); box.value = (box.value ? box.value + '\n' : '') + val + ' '; box.focus(); S.ui.draft.story = box.value; break; }
        case 'submit-reflection': await handleSubmitReflection(); break;
        case 'choose-followup': { const rep = S.ui.lastSavedReport; if (!rep) break; await D.updateReportFollowup(rep.id, val); renderStep4(); showToast('Pilihan tindak lanjut disimpan ✓'); break; }
        case 'finish-home': S.ui.currentStep = 1; resetDraftState(); renderStudentView(); break;

        /* --- Aksi Portal Guru Umum --- */
        case 'open-auth':
          if (S.ui.loggedInGuruId && S.ui.isPreviewMode) { S.ui.isPreviewMode = false; S.ui.currentStep = 1; resetDraftState(); renderApp(); }
          else openAuthModal('login');
          break;
        case 'open-register-modal': openAuthModal('register'); break;
        case 'auth-tab': switchAuthTab(target.dataset.mode); break;
        case 'do-login': unlockAudio(); await handleTeacherLogin(); break;
        case 'do-register': unlockAudio(); await handleRegisterTeacher(); break;
        case 'logout-teacher': D.logoutTeacher(); renderApp(); showToast('Berhasil keluar dari Portal Guru.'); break;
        case 'refresh-teacher': {
          const btn = $('btn-refresh-teacher'); if (btn) btn.disabled = true;
          const res = await D.refreshTeacherData(); if (btn) btn.disabled = false;
          if (!res.ok) { if (res.expired) { D.logoutTeacher(); renderApp(); openAuthModal('login'); return showToast('Sesi login guru sudah habis, silakan masuk ulang.'); } return showToast(res.message || 'Gagal menyegarkan data.'); }
          renderTeacherPortal(); showToast('Data terbaru berhasil dimuat 🔄'); break;
        }
        case 'preview-student': S.ui.isPreviewMode = true; S.ui.activeGuruId = S.ui.loggedInGuruId; S.ui.activeStudentId = ''; D.logoutStudentPin(); S.ui.currentStep = 1; resetDraftState(); renderApp(); break;
        case 'exit-preview': S.ui.isPreviewMode = false; S.ui.currentStep = 1; resetDraftState(); renderApp(); break;
        case 'exit-preview-stories': S.ui.isPreviewMode = false; S.ui.currentStep = 1; S.ui.activeTab = 'stories'; resetDraftState(); renderApp(); break;
        case 'toggle-anon': S.ui.anonMode = !S.ui.anonMode; renderTeacherPortal(); showToast(S.ui.anonMode ? 'Mode Presentasi aktif (nama & cerita disamarkan) 🎭' : 'Mode Presentasi dimatikan.'); break;
        case 'switch-tab': S.ui.activeTab = target.dataset.tab; renderTeacherPortal(); break;
        case 'filter-session': overviewSessionFilter = val; renderTeacherPortal(); break;
        case 'nudge-wa-unreported': {
          const guru = D.getTeacherById(S.ui.loggedInGuruId), st = D.getStudentById(id); if (!st || !guru) break;
          global.open(`https://wa.me/?text=${encodeURIComponent(D.buildUnreportedWaMessage(st.nama, guru, overviewSessionFilter === 'all' ? '' : D.getSessionById(overviewSessionFilter).title))}`, '_blank', 'noopener'); break;
        }
        case 'open-analysis': openAnalysisModal(id); break;
        case 'use-draft-reply': $('teacher-reply-textarea').value = val; break;
        case 'save-teacher-reply': {
          const text = $('teacher-reply-textarea').value.trim(); if (!text) return showToast('Tulis balasan dulu ya.');
          const res = await D.saveTeacherReply(currentAnalysisReportId, text);
          if (!res.ok) return showToast(res.message || 'Gagal menyimpan balasan.');
          closeAllModals(); renderTeacherPortal(); showToast('Balasan tersimpan & langsung muncul di ruang siswa 💌'); break;
        }
        case 'send-analysis-wa': {
          const guru = D.getTeacherById(S.ui.loggedInGuruId), rep = D.getReportsByGuru(S.ui.loggedInGuruId).find(r => r.id === currentAnalysisReportId); if (!rep) break;
          global.open(`https://wa.me/?text=${encodeURIComponent(D.buildAnalysisWaMessage(rep, guru, $('teacher-reply-textarea') ? $('teacher-reply-textarea').value.trim() : ''))}`, '_blank', 'noopener');
          showToast('Membuka WhatsApp dengan draf pesan hangat 💬'); break;
        }
        case 'copy-analysis-wa': {
          const guru = D.getTeacherById(S.ui.loggedInGuruId), rep = D.getReportsByGuru(S.ui.loggedInGuruId).find(r => r.id === currentAnalysisReportId); if (!rep) break;
          copyToClipboard(D.buildAnalysisWaMessage(rep, guru, $('teacher-reply-textarea') ? $('teacher-reply-textarea').value.trim() : ''), 'Teks pesan WA berhasil disalin 📋'); break;
        }
        case 'copy-class-link': { const el = $('class-link-input'); if (el) copyToClipboard(el.value, 'Link kelas berhasil disalin 📋'); break; }
        case 'save-guru-profile': {
          const res = await D.updateTeacherProfile(S.ui.loggedInGuruId, { kelas: $('edit-guru-kelas').value.trim(), wa: $('edit-guru-wa').value.trim() });
          if (!res.ok) return showToast(res.message || 'Gagal memperbarui profil.');
          renderTeacherPortal(); showToast('Profil kelas & No. WA berhasil diperbarui 💾'); break;
        }
        case 'add-students-roster': {
          const res = await D.addStudentsForTeacher(S.ui.loggedInGuruId, $('roster-add-textarea').value);
          if (!res.ok) return showToast(res.message || 'Gagal menambahkan murid.');
          renderTeacherPortal(); showToast(`${res.added} murid berhasil ditambahkan ✨`); break;
        }
        case 'reset-student-pin': {
          const res = await D.resetStudentPinByTeacher(S.ui.loggedInGuruId, id);
          if (!res.ok) return showToast(res.message || 'Gagal mereset PIN.');
          renderTeacherPortal(); showToast(`PIN direset ke PIN awal baru: ${res.newPin} 🔄`); break;
        }
        case 'delete-student': {
          const st = D.getStudentById(id); if (!st) break;
          if (!global.confirm(`Hapus "${st.nama}" dari daftar murid? (Catatan refleksi lama di database tetap tersimpan)`)) break;
          const res = await D.deleteStudentByTeacher(S.ui.loggedInGuruId, id);
          if (!res.ok) return showToast(res.message || 'Gagal menghapus murid.');
          renderTeacherPortal(); showToast(`Murid "${st.nama}" dihapus dari daftar.`); break;
        }
        case 'add-random-prompt': S.randomPrompts.push({ id: 'p_' + Date.now(), category: 'Mengenal Diri', text: '' }); renderTabPrompts(); break;
        case 'del-random-prompt': { const idx = Number(target.dataset.idx); if (S.randomPrompts.length <= 1) return showToast('Minimal sisakan 1 pertanyaan acak.'); S.randomPrompts.splice(idx, 1); renderTabPrompts(); break; }
        case 'save-prompts-bank': {
          const sched = S.scheduledPrompts.map((p, idx) => { const inp = document.querySelector(`.sched-prompt-input[data-idx="${idx}"]`); return Object.assign({}, p, { text: inp ? inp.value.trim() : p.text }); });
          const rands = S.randomPrompts.map((p, idx) => { const cat = document.querySelector(`.rand-cat-input[data-idx="${idx}"]`), txt = document.querySelector(`.rand-text-input[data-idx="${idx}"]`); return { id: p.id, category: cat ? cat.value.trim() : p.category, text: txt ? txt.value.trim() : p.text }; }).filter(p => p.text);
          const res = await D.savePromptsBank(sched, rands);
          if (!res.ok) return showToast(res.message || 'Gagal menyimpan pertanyaan.');
          showToast('Bank pertanyaan berhasil diperbarui 💾'); break;
        }
        case 'save-db-url': {
          const prev = D.getSupabaseConfig();
          const url = $('db-url-input').value.trim().replace(/\/+$/, '');
          const anonKey = $('db-key-input').value.trim();
          if ((url && !anonKey) || (!url && anonKey)) {
            return showToast('Isi keduanya (Supabase URL & Anon Key), atau kosongkan keduanya untuk Mode Demo Lokal.');
          }
          D.setSupabaseConfig(url, anonKey);
          const check = await D.loadPublicDirectory();
          if (!check.ok) {
            D.setSupabaseConfig(prev.url, prev.anonKey);
            await D.loadPublicDirectory();
            return showToast(check.message || 'Gagal terhubung ke Supabase. Konfigurasi lama dipertahankan.');
          }
          if (url !== prev.url || anonKey !== prev.anonKey) {
            D.logoutTeacher(); D.logoutStudentPin(); renderApp(); openAuthModal('login');
            return showToast(check.online ? 'Terhubung ke Supabase ⚡ Silakan login ulang dengan PIN guru Anda.' : 'Berpindah ke Mode Demo Lokal 🟡 Silakan login ulang.');
          }
          renderTeacherPortal();
          showToast(check.online ? 'Koneksi Supabase aktif ⚡' : 'Berjalan di Mode Demo Lokal 🟡');
          break;
        }
        case 'export-csv': downloadFile(`laporan-ruang-jeda-${S.ui.loggedInGuruId}.csv`, D.exportTeacherCsv(S.ui.loggedInGuruId), 'text/csv;charset=utf-8;'); showToast('Laporan kelas (.CSV) diunduh 📥'); break;
        case 'open-activity': unlockAudio(); openActivityModal(); break;
        case 'toggle-sound': S.ui.notifications.soundEnabled = !S.ui.notifications.soundEnabled; if (S.ui.notifications.soundEnabled) playNotificationSound(false); openActivityModal(); showToast(S.ui.notifications.soundEnabled ? 'Suara notifikasi diaktifkan 🔊' : 'Suara notifikasi dimatikan 🔇'); break;
        case 'test-sound': unlockAudio(); playNotificationSound(isTeacherPortalActive()); showToast('Tes bunyi notifikasi diputar 🎵'); break;
        case 'mark-all-read': D.markAllNotificationsRead(); renderBellBadges(false); openActivityModal(); showToast('Semua aktivitas ditandai sudah dibaca ✓'); break;
        case 'open-activity-item': {
          const role = D.getActiveNotificationRole(), item = D.getNotificationBucket(role).items.find(x => x.id === id); if (!item) break;
          item.read = true; renderBellBadges(false); closeAllModals();
          if (role === 'teacher' && item.tabTarget === 'stories') { S.ui.activeTab = 'stories'; renderTeacherPortal(); }
          else if (role === 'teacher' && item.reportId) openAnalysisModal(item.reportId);
          else { S.ui.currentStep = 1; renderStudentView(); }
          break;
        }
      }
    });
  }

  async function boot() {
    bindEvents();
    const res = await D.loadPublicDirectory();
    if (!res.ok) showToast(res.message || 'Gagal memuat data server.');
    const params = new URLSearchParams(global.location.search);
    const urlGuruId = params.get('guruId');
    if (urlGuruId && D.getTeacherById(urlGuruId)) { S.ui.activeGuruId = urlGuruId; S.ui.lockedGuruFromUrl = true; }
    renderApp();

    clearInterval(clockTimer);
    clockTimer = setInterval(() => {
      const el = $('wib-clock-pill'); if (el) el.textContent = D.getWibClockText();
      if (!isTeacherPortalActive() && S.ui.currentStep === 1) renderSessionCards(isCurrentStudentVerified(), D.getTeacherById(S.ui.activeGuruId));
    }, 30000);

    document.addEventListener('pointerdown', unlockAudio, { once: true });

    clearInterval(pollTimer);
    pollTimer = setInterval(async () => {
      const poll = await D.pollRealtimeUpdates();
      if (poll.ok && poll.events && poll.events.length) {
        playNotificationSound(poll.events.some(ev => ev.urgent));
        renderBellBadges(true); showToast(poll.events[0].title);
        if (isTeacherPortalActive() && (S.ui.activeTab === 'overview' || S.ui.activeTab === 'stories')) renderTeacherPortal();
        else if (!isTeacherPortalActive() && S.ui.currentStep === 1) renderStep1();
      }
    }, 25000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
