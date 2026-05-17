/**
 * ui.js — VintelliQ UI Layer
 * Handles: theme toggle, slider↔input sync, tooltips,
 *          radar chart, enhanced result rendering.
 * Does NOT touch business logic (app.js).
 */

(function () {
  'use strict';

  /* ── 1. THEME TOGGLE ─────────────────────── */
  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  // Persist & apply saved preference
  const saved = localStorage.getItem('vq-theme') || 'dark';
  html.setAttribute('data-theme', saved);

  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('vq-theme', next);
    // Update radar chart colors if it exists
    if (radarChart) updateChartTheme();
  });

  /* ── 2. SLIDER ↔ INPUT SYNC ──────────────── */
  const FIELD_CONFIG = {
    fixed_acidity:        { min: 0,   max: 15,  default: 7.5 },
    volatile_acidity:     { min: 0,   max: 2,   default: 0.5 },
    citric_acid:          { min: 0,   max: 2,   default: 0.3 },
    residual_sugar:       { min: 0,   max: 20,  default: 2.5 },
    chlorides:            { min: 0,   max: 1,   default: 0.08 },
    free_sulfur_dioxide:  { min: 0,   max: 100, default: 30 },
    total_sulfur_dioxide: { min: 0,   max: 300, default: 100 },
    density:              { min: 0.9, max: 1.1, default: 0.996 },
    pH:                   { min: 0,   max: 14,  default: 3.3 },
    sulphates:            { min: 0,   max: 2,   default: 0.6 },
    alcohol:              { min: 8,   max: 15,  default: 10.5 },
  };

  Object.entries(FIELD_CONFIG).forEach(([name, cfg]) => {
    const slider = document.getElementById(`${name}_range`);
    const input  = document.getElementById(name);
    if (!slider || !input) return;

    // Sync slider → input
    slider.addEventListener('input', () => {
      input.value = slider.value;
      updateSliderFill(slider, cfg);
    });

    // Sync input → slider
    input.addEventListener('input', () => {
      const val = parseFloat(input.value);
      if (!isNaN(val) && val >= cfg.min && val <= cfg.max) {
        slider.value = val;
        updateSliderFill(slider, cfg);
      }
    });

    // Init fill
    updateSliderFill(slider, cfg);
  });

  function updateSliderFill(slider, cfg) {
    const pct = ((parseFloat(slider.value) - cfg.min) / (cfg.max - cfg.min)) * 100;
    slider.style.setProperty('--pct', pct + '%');
  }

  /* ── 3. TOOLTIPS ──────────────────────────── */
  const tooltipBubble = document.getElementById('tooltipBubble');

  document.querySelectorAll('.tooltip-btn').forEach(btn => {
    btn.addEventListener('mouseenter', (e) => {
      const tip = btn.getAttribute('data-tip');
      if (!tip) return;
      tooltipBubble.textContent = tip;
      tooltipBubble.classList.add('visible');
      positionTooltip(e);
    });

    btn.addEventListener('mousemove', positionTooltip);

    btn.addEventListener('mouseleave', () => {
      tooltipBubble.classList.remove('visible');
    });

    // Keyboard accessibility
    btn.addEventListener('focus', (e) => {
      const tip = btn.getAttribute('data-tip');
      if (!tip) return;
      tooltipBubble.textContent = tip;
      tooltipBubble.classList.add('visible');
      positionTooltip(e);
    });
    btn.addEventListener('blur', () => tooltipBubble.classList.remove('visible'));
  });

  function positionTooltip(e) {
    const bw = tooltipBubble.offsetWidth;
    let x = e.clientX + 12;
    let y = e.clientY - 36;
    if (x + bw > window.innerWidth - 10) x = e.clientX - bw - 12;
    if (y < 8) y = e.clientY + 18;
    tooltipBubble.style.left = x + 'px';
    tooltipBubble.style.top  = y + 'px';
  }

  /* ── 4. RESULTS UI ENHANCEMENT ───────────── */
  let radarChart = null;

  // Override showResult from app.js
  // We wrap the DOMContentLoaded so app.js has already set its listeners
  // and we monkey-patch the qualityValue + interpretationText update.
  // Since app.js uses direct textContent assignment, we use a MutationObserver.

  const qualityValue   = document.getElementById('qualityValue');
  const interpretText  = document.getElementById('interpretationText');
  const resultSection  = document.getElementById('result');
  const idleSection    = document.getElementById('resultsIdle');
  const errorSection   = document.getElementById('error');
  const ringFill       = document.getElementById('ringFill');
  const qualityBadge   = document.getElementById('qualityBadge');
  const qualityBarFill = document.getElementById('qualityBarFill');

  // Watch for app.js revealing the result section
  const resultObserver = new MutationObserver(() => {
    if (!resultSection.hidden) {
      idleSection.style.display = 'none';
      enhanceResult();
    } else {
      idleSection.style.display = '';
    }
  });
  resultObserver.observe(resultSection, { attributes: true, attributeFilter: ['hidden'] });

  const errorObserver = new MutationObserver(() => {
    if (!errorSection.hidden) {
      idleSection.style.display = 'none';
    } else if (resultSection.hidden) {
      idleSection.style.display = '';
    }
  });
  errorObserver.observe(errorSection, { attributes: true, attributeFilter: ['hidden'] });

  function enhanceResult() {
    const rawScore = parseFloat(qualityValue.textContent);
    if (isNaN(rawScore)) return;

    const score = Math.min(Math.max(rawScore, 0), 10);

    // Determine tier
    let tier, color, barColor, badgeClass;
    if (score >= 7) {
      tier = 'Alta'; badgeClass = 'badge-high';
      color = '#27ae60'; barColor = 'linear-gradient(90deg, #27ae60, #2ecc71)';
    } else if (score >= 5) {
      tier = 'Media'; badgeClass = 'badge-medium';
      color = '#f39c12'; barColor = 'linear-gradient(90deg, #e67e22, #f1c40f)';
    } else {
      tier = 'Baja'; badgeClass = 'badge-low';
      color = '#e74c3c'; barColor = 'linear-gradient(90deg, #c0392b, #e74c3c)';
    }

    // Score number color
    qualityValue.style.color = color;

    // Ring animation (circumference = 2π × 50 ≈ 314)
    const circumference = 2 * Math.PI * 50;
    const offset = circumference - (score / 10) * circumference;
    ringFill.style.strokeDashoffset = offset;
    ringFill.style.stroke = color;

    // Badge
    qualityBadge.textContent = tier;
    qualityBadge.className = `quality-badge ${badgeClass}`;

    // Bar
    qualityBarFill.style.width = (score / 10 * 100) + '%';
    qualityBarFill.style.background = barColor;

    // Radar chart
    buildRadarChart();
  }

  function buildRadarChart() {
    const ctx = document.getElementById('radarChart');
    if (!ctx) return;

    // Collect current form values, normalized to [0,1]
    const fields = Object.keys(FIELD_CONFIG);
    const labels = [
      'Acid. Fija', 'Acid. Volátil', 'Ác. Cítrico',
      'Az. Residual', 'Cloruros', 'SO₂ Libre',
      'SO₂ Total', 'Densidad', 'pH', 'Sulfatos', 'Alcohol'
    ];

    const data = fields.map(name => {
      const cfg = FIELD_CONFIG[name];
      const el  = document.getElementById(name);
      const val = parseFloat(el?.value ?? cfg.default);
      return isNaN(val) ? 0 : (val - cfg.min) / (cfg.max - cfg.min);
    });

    const isDark = html.getAttribute('data-theme') !== 'light';
    const gridColor  = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
    const labelColor = isDark ? 'rgba(245,238,238,0.5)'  : 'rgba(26,10,12,0.5)';

    if (radarChart) radarChart.destroy();

    radarChart = new Chart(ctx, {
      type: 'radar',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: 'rgba(192,57,43,0.15)',
          borderColor: 'rgba(192,57,43,0.8)',
          borderWidth: 1.5,
          pointBackgroundColor: 'rgba(192,57,43,0.9)',
          pointRadius: 3,
          pointHoverRadius: 5,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            min: 0, max: 1,
            ticks: { display: false },
            grid: { color: gridColor },
            angleLines: { color: gridColor },
            pointLabels: {
              color: labelColor,
              font: { size: 9, family: "'DM Sans', sans-serif" }
            }
          }
        }
      }
    });
  }

  function updateChartTheme() {
    if (!radarChart) return;
    const isDark = html.getAttribute('data-theme') !== 'light';
    const gridColor  = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
    const labelColor = isDark ? 'rgba(245,238,238,0.5)'  : 'rgba(26,10,12,0.5)';
    radarChart.options.scales.r.grid.color        = gridColor;
    radarChart.options.scales.r.angleLines.color  = gridColor;
    radarChart.options.scales.r.pointLabels.color = labelColor;
    radarChart.update();
  }

  /* ── 5. RESET: restore idle view ──────────── */
  // Patch reset so idle section comes back
  ['newPredictionBtn', 'retryBtn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      idleSection.style.display = '';
      if (radarChart) { radarChart.destroy(); radarChart = null; }
    });
  });

  /* ── 6. REAL-TIME FIELD VALIDATION ─────────── */
  const form = document.getElementById('predictionForm');
  form?.addEventListener('input', (e) => {
    const input = e.target;
    if (input.type !== 'number') return;
    const val = parseFloat(input.value);
    const name = input.name;
    const cfg = FIELD_CONFIG[name];
    if (!cfg) return;

    if (input.value === '' || (!isNaN(val) && val >= cfg.min && val <= cfg.max)) {
      input.classList.remove('field-error');
    } else {
      input.classList.add('field-error');
    }
  });

})();
