/* ==========================================================================
   台灣雲端書庫線上推廣簡報 — 簡報引擎、講師備忘錄與場次設定面板
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'tw_cloud_lib_deck_settings_v1';

  const DEFAULT_SETTINGS = {
    speakerName: '推廣講師',
    sessionDate: '2026 / 線上閱讀推廣場',
    sessionOrg: '台灣雲端書庫｜教師・家長・志工線上分享',
    surveyUrl: 'https://www.ebookservice.tw/',
    lineUrl: 'https://www.ebookservice.tw/support/faq'
  };

  /* 15 頁完整講師備忘錄（時間配置、口播重點、聊天室引導話術） */
  const PRESENTER_NOTES = [
    {
      time: '00:00–02:00（2 分鐘）',
      goal: '營造溫暖書香氛圍，讓聽眾知道今天「不用花錢、免排隊、保證帶走一本書」。',
      talk: '歡迎各位老師、家長與故事志工！開始前提醒大家先準備好手機或電腦，以及手邊的圖書館借閱證。今天結束前，我們每個人都會把整座雲端圖書館裝進口袋裡！',
      chat: '聊天室開場測試：「大家好！聽得到聲音、看得到畫面的夥伴，請在聊天室刷個早安或揮揮手 👋」'
    },
    {
      time: '02:00–05:30（3.5 分鐘）',
      goal: '身分破冰分流＋引發共同痛點共鳴。',
      talk: '一邊看聊天室報數，一邊點擊畫面上的 + 號即時累計三類身分人數；接著點開右側 4 張痛點卡，問大家「最中哪一點？」，順勢帶出今天全部都能解決！',
      chat: '「請大家在聊天室輸入你的身分代碼：1 老師、2 家長、3 故事志工（斜槓可以打 1+2 喔！）」'
    },
    {
      time: '05:30–07:00（1.5 分鐘）',
      goal: '對齊 60 分鐘節奏，降低操作焦慮，立下「曬書櫃截圖」的共同目標。',
      talk: '特別強調橘色兩段是「動手做時間」，只要跟著畫面一步步操作，卡住有診所與助教救援，最後每個人都能在聊天室曬出自己的第一張書櫃截圖！',
      chat: '「準備好今天要借到第一本書的夥伴，聊天室打『準備好了』！」'
    },
    {
      time: '07:00–10:00（3 分鐘）',
      goal: '用「每借 1 本回饋創作者 9 元」打動老師、家長與志工的價值認同。',
      talk: '先反問大家「免費借書，出版社不會虧錢嗎？」再點擊上方按鈕從「借 1 本（+9元）」切換到「全班 30 人共讀（+270元）」，這就是台灣首創準公共借閱權的善循環。',
      chat: '「知道每借一本免費電子書，政府就會替我們回饋 9 元給作者與出版社，是不是覺得以後更應該用力借書了？」'
    },
    {
      time: '10:00–12:30（2.5 分鐘）',
      goal: '用強烈對比凸顯雲端書庫對教學、親子、志工的不可替代性。',
      talk: '逐張點擊三張卡片，從「過去的痛點」翻成「雲端書庫超能力」。特別強調「全班 30 人同時借同一本書免排隊」以及「借前先試閱 1/10」兩大王牌功能。',
      chat: '「這三個超能力裡，哪一個最讓你心動？聊天室打 1 免排隊、2 多裝置離線、3 先試閱跨館通用！」'
    },
    {
      time: '12:30–16:00（3.5 分鐘）',
      goal: '用 O/X 翻牌搶答把容易遺忘的借閱規則深植人心，避免聽眾之後誤觸停權。',
      talk: '逐題唸出題目，等聊天室刷完一排 O/X 再點按鈕翻牌！特別加重 Q4 語氣：「借了 5 本都沒點開來看，會停權 1 個月！所以口訣就是——先試閱、借了立刻開！」並溫馨備註國臺圖／彰化等規則依各館公告為準。',
      chat: '「第一題搶答開始！14 天到期忘記按還書，會被罰款或停權嗎？覺得會請打 O，不會請打 X！」'
    },
    {
      time: '16:00–19:00（3 分鐘）',
      goal: '協助聽眾 30 秒選對自己的登入路線，避免用第三方登入卻忘記綁定借閱證。',
      talk: '依次點選左側三個情境按鈕示範對應步驟：只想最快借書選 A（直接用借閱證）、想疊加多縣市點數選 B（會員＋綁定）、臺北市親師生直接走 C（學校帳號免借閱證）。',
      chat: '「看看你最符合哪一條路線？聊天室打 A 借閱證、B 多館會員、或 C 臺北親師生！」'
    },
    {
      time: '19:00–28:00（9 分鐘｜實作一）',
      goal: '讓絕大多數聽眾完成實際登入，卡住者透過代碼精準分流排除。',
      talk: '點擊左側「開始倒數 05:00」！提醒成功的人在聊天室打 +1 鼓勵彼此；遇到狀況直接點開右側對應代碼 A/B/C/D 的急診處方箋，特別說明 D「網頁版跳出尚未綁定」只要切換左上角圖書館即可解決。',
      chat: '「登入成功請打 +1！卡住請直接打代碼：A 忘記密碼 / B 證過期 / C 沒證 / D 跳出尚未綁定」'
    },
    {
      time: '28:00–32:00（4 分鐘）',
      goal: '用擬真介面導覽走過四步驟，預防「找不到書櫃」與「忘記點開」兩大新手失誤。',
      talk: '依序點擊步驟 1→2→3→4，讓學員盯著右側擬真畫面看重點位置。特別提醒 iOS App 借完書進書櫃若沒馬上看到，手指「向下滑動」重新整理就會出現！',
      chat: '「記得口訣喔：1 選館、2 搜尋、3 先試閱再借、4 進書櫃立刻點開翻一頁！」'
    },
    {
      time: '32:00–42:00（10 分鐘｜實作二）',
      goal: '透過主題尋寶降低「不知道借什麼」的卡頓，讓每個人成功借出第一本書並截圖分享。',
      talk: '點選右側「老師／家長／志工」切換給大家看搜尋靈感，接著按下 05:00 倒數計時器！提醒大家截圖前稍微遮住右上角姓名或帳號個資，並一邊稱讚聊天室陸續貼出的書櫃截圖！',
      chat: '「借到第一本書並點開看過封面的夥伴，歡迎把『我的書櫃』截圖（遮住帳號）貼到聊天室，或打出你借到的書名！」'
    },
    {
      time: '42:00–47:00（5 分鐘）',
      goal: '針對現場聽眾比例最高的身分深入分享應用場景，激發回校／回家實踐的靈感。',
      talk: '回顧第 2 頁統計出的現場身分比例，從佔比最高的角色分頁開始點開分享，再快速切換另兩個角色。志工頁特別強調「雙頁跨頁投影＋App 事前離線下載」，老師頁強調「全班 30 人同步零排隊共讀」。',
      chat: '「剛才這幾個用法，你下週最想先試哪一招？歡迎在聊天室 +1 留言！」'
    },
    {
      time: '47:00–51:00（4 分鐘）',
      goal: '解決「書太多不知從何挑起」的選擇困難，展示高價值精選書單。',
      talk: '實際點擊上方篩選標籤（國小／國中／老師／家長志工），展示對應書單。特別推薦「免費專區＆熱門當期雜誌」——完全不扣每月 10 本點數，是最棒的加碼寶庫！',
      chat: '「除了這些書單，大家有沒有私藏推薦的繪本或好書？也可以在聊天室互相推坑喔！」'
    },
    {
      time: '51:00–54:00（3 分鐘）',
      goal: '分享行家最愛的「多卡疊加點數翻倍術」與閱讀器護眼設定，創造高滿意度彩蛋。',
      talk: '勾選左側核取方塊示範：只要同時綁定「戶籍地＋工作地＋國臺圖（全台灣人都能辦）」，每月免費額度立刻變 20–30 本！右側順手示範護眼暖底色與字級放大，讓長輩志工與家長安心閱讀不傷眼。',
      chat: '「原來全台灣人都可以線上申請國臺圖借閱證多領一套點數！覺得賺到的刷一排 666！」'
    },
    {
      time: '54:00–57:00（3 分鐘）',
      goal: '收斂聊天室書櫃成果、邀請 1–2 位夥伴分享，並從容回答常見疑問。',
      talk: '挑 2 張剛才聊天室很有趣的書櫃截圖或書名唱名互動，邀請開麥或留言分享想怎麼用；若現場問到裝置版本、手機容量、沒證怎麼辦，直接展開右側 FAQ 抽屜對照回答！',
      chat: '「還有任何操作或推廣上的疑問，現在都可以直接打在聊天室或舉手發問喔！」'
    },
    {
      time: '57:00–60:00（3 分鐘）',
      goal: '溫暖收尾，引導掃碼填回饋、加入官方 LINE 社群，並促成今晚 10 分鐘實際閱讀。',
      talk: '請大家拿起手機掃描畫面上的 QR Code 填寫建議表與加入 LINE 社群；最後一起點擊「今晚讀 10 分鐘約定」按鈕，祝福每一位老師、家長與志工，把這份書香帶給身邊的孩子！',
      chat: '「感謝大家今天滿滿的參與！今晚別忘了打開今天借到的第一本書讀 10 分鐘，祝大家閱讀愉快 📚」'
    }
  ];

  let currentIndex = 0;
  let slides = [];
  let settings = loadSettings();

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (_) {}
    return Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings(next) {
    settings = Object.assign({}, DEFAULT_SETTINGS, next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {}
    applySettingsToDOM();
  }

  function applySettingsToDOM() {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText('cover-speaker-display', `講師：${settings.speakerName}`);
    setText('cover-date-display', settings.sessionDate);
    setText('cover-kicker-display', settings.sessionOrg);

    // Update QR codes on Slide 15
    const surveySlot = document.getElementById('qr-survey-slot');
    const lineSlot = document.getElementById('qr-line-slot');
    const surveyLinkText = document.getElementById('qr-survey-url-label');
    const lineLinkText = document.getElementById('qr-line-url-label');

    if (globalThis.CloudLibQR) {
      if (surveySlot) surveySlot.innerHTML = globalThis.CloudLibQR.renderSVG(settings.surveyUrl, '#215241');
      if (lineSlot) lineSlot.innerHTML = globalThis.CloudLibQR.renderSVG(settings.lineUrl, '#C95E26');
    }
    if (surveyLinkText) {
      surveyLinkText.textContent = trimUrlDisplay(settings.surveyUrl);
      surveyLinkText.href = settings.surveyUrl;
    }
    if (lineLinkText) {
      lineLinkText.textContent = trimUrlDisplay(settings.lineUrl);
      lineLinkText.href = settings.lineUrl;
    }

    // Sync settings modal inputs
    const bindInput = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    bindInput('input-speaker-name', settings.speakerName);
    bindInput('input-session-date', settings.sessionDate);
    bindInput('input-session-org', settings.sessionOrg);
    bindInput('input-survey-url', settings.surveyUrl);
    bindInput('input-line-url', settings.lineUrl);
  }

  function trimUrlDisplay(url) {
    return String(url || '').replace(/^https?:\/\//, '').slice(0, 32);
  }

  function updateStageScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight - 62; // reserve presenter bar
    const scale = Math.min((vw - 32) / 1280, (vh - 28) / 720);
    document.documentElement.style.setProperty('--stage-scale', String(Math.max(0.25, Math.min(scale, 1.45))));
  }

  function goToSlide(index, updateHash = true) {
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    currentIndex = clamped;

    slides.forEach((s, i) => {
      s.classList.toggle('is-active', i === currentIndex);
      s.setAttribute('aria-hidden', i === currentIndex ? 'false' : 'true');
    });

    const progress = ((currentIndex + 1) / slides.length) * 100;
    const fill = document.getElementById('top-progress-fill');
    if (fill) fill.style.width = `${progress}%`;

    const counter = document.getElementById('slide-counter');
    if (counter) {
      counter.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }

    const activeTitle = slides[currentIndex]?.getAttribute('data-title') || '';
    const titlePreview = document.getElementById('bar-slide-title');
    if (titlePreview) titlePreview.textContent = activeTitle;

    renderPresenterNotes();
    syncOverviewActive();

    if (updateHash) {
      try {
        history.replaceState(null, '', `#slide-${currentIndex + 1}`);
      } catch (_) {}
    }
  }

  function renderPresenterNotes() {
    const note = PRESENTER_NOTES[currentIndex] || PRESENTER_NOTES[0];
    const titleEl = document.getElementById('notes-slide-heading');
    const bodyEl = document.getElementById('notes-drawer-body');
    const slideTitle = slides[currentIndex]?.getAttribute('data-title') || '';

    if (titleEl) titleEl.textContent = `第 ${currentIndex + 1} 頁｜${slideTitle}`;
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="note-section-label">建議時間配置</div>
        <div><strong>${note.time}</strong></div>
        <div class="note-section-label">本頁達成目標</div>
        <div>${note.goal}</div>
        <div class="note-section-label">講師口播與操作重點</div>
        <div>${note.talk}</div>
        <div class="note-section-label">聊天室互動引導語（可直接貼上）</div>
        <div class="note-chat-box">${note.chat}</div>
      `;
    }
  }

  function buildOverviewGrid() {
    const container = document.getElementById('overview-grid');
    if (!container) return;
    container.innerHTML = slides.map((s, i) => {
      const act = s.getAttribute('data-act') || '';
      const title = s.getAttribute('data-title') || `投影片 ${i + 1}`;
      return `
        <button type="button" class="overview-tile" data-jump-idx="${i}">
          <div style="font-size:12px;font-weight:700;color:var(--amber-600);margin-bottom:4px;">${String(i + 1).padStart(2, '0')} · ${act}</div>
          <div style="font-family:var(--font-serif);font-size:16px;font-weight:700;color:var(--ink-primary);line-height:1.35;">${title}</div>
        </button>
      `;
    }).join('');

    container.querySelectorAll('[data-jump-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-jump-idx'), 10);
        goToSlide(idx);
        toggleModal('overview-modal', false);
      });
    });
    syncOverviewActive();
  }

  function syncOverviewActive() {
    document.querySelectorAll('.overview-tile').forEach((tile, i) => {
      tile.classList.toggle('is-current', i === currentIndex);
    });
  }

  function toggleModal(id, force) {
    const el = document.getElementById(id);
    if (!el) return;
    const next = typeof force === 'boolean' ? force : !el.classList.contains('is-open');
    el.classList.toggle('is-open', next);
  }

  function toggleNotes(force) {
    const drawer = document.getElementById('notes-drawer');
    const btn = document.getElementById('btn-notes');
    if (!drawer) return;
    const next = typeof force === 'boolean' ? force : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', next);
    if (btn) btn.classList.toggle('is-active', next);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function initControls() {
    document.getElementById('btn-prev')?.addEventListener('click', () => goToSlide(currentIndex - 1));
    document.getElementById('btn-next')?.addEventListener('click', () => goToSlide(currentIndex + 1));
    document.getElementById('btn-overview')?.addEventListener('click', () => toggleModal('overview-modal'));
    document.getElementById('btn-close-overview')?.addEventListener('click', () => toggleModal('overview-modal', false));
    document.getElementById('btn-notes')?.addEventListener('click', () => toggleNotes());
    document.getElementById('btn-close-notes')?.addEventListener('click', () => toggleNotes(false));
    document.getElementById('btn-settings')?.addEventListener('click', () => toggleModal('settings-modal'));
    document.getElementById('cover-edit-settings')?.addEventListener('click', () => toggleModal('settings-modal', true));
    document.getElementById('ending-edit-settings')?.addEventListener('click', () => toggleModal('settings-modal', true));
    document.getElementById('btn-close-settings')?.addEventListener('click', () => toggleModal('settings-modal', false));
    document.getElementById('btn-fullscreen')?.addEventListener('click', toggleFullscreen);
    document.getElementById('btn-print-pdf')?.addEventListener('click', () => window.print());

    // Close modals when clicking backdrop
    ['overview-modal', 'settings-modal'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', (e) => {
        if (e.target.id === id) toggleModal(id, false);
      });
    });

    // Settings form submit
    document.getElementById('settings-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      saveSettings({
        speakerName: document.getElementById('input-speaker-name')?.value.trim() || DEFAULT_SETTINGS.speakerName,
        sessionDate: document.getElementById('input-session-date')?.value.trim() || DEFAULT_SETTINGS.sessionDate,
        sessionOrg: document.getElementById('input-session-org')?.value.trim() || DEFAULT_SETTINGS.sessionOrg,
        surveyUrl: document.getElementById('input-survey-url')?.value.trim() || DEFAULT_SETTINGS.surveyUrl,
        lineUrl: document.getElementById('input-line-url')?.value.trim() || DEFAULT_SETTINGS.lineUrl
      });
      toggleModal('settings-modal', false);
    });

    document.getElementById('btn-reset-settings')?.addEventListener('click', () => {
      saveSettings(DEFAULT_SETTINGS);
    });

    // Keyboard shortcuts (ignore while typing in inputs)
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') toggleModal('settings-modal', false);
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && tag !== 'BUTTON')) {
        e.preventDefault();
        goToSlide(currentIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(currentIndex - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(slides.length - 1);
      } else if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        toggleModal('overview-modal');
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        toggleNotes();
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        toggleModal('settings-modal');
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'Escape') {
        toggleModal('overview-modal', false);
        toggleModal('settings-modal', false);
        toggleNotes(false);
      }
    });

    // Touch swipe navigation
    let touchStartX = 0;
    document.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 60) {
        goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    slides = Array.from(document.querySelectorAll('.slide'));
    updateStageScale();
    window.addEventListener('resize', updateStageScale);

    buildOverviewGrid();
    applySettingsToDOM();
    initControls();
    if (typeof window.initSlideWidgets === 'function') {
      window.initSlideWidgets();
    }

    // Read initial slide from URL hash (#slide-N) and sync on hashchange
    function syncFromHash() {
      const match = window.location.hash.match(/^#slide-(\d+)$/);
      if (match) goToSlide(parseInt(match[1], 10) - 1, false);
    }
    const match = window.location.hash.match(/^#slide-(\d+)$/);
    const startIdx = match ? parseInt(match[1], 10) - 1 : 0;
    goToSlide(startIdx, false);
    window.addEventListener('hashchange', syncFromHash);
  });
})();
