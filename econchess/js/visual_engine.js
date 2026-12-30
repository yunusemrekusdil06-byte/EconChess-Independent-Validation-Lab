/* === visual_engine.js === */
/**
 * EconChess v1.7.1 (Part 2) — Institutional Corporate Macro-Network Matrix Engine
 * - Preserves elastic colliding & rebounding node physics ("birbirine çarpıp devam eden matrisler")
 *   with an architectural, central-bank / institutional telemetry aesthetic (zero toy-like dots).
 * - Full 4-Mode Parity (Dark & Light palettes, Desktop live 60 FPS, Mobile crisp static default for 0 scroll lag).
 */
(function (root) {
  'use strict';

  var canvas = null;
  var ctx = null;
  var W = 1280;
  var H = 800;
  var dpr = 1;
  var rafId = null;
  var matrixEnabled = true;
  var tick = 0;
  var stressLevel = 0.15;
  var pointerX = 0;
  var pointerY = 0;
  var currentPage = 'landing';
  var matrixMode = 'live';

  // Institutional colliding lattice state
  var matrixNodes = [];
  var telemetryVectors = [];
  var collisionPulses = [];
  var edgePackets = [];

  function buildScene() {
    matrixNodes = [];
    collisionPulses = [];
    edgePackets = [];
    var count = W < 640 ? 34 : 54;
    for (var i = 0; i < count; i++) {
      var speedMag = 0.28 + Math.random() * 0.42;
      var dirAng = Math.random() * Math.PI * 2;
      var isHub = (i % 5 === 0);
      matrixNodes.push({
        x: 24 + Math.random() * Math.max(40, W - 48),
        y: 24 + Math.random() * Math.max(40, H - 48),
        vx: Math.cos(dirAng) * speedMag,
        vy: Math.sin(dirAng) * speedMag,
        r: isHub ? (2.1 + Math.random() * 0.7) : (1.15 + Math.random() * 0.65),
        gold: i % 2 === 0,
        hub: isHub,
        phase: Math.random() * Math.PI * 2,
        cooldown: 0,
        energy: 0
      });
    }

    // Subtle hairline architectural telemetry vectors (zero cartoon dot heads)
    telemetryVectors = [];
    var vCount = W < 640 ? 10 : 16;
    for (var s = 0; s < vCount; s++) {
      var horiz = (s % 3 === 0);
      telemetryVectors.push({
        x: 20 + Math.random() * Math.max(20, W - 40),
        y: 20 + Math.random() * Math.max(20, H - 40),
        speed: 0.34 + Math.random() * 0.46,
        len: 48 + Math.random() * 96,
        horiz: horiz,
        gold: s % 2 === 0
      });
    }
  }

  function resize() {
    if (!canvas) return;
    W = window.innerWidth || 1280;
    H = window.innerHeight || 800;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScene();
  }

  function stepCollidingPhysics(isStaticShot) {
    if (isStaticShot) return;
    var speedMult = 1 + stressLevel * 0.24;

    for (var i = 0; i < matrixNodes.length; i++) {
      var n = matrixNodes[i];
      n.x += n.vx * speedMult;
      n.y += n.vy * speedMult;
      if (n.cooldown > 0) n.cooldown -= 1;
      if (n.energy > 0.01) n.energy *= 0.94;
      else n.energy = 0;

      if (n.x < 14) { n.x = 14; n.vx = Math.abs(n.vx); }
      else if (n.x > W - 14) { n.x = W - 14; n.vx = -Math.abs(n.vx); }
      if (n.y < 14) { n.y = 14; n.vy = Math.abs(n.vy); }
      else if (n.y > H - 14) { n.y = H - 14; n.vy = -Math.abs(n.vy); }
    }

    // Elastic pairwise node-to-node collision & institutional shockwave resonance
    var collideDist = W < 640 ? 20 : 24;
    for (var i = 0; i < matrixNodes.length; i++) {
      var a = matrixNodes[i];
      for (var j = i + 1; j < matrixNodes.length; j++) {
        var b = matrixNodes[j];
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < collideDist * collideDist) {
          var d = Math.sqrt(d2);
          var nx = dx / d;
          var ny = dy / d;
          var overlap = (collideDist - d) * 0.52;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          var dvx = a.vx - b.vx;
          var dvy = a.vy - b.vy;
          var vn = dvx * nx + dvy * ny;
          if (vn > 0) {
            a.vx -= vn * nx;
            a.vy -= vn * ny;
            b.vx += vn * nx;
            b.vy += vn * ny;

            if (a.cooldown <= 0 && b.cooldown <= 0 && collisionPulses.length < 22) {
              a.cooldown = 32;
              b.cooldown = 32;
              a.energy = 1.0;
              b.energy = 1.0;
              collisionPulses.push({
                x: (a.x + b.x) * 0.5,
                y: (a.y + b.y) * 0.5,
                r: 3.0,
                maxR: 22 + Math.random() * 12,
                alpha: 0.72,
                gold: (a.gold || b.gold)
              });
            }
          }
        }
      }
    }
  }

  function drawInstitutionalMatrix(isLight, isStaticShot) {
    var pageAlpha = (currentPage === 'landing' || !currentPage) ? 0.92 : 0.36;
    ctx.save();
    ctx.globalAlpha = pageAlpha;

    // 1. Hairline Architectural Telemetry Vectors (whisper-thin coordinate sweeps)
    for (var s = 0; s < telemetryVectors.length; s++) {
      var tv = telemetryVectors[s];
      if (!isStaticShot) {
        if (tv.horiz) {
          tv.x += tv.speed * (1 + stressLevel * 0.25);
          if (tv.x - tv.len > W) {
            tv.x = -tv.len;
            tv.y = 20 + Math.random() * Math.max(20, H - 40);
          }
        } else {
          tv.y += tv.speed * (1 + stressLevel * 0.25);
          if (tv.y - tv.len > H) {
            tv.y = -tv.len;
            tv.x = 20 + Math.random() * Math.max(20, W - 40);
          }
        }
      }
      var x0 = tv.horiz ? (tv.x - tv.len) : tv.x;
      var y0 = tv.horiz ? tv.y : (tv.y - tv.len);
      var sg = ctx.createLinearGradient(x0, y0, tv.x, tv.y);
      if (isLight) {
        if (tv.gold) {
          sg.addColorStop(0, 'rgba(154, 108, 28, 0)');
          sg.addColorStop(0.55, 'rgba(154, 108, 28, 0.14)');
          sg.addColorStop(1, 'rgba(138, 90, 18, 0.34)');
        } else {
          sg.addColorStop(0, 'rgba(19, 34, 56, 0)');
          sg.addColorStop(0.55, 'rgba(19, 34, 56, 0.11)');
          sg.addColorStop(1, 'rgba(19, 34, 56, 0.28)');
        }
      } else {
        if (tv.gold) {
          sg.addColorStop(0, 'rgba(212, 175, 55, 0)');
          sg.addColorStop(0.55, 'rgba(212, 175, 55, 0.16)');
          sg.addColorStop(1, 'rgba(245, 220, 155, 0.44)');
        } else {
          sg.addColorStop(0, 'rgba(56, 189, 248, 0)');
          sg.addColorStop(0.55, 'rgba(125, 211, 252, 0.14)');
          sg.addColorStop(1, 'rgba(186, 230, 253, 0.38)');
        }
      }
      ctx.strokeStyle = sg;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(tv.x, tv.y);
      ctx.stroke();
    }

    // 2. Step Elastic Colliding Physics
    stepCollidingPhysics(isStaticShot);

    // 3. Precision Sovereign Geometric Lattice + Gliding Liquidity Pulses
    var maxDist = W < 640 ? 124 : 178;
    var maxDist2 = maxDist * maxDist;
    for (var i = 0; i < matrixNodes.length; i++) {
      var a = matrixNodes[i];
      for (var j = i + 1; j < matrixNodes.length; j++) {
        var b = matrixNodes[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < maxDist2) {
          var dist = Math.sqrt(d2);
          var ratio = 1 - dist / maxDist;
          var boost = 1 + Math.max(a.energy, b.energy) * 0.9;
          var alpha = Math.min(0.52, ratio * ratio * (isLight ? 0.34 : 0.38) * boost);
          if (alpha < 0.015) continue;

          if (isLight) {
            ctx.strokeStyle = (a.gold && b.gold)
              ? ('rgba(154, 108, 28, ' + alpha.toFixed(3) + ')')
              : ((a.gold || b.gold)
                  ? ('rgba(116, 94, 58, ' + (alpha * 0.85).toFixed(3) + ')')
                  : ('rgba(19, 34, 56, ' + (alpha * 0.92).toFixed(3) + ')'));
          } else {
            ctx.strokeStyle = (a.gold && b.gold)
              ? ('rgba(232, 198, 122, ' + alpha.toFixed(3) + ')')
              : ((a.gold || b.gold)
                  ? ('rgba(176, 174, 152, ' + (alpha * 0.78).toFixed(3) + ')')
                  : ('rgba(125, 211, 252, ' + (alpha * 0.88).toFixed(3) + ')'));
          }
          ctx.lineWidth = (a.hub || b.hub) ? 0.8 : 0.55;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // Spawn occasional precision data packet along energized or hub edges
          if (!isStaticShot && edgePackets.length < 18 && (a.hub || b.hub || a.energy > 0.4) && Math.random() < 0.0025) {
            edgePackets.push({
              a: a,
              b: b,
              t: 0,
              speed: 0.018 + Math.random() * 0.016,
              gold: (a.gold || b.gold)
            });
          }
        }
      }
    }

    // 4. Gliding Micro Data-Packets along Lattice Edges
    for (var ep = edgePackets.length - 1; ep >= 0; ep--) {
      var pk = edgePackets[ep];
      pk.t += pk.speed;
      if (pk.t >= 1) {
        edgePackets.splice(ep, 1);
        continue;
      }
      var px = pk.a.x + (pk.b.x - pk.a.x) * pk.t;
      var py = pk.a.y + (pk.b.y - pk.a.y) * pk.t;
      var pAlpha = Math.sin(pk.t * Math.PI) * 0.85;
      ctx.fillStyle = isLight
        ? (pk.gold ? ('rgba(154, 108, 28, ' + pAlpha.toFixed(3) + ')') : ('rgba(19, 34, 56, ' + pAlpha.toFixed(3) + ')'))
        : (pk.gold ? ('rgba(255, 236, 179, ' + pAlpha.toFixed(3) + ')') : ('rgba(186, 230, 253, ' + pAlpha.toFixed(3) + ')'));
      ctx.fillRect(px - 1.1, py - 1.1, 2.2, 2.2);
    }

    // 5. Institutional Collision Shockwave Resonance (Fine Diamond + Hairline Ring + Crosshair)
    for (var sp = collisionPulses.length - 1; sp >= 0; sp--) {
      var sk = collisionPulses[sp];
      if (!isStaticShot) {
        sk.r += 0.62;
        sk.alpha *= 0.925;
      }
      if (sk.alpha < 0.025 || sk.r >= sk.maxR) {
        collisionPulses.splice(sp, 1);
        continue;
      }
      var strokeCol = isLight
        ? (sk.gold ? ('rgba(154, 108, 28, ' + sk.alpha.toFixed(3) + ')') : ('rgba(19, 34, 56, ' + (sk.alpha * 0.85).toFixed(3) + ')'))
        : (sk.gold ? ('rgba(245, 220, 155, ' + sk.alpha.toFixed(3) + ')') : ('rgba(125, 211, 252, ' + sk.alpha.toFixed(3) + ')'));

      // Outer razor-thin geometric diamond wave
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(sk.x, sk.y - sk.r);
      ctx.lineTo(sk.x + sk.r, sk.y);
      ctx.lineTo(sk.x, sk.y + sk.r);
      ctx.lineTo(sk.x - sk.r, sk.y);
      ctx.closePath();
      ctx.stroke();

      // Inner subtle telemetry ring
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.arc(sk.x, sk.y, sk.r * 0.62, 0, Math.PI * 2);
      ctx.stroke();

      // Micro-crosshair flash at collision center while fresh
      if (sk.alpha > 0.35) {
        var ch = 4.5;
        ctx.beginPath();
        ctx.moveTo(sk.x - ch, sk.y);
        ctx.lineTo(sk.x + ch, sk.y);
        ctx.moveTo(sk.x, sk.y - ch);
        ctx.lineTo(sk.x, sk.y + ch);
        ctx.stroke();
      }
    }

    // 6. Architectural Precision Nodes (Micro-Crosshair Hubs + Crisp Geometric Nodes)
    for (var i = 0; i < matrixNodes.length; i++) {
      var nd = matrixNodes[i];
      var pulse = 0.62 + 0.38 * Math.sin(tick * 1.9 + nd.phase);
      var coreAlpha = Math.min(1, (0.42 + pulse * 0.42) + nd.energy * 0.35);

      if (isLight) {
        ctx.fillStyle = nd.gold
          ? ('rgba(154, 108, 28, ' + coreAlpha.toFixed(3) + ')')
          : ('rgba(19, 34, 56, ' + (coreAlpha * 0.88).toFixed(3) + ')');
        ctx.strokeStyle = nd.gold
          ? ('rgba(154, 108, 28, ' + (coreAlpha * 0.45).toFixed(3) + ')')
          : ('rgba(19, 34, 56, ' + (coreAlpha * 0.38).toFixed(3) + ')');
      } else {
        ctx.fillStyle = nd.gold
          ? ('rgba(245, 220, 155, ' + coreAlpha.toFixed(3) + ')')
          : ('rgba(186, 230, 253, ' + (coreAlpha * 0.90).toFixed(3) + ')');
        ctx.strokeStyle = nd.gold
          ? ('rgba(212, 175, 55, ' + (coreAlpha * 0.48).toFixed(3) + ')')
          : ('rgba(125, 211, 252, ' + (coreAlpha * 0.42).toFixed(3) + ')');
      }

      if (nd.hub) {
        // Institutional Hub Node: crisp inner diamond + hairline reticle ring + micro ticks
        var dr = nd.r * 1.05;
        ctx.beginPath();
        ctx.moveTo(nd.x, nd.y - dr);
        ctx.lineTo(nd.x + dr, nd.y);
        ctx.lineTo(nd.x, nd.y + dr);
        ctx.lineTo(nd.x - dr, nd.y);
        ctx.closePath();
        ctx.fill();

        var rr = nd.r * 2.55;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, rr, 0, Math.PI * 2);
        ctx.stroke();

        var tk = rr + 2.4;
        ctx.beginPath();
        ctx.moveTo(nd.x - tk, nd.y); ctx.lineTo(nd.x - rr - 0.5, nd.y);
        ctx.moveTo(nd.x + rr + 0.5, nd.y); ctx.lineTo(nd.x + tk, nd.y);
        ctx.moveTo(nd.x, nd.y - tk); ctx.lineTo(nd.x, nd.y - rr - 0.5);
        ctx.moveTo(nd.x, nd.y + rr + 0.5); ctx.lineTo(nd.x, nd.y + tk);
        ctx.stroke();
      } else {
        // Satellite Micro-Node: crisp 2.2px architectural square (not a toy circle)
        var sr = nd.r;
        ctx.fillRect(nd.x - sr, nd.y - sr, sr * 2, sr * 2);
      }
    }

    ctx.restore();
  }

  function drawFrame(isStaticShot) {
    if (!ctx) return;
    if (!matrixEnabled && !isStaticShot) { rafId = null; return; }
    var isLight = !!(document.documentElement && document.documentElement.classList.contains('ec-theme-light'));
    tick += 0.016;
    ctx.clearRect(0, 0, W, H);

    drawInstitutionalMatrix(isLight, isStaticShot);

    if (matrixEnabled && !isStaticShot) {
      rafId = requestAnimationFrame(function () { drawFrame(false); });
    } else {
      rafId = null;
    }
  }

  function initVisuals() {
    canvas = document.getElementById('constellationCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    var art = document.getElementById('ec-bg-artwork');
    if (art && art.getAttribute('data-page')) {
      currentPage = art.getAttribute('data-page');
    }
    resize();
    window.addEventListener('resize', function () { resize(); if (!matrixEnabled && ctx) drawFrame(true); });
    window.addEventListener('mousemove', function (e) {
      pointerX = ((e.clientX / Math.max(1, W)) - 0.5) * 2;
      pointerY = ((e.clientY / Math.max(1, H)) - 0.5) * 2;
    });
    // Mobile 60 FPS Performance: static architectural frame on mobile viewports by default (zero scroll lag)
    var isMobileViewport = (typeof window !== 'undefined' && window.innerWidth <= 768);
    if (isMobileViewport) {
      matrixMode = 'static';
      matrixEnabled = false;
    }
    if (rafId) cancelAnimationFrame(rafId);
    if (matrixEnabled) {
      rafId = requestAnimationFrame(function () { drawFrame(false); });
    } else {
      drawFrame(true);
    }
  }

  function setAtmosphere(stress) {
    stressLevel = Math.max(0.05, Math.min(1, Number(stress) || 0.15));
  }

  function setPageBackdrop(page) {
    currentPage = page || 'landing';
    var art = document.getElementById('ec-bg-artwork');
    if (art) art.setAttribute('data-page', currentPage);
    if (matrixMode === 'static' && ctx) drawFrame(true);
  }

  function setMatrixMode(mode) {
    matrixMode = (mode === 'static' || mode === 'off') ? mode : 'live';
    matrixEnabled = (matrixMode === 'live');
    var stage = document.getElementById('ec-bg-stage');
    if (matrixMode === 'off') {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (canvas) canvas.style.display = 'none';
      if (stage) stage.style.display = 'none';
      if (ctx) ctx.clearRect(0, 0, W, H);
    } else if (matrixMode === 'static') {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (canvas) canvas.style.display = '';
      if (stage) stage.style.display = '';
      if (ctx) drawFrame(true);
    } else {
      if (canvas) canvas.style.display = '';
      if (stage) stage.style.display = '';
      if (ctx && !rafId) {
        rafId = requestAnimationFrame(function () { drawFrame(false); });
      }
    }
  }

  function setMatrixEnabled(enabled) {
    setMatrixMode(enabled ? 'live' : 'static');
  }

  function redrawStaticIfPaused() {
    if (matrixMode === 'static' && ctx) drawFrame(true);
  }

  root.EconChessVisual = {
    init: initVisuals,
    initVisuals: initVisuals,
    setMacroAtmosphere: setAtmosphere,
    setAtmosphere: setAtmosphere,
    setPageMode: setPageBackdrop,
    setPageBackdrop: setPageBackdrop,
    setMatrixMode: setMatrixMode,
    setMatrixEnabled: setMatrixEnabled,
    redrawStaticIfPaused: redrawStaticIfPaused
  };
})(typeof window !== 'undefined' ? window : globalThis);
