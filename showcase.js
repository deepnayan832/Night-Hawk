(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const themeBtn = document.getElementById('themeToggle');
  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    const isLight = next === 'light';
    if (themeBtn) {
      themeBtn.textContent = isLight ? 'Dark' : 'Light';
      themeBtn.setAttribute('aria-pressed', String(isLight));
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = isLight ? '#f4f8fc' : '#081520';
  }
  let initialTheme = 'dark';
  try {
    if (localStorage.getItem('nighthawk-showcase-theme') === 'light') initialTheme = 'light';
  } catch {}
  applyTheme(initialTheme);
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('nighthawk-showcase-theme', next); } catch {}
      applyTheme(next);
    });
  }

  const status = document.getElementById('copy-status');
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const code = document.getElementById(button.dataset.copy);
      if (!code || !status) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = 'Copied ' + button.textContent.slice(5) + ' command to the clipboard.';
      } catch {
        const selection = window.getSelection();
        if (selection) selection.selectAllChildren(code);
        status.textContent = 'Clipboard unavailable. Select and copy the command manually.';
      }
      const listItem = button.closest('li');
      if (listItem) listItem.append(status);
    });
  });

  // --- Simulated radar preview ---
  (function initRadar() {
    var canvas = document.getElementById('radar-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.hidden = false;
    const toggle = document.getElementById('motion-toggle');
    let motionPaused = false;
    let previousTime;
    var size = canvas.width;
    var center = size / 2;
    var radius = center - 12;
    var angle = 0;
    var frame = null;
    var isVisible = false;

    var blips = [
      { dist: 0.35, ang: 0.8, color: '#00f0ff' },
      { dist: 0.65, ang: 2.2, color: '#10b981' },
      { dist: 0.85, ang: 4.1, color: '#f59e0b' }
    ];

    function drawRadar() {
      ctx.clearRect(0, 0, size, size);
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(7, 14, 26, 0.9)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      for (var r = 0.25; r <= 1.0; r += 0.25) {
        ctx.beginPath();
        ctx.arc(center, center, radius * r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(center - radius, center);
      ctx.lineTo(center + radius, center);
      ctx.moveTo(center, center - radius);
      ctx.lineTo(center, center + radius);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
      ctx.stroke();

      var sweepGrad = ctx.createConicGradient(angle, center, center);
      sweepGrad.addColorStop(0, 'rgba(0, 240, 255, 0.45)');
      sweepGrad.addColorStop(0.12, 'rgba(0, 240, 255, 0.0)');
      sweepGrad.addColorStop(1, 'rgba(0, 240, 255, 0.0)');

      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.fillStyle = sweepGrad;
      ctx.fill();
      ctx.restore();

      var lx = center + Math.cos(angle) * radius;
      var ly = center + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(lx, ly);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();

      blips.forEach(function (b) {
        var bx = center + Math.cos(b.ang) * (radius * b.dist);
        var by = center + Math.sin(b.ang) * (radius * b.dist);
        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

      });
    }

    function loop(time) {
      const elapsed = previousTime === undefined ? 0 : Math.min(64, time - previousTime);
      previousTime = time;
      angle = (angle + elapsed * 0.001) % (Math.PI * 2);
      drawRadar();
      frame = requestAnimationFrame(loop);
    }

    function sync() {
      const staticView = reducedMotion.matches || !('IntersectionObserver' in window);
      if (toggle) {
        toggle.hidden = staticView;
        toggle.textContent = motionPaused ? 'Resume radar' : 'Pause radar';
      }
      if (staticView || !isVisible || document.hidden || motionPaused) {
        if (frame !== null) cancelAnimationFrame(frame);
        previousTime = undefined;
        frame = null;
      } else if (frame === null) {
        frame = requestAnimationFrame(loop);
      }
    }

    if (toggle) {
      toggle.addEventListener('click', () => {
        motionPaused = !motionPaused;
        sync();
      });
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        sync();
      });
      observer.observe(canvas);
    }
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', sync);
    drawRadar();
    sync();
  })();

  // --- Interactive 3D signal surface preview ---
  (function initSurface() {
    var canvas = document.getElementById('rf-surface-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      var plot = canvas.parentElement;
      if (plot) {
        var fb = document.createElement('div');
        fb.className = 'webgl-fallback';
        fb.setAttribute('role', 'status');
        fb.textContent = 'Interactive 3D canvas preview is unavailable in this browser context. Two simulated peaks demonstrate signal dropoff across distance.';
        plot.prepend(fb);
      }
      return;
    }

    canvas.hidden = false;
    document.getElementById('surface-help').hidden = false;
    const secondSource = document.getElementById('source-east');
    const bandToggle = document.getElementById('band-toggle');
    const motionBtn = document.getElementById('surface-motion-toggle');
    const summary = document.getElementById('surface-summary');
    const bothSources = summary.textContent;
    var fiveGhzMode = false;
    var surfacePaused = false;
    var surfaceVisible = true;
    var controls = document.querySelector('.rf-controls');
    var viewButtons = controls ? Array.from(controls.querySelectorAll('[data-rf-view]')) : [];
    var segments = matchMedia('(pointer: coarse)').matches ? 18 : 28;
    var points = Array.from({ length: segments + 1 }, function (_, row) {
      return Array.from({ length: segments + 1 }, function (_, column) {
        var x = (column * 2) / segments - 1;
        var y = (row * 2) / segments - 1;
        var d2West = (x + 0.43) * (x + 0.43) + (y - 0.29) * (y - 0.29);
        var d2East = (x - 0.47) * (x - 0.47) + (y + 0.35) * (y + 0.35);
        return { x: x, y: y, d2West: d2West, d2East: d2East };
      });
    });

    function updateSources() {
      const kWest = fiveGhzMode ? 8.2 : 5.5;
      const kEast = fiveGhzMode ? 12.5 : 9.0;
      const bandScale = fiveGhzMode ? 0.86 : 1.0;
      for (const row of points) {
        for (const point of row) {
          const west = 0.92 * bandScale * Math.exp(-kWest * point.d2West);
          const east = 0.72 * bandScale * Math.exp(-kEast * point.d2East);
          point.strength = west + (secondSource.checked ? east : 0);
        }
      }
      const bandLabel = fiveGhzMode ? ' (5 GHz steeper attenuation)' : ' (2.4 GHz broader reach)';
      summary.textContent = (secondSource.checked ? bothSources :
        'One peak remains. The signal drops away from the first simulated source.') + bandLabel;
      queueDraw();
    }

    var yaw = -0.63;
    var pitch = 0.56;
    var pointerId;
    var lastX;
    var frame;

    secondSource.addEventListener('change', updateSources);
    if (bandToggle) {
      bandToggle.addEventListener('click', function () {
        fiveGhzMode = !fiveGhzMode;
        bandToggle.setAttribute('aria-pressed', String(fiveGhzMode));
        updateSources();
      });
    }
    updateSources();

    function drawSurface() {
      frame = undefined;
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      var scale = Math.min(w / 2.96, h / (pitch === Math.PI / 2 ? 2.96 : 2.2));
      var cosYaw = Math.cos(yaw);
      var sinYaw = Math.sin(yaw);
      var cosPitch = Math.cos(pitch);
      var sinPitch = Math.sin(pitch);

      function project(pt, heightVal) {
        var across = pt.x * cosYaw - pt.y * sinYaw;
        var back = pt.x * sinYaw + pt.y * cosYaw;
        return {
          x: w / 2 + across * scale,
          y: h / 2 + (back * sinPitch - (heightVal + 0.08) * cosPitch) * scale,
          depth: back * cosPitch + heightVal * sinPitch
        };
      }

      function trace(corners) {
        ctx.beginPath();
        ctx.moveTo(corners[0].x, corners[0].y);
        for (var i = 1; i < corners.length; i++) ctx.lineTo(corners[i].x, corners[i].y);
        ctx.closePath();
      }

      var floor = [points[0][0], points[0][segments], points[segments][segments], points[segments][0]];
      trace(floor.map(function (point) { return project(point, -0.38); }));
      ctx.fillStyle = '#102039';
      ctx.strokeStyle = '#315372';
      ctx.lineWidth = Math.max(1, scale / 110);
      ctx.fill();
      ctx.stroke();

      var projected = points.map(function (row) {
        return row.map(function (point) {
          return project(point, point.strength * 1.03 - 0.26);
        });
      });

      var tiles = [];
      for (var r = 0; r < segments; r++) {
        for (var c = 0; c < segments; c++) {
          var corners = [projected[r][c], projected[r][c + 1], projected[r + 1][c + 1], projected[r + 1][c]];
          var strength = (points[r][c].strength + points[r + 1][c + 1].strength) / 2;
          var depth = corners.reduce(function (sum, corner) { return sum + corner.depth; }, 0) / 4;
          tiles.push({ corners: corners, depth: depth, strength: strength });
        }
      }
      tiles.sort(function (a, b) { return a.depth - b.depth; });
      ctx.lineWidth = Math.max(0.7, scale / 170);
      ctx.strokeStyle = 'rgba(179, 242, 245, 0.3)';
      for (var t = 0; t < tiles.length; t++) {
        var tile = tiles[t];
        trace(tile.corners);
        ctx.fillStyle = 'hsl(' + (229 - tile.strength * 70) + ' 68% ' + (36 + tile.strength * 34) + '%)';
        ctx.fill();
        ctx.stroke();
      }
    }

    function queueDraw() {
      if (frame === undefined) frame = requestAnimationFrame(drawSurface);
    }

    function resize() {
      var density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round((canvas.clientWidth || 320) * density);
      canvas.height = Math.round((canvas.clientHeight || 220) * density);
      queueDraw();
    }
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(canvas);
    }
    else window.addEventListener('resize', resize);
    resize();
    if (controls) controls.hidden = false;

    function setView(view) {
      pitch = view === 'top' ? Math.PI / 2 : 0.56;
      for (const button of viewButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.rfView === view));
      }
      queueDraw();
    }

    viewButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        setView(button.dataset.rfView);
      });
    });

    if (controls) {
      controls.querySelectorAll('[data-rf-turn]').forEach(function (button) {
        button.addEventListener('click', function () {
          yaw += Number(button.dataset.rfTurn) * Math.PI / 8;
          queueDraw();
        });
      });
    }

    canvas.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        yaw -= Math.PI / 12;
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        yaw += Math.PI / 12;
      } else if (event.key.toLowerCase() === 'r' || event.key === '0') {
        event.preventDefault();
        yaw = -0.63;
        setView('orbit');
      } else {
        return;
      }
      queueDraw();
    });

    canvas.addEventListener('pointerdown', function (event) {
      if (!event.isPrimary || event.button !== 0) return;
      pointerId = event.pointerId;
      lastX = event.clientX;
      canvas.setPointerCapture(pointerId);
      syncAmbient();
    });
    canvas.addEventListener('pointermove', function (event) {
      if (event.pointerId !== pointerId) return;
      yaw += (event.clientX - lastX) / 140;
      lastX = event.clientX;
      queueDraw();
    });
    var ambientId = null;
    var ambientLast = null;
    function syncAmbient() {
      const active = !surfacePaused && surfaceVisible && !document.hidden && !reducedMotion.matches && !pointerId;
      if (motionBtn) {
        motionBtn.textContent = surfacePaused ? 'Resume motion' : 'Pause motion';
        motionBtn.setAttribute('aria-pressed', String(surfacePaused));
        motionBtn.hidden = reducedMotion.matches;
      }
      if (!active && ambientId !== null) {
        cancelAnimationFrame(ambientId);
        ambientId = null;
        ambientLast = null;
      } else if (active && ambientId === null) {
        ambientId = requestAnimationFrame(ambientStep);
      }
    }
    function ambientStep(ts) {
      ambientId = null;
      if (surfacePaused || !surfaceVisible || document.hidden || reducedMotion.matches || pointerId) return;
      if (ambientLast !== null) {
        const dt = Math.min(0.05, Math.max(0, (ts - ambientLast) / 1000));
        yaw += dt * 0.14;
        drawSurface();
      }
      ambientLast = ts;
      ambientId = requestAnimationFrame(ambientStep);
    }
    if (motionBtn) {
      motionBtn.addEventListener('click', function () {
        surfacePaused = !surfacePaused;
        syncAmbient();
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        surfaceVisible = Boolean(entries[0] && entries[0].isIntersecting);
        syncAmbient();
      }).observe(canvas);
    }
    document.addEventListener('visibilitychange', syncAmbient);
    reducedMotion.addEventListener('change', syncAmbient);
    syncAmbient();

    canvas.addEventListener('lostpointercapture', function () { pointerId = undefined; syncAmbient(); });
  })();

})();
