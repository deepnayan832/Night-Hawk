(function () {
  'use strict';

  var reducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener: function () {} };

  var motionPaused = Boolean(reducedMotion.matches);
  var particleController = null;
  var radarController = null;

  var copyBtn = document.getElementById('copy-quickstart-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var cmd = copyBtn.getAttribute('data-command') || 'pwsh -File .\\start.ps1';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).then(function () {
          copyBtn.textContent = 'Copied!';
          setTimeout(function () { copyBtn.textContent = 'Copy'; }, 2000);
        }).catch(function () {});
      }
    });
  }

  var motionToggle = document.getElementById('motion-toggle');
  function updateMotionUi() {
    if (!motionToggle) return;
    motionToggle.textContent = motionPaused ? 'Resume motion' : 'Pause motion';
    motionToggle.setAttribute('aria-pressed', String(motionPaused));
  }
  updateMotionUi();
  if (motionToggle) {
    motionToggle.addEventListener('click', function () {
      motionPaused = !motionPaused;
      updateMotionUi();
      if (particleController) particleController.sync();
      if (radarController) radarController.sync();
    });
  }

  // --- Particle Constellation Canvas ---
  (function initParticles() {
    var canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var frame = null;
    var particles = [];
    var PARTICLE_COUNT = 34;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    for (var k = 0; k < PARTICLE_COUNT; k++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 1.5 + 0.8
      });
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (!motionPaused && !document.hidden && !reducedMotion.matches) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
        ctx.fill();
        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(0, 240, 255, ' + (0.14 * (1 - dist / 130)) + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    }

    function stop() {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }

    function loop() {
      frame = null;
      if (motionPaused || document.hidden || reducedMotion.matches) {
        drawFrame();
        return;
      }
      drawFrame();
      frame = requestAnimationFrame(loop);
    }

    function sync() {
      if (motionPaused || document.hidden || reducedMotion.matches) {
        stop();
        drawFrame();
      } else if (frame === null) {
        frame = requestAnimationFrame(loop);
      }
    }

    particleController = { sync: sync };
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', function () {
      motionPaused = Boolean(reducedMotion.matches);
      updateMotionUi();
      sync();
    });
    sync();
  })();

  // --- Simulated radar preview ---
  (function initRadar() {
    var canvas = document.getElementById('radar-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var size = canvas.width;
    var center = size / 2;
    var radius = center - 12;
    var angle = 0;
    var frame = null;
    var isVisible = true;

    var blips = [
      { dist: 0.35, ang: 0.8, name: 'Demo_AP', rssi: '-36 dBm', color: '#00f0ff' },
      { dist: 0.65, ang: 2.2, name: 'Office_5G', rssi: '-58 dBm', color: '#10b981' },
      { dist: 0.85, ang: 4.1, name: 'Guest_Mesh', rssi: '-72 dBm', color: '#f59e0b' }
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
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.font = '10px Consolas, monospace';
        ctx.fillText(b.name + ' (' + b.rssi + ')', bx + 8, by + 3);
      });
    }

    function stop() {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }

    function loop() {
      frame = null;
      if (!isVisible || document.hidden || motionPaused || reducedMotion.matches) {
        drawRadar();
        return;
      }
      angle = (angle + 0.022) % (Math.PI * 2);
      drawRadar();
      frame = requestAnimationFrame(loop);
    }

    function sync() {
      if (!isVisible || document.hidden || motionPaused || reducedMotion.matches) {
        stop();
        drawRadar();
      } else if (frame === null) {
        frame = requestAnimationFrame(loop);
      }
    }

    radarController = { sync: sync };
    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver(function (entries) {
        isVisible = Boolean(entries[0] && entries[0].isIntersecting);
        sync();
      }, { threshold: 0.05 }).observe(canvas);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
  })();

  // --- Interactive 3D signal surface preview ---
  (function initSurface() {
    var canvas = document.getElementById('rf-surface-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var controls = document.querySelector('.rf-controls');
    var viewButtons = controls ? Array.from(controls.querySelectorAll('[data-rf-view]')) : [];
    var segments = 18;
    var points = Array.from({ length: segments + 1 }, function (_, row) {
      return Array.from({ length: segments + 1 }, function (_, column) {
        var x = (column * 2) / segments - 1;
        var y = (row * 2) / segments - 1;
        var westPeak = Math.exp(-5.5 * ((x + 0.43) * (x + 0.43) + (y - 0.29) * (y - 0.29)));
        var eastPeak = Math.exp(-9 * ((x - 0.47) * (x - 0.47) + (y + 0.35) * (y + 0.35)));
        return { x: x, y: y, strength: 0.92 * westPeak + 0.72 * eastPeak };
      });
    });

    var yaw = -0.63;
    var pitch = 0.56;
    var pointerId;
    var lastX;
    var frame;

    function drawSurface() {
      frame = undefined;
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      var scale = Math.min(w / 3.06, h / (pitch === Math.PI / 2 ? 3.06 : 2.18));
      var cosYaw = Math.cos(yaw);
      var sinYaw = Math.sin(yaw);
      var cosPitch = Math.cos(pitch);
      var sinPitch = Math.sin(pitch);

      function project(pt, heightVal) {
        var across = pt.x * cosYaw - pt.y * sinYaw;
        var back = pt.x * sinYaw + pt.y * cosYaw;
        return {
          x: w / 2 + across * scale,
          y: h / 2 + (back * sinPitch - heightVal * cosPitch) * scale,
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
          return project(point, point.strength * 0.85 - 0.26);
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
        ctx.fillStyle = 'hsl(' + (229 - tile.strength * 62) + ' 54% ' + (36 + tile.strength * 21) + '%)';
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
    resize();
    if (controls) controls.hidden = false;

    viewButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        pitch = button.dataset.rfView === 'top' ? Math.PI / 2 : 0.56;
        viewButtons.forEach(function (v) { v.setAttribute('aria-pressed', String(v === button)); });
        queueDraw();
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
        pitch = 0.56;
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

  // --- 3D Mouse Parallax Tilt for Bento Cards ---
  document.querySelectorAll('.bento-card:not(.rf-preview)').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      if (reducedMotion.matches || motionPaused) return;
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left - rect.width / 2;
      var y = e.clientY - rect.top - rect.height / 2;
      var rx = -(y / rect.height) * 8;
      var ry = (x / rect.width) * 8;
      card.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale3d(1.015, 1.015, 1.015)';
    });
    card.addEventListener('mouseleave', function () {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
})();
