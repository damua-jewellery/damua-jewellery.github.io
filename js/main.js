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
  /* 상단 배너 슬라이드 (2장) */
  var heroTrack = document.getElementById('hero-track');
  var heroDots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
  if (heroTrack && heroDots.length) {
    var heroIndex = 0;
    var heroTimer = null;
    var heroCount = heroDots.length;

    function heroSetActive(i) {
      heroIndex = i;
      heroDots.forEach(function (d, n) {
        var on = n === i;
        d.classList.toggle('is-active', on);
        d.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function heroGo(i, smooth) {
      if (i < 0) i = heroCount - 1;
      if (i >= heroCount) i = 0;
      heroSetActive(i);
      heroTrack.scrollTo({ left: i * heroTrack.clientWidth, behavior: smooth === false ? 'auto' : 'smooth' });
    }

    heroDots.forEach(function (d, n) {
      d.addEventListener('click', function () {
        heroGo(n);
        heroStop();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-hero]'), function (b) {
      if (b.classList.contains('hero-dot')) return;
      b.addEventListener('click', function () {
        heroGo(heroIndex + (b.getAttribute('data-hero') === 'next' ? 1 : -1));
        heroStop();
      });
    });

    var heroTick = null;
    heroTrack.addEventListener('scroll', function () {
      if (heroTick) return;
      heroTick = window.setTimeout(function () {
        heroTick = null;
        var w = heroTrack.clientWidth || 1;
        var i = Math.round(heroTrack.scrollLeft / w);
        if (i !== heroIndex && i >= 0 && i < heroCount) heroSetActive(i);
      }, 90);
    });

    function heroStart() {
      if (heroTimer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      heroTimer = window.setInterval(function () {
        if (document.hidden) return;
        heroGo(heroIndex + 1);
      }, 7000);
    }
    function heroStop() {
      if (heroTimer) {
        window.clearInterval(heroTimer);
        heroTimer = null;
      }
    }

    var heroEl = heroTrack.parentNode;
    ['mouseenter', 'focusin'].forEach(function (ev) {
      heroEl.addEventListener(ev, heroStop);
    });
    heroTrack.addEventListener('touchstart', heroStop, { passive: true });
    window.addEventListener('resize', function () {
      heroTrack.scrollTo({ left: heroIndex * heroTrack.clientWidth, behavior: 'auto' });
    });

    heroGo(0, false);
    heroStart();
  }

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
})();
