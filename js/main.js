(function () {
  'use strict';

  var grid = document.getElementById('grid');
  var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.card')) : [];
  var countEl = document.getElementById('count');
  var countLabelEl = document.getElementById('count-label');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var mTabs = Array.prototype.slice.call(document.querySelectorAll('.m-tab'));
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');

  var CAT_LABELS = {
    all: '전체',
    pearl: '진주',
    stone: '원석',
    birthstone: '탄생석',
    silver: '925 실버',
    unique: '유일 핸드메이드 맞춤'
  };

  function applyFilter(filter) {
    var shown = 0;
    cards.forEach(function (card) {
      var cat = card.getAttribute('data-cat') || '';
      var list = cat.split(/\s+/);
      var match = filter === 'all' || list.indexOf(filter) !== -1;
      card.classList.toggle('is-hidden', !match);
      if (match) shown++;
    });
    if (countEl) countEl.textContent = String(shown);
    if (countLabelEl) countLabelEl.textContent = CAT_LABELS[filter] || '전체';

    tabs.forEach(function (t) {
      var on = t.getAttribute('data-filter') === filter;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    mTabs.forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-filter') === filter);
    });
  }

  function scrollToCollectionIfNeeded() {
    var col = document.getElementById('collection');
    if (!col) return;
    if (col.getBoundingClientRect().top > 90) {
      col.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  tabs.concat(mTabs).forEach(function (t) {
    t.addEventListener('click', function () {
      applyFilter(t.getAttribute('data-filter'));
      scrollToCollectionIfNeeded();
      closeMenu();
    });
  });

  function closeMenu() {
    if (!menu || !toggle) return;
    if (!menu.hidden) {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', '메뉴 열기');
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  var scrollBtn = document.querySelector('[data-scroll="collection"]');
  if (scrollBtn) {
    scrollBtn.addEventListener('click', function () {
      var target = document.getElementById('collection');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* 카드 썸네일 이미지 전환 (예: 착용컷 ↔ 8컬러 보기) */
  Array.prototype.forEach.call(document.querySelectorAll('.thumb-toggles'), function (group) {
    var card = group.closest('.card');
    var img = card ? card.querySelector('img') : null;
    var btns = Array.prototype.slice.call(group.querySelectorAll('.thumb-toggle'));

    function pick(btn) {
      var src = btn.getAttribute('data-src');
      if (!img || !src) return;
      img.setAttribute('src', src);
      var alt = btn.getAttribute('data-alt');
      if (alt) img.setAttribute('alt', alt);
      btns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        pick(btn);
      });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          e.stopPropagation();
          pick(btn);
        }
      });
    });
  });
  /* 문의하기 폼 (FormSubmit AJAX) */
  var inquiryForm = document.getElementById('inquiry-form');
  if (inquiryForm) {
    var inquiryStatus = document.getElementById('inquiry-status');
    var inquirySubmit = document.getElementById('inquiry-submit');
    var inquiryLabel = inquirySubmit ? inquirySubmit.querySelector('.inq-submit-label') : null;
    var inquiryDefaultLabel = inquiryLabel ? inquiryLabel.textContent : '문의 보내기';
    var inquirySending = false;
    var INQUIRY_ENDPOINT = 'https://formsubmit.co/ajax/7095c8a00cc2f62c5883d8b4d908dc45';
    var INQUIRY_SUCCESS = '문의가 정상적으로 접수되었습니다. 확인 후 빠르게 답변드리겠습니다.';
    var INQUIRY_ERROR = '전송에 실패했습니다. 잠시 후 다시 시도하거나 010-3829-8398로 문의해 주세요.';

    function setInquiryStatus(type, message) {
      if (!inquiryStatus) return;
      inquiryStatus.textContent = message || '';
      inquiryStatus.className = 'inq-status' + (type ? ' is-' + type : '');
      inquiryStatus.hidden = !message;
    }

    function endInquirySending() {
      inquirySending = false;
      if (inquirySubmit) {
        inquirySubmit.disabled = false;
        inquirySubmit.classList.remove('is-loading');
      }
      if (inquiryLabel) inquiryLabel.textContent = inquiryDefaultLabel;
    }

    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (inquirySending) return;

      var nameEl = inquiryForm.querySelector('[name="성함"]');
      var contactEl = inquiryForm.querySelector('[name="연락처 또는 이메일"]');
      var messageEl = inquiryForm.querySelector('[name="문의 내용"]');
      var entries = [nameEl, contactEl, messageEl];
      for (var i = 0; i < entries.length; i++) {
        if (entries[i] && !entries[i].value.trim()) {
          setInquiryStatus('error', '성함, 연락처 또는 이메일, 문의 내용을 모두 입력해 주세요.');
          entries[i].focus();
          return;
        }
      }

      var payload = {};
      new FormData(inquiryForm).forEach(function (value, key) {
        payload[key] = typeof value === 'string' ? value.trim() : value;
      });
      if (!payload._honey) delete payload._honey;

      inquirySending = true;
      if (inquirySubmit) {
        inquirySubmit.disabled = true;
        inquirySubmit.classList.add('is-loading');
      }
      if (inquiryLabel) inquiryLabel.textContent = '전송 중...';
      setInquiryStatus('', '');

      fetch(INQUIRY_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            if (body && (body.success === false || body.success === 'false')) {
              throw new Error('FormSubmit rejected');
            }
            return body;
          });
        })
        .then(function () {
          inquiryForm.reset();
          setInquiryStatus('success', INQUIRY_SUCCESS);
          endInquirySending();
        })
        .catch(function () {
          setInquiryStatus('error', INQUIRY_ERROR);
          endInquirySending();
        });
    });
  }

  /* ---------- 📲 홈 화면 바로가기 추가 (PWA + 기기별 안내) ---------- */
  var shortcutBtn = document.getElementById('shortcut-add-btn');
  var shortcutModal = document.getElementById('shortcut-modal');
  var shortcutToast = document.getElementById('shortcut-toast');
  var deferredInstallPrompt = null;
  var shortcutInstalled = false;
  var shortcutLastFocus = null;
  var shortcutToastTimer = null;

  function isStandaloneMode() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }

  /* 지금 이 기기에 맞는 딱 2줄 안내 */
  var SHORTCUT_STEPS = {
    inapp: ['오른쪽 위 [⋮] 누르기', "'브라우저로 열기' 누른 뒤 바로가기 버튼 다시 누르기"],
    android: ['오른쪽 위 [⋮] (또는 [≡]) 누르기', "'홈 화면에 추가' → '추가' 누르면 끝!"],
    ios: ['아래 공유 버튼 [□↑] 누르기', "'홈 화면에 추가' → '추가' 누르면 끝!"],
    pc: ['주소창 오른쪽 설치 아이콘 누르기', "'설치' 누르면 끝!"]
  };
  var SHORTCUT_DEVICE_LABELS = { android: '안드로이드', ios: '아이폰 Safari', pc: 'PC' };

  function detectShortcutEnv() {
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var android = /Android/i.test(ua);
    var tiktok = /TikTok|musical_ly|BytedanceWebview|Bytedance|trill|aweme/i.test(ua);
    var instagram = /Instagram/i.test(ua);
    var kakao = /KAKAOTALK/i.test(ua);
    var pickle = /Pickle/i.test(ua);
    var knownInApp = /Instagram|FBAN|FBAV|Line\/|KAKAOTALK|NAVER\(inapp|DaumApps|Twitter|Pickle/i.test(ua);
    var androidWebView = android && /;\s*wv\)/.test(ua);
    var iosWebView = ios && /AppleWebKit/i.test(ua) && !/Safari\//i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    var inApp = tiktok || knownInApp || androidWebView || iosWebView;
    var inAppName = tiktok ? '틱톡' : (instagram ? '인스타그램' : (kakao ? '카카오톡' : (pickle ? '피클' : '')));
    var device = inApp ? 'inapp' : (ios ? 'ios' : (android ? 'android' : 'pc'));
    return { ios: ios, android: android, inApp: inApp, inAppName: inAppName, tiktok: tiktok, device: device };
  }

  function showShortcutToast(message) {
    if (!shortcutToast) return;
    shortcutToast.textContent = message;
    shortcutToast.hidden = false;
    clearTimeout(shortcutToastTimer);
    shortcutToastTimer = setTimeout(function () { shortcutToast.hidden = true; }, 4200);
  }

  function setInstalledState() {
    shortcutInstalled = true;
    if (shortcutBtn) shortcutBtn.classList.add('is-installed');
  }

  function prepareShortcutModal() {
    var env = detectShortcutEnv();
    var notice = document.getElementById('sc-notice');
    var card = document.getElementById('sc-card');
    var deviceLabel = document.getElementById('sc-device');
    var step1 = document.getElementById('sc-step-1');
    var step2 = document.getElementById('sc-step-2');
    var steps = SHORTCUT_STEPS[env.device] || SHORTCUT_STEPS.pc;
    var label = env.device === 'inapp'
      ? (env.inAppName ? env.inAppName + ' 앱 안' : '앱 안 브라우저')
      : (SHORTCUT_DEVICE_LABELS[env.device] || 'PC');
    if (deviceLabel) deviceLabel.textContent = '지금 이 기기 · ' + label;
    if (step1) step1.textContent = steps[0];
    if (step2) step2.textContent = steps[1];

    if (notice) {
      if (shortcutInstalled || isStandaloneMode()) {
        notice.textContent = '✅ 이미 다무아샵을 앱처럼 열고 있어요.';
        notice.hidden = false;
        if (card) card.hidden = true;
      } else {
        notice.hidden = true;
        if (card) card.hidden = false;
      }
    }
  }

  function openShortcutModal() {
    if (!shortcutModal) return;
    shortcutLastFocus = document.activeElement;
    prepareShortcutModal();
    shortcutModal.hidden = false;
    document.body.classList.add('sc-lock');
    var closeBtn = shortcutModal.querySelector('.sc-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeShortcutModal() {
    if (!shortcutModal || shortcutModal.hidden) return;
    shortcutModal.hidden = true;
    document.body.classList.remove('sc-lock');
    if (shortcutLastFocus && shortcutLastFocus.focus) shortcutLastFocus.focus();
  }

  if (shortcutBtn && shortcutModal) {
    shortcutBtn.addEventListener('click', function () {
      if (deferredInstallPrompt) {
        var promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        try {
          promptEvent.prompt();
          var choice = promptEvent.userChoice;
          if (choice && choice.then) {
            choice.then(function (result) {
              if (result && result.outcome === 'accepted') {
                setInstalledState();
                showShortcutToast('📲 바탕화면에 다무아샵 바로가기가 추가되었습니다.');
              }
            }).catch(function () {
              openShortcutModal();
            });
          }
          return;
        } catch (err) {
          openShortcutModal();
          return;
        }
      }
      openShortcutModal();
    });

    Array.prototype.forEach.call(shortcutModal.querySelectorAll('[data-shortcut-close]'), function (el) {
      el.addEventListener('click', closeShortcutModal);
    });

    document.addEventListener('keydown', function (e) {
      if (shortcutModal.hidden) return;
      if (e.key === 'Escape') {
        closeShortcutModal();
        return;
      }
      if (e.key === 'Tab') {
        var focusables = Array.prototype.slice.call(shortcutModal.querySelectorAll('button:not([disabled])'));
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !shortcutModal.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.documentElement.classList.add('pwa-installable');
  });

  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = null;
    setInstalledState();
    showShortcutToast('📲 바탕화면에 다무아샵 바로가기가 추가되었습니다.');
  });

  if (isStandaloneMode()) setInstalledState();

  /* 서비스워커 등록 (PWA 설치 조건 + 오프라인 대비) */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      var secure = location.protocol === 'https:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
      if (!secure) return;
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
