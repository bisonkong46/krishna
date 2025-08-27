
// ---------- Utilities ----------
function setCookie(name, value, days) {
  const d = new Date();
  d.setTime(d.getTime() + (days*24*60*60*1000));
  document.cookie = `${name}=${value}; expires=${d.toUTCString()}; path=/`;
}
function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}
function showToast(msg) {
  const toast = $(`<div class="toast align-items-center text-bg-primary border-0 position-fixed top-0 end-0 m-3" role="alert" aria-live="assertive" aria-atomic="true">
    <div class="d-flex">
      <div class="toast-body">${msg}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  </div>`);
  $('body').append(toast);
  const t = new bootstrap.Toast(toast[0], { delay: 2000 });
  t.show();
  t._element.addEventListener('hidden.bs.toast', () => toast.remove());
}

// ---------- Theme + Storage (no tech text shown) ----------
(function initTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  $('body').attr('data-bs-theme', saved);
  $('#themeToggle').on('click', () => {
    const cur = $('body').attr('data-bs-theme') === 'light' ? 'dark' : 'light';
    $('body').attr('data-bs-theme', cur);
    localStorage.setItem('theme', cur);
    showToast(`Theme: ${cur}`);
  });
})();

// ---------- Cookie Banner ----------
(function initCookies() {
  function hideBanner(){ $('#cookieBanner').addClass('d-none'); }
  function showBanner(){ $('#cookieBanner').removeClass('d-none'); }
  const consent = getCookie('fittech_consent');
  if (consent === 'yes') { hideBanner(); } else { showBanner(); }

  $('#acceptCookies').on('click', () => {
    setCookie('fittech_consent', 'yes', 180);
    hideBanner();
    showToast('Cookie consent saved');
  });
  $('#declineCookies').on('click', () => {
    hideBanner(); // no cookie stored
    showToast('Cookies declined (this session)');
  });
  $(document).on('click', '#resetCookiesBtn', () => {
    setCookie('fittech_consent', '', -1);
    showBanner();
    showToast('Consent reset — banner shown');
  });
})();

// ---------- Session Storage: Step Goal ----------
(function initGoal() {
  const goal = sessionStorage.getItem('dailyStepGoal');
  if (goal) $('#stepGoalInput').val(goal);
  $('#saveGoalBtn').on('click', () => {
    const val = $('#stepGoalInput').val();
    sessionStorage.setItem('dailyStepGoal', val || 0);
    showToast('Step goal saved');
    $('#goalDisplay').text(val || '—');
  });
  $(document).ready(() => {
    const g = sessionStorage.getItem('dailyStepGoal') || '—';
    $('#goalDisplay').text(g);
  });
})();

// ---------- Use only local images from user's ZIP ----------
const WEARABLES = [
  { id:'w1', name:'Garmin Forerunner 265', features:['gps','hrv','spo2'], battery:'13 days', price:1550, img:'assets/wearables/garmin-fr265.webp' },
  { id:'w2', name:'Apple Watch Series 9', features:['spo2','ecg','hrv'], battery:'18 hours', price:1899, img:'assets/wearables/apple-watch-s9.png' },
  { id:'w3', name:'WHOOP 4.0 Band', features:['hrv','spo2'], battery:'5 days', price:0, img:'assets/wearables/whoop-4.webp' },
  { id:'w4', name:'Fitbit Charge 6', features:['gps','spo2'], battery:'7 days', price:799, img:'assets/wearables/fitbit-charge-6.webp' },
  { id:'w5', name:'Polar H10 (Chest Strap)', features:['hrv'], battery:'400 hours', price:399, img:'assets/wearables/polar-h10.webp' }
];

function renderWearables(list) {
  const grid = $('#wearablesGrid');
  grid.empty();
  list.forEach(d => {
    const feats = d.features.map(f => `<span class="badge text-bg-secondary me-1">${f.toUpperCase()}</span>`).join('');
    const card = $(`<div class="col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm">
        <img class="card-img-top" src="${d.img}" alt="${d.name}" loading="lazy" onerror="this.onerror=null;this.src='assets/fallback.svg';">
        <div class="card-body d-flex flex-column">
          <h3 class="h6">${d.name}</h3>
          <div class="mb-2">${feats}</div>
          <div class="small text-body-secondary mb-2">Battery: ${d.battery}</div>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <div class="fw-semibold">MYR ${d.price}</div>
            <button class="btn btn-sm btn-primary add-to-compare" data-id="${d.id}">Add to Compare</button>
          </div>
        </div>
      </div>
    </div>`);
    grid.append(card);
  });
}
function getCompareList() {
  return JSON.parse(localStorage.getItem('compareList') || '[]');
}
function saveCompareList(list) {
  localStorage.setItem('compareList', JSON.stringify(list));
}
function addToCompare(id) {
  const item = WEARABLES.find(x => x.id === id) || DEVICE_CATALOG.find(x => x.id === id);
  if (!item) return;
  const list = getCompareList();
  if (!list.some(x => x.id === id)) {
    list.push(item);
    saveCompareList(list);
    showToast('Added to Compare');
  } else {
    showToast('Already in Compare');
  }
}

$(document).on('click', '.add-to-compare', function() {
  addToCompare($(this).data('id'));
});

$(document).ready(() => {
  if ($('#wearablesGrid').length) {
    renderWearables(WEARABLES);
    $('#searchInput, #featureFilter').on('input change', () => {
      const q = ($('#searchInput').val() || '').toLowerCase();
      const f = $('#featureFilter').val();
      const filtered = WEARABLES.filter(d => 
        d.name.toLowerCase().includes(q) && (f === '' || d.features.includes(f))
      );
      renderWearables(filtered);
    });
  }
});

// ---------- Devices Page ----------
const DEVICE_CATALOG = [
  { id:'d1', name:'Smart Scale', metrics:'Weight, Body Fat %, BMI', conn:'Bluetooth/Wi-Fi', who:'Anyone tracking weight', price:299 },
  { id:'d2', name:'Blood Pressure Monitor', metrics:'Systolic/Diastolic, Pulse', conn:'Bluetooth', who:'Hypertension or athletes', price:250 },
  { id:'d3', name:'Pulse Oximeter', metrics:'SpO₂, Pulse', conn:'Bluetooth', who:'Altitude training or wellness', price:120 }
];
$(document).ready(() => {
  const tbody = $('#deviceTableBody');
  if (tbody.length) {
    DEVICE_CATALOG.forEach(d => {
      tbody.append(`<tr>
        <td class="fw-semibold">${d.name}</td>
        <td>${d.metrics}</td>
        <td>${d.conn}</td>
        <td>${d.who}</td>
        <td><button class="btn btn-sm btn-outline-primary add-to-compare" data-id="${d.id}">Add to Compare</button></td>
      </tr>`);
    });
  }
});

// ---------- Compare Page (with thumbnails) ----------
$(document).ready(() => {
  const body = $('#compareBody');
  if (body.length) {
    const list = getCompareList();
    if (list.length === 0) $('#compareEmpty').removeClass('d-none');
    list.forEach(d => {
      const features = (d.features ? d.features.join(', ').toUpperCase() : d.metrics);
      body.append(`<tr>
        <td><img src="${d.img || 'assets/fallback.svg'}" alt="${d.name}" style="width:56px;height:56px;object-fit:cover;border-radius:8px"></td>
        <td>${d.name}</td><td>${features}</td><td>${d.battery || '—'}</td><td>${d.price ?? '—'}</td></tr>`);
    });
    $('#clearCompare').on('click', () => {
      localStorage.removeItem('compareList');
      location.reload();
    });
  }
});

// ---------- Contact Page (remember-me via cookie) ----------
$(document).ready(() => {
  if ($('#contactForm').length) {
    const saved = getCookie('ft_user');
    if (saved) {
      try {
        const obj = JSON.parse(decodeURIComponent(saved));
        $('#nameInput').val(obj.name || '');
        $('#emailInput').val(obj.email || '');
        $('#rememberMe').prop('checked', true);
      } catch {}
    }
    $('#contactForm').on('submit', (e) => {
      e.preventDefault();
      const name = $('#nameInput').val().trim();
      const email = $('#emailInput').val().trim();
      if ($('#rememberMe').is(':checked')) {
        const payload = encodeURIComponent(JSON.stringify({ name, email }));
        setCookie('ft_user', payload, 90);
      } else {
        setCookie('ft_user', '', -1);
      }
      showToast('Message sent (demo)');
      e.target.reset();
    });
  }
});

// ---------- Monitoring Page (REST API via jQuery) ----------
function heatIndexC(tempC, rh) {
  const T = tempC * 9/5 + 32;
  const R = rh;
  const HI = -42.379 + 2.04901523*T + 10.14333127*R - 0.22475541*T*R - 6.83783e-3*T*T - 5.481717e-2*R*R + 1.22874e-3*T*T*R + 8.5282e-4*T*R*R - 1.99e-6*T*T*R*R;
  return (HI - 32) * 5/9;
}
$(document).ready(() => {
  if ($('#weatherForm').length) {
    $('#weatherForm').on('submit', function(e) {
      e.preventDefault();
      $('#loadingSpinner').removeClass('d-none');
      const [lat, lon] = $('#citySelect').val().split(',').map(parseFloat);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m&forecast_days=1&timezone=auto`;
      $.getJSON(url)
        .done((data) => {
          const hours = data.hourly.time;
          const temps = data.hourly.temperature_2m;
          const rhs = data.hourly.relative_humidity_2m;
          let html = '<div class="table-responsive rounded-3 shadow-sm"><table class="table table-sm table-hover"><thead class="table-light"><tr><th>Hour</th><th>Temp (°C)</th><th>RH (%)</th><th>Heat Index (°C)</th><th>Advice</th></tr></thead><tbody>';
          for (let i = 0; i < hours.length; i+=2) {
            const t = temps[i], rh = rhs[i];
            const hi = Math.round(heatIndexC(t, rh)*10)/10;
            const hour = new Date(hours[i]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            let advice = 'OK to train';
            if (hi >= 32) advice = '⚠️ Very hot — reduce intensity';
            else if (hi >= 27) advice = 'Caution — hydrate well';
            html += `<tr><td>${hour}</td><td>${t}</td><td>${rh}</td><td>${hi}</td><td>${advice}</td></tr>`;
          }
          html += '</tbody></table></div>';
          $('#weatherResults').html(html);
        })
        .fail(() => {
          $('#weatherResults').html('<div class="alert alert-danger">Failed to fetch weather. Please try again.</div>');
        })
        .always(() => $('#loadingSpinner').addClass('d-none'));
    });
  }
});
