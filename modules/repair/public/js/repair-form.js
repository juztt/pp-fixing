/**
 * modules/repair/public/js/repair-form.js
 * JS สำหรับฟอร์มรับงานซ่อม
 *
 * - สลับโหมด "ลูกค้าเดิม" / "ลูกค้าใหม่"
 * - ค้นหาลูกค้า (autocomplete)
 */

(function () {
  'use strict';

  // ----- สลับโหมดลูกค้า -----
  var modeInputs = document.querySelectorAll('input[name="customer_mode"]');
  var sections = document.querySelectorAll('.customer-section');

  if (modeInputs.length > 0) {
    modeInputs.forEach(function (radio) {
      radio.addEventListener('change', function () {
        var mode = radio.getAttribute('data-mode');
        sections.forEach(function (s) {
          if (s.getAttribute('data-section') === mode) {
            s.style.display = '';
          } else {
            s.style.display = 'none';
          }
        });
      });
    });
  }

  // ----- ค้นหาลูกค้า (autocomplete) -----
  var searchInput = document.getElementById('customer_search');
  var customerIdHidden = document.getElementById('customer_id_hidden');
  var customerSelect = document.getElementById('customer_id');

  if (searchInput && customerIdHidden) {
    var debounceTimer = null;
    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim();
      clearTimeout(debounceTimer);
      if (!q) return;

      debounceTimer = setTimeout(function () {
        fetch('/repair/customers/search.json?q=' + encodeURIComponent(q), {
          headers: { 'Accept': 'application/json' },
          credentials: 'same-origin',
        })
          .then(function (res) { return res.json(); })
          .then(function (json) {
            if (json.success && Array.isArray(json.data)) {
              // อัปเดต datalist
              var datalist = document.getElementById('customer-list');
              if (datalist) {
                datalist.innerHTML = '';
                json.data.forEach(function (c) {
                  var opt = document.createElement('option');
                  opt.value = c.name + ' (' + c.phone + ')';
                  opt.setAttribute('data-id', c.id);
                  datalist.appendChild(opt);
                });
              }
            }
          })
          .catch(function () { /* ignore */ });
      }, 300);
    });

    // เมื่อเลือก option ใน datalist → เอา id ไปใส่ hidden
    searchInput.addEventListener('change', function () {
      var value = searchInput.value;
      var datalist = document.getElementById('customer-list');
      if (datalist) {
        var opts = datalist.querySelectorAll('option');
        opts.forEach(function (opt) {
          if (opt.value === value) {
            customerIdHidden.value = opt.getAttribute('data-id');
          }
        });
      }
    });
  }

  // ----- Validate ก่อน submit (โหมดลูกค้าใหม่) -----
  var form = document.querySelector('form.repair-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      var newCustomerRadio = document.querySelector('input[name="customer_mode"][data-mode="new"]:checked');
      if (newCustomerRadio) {
        var name = document.getElementById('customer_name');
        var phone = document.getElementById('customer_phone');
        if (name && !name.value.trim()) {
          e.preventDefault();
          name.focus();
          alert('กรุณากรอกชื่อลูกค้า');
          return;
        }
        if (phone && !phone.value.trim()) {
          e.preventDefault();
          phone.focus();
          alert('กรุณากรอกเบอร์โทรลูกค้า');
          return;
        }
      }

      var problem = document.getElementById('problem');
      if (problem && !problem.value.trim()) {
        e.preventDefault();
        problem.focus();
        alert('กรุณากรอกอาการเสีย');
      }
    });
  }
})();
