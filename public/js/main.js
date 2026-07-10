/**
 * PP Framework - Main JavaScript (Client)
 * - Sidebar toggle (มือถือ)
 * - Modal, Toast, Confirm Dialog
 * - Auto theme (เมื่อ data-theme-auto="true")
 * - Form: data-confirm interceptor
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initSidebar();
    initAutoTheme();
    initModal();
    initConfirm();
    initToastContainer();
  });

  /* =====================================================
     Sidebar
     ===================================================== */
  function initSidebar() {
    var sidebar = document.querySelector('[data-sidebar]');
    var toggle = document.querySelector('[data-sidebar-toggle]');
    var backdrop = document.querySelector('[data-sidebar-backdrop]');

    if (!sidebar || !toggle) return;

    function openSidebar() {
      sidebar.classList.add('is-open');
      if (backdrop) backdrop.classList.add('is-visible');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
      sidebar.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-visible');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    function isOpen() { return sidebar.classList.contains('is-open'); }

    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (isOpen()) closeSidebar(); else openSidebar();
    });

    if (backdrop) backdrop.addEventListener('click', closeSidebar);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) closeSidebar();
    });

    sidebar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 1024 && isOpen()) closeSidebar();
      });
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (window.innerWidth >= 1024 && isOpen()) closeSidebar();
      }, 150);
    });
  }

  /* =====================================================
     Auto theme — เมื่อ body[data-theme-auto="true"]
     จะตาม prefers-color-scheme: dark/light
     ===================================================== */
  function initAutoTheme() {
    var body = document.body;
    if (!body || body.getAttribute('data-theme-auto') !== 'true') return;

    function apply(theme) {
      if (theme === 'dark') {
        body.setAttribute('data-theme', 'dark');
      } else {
        body.setAttribute('data-theme', 'light');
      }
    }

    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    apply(mq.matches ? 'dark' : 'light');
    if (mq.addEventListener) mq.addEventListener('change', function (e) { apply(e.matches ? 'dark' : 'light'); });
  }

  /* =====================================================
     Modal — เรียกผ่าน data-modal="id"
     ===================================================== */
  function initModal() {
    // เปิด modal
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-modal]');
      if (trigger) {
        e.preventDefault();
        var id = trigger.getAttribute('data-modal');
        var modal = document.getElementById(id);
        if (modal) openModal(modal);
      }
    });

    // ปิด modal
    document.addEventListener('click', function (e) {
      var closer = e.target.closest('[data-modal-close]');
      if (closer) {
        var modal = closer.closest('.modal');
        if (modal) closeModal(modal);
      }
    });

    // ปิดเมื่อกด ESC
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var open = document.querySelector('.modal.is-open');
        if (open) closeModal(open);
      }
    });
  }

  function openModal(modal) {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* =====================================================
     Confirm Dialog — data-confirm="dialogId" บนฟอร์ม
     ถ้ามี data-confirm-message จะ override ข้อความเดิม
     ===================================================== */
  function initConfirm() {
    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (form && form.matches('[data-confirm]')) {
        var dialogId = form.getAttribute('data-confirm');
        var dialog = document.getElementById(dialogId);
        if (!dialog) return;
        e.preventDefault();
        var customMsg = form.getAttribute('data-confirm-message');
        if (customMsg) {
          var msg = dialog.querySelector('[data-confirm-message]');
          if (msg) msg.textContent = customMsg;
        }
        openModal(dialog);
        // ผูกปุ่ม ok
        var okBtn = dialog.querySelector('[data-confirm-ok]');
        if (okBtn) {
          okBtn.onclick = function () {
            closeModal(dialog);
            form.submit();
          };
        }
      }
    }, true);
  }

  /* =====================================================
     Toast — window.PPToast.show({ variant, title, message, duration })
     ===================================================== */
  function initToastContainer() {
    if (document.getElementById('pp-toast-container')) return;
    // container ถูก include ใน component/toast.ejs แล้ว
  }

  window.PPToast = {
    show: function (opts) {
      opts = opts || {};
      var container = document.getElementById('pp-toast-container');
      var tpl = document.getElementById('pp-toast-template');
      if (!container || !tpl) return;
      var node = tpl.content.firstElementChild.cloneNode(true);
      var variant = opts.variant || 'info';
      node.classList.add('toast--' + variant);
      var iconMap = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
      node.querySelector('.toast-icon').textContent = opts.icon || iconMap[variant] || '';
      node.querySelector('.toast-title').textContent = opts.title || '';
      node.querySelector('.toast-message').textContent = opts.message || '';
      var closeBtn = node.querySelector('.toast-close');
      function remove() {
        node.classList.add('is-leaving');
        setTimeout(function () { node.remove(); }, 200);
      }
      closeBtn.addEventListener('click', remove);
      container.appendChild(node);
      var duration = opts.duration || 3500;
      if (duration > 0) setTimeout(remove, duration);
    }
  };
})();
