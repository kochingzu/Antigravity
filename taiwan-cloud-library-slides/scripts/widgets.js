/* ==========================================================================
   台灣雲端書庫線上推廣簡報 — 9 大互動元件邏輯
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------- 1. Slide 2: Live Audience Counter + Pain-Point Reveal ---------- */
  function initIcebreaker() {
    const counts = { teacher: 0, parent: 0, volunteer: 0 };

    function updateRatio() {
      const total = counts.teacher + counts.parent + counts.volunteer;
      const totalEl = document.getElementById('audience-total');
      if (totalEl) totalEl.textContent = `已報數 ${total} 位夥伴`;

      const segT = document.getElementById('ratio-teacher');
      const segP = document.getElementById('ratio-parent');
      const segV = document.getElementById('ratio-volunteer');
      if (!segT || !segP || !segV) return;

      if (total === 0) {
        segT.style.width = '33.3%';
        segP.style.width = '33.3%';
        segV.style.width = '33.4%';
      } else {
        segT.style.width = `${(counts.teacher / total) * 100}%`;
        segP.style.width = `${(counts.parent / total) * 100}%`;
        segV.style.width = `${(counts.volunteer / total) * 100}%`;
      }
    }

    document.querySelectorAll('[data-counter-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-counter-role');
        const delta = parseInt(btn.getAttribute('data-counter-delta'), 10);
        counts[role] = Math.max(0, counts[role] + delta);
        const valEl = document.getElementById(`count-${role}`);
        if (valEl) valEl.textContent = String(counts[role]);
        updateRatio();
      });
    });

    const resetBtn = document.getElementById('btn-reset-counts');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        counts.teacher = 0;
        counts.parent = 0;
        counts.volunteer = 0;
        ['teacher', 'parent', 'volunteer'].forEach((r) => {
          const el = document.getElementById(`count-${r}`);
          if (el) el.textContent = '0';
        });
        updateRatio();
      });
    }

    document.querySelectorAll('.pain-card').forEach((card) => {
      card.addEventListener('click', () => {
        card.classList.toggle('is-revealed');
      });
    });

    updateRatio();
  }

  /* ---------- 2. Slide 3: Interactive 60-Min Reading Journey ---------- */
  function initJourneyMap() {
    const stages = [
      {
        title: '0–7 分鐘｜破冰暖身與共鳴',
        desc: '快速認識現場的老師、家長與志工夥伴，盤點大家平常找書、借書、帶共讀時最常遇到的困擾。',
        prep: '現在只要：打開聊天室，準備輸入你的身分代碼（1 / 2 / 3）。'
      },
      {
        title: '7–16 分鐘｜認識平台與閱讀善循環',
        desc: '了解台灣雲端書庫「準公共借閱權」精神，並用 4 題 O/X 快問快答一次記牢借閱規則與防踩雷口訣。',
        prep: '互動預告：待會一起在聊天室刷 O 或 X 搶答！'
      },
      {
        title: '16–28 分鐘｜動手做一：登入診所（關鍵實作）',
        desc: '30 秒找出最適合你的登入路徑，現場開啟 5 分鐘計時一起登入；忘記密碼或過期可立即由助教協助。',
        prep: '請先準備好：任一縣市圖書館借閱證（或身分證字號與密碼），臺北市親師生可備妥學校帳號。'
      },
      {
        title: '28–42 分鐘｜動手做二：尋寶借出第一本書',
        desc: '跟著四步驟模擬導覽學會先試閱再借閱，並依老師／家長／志工主題抽卡尋寶，把書櫃截圖貼到聊天室！',
        prep: '今日成就目標：在聊天室曬出你的「我的書櫃」截圖（記得遮住個資）。'
      },
      {
        title: '42–54 分鐘｜用在真實生活裡＋精選書單',
        desc: '深入看老師班級共讀、家長睡前親子讀、志工雙頁投影說故事的實戰技巧，外加多卡疊加點數翻倍術。',
        prep: '小筆記：可以趁這段把適合自己年段或身分的書單名稱存下來。'
      },
      {
        title: '54–60 分鐘｜成果分享、Q&A 與今晚約定',
        desc: '一起欣賞大家的書櫃成果、解答現場提問，並掃碼領取資源與加入 LINE 官方社群。',
        prep: '最後約定：今晚打開今天借到的書，陪孩子或自己讀完 10 分鐘！'
      }
    ];

    const nodes = document.querySelectorAll('.journey-node');
    const titleEl = document.getElementById('journey-detail-title');
    const descEl = document.getElementById('journey-detail-desc');
    const prepEl = document.getElementById('journey-prep-text');

    function selectStage(idx) {
      const s = stages[idx] || stages[0];
      nodes.forEach((n, i) => n.classList.toggle('is-selected', i === idx));
      if (titleEl) titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.desc;
      if (prepEl) prepEl.textContent = s.prep;
    }

    nodes.forEach((node, idx) => {
      node.addEventListener('click', () => selectStage(idx));
    });
    selectStage(2); // Default highlight on hands-on Login Clinic
  }

  /* ---------- 3. Slide 4: 9-Dollar Ecosystem Simulator ---------- */
  function initEcosystemSim() {
    const modes = {
      single: {
        books: '借閱 1 本書',
        readerPay: '0 元',
        govSupport: '12 元',
        creatorGain: '+ 9 元',
        summary: '你免費借 1 本書，政府就替你支持台灣作者與出版社 9 元權利金（＋3 元平台維護費）——越多人借，好書越能持續誕生！'
      },
      class30: {
        books: '全班 30 人同時借',
        readerPay: '0 元',
        govSupport: '360 元',
        creatorGain: '+ 270 元',
        summary: '老師帶全班 30 位孩子免排隊同步共讀同一本好書，當下就等於幫台灣創作者與出版社帶來 270 元實質創作回饋！'
      },
      family10: {
        books: '親子一個月借滿 10 本',
        readerPay: '0 元',
        govSupport: '120 元',
        creatorGain: '+ 90 元',
        summary: '一個家庭每月把 10 本免費額度用好用滿，一年就能為孩子省下數千元購書費，同時幫台灣出版生態貢獻 1,080 元回饋！'
      }
    };

    const btns = document.querySelectorAll('[data-eco-mode]');
    const cards = document.querySelectorAll('.eco-card');

    function applyMode(key) {
      const m = modes[key] || modes.single;
      btns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-eco-mode') === key));
      const set = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };
      set('eco-books-label', m.books);
      set('eco-reader-val', m.readerPay);
      set('eco-gov-val', m.govSupport);
      set('eco-creator-val', m.creatorGain);
      set('eco-summary-text', m.summary);

      cards.forEach((c, i) => {
        c.classList.remove('is-pulse');
        setTimeout(() => c.classList.add('is-pulse'), i * 70);
        setTimeout(() => c.classList.remove('is-pulse'), 520 + i * 70);
      });
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => applyMode(b.getAttribute('data-eco-mode')));
    });
  }

  /* ---------- 4. Slide 5: Before / After Superpowers Toggle ---------- */
  function initCompareCards() {
    const cards = document.querySelectorAll('.compare-card');
    const toggleAllBtn = document.getElementById('btn-toggle-compare-all');

    function syncCard(card) {
      const isAfter = card.classList.contains('is-after');
      const tag = card.querySelector('.compare-mode-tag');
      const title = card.querySelector('.compare-title');
      const copy = card.querySelector('.compare-copy');
      const hint = card.querySelector('.compare-highlight-text');

      if (tag) tag.textContent = isAfter ? '雲端書庫超能力' : '過去的閱讀煩惱';
      if (title) title.textContent = card.getAttribute(isAfter ? 'data-after-title' : 'data-before-title');
      if (copy) copy.textContent = card.getAttribute(isAfter ? 'data-after-copy' : 'data-before-copy');
      if (hint) hint.textContent = isAfter ? '點擊切回過去困擾' : '點擊看雲端書庫解方 →';
    }

    cards.forEach((card) => {
      syncCard(card);
      card.addEventListener('click', () => {
        card.classList.toggle('is-after');
        syncCard(card);
      });
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        const allAfter = Array.from(cards).every((c) => c.classList.contains('is-after'));
        cards.forEach((c) => {
          c.classList.toggle('is-after', !allAfter);
          syncCard(c);
        });
        toggleAllBtn.textContent = allAfter ? '一鍵全部揭曉超能力' : '全部切回過去煩惱';
      });
    }
  }

  /* ---------- 5. Slide 6: O/X Myth-Buster Quiz ---------- */
  function initMythQuiz() {
    const cards = document.querySelectorAll('.quiz-card');
    const counterEl = document.getElementById('quiz-progress-text');
    const revealAllBtn = document.getElementById('btn-quiz-reveal-all');

    function updateProgress() {
      const revealed = document.querySelectorAll('.quiz-card.is-revealed').length;
      if (counterEl) counterEl.textContent = `已揭曉 ${revealed} / ${cards.length} 題`;
    }

    cards.forEach((card) => {
      card.querySelectorAll('.quiz-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          card.classList.add('is-revealed');
          updateProgress();
        });
      });
      // Allow clicking header to toggle back if presenter wants to reset a single card
      const resetIcon = card.querySelector('.quiz-reset-one');
      if (resetIcon) {
        resetIcon.addEventListener('click', (e) => {
          e.stopPropagation();
          card.classList.remove('is-revealed');
          updateProgress();
        });
      }
    });

    if (revealAllBtn) {
      revealAllBtn.addEventListener('click', () => {
        const allRevealed = Array.from(cards).every((c) => c.classList.contains('is-revealed'));
        cards.forEach((c) => c.classList.toggle('is-revealed', !allRevealed));
        revealAllBtn.textContent = allRevealed ? '全部揭曉答案' : '全部蓋牌重玩';
        updateProgress();
      });
    }

    updateProgress();
  }

  /* ---------- 6. Slide 7: Login Decision Helper ---------- */
  function initLoginDecision() {
    const paths = {
      card: {
        badge: '最推薦新手・30 秒最快開始',
        title: '方式 A：直接用「圖書館借閱證」登入',
        steps: [
          '打開「台灣雲端書庫」網頁或 App，點選「登入」。',
          '選擇「圖書館借閱證登入」→ 找到你的「台灣雲端書庫@縣市」。',
          '輸入帳號（身分證字號或借閱證號）與圖書館密碼即可直接借書！'
        ],
        tip: '提醒：直接以單張借閱證登入最快，但若想一次整合多個縣市點數，之後隨時可以改用方式 B 註冊會員並新增綁定。'
      },
      member: {
        badge: '進階推薦・點數疊加翻倍',
        title: '方式 B：註冊會員（第三方 / Email）＋綁定多館',
        steps: [
          '點選「會員登入」，用 Google / Apple / Facebook 或 Email 快速註冊。',
          '登入後進入「個人專區 / 我的」→ 點選「新增綁定」。',
          '依序輸入持有的各縣市圖書館借閱證（例如：新北＋臺北＋國臺圖）。'
        ],
        tip: '關鍵提醒：只用 Google/FB 登入還不能借書，一定要完成「綁定借閱證」步驟；之後只要在左上角切換圖書館就能輪流用點數！'
      },
      taipei: {
        badge: '臺北市親師生專屬捷徑',
        title: '方式 C：用臺北市學校單一身分驗證免借閱證',
        steps: [
          '前往「臺北市立圖書館電子資源整合查詢系統」。',
          '選擇以「臺北市校園單一身分驗證（親師生帳號）」登入。',
          '在電子書資源清單點選「台灣雲端書庫@台北」，免另辦借閱證即可開借！'
        ],
        tip: '特別適合老師在資訊課直接帶全班學生一次登入操作，零辦證門檻！'
      }
    };

    const btns = document.querySelectorAll('[data-login-path]');
    function selectPath(key) {
      const p = paths[key] || paths.card;
      btns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-login-path') === key));
      const badge = document.getElementById('login-res-badge');
      const title = document.getElementById('login-res-title');
      const steps = document.getElementById('login-res-steps');
      const tip = document.getElementById('login-res-tip');

      if (badge) badge.textContent = p.badge;
      if (title) title.textContent = p.title;
      if (steps) steps.innerHTML = p.steps.map((s) => `<li>${s}</li>`).join('');
      if (tip) tip.textContent = p.tip;
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => selectPath(b.getAttribute('data-login-path')));
    });
    selectPath('card');
  }

  /* ---------- 7. Reusable Countdown Timers (Slide 8 & Slide 10) + Gentle Chime ---------- */
  function playSoftChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 warm triad
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.16;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.7);
      });
    } catch (_) {
      // Ignore audio errors when blocked by autoplay policy
    }
  }

  function initTimers() {
    document.querySelectorAll('[data-timer-root]').forEach((root) => {
      const defaultSec = parseInt(root.getAttribute('data-default-sec'), 10) || 300;
      let remaining = defaultSec;
      let intervalId = null;
      let soundOn = true;

      const display = root.querySelector('.timer-display');
      const startBtn = root.querySelector('[data-timer-start]');
      const resetBtn = root.querySelector('[data-timer-reset]');
      const addBtn = root.querySelector('[data-timer-add]');
      const soundBtn = root.querySelector('[data-timer-sound]');

      function render() {
        const m = Math.floor(remaining / 60);
        const s = remaining % 60;
        if (display) {
          display.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
          display.classList.toggle('is-urgent', remaining <= 30 && remaining > 0);
        }
        if (startBtn) {
          startBtn.textContent = intervalId ? '暫停計時' : (remaining === 0 ? '重新開始' : '開始倒數');
        }
      }

      function stop() {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
        render();
      }

      if (startBtn) {
        startBtn.addEventListener('click', () => {
          if (intervalId) {
            stop();
            return;
          }
          if (remaining === 0) remaining = defaultSec;
          intervalId = setInterval(() => {
            remaining = Math.max(0, remaining - 1);
            render();
            if (remaining === 0) {
              stop();
              if (soundOn) playSoftChime();
            }
          }, 1000);
          render();
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          stop();
          remaining = defaultSec;
          render();
        });
      }

      if (addBtn) {
        addBtn.addEventListener('click', () => {
          remaining += 60;
          render();
        });
      }

      if (soundBtn) {
        soundBtn.addEventListener('click', () => {
          soundOn = !soundOn;
          soundBtn.textContent = soundOn ? '提示音：開' : '提示音：關';
        });
      }

      render();
    });
  }

  /* ---------- 8. Accordions (Slide 8 Troubleshooting & Slide 14 Q&A FAQ) ---------- */
  function initAccordions() {
    document.querySelectorAll('.rx-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.rx-item');
        if (!item) return;
        const parent = item.parentElement;
        const wasOpen = item.classList.contains('is-open');
        if (parent) {
          parent.querySelectorAll('.rx-item.is-open').forEach((openItem) => {
            openItem.classList.remove('is-open');
          });
        }
        if (!wasOpen) item.classList.add('is-open');
      });
    });
  }

  /* ---------- 9. Slide 9: 4-Step Borrowing Interactive Walkthrough ---------- */
  function initBorrowWalkthrough() {
    const stepMeta = [
      {
        target: 'mock-lib',
        tip: '步驟 1 小提醒：點左上角「選擇圖書館」，確認切換到你已綁定且還有本月點數的縣市站台！'
      },
      {
        target: 'mock-search',
        tip: '步驟 2 小提醒：點放大鏡搜尋書名、作者、出版社，或直接逛「兒童／繪本／有聲書／免費專區」分類。'
      },
      {
        target: 'mock-borrow',
        tip: '步驟 3 避雷密技：按「借閱」前先點「免費試閱（約 1/10）」確認喜歡再借！第一次借書會請你再確認一次借閱證密碼。'
      },
      {
        target: 'mock-shelf',
        tip: '步驟 4 關鍵動作：進「我的書櫃」立刻點書封翻一頁（避免未開啟停權）！iOS App 若沒看到新書，向下滑動即可重新整理。'
      }
    ];

    const btns = document.querySelectorAll('[data-walk-step]');
    const targets = ['mock-lib', 'mock-search', 'mock-borrow', 'mock-shelf'];
    const tipEl = document.getElementById('mockup-step-tip');

    function selectStep(idx) {
      const m = stepMeta[idx] || stepMeta[0];
      btns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      targets.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('mockup-highlight', id === m.target);
      });
      if (tipEl) tipEl.textContent = m.tip;
    }

    btns.forEach((b, idx) => {
      b.addEventListener('click', () => selectStep(idx));
    });
    selectStep(0);
  }

  /* ---------- 10. Slide 10: Treasure Hunt Role Switcher ---------- */
  function initTreasureHunt() {
    const missions = {
      teacher: {
        title: '教師尋寶任務：挑一本下週能帶進教室的好書',
        desc: '想想看下週的晨讀、班會或任教科目，搜一本適合全班共讀或自己備課延伸的書／當期雜誌。',
        keywords: ['班級共讀', '閱讀素養', '情緒教育', '科學實驗', '親子天下'],
        tip: '進階任務：試著點進書頁看「免費試閱」，再按下借閱並打開第一頁！'
      },
      parent: {
        title: '家長尋寶任務：挑一本今晚睡前要陪孩子讀的書',
        desc: '依照孩子的年齡或最近著迷的主題（恐龍、太空、交朋友、漫畫知識書），幫他挑一本驚喜新書！',
        keywords: ['睡前繪本', '橋梁書', '有聲書', '自然百科', '教養'],
        tip: '進階任務：借完後在「我的書櫃」打開書封，想像今晚關燈前的共讀畫面！'
      },
      volunteer: {
        title: '故事志工任務：找一本適合 10 分鐘進班說故事的繪本',
        desc: '不用再扛沉重書箱！直接從「兒童繪本」分類裡找一本圖畫夠大、節奏活潑、適合投影共讀的繪本。',
        keywords: ['繪本', '品格故事', '生命教育', '節慶故事', '成語故事'],
        tip: '進階任務：打開繪本後試著切換「單頁／雙頁跨頁模式」，感受投影大畫面的威力！'
      }
    };

    const tabs = document.querySelectorAll('[data-hunt-role]');
    function selectRole(role) {
      const m = missions[role] || missions.teacher;
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-hunt-role') === role));
      const set = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
      };
      set('hunt-title', m.title);
      set('hunt-desc', m.desc);
      set('hunt-tip', m.tip);
      const kwBox = document.getElementById('hunt-keywords');
      if (kwBox) {
        kwBox.innerHTML = m.keywords.map((k) => `<span class="keyword-chip"># ${k}</span>`).join('');
      }
    }

    tabs.forEach((t) => {
      t.addEventListener('click', () => selectRole(t.getAttribute('data-hunt-role')));
    });
    selectRole('teacher');
  }

  /* ---------- 11. Slide 11: Deep Role Scenarios ---------- */
  function initRoleScenarios() {
    const data = {
      teacher: [
        {
          kicker: '教室共讀神器',
          title: '全班 30 人同步借同一本書',
          desc: '不受實體書冊數限制，免排隊、免買班書箱，晨讀或讀書會時全班一人一台載具直接共讀同本指定書。',
          tip: '實戰密技：提前一週把書名貼在班級聯絡簿，或臺北市直接用校園帳號資訊課帶借！'
        },
        {
          kicker: '跨科備課與素養',
          title: '延伸書單＋當期雜誌隨手查',
          desc: '自然、社會、綜合、國語文備課都能快速搜尋專書與當期雜誌，還能免花錢補充最新時事與科普圖解。',
          tip: '實戰密技：善用「書籤」與「放大顯示」，課堂直接投影重點圖表引導討論。'
        },
        {
          kicker: '結合閱讀認證',
          title: '銜接各縣市閱讀護照書單',
          desc: '對應布可星球、喜閱網、臺北市電子書箱等官方書單，讓孩子在雲端借完直接上系統完成閱讀認證。',
          tip: '實戰密技：每借 1 本就是幫台灣作者與出版社贊助 9 元，順便教孩子尊重版權！'
        }
      ],
      parent: [
        {
          kicker: '每晚睡前 10 分鐘',
          title: '護眼暖底色＋舒適大字體',
          desc: '睡前關燈前用平板陪讀，可自由調整暖黃護眼背景、字體大小與翻頁模式，出門旅遊也不用塞滿行李箱。',
          tip: '實戰密技：先和孩子一起看「免費試閱 1/10」，讓孩子自己按借閱更有參與感！'
        },
        {
          kicker: '寒暑假不焦慮',
          title: '10 本免費額度＋多卡更夠用',
          desc: '不用急著跑書店或苦等圖書館預約書，爸媽和孩子各辦一張借閱證，整個暑假繪本、橋梁書、漫畫百科看不完。',
          tip: '實戰密技：到期系統自動還書零罰款，再也不怕忘記還書被停權！'
        },
        {
          kicker: '零碎時間運用',
          title: 'App 離線下載＋通勤聽有聲書',
          desc: '先在有 Wi-Fi 的家裡用 App 下載書檔，搭高鐵、露營或候診時無網路也能安心閱讀，還可搭配有聲書舒緩眼睛。',
          tip: '實戰密技：把孩子最愛看的系列收進「收藏清單」，下個月點數重置直接借！'
        }
      ],
      volunteer: [
        {
          kicker: '雙手徹底解放',
          title: '告別搬一箱繪本進學校',
          desc: '一台平板或筆電就能裝進整學期精選繪本庫，跨班說故事、臨時替補代班都能 1 分鐘秒找適齡好故事。',
          tip: '實戰密技：利用「兒童繪本」分類與關鍵字（情緒、霸凌、節氣）快速備課！'
        },
        {
          kicker: '教室投影神功能',
          title: '單頁／雙頁跨頁模式隨心切換',
          desc: '接上教室單槍或大電視後，跨頁大圖用「雙頁模式」呈現震撼構圖，細部插畫切換「單頁放大」，後排孩子也超清楚。',
          tip: '實戰密技：說故事前先借好並預開演練一次翻頁順序，現場節奏更流暢！'
        },
        {
          kicker: '不怕教室沒網路',
          title: 'App 事前下載離線安心講',
          desc: '學校教室偶爾 Wi-Fi 不穩？只要前一天在家用台灣雲端書庫 App 先下載好繪本書檔，進班離線投影零卡頓。',
          tip: '實戰密技：把好用的繪本清單分享在志工團 LINE 群組，大家一起建立口袋故事庫！'
        }
      ]
    };

    const tabs = document.querySelectorAll('[data-scenario-role]');
    const panel = document.getElementById('scenario-cards-panel');

    function renderRole(role) {
      const items = data[role] || data.teacher;
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-scenario-role') === role));
      if (!panel) return;
      panel.innerHTML = items.map((item) => `
        <article class="scenario-card">
          <div class="scenario-kicker">${item.kicker}</div>
          <h3 class="scenario-title">${item.title}</h3>
          <p class="scenario-desc">${item.desc}</p>
          <div class="scenario-tip">${item.tip}</div>
        </article>
      `).join('');
    }

    tabs.forEach((t) => {
      t.addEventListener('click', () => renderRole(t.getAttribute('data-scenario-role')));
    });
    renderRole('teacher');
  }

  /* ---------- 12. Slide 12: Filterable Curated Booklists ---------- */
  function initBooklistFilter() {
    const pills = document.querySelectorAll('[data-book-filter]');
    const cards = document.querySelectorAll('.booklist-card');

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const filter = pill.getAttribute('data-book-filter');
        pills.forEach((p) => p.classList.toggle('is-active', p === pill));
        cards.forEach((card) => {
          const tags = (card.getAttribute('data-tags') || '').split(',');
          const match = filter === 'all' || tags.includes(filter);
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* ---------- 13. Slide 13: Multi-Card Point Calculator + Reader Preview ---------- */
  function initProTips() {
    const checks = document.querySelectorAll('.stack-card-input');
    const totalEl = document.getElementById('stack-total-points');
    const yearEl = document.getElementById('stack-year-points');

    function updatePoints() {
      let monthly = 0;
      checks.forEach((ch) => {
        if (ch.checked) monthly += parseInt(ch.value, 10) || 0;
      });
      if (totalEl) totalEl.textContent = `${monthly} 本 / 月`;
      if (yearEl) yearEl.textContent = `一年最高可免費借 ${monthly * 12} 本（還不含免費專區！）`;
    }

    checks.forEach((ch) => ch.addEventListener('change', updatePoints));
    updatePoints();

    // Reader theme & font size mini preview
    const preview = document.getElementById('reader-preview-box');
    const themeBtns = document.querySelectorAll('[data-reader-theme]');
    const sizeBtns = document.querySelectorAll('[data-reader-size]');

    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-reader-theme');
        themeBtns.forEach((b) => b.classList.toggle('btn-primary', b === btn));
        themeBtns.forEach((b) => b.classList.toggle('btn-soft', b !== btn));
        if (preview) {
          preview.classList.remove('theme-cream', 'theme-night', 'theme-white');
          preview.classList.add(`theme-${theme}`);
        }
      });
    });

    sizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const sz = btn.getAttribute('data-reader-size');
        if (preview) preview.style.fontSize = sz;
      });
    });
  }

  /* ---------- 14. Slide 15: Tonight's 10-Min Reading Pledge ---------- */
  function initPledgeButton() {
    const btn = document.getElementById('btn-tonight-pledge');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const done = btn.classList.toggle('is-done');
      btn.textContent = done ? '✓ 我答應今晚讀 10 分鐘！' : '點我立下今晚讀 10 分鐘約定';
    });
  }

  global.initSlideWidgets = function initSlideWidgets() {
    initIcebreaker();
    initJourneyMap();
    initEcosystemSim();
    initCompareCards();
    initMythQuiz();
    initLoginDecision();
    initTimers();
    initAccordions();
    initBorrowWalkthrough();
    initTreasureHunt();
    initRoleScenarios();
    initBooklistFilter();
    initProTips();
    initPledgeButton();
  };
})(window);
