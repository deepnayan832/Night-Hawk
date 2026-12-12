(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const status = document.getElementById('copy-status');
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const code = document.getElementById(button.dataset.copy);
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = 'Copied ' + button.textContent.slice(5) + ' command to the clipboard.';
      } catch {
        const selection = window.getSelection();
        if (selection) selection.selectAllChildren(code);
        status.textContent = 'Clipboard unavailable. Select and copy the command manually.';
      }
      button.closest('li').append(status);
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
      toggle.hidden = staticView;
      toggle.textContent = motionPaused ? 'Resume radar' : 'Pause radar';
      if (staticView || !isVisible || document.hidden || motionPaused) {
        if (frame !== null) cancelAnimationFrame(frame);
        previousTime = undefined;
        frame = null;
      } else if (frame === null) {
        frame = requestAnimationFrame(loop);
      }
    }

    toggle.addEventListener('click', () => {
      motionPaused = !motionPaused;
      sync();
    });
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
    if (!ctx) return;

    canvas.hidden = false;
    document.getElementById('surface-help').hidden = false;
    const secondSource = document.getElementById('source-east');
    const summary = document.getElementById('surface-summary');
    const bothSources = summary.textContent;
    var controls = document.querySelector('.rf-controls');
    var viewButtons = controls ? Array.from(controls.querySelectorAll('[data-rf-view]')) : [];
    var segments = matchMedia('(pointer: coarse)').matches ? 18 : 28;
    var points = Array.from({ length: segments + 1 }, function (_, row) {
      return Array.from({ length: segments + 1 }, function (_, column) {
        var x = (column * 2) / segments - 1;
        var y = (row * 2) / segments - 1;
        var westPeak = Math.exp(-5.5 * ((x + 0.43) * (x + 0.43) + (y - 0.29) * (y - 0.29)));
        var eastPeak = Math.exp(-9 * ((x - 0.47) * (x - 0.47) + (y + 0.35) * (y + 0.35)));
        return { x: x, y: y, west: 0.92 * westPeak, east: 0.72 * eastPeak };
      });
    });

    function updateSources() {
      for (const row of points) {
        for (const point of row) {
          point.strength = point.west + (secondSource.checked ? point.east : 0);
        }
      }
      summary.textContent = secondSource.checked ? bothSources :
        'One peak remains. The signal drops away from the first simulated source.';
      queueDraw();
    }

    var yaw = -0.63;
    var pitch = 0.56;
    var pointerId;
    var lastX;
    var frame;

    secondSource.addEventListener('change', updateSources);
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
    });
    canvas.addEventListener('pointermove', function (event) {
      if (event.pointerId !== pointerId) return;
      yaw += (event.clientX - lastX) / 140;
      lastX = event.clientX;
      queueDraw();
    });
    canvas.addEventListener('lostpointercapture', function () { pointerId = undefined; });
  })();

})();
