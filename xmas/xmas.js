/* 3D 圣诞树 · 移植自 ZekangLi-Zico/Christmas-Tree（Pygame）+ 增强版 */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var MODE = (document.body && document.body.dataset.mode) || 'port';
  var V2 = MODE === 'v2';

  var cv = document.getElementById('c');
  var ctx = cv.getContext('2d');
  var off = document.createElement('canvas');
  var octx = off.getContext('2d');
  var img = null, data = null, buf32 = null, BW = 1, BH = 1, S = 1;

  var VH = 900, VW = 1600;
  var CAM_DIST = 13, CAM_HEIGHT = 4.6, PITCH = -0.17, TREE_HEIGHT = 12.0;

  var px, py, pz, pr, pg, pb, pn = 0, treeN = 0;
  var camFocal = 500, camCy = 450, camCx = 800;

  var spin = 0, last = 0, t0 = performance.now();
  var introStart = 0, INTRO_MS = 2600, introP = 1;
  var camYaw = 0.0, camPitch = PITCH, camDolly = 0;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 只含「圣诞快乐呀冬冬 + MERRYCHRISTMAS」的思源宋体 Light 子集（3.8 KB），保证各机型一致的高级感 */
  var GREET_FONT = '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';
  var greetReady = false;
  try {
    var ff = new FontFace('XmasSerif', 'url(data:font/woff2;base64,' + GREET_FONT + ')');
    document.fonts.add(ff);
    ff.load().then(function () { greetReady = true; }).catch(function () {});
  } catch (e) { /* 老浏览器：退回系统衬线字体 */ }

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function gauss() {
    var u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }

  /* ---------------- 点云 ---------------- */
  function buildPoints(count) {
    var spiralN = Math.round(count * 0.70);
    var fillN = count - spiralN;
    var gN = Math.round(count * (V2 ? 0.05 : 0.08));
    var sN = Math.round(count * 0.022);
    var hN = Math.round(count * 0.018);
    var total = spiralN + fillN + gN + sN + hN;

    px = new Float32Array(total); py = new Float32Array(total); pz = new Float32Array(total);
    pr = new Float32Array(total); pg = new Float32Array(total); pb = new Float32Array(total);
    var k = 0, i, u, h, baseR, branch, ang, r, g, b, mid, rr;
    treeN = spiralN + fillN;

    // 螺旋灯带
    for (i = 0; i < spiralN; i++) {
      u = Math.random();
      h = Math.pow(u, 1.6);
      var y = TREE_HEIGHT * h + 0.2;
      baseR = Math.pow(1 - h, 1.1) * 3.05;
      branch = Math.max(0, Math.sin((h * 5.8 + 0.15) * TAU));
      baseR *= 1 + 0.30 * branch;
      var tt = u * (V2 ? 7.8 : 7.4) * TAU;
      ang = tt + rnd(-0.22, 0.22);
      r = baseR * rnd(0.86, 1.06);
      mid = Math.max(0.15, 1 - Math.abs(h - 0.55) * 1.5);
      if (V2) {
        // 冷绿/青为主，螺旋偏金白，点缀红、暖金、冰蓝
        var pick = Math.random();
        if (pick < 0.70) { rr = 255; g = 118 + rnd(-25, 30); b = 196 + rnd(-25, 30); }
        else if (pick < 0.88) { rr = 255; g = 214 + rnd(-16, 18); b = 208 + rnd(-18, 22); }
        else if (pick < 0.96) { rr = 214 + rnd(-20, 20); g = 120 + rnd(-20, 20); b = 255; }
        else { rr = 170; g = 230; b = 255; }
      } else {
        rr = 255;
        g = 96 + 66 * mid + rnd(-15, 25);
        b = 158 + 62 * mid + rnd(-10, 40);
        if (Math.random() < 0.09) { g = 245 - rnd(0, 30); b = 240 + rnd(0, 15); }
      }
      px[k] = Math.cos(ang) * r; py[k] = y; pz[k] = Math.sin(ang) * r;
      pr[k] = rr; pg[k] = g; pb[k] = b; k++;
    }

    // 蓬松填充
    for (i = 0; i < fillN; i++) {
      h = Math.pow(Math.random(), 1.9);
      var y2 = TREE_HEIGHT * h + 0.2 + rnd(-0.08, 0.08);
      baseR = Math.pow(1 - h, 1.1) * 3.4;
      branch = Math.max(0, Math.sin((h * 5.8 + 0.15) * TAU));
      baseR *= 1 + 0.65 * branch;
      r = baseR * Math.sqrt(Math.random());
      ang = Math.random() * TAU;
      px[k] = Math.cos(ang) * r + rnd(-0.08, 0.08); py[k] = y2; pz[k] = Math.sin(ang) * r + rnd(-0.08, 0.08);
      if (V2) {
        var deep = rnd(0.55, 1.0);
        pr[k] = 128 * deep + 42; pg[k] = 48 * deep + 24; pb[k] = 96 * deep + 42;
        if (Math.random() < 0.05) { pr[k] = 245; pg[k] = 214; pb[k] = 232; }
      } else {
        pr[k] = 168; pg[k] = rnd(96, 132); pb[k] = rnd(128, 168);
      }
      k++;
    }

    // 地面光环
    var rings = V2 ? [1.6, 2.1, 2.6, 3.1] : [1.8, 2.4, 3.0, 3.6];
    for (i = 0; i < gN; i++) {
      var ring = rings[(Math.random() * rings.length) | 0];
      var rad = ring + gauss() * 0.26;
      var th = Math.random() * TAU;
      px[k] = Math.cos(th) * rad; py[k] = -0.25; pz[k] = Math.sin(th) * rad;
      var cc = Math.random() < 0.15 ? rnd(235, 255) : rnd(190, 235);
      if (V2) { pr[k] = cc * 0.55; pg[k] = cc * 0.78; pb[k] = 255; }
      else { pr[k] = cc; pg[k] = cc; pb[k] = 255; }
      k++;
    }

    // 空中星点
    for (i = 0; i < sN; i++) {
      px[k] = rnd(-18, 18); py[k] = rnd(3.2, 18); pz[k] = rnd(-18, 18);
      var st = rnd(V2 ? 140 : 215, V2 ? 200 : 255);
      if (V2) { pr[k] = st * 0.7; pg[k] = st * 0.85; pb[k] = 255; }
      else { pr[k] = st; pg[k] = st; pb[k] = 255; }
      k++;
    }

    // 树顶爱心
    var scale = 0.9, topY = TREE_HEIGHT + 0.02;
    var guard = 0;
    for (i = 0; i < hN && guard < hN * 40; ) {
      guard++;
      var hx = rnd(-1.3, 1.3), hy = rnd(-1.4, 1.4);
      var f = Math.pow(hx * hx + hy * hy - 1, 3) - hx * hx * hy * hy * hy;
      if (f <= 0) {
        px[k] = hx * scale * 0.8;
        py[k] = topY + (hy + 1) * scale * 0.5;
        pz[k] = rnd(-0.18, 0.18);
        var dist = Math.hypot(hx, hy);
        var fac = Math.max(0.4, 1.15 - 0.5 * dist);
        pr[k] = 255;
        pg[k] = clamp(90 * fac + 40, 60, 220);
        pb[k] = clamp(150 * fac + 60, 90, 235);
        k++; i++;
      }
    }
    pn = k;
  }

  /* ---------------- 自动取景：按 0 度角把整棵树装进画面 ---------------- */
  function fitCamera() {
    var cp = Math.cos(PITCH), spp = Math.sin(PITCH);
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    var i, x, y, z, xz, zz, yp, zp, ff, sx, sy;
    var lim = treeN > 0 ? treeN : pn;
    for (i = 0; i < lim; i++) {
      x = px[i]; y = py[i]; z = pz[i];
      xz = x; zz = z;
      yp = y * cp - zz * spp;
      zp = y * spp + zz * cp + CAM_DIST;
      yp -= CAM_HEIGHT;
      if (zp <= 4.0) continue;
      ff = 1 / zp;
      sx = xz * ff; sy = -yp * ff;
      if (sy > 3 || sy < -3 || sx > 6 || sx < -6) continue;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    var w = Math.max(0.001, maxX - minX), h = Math.max(0.001, maxY - minY);
    var hf = (VW > VH * 1.35) ? 0.84 : 0.94;
    var k = Math.min(hf * VH / h, 0.96 * VW / w);
    camFocal = k;
    camCy = (0.5 - hf * 0.5) * VH + 0.03 * VH - k * minY;
    camCx = VW * 0.5 - k * (minX + maxX) * 0.5;
    window.__XM = { VW: VW, VH: VH, k: k, cy: camCy, cx: camCx, minX: minX, maxX: maxX, minY: minY, maxY: maxY, n: pn };
    window.__proj = function (x, y, z) {
      var cp = Math.cos(PITCH), spp = Math.sin(PITCH);
      var yp = y * cp - z * spp;
      var zp = y * spp + z * cp + CAM_DIST;
      yp -= CAM_HEIGHT;
      var ff = camFocal / zp;
      return { x: Math.round(camCx + x * ff), y: Math.round(camCy - yp * ff), zp: +zp.toFixed(2) };
    };
  }

  /* ---------------- 尺寸 ---------------- */
  function resize() {
    var cssW = cv.clientWidth || window.innerWidth;
    var cssH = cv.clientHeight || window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var targetH = cssH < 520 ? 620 : (cssW > 1100 ? 1080 : (cssW > 700 ? 860 : 700));
    BH = clamp(Math.round(targetH), 300, 1100);
    BW = Math.max(2, Math.round(BH * cssW / cssH));
    S = BH / VH;

    off.width = BW; off.height = BH;
    img = octx.createImageData(BW, BH);
    data = img.data;
    buf32 = new Uint32Array(data.buffer);

    VW = VH * cssW / cssH;

    var area = (BW * BH) / (1600 * 900);
    var count = Math.round(52000 * area * 1.5);
    count = clamp(count, 6000, 60000);
    buildPoints(count);
    fitCamera();
    buildOrnaments();
  }

  /* ---------------- 主循环 ---------------- */
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (!introStart) introStart = now;
    var time = (now - t0) / 1000;
    var raw = reduce ? 1 : clamp((now - introStart) / INTRO_MS, 0, 1);
    introP = 1 - Math.pow(1 - raw, 2.2);

    if (!reduce) {
      spin += dt * (V2 ? 0.20 : 0.27);
      if (V2) {
        camYaw = 0.14 * Math.sin(time * 0.11);
        camPitch = PITCH + 0.028 * Math.sin(time * 0.14);
        camDolly = 0.5 * Math.sin(time * 0.085);
      }
    }

    buf32.fill(0xFF000000);

    var ang = spin + camYaw;
    var ca = Math.cos(ang), sa = Math.sin(ang);
    var cp = Math.cos(camPitch), spp = Math.sin(camPitch);
    var camD = CAM_DIST + camDolly;

    var focal = camFocal * (camD / CAM_DIST);
    var cx = camCx + (VW * 0.5 - camCx) * 0.0;
    var cy = camCy;
    var i, x, y, z, xz, zz, yp, zp, f, sx, sy, size, br, R, G, B, ix, iy, o, k1, k2, ripen, extra;

    for (i = 0; i < pn; i++) {
      x = px[i]; y = py[i]; z = pz[i];
      xz = x * ca - z * sa;
      zz = x * sa + z * ca;
      yp = y * cp - zz * spp;
      zp = y * spp + zz * cp + camD;
      yp -= CAM_HEIGHT;
      if (zp <= 0.1) continue;
      if (introP < 0.999) {
        var growTop = 0.2 + introP * 12.6;
        if (y > growTop) continue;
        ripen = (y - (growTop - 1.4)) / 1.4;
        if (ripen > 0) { extra = 1 + 1.5 * ripen; }
        else extra = 1;
      } else extra = 1;

      f = focal / zp;
      sx = (cx + xz * f) * S;
      sy = (cy - yp * f) * S;
      if (sx < -10 || sy < -10 || sx > BW + 10 || sy > BH + 10) continue;

      size = 3.6 - zp * 0.13;
      if (size < 1) size = 1;
      size *= S * 1.1;

      br = 1.5 - (zp - 9.5) * 0.075;
      if (br < 0.25) br = 0.25; else if (br > 1.3) br = 1.3;
      if (V2) {
        // 前后深度衰减，让树有体积感
        br *= 0.60 + 0.40 * clamp((zz / 4.6 + 1) * 0.5, 0, 1);
      }

      var amp = (V2 ? 0.34 : 0.26) * extra;
      if ((i & 3) === 0) {
        // 四分之一的粒子带轻微呼吸闪烁，层次更活
        br *= 0.70 + 0.50 * Math.sin(time * 1.7 + i * 0.73);
        if (br < 0.06) br = 0.06;
      }
      R = pr[i] * br * amp;
      G = pg[i] * br * amp;
      B = pb[i] * br * amp;

      ix = sx | 0; iy = sy | 0;
      if (ix < 1 || iy < 1 || ix >= BW - 1 || iy >= BH - 1) continue;
      o = (iy * BW + ix) * 4;
      data[o] += R; data[o + 1] += G; data[o + 2] += B;

      if (size > 1.25) {
        k1 = size > 2.1 ? 0.55 : 0.4;
        o = ((iy - 1) * BW + ix) * 4;
        data[o] += R * k1; data[o + 1] += G * k1; data[o + 2] += B * k1;
        o = ((iy + 1) * BW + ix) * 4;
        data[o] += R * k1; data[o + 1] += G * k1; data[o + 2] += B * k1;
        o = (iy * BW + ix - 1) * 4;
        data[o] += R * k1; data[o + 1] += G * k1; data[o + 2] += B * k1;
        o = (iy * BW + ix + 1) * 4;
        data[o] += R * k1; data[o + 1] += G * k1; data[o + 2] += B * k1;
      }
      if (size > 2.1) {
        k2 = 0.22;
        o = ((iy - 1) * BW + ix - 1) * 4;
        data[o] += R * k2; data[o + 1] += G * k2; data[o + 2] += B * k2;
        o = ((iy - 1) * BW + ix + 1) * 4;
        data[o] += R * k2; data[o + 1] += G * k2; data[o + 2] += B * k2;
        o = ((iy + 1) * BW + ix - 1) * 4;
        data[o] += R * k2; data[o + 1] += G * k2; data[o + 2] += B * k2;
        o = ((iy + 1) * BW + ix + 1) * 4;
        data[o] += R * k2; data[o + 1] += G * k2; data[o + 2] += B * k2;
      }
    }

    octx.putImageData(img, 0, 0);

    var W = cv.clientWidth, H = cv.clientHeight;
    drawBG(W, H, time);

    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, BW, BH, 0, 0, W, H);
    ctx.globalAlpha = (V2 ? 0.34 : 0.18) * (0.15 + 0.85 * introP);
    if ('filter' in ctx) ctx.filter = V2 ? 'blur(9px)' : 'blur(6px)';
    ctx.drawImage(off, 0, 0, BW, BH, 0, 0, W, H);
    if ('filter' in ctx) ctx.filter = 'none';
    ctx.globalAlpha = 1;

    // 冰湖倒影（把整幅粒子图沿水平线镜像，越往下越淡）
    var hy = H * 0.845;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, hy, W, H - hy); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = V2 ? 0.26 : 0.14;
    ctx.translate(0, hy * 2);
    ctx.scale(1, -0.92);
    ctx.drawImage(off, 0, 0, BW, BH, 0, 0, W, H);
    ctx.restore();
    var mg = ctx.createLinearGradient(0, hy, 0, H);
    mg.addColorStop(0, 'rgba(5,11,20,0)');
    mg.addColorStop(0.5, 'rgba(5,11,20,0.42)');
    mg.addColorStop(1, 'rgba(3,7,13,0.86)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, hy, W, H - hy);

    drawOrnaments(ca, sa, cp, spp, camD, focal, cx, cy, H, time);
    drawSnow(dt, time, W, H);

    // 树顶星芒
    var tYp = 12.25 * cp - CAM_HEIGHT;
    var tZp = 12.25 * spp + camD;
    var tf = focal / tZp;
    if (introP > 0.82) {
      var sp2 = (introP - 0.82) / 0.18;
      drawStar(cx, cy - tYp * tf, Math.max(6, H * 0.0125) * (0.4 + 0.6 * sp2), time, sp2);
    }

    drawText(W, H);

    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }

  /* ---------------- 背景：星空 / 极光 / 远山 ---------------- */
  var aurC = document.createElement('canvas');
  var bg = { w: 0, h: 0, sky: null, ridge: null, aw: 1, ah: 1, actx: null };

  function hexA(hex, a) {
    var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')';
  }

  function buildBG(W, H) {
    bg.w = W; bg.h = H;
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#03050b');
    sky.addColorStop(0.40, '#06101f');
    sky.addColorStop(0.72, '#08182c');
    sky.addColorStop(1, '#050c16');
    bg.sky = sky;

    var horizon = H * 0.845;
    function layer(h0, amp, color, seed) {
      var p = new Path2D();
      p.moveTo(-10, H + 10);
      p.lineTo(-10, h0);
      var x = -10, s = seed;
      while (x < W + 60) {
        x += W * 0.10;
        s = (s * 9301 + 49297) % 233280;
        var r = s / 233280;
        var y = h0 - amp * (0.20 + r * 0.80) * (0.6 + 0.4 * Math.sin(x * 0.005 + seed));
        p.lineTo(x, y);
      }
      p.lineTo(W + 60, H + 10);
      p.closePath();
      return { path: p, color: color };
    }
    bg.ridge = [
      layer(horizon - H * 0.015, H * 0.075, '#061019', 7),
      layer(horizon + H * 0.012, H * 0.045, '#08161f', 53)
    ];

    var aw = Math.max(180, Math.round(W / 4)), ah = Math.max(120, Math.round(H / 4));
    aurC.width = aw; aurC.height = ah;
    bg.aw = aw; bg.ah = ah; bg.actx = aurC.getContext('2d');
  }

  function drawAurora(W, H, time) {
    var aw = bg.aw, ah = bg.ah, a = bg.actx;
    a.clearRect(0, 0, aw, ah);
    a.globalCompositeOperation = 'lighter';
    var bands = V2
      ? [[0.15, '#ff7ac8', 0.50], [0.25, '#a78bfa', 0.52], [0.33, '#5eead4', 0.30]]
      : [[0.17, '#ff9ad5', 0.40], [0.27, '#9d8bff', 0.36]];
    for (var i = 0; i < bands.length; i++) {
      var b = bands[i], base = ah * b[0];
      var amp = ah * (0.05 + 0.028 * Math.sin(time * 0.3 + i * 1.3));
      var g = a.createLinearGradient(0, base - ah * 0.17, 0, base + ah * 0.11);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.42, hexA(b[1], b[2] * 0.55));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      a.strokeStyle = g;
      a.lineWidth = ah * 0.17;
      a.lineCap = 'round';
      a.beginPath();
      for (var x = -10; x <= aw + 10; x += 5) {
        var y = base + Math.sin(x * 0.048 + time * (0.32 + i * 0.13) + i * 1.7) * amp
                     + Math.sin(x * 0.016 - time * 0.21 + i) * amp * 0.85;
        if (x <= -6) a.moveTo(x, y); else a.lineTo(x, y);
      }
      a.stroke();
      a.strokeStyle = hexA(b[1], Math.min(0.8, b[2] * 0.75));
      a.lineWidth = ah * 0.030;
      a.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (V2 ? 0.85 : 0.55) * (0.25 + 0.75 * introP);
    ctx.drawImage(aurC, 0, 0, aw, ah, -W * 0.03, H * 0.01, W * 1.06, H * 0.44);
    ctx.globalAlpha = 1;
  }

  function drawBG(W, H, time) {
    if (bg.w !== W || bg.h !== H) buildBG(W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = bg.sky;
    ctx.fillRect(0, 0, W, H);
    drawAurora(W, H, time);
    ctx.globalAlpha = 1;
    for (var i = 0; i < bg.ridge.length; i++) {
      ctx.fillStyle = bg.ridge[i].color;
      ctx.fill(bg.ridge[i].path);
    }
    var gy = H * 0.845;
    var rg = ctx.createRadialGradient(W * 0.5, gy, 0, W * 0.5, gy, W * 0.46);
    rg.addColorStop(0, V2 ? 'rgba(60,190,215,0.10)' : 'rgba(90,150,230,0.075)');
    rg.addColorStop(0.5, 'rgba(40,110,180,0.03)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, gy, W * 0.46, H * 0.085, 0, 0, TAU);
    ctx.fill();
  }

  /* ---------------- 彩球（v2 专用） ---------------- */
  var orn = [];
  function buildOrnaments() {
    orn.length = 0;
    if (!V2) return;
    var n = 46, colors = ['#ff5f9e', '#ffb3d9', '#ffd166', '#ff8fb1', '#c084fc', '#ffffff', '#ffd6e8'];
    for (var i = 0; i < n; i++) {
      var h = Math.pow(0.06 + Math.random() * 0.88, 1.25);
      var rr = Math.pow(1 - h, 1.1) * 3.05;
      var br = Math.max(0, Math.sin((h * 5.8 + 0.15) * TAU));
      rr *= 1 + 0.30 * br;
      orn.push({
        h: h,
        y: TREE_HEIGHT * h + 0.2,
        a: Math.random() * TAU,
        rad: rr * (0.55 + Math.random() * 0.5),
        c: colors[(Math.random() * colors.length) | 0],
        s: 0.55 + Math.random() * 0.75
      });
    }
  }

  function drawOrnaments(ca, sa, cp, spp, camD, focal, cx, cy, H, time) {
    if (!orn.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < orn.length; i++) {
      var o = orn[i];
      var ang = o.a + spin;
      var x = Math.cos(ang) * o.rad, z = Math.sin(ang) * o.rad;
      var xz = x * ca - z * sa, zz = x * sa + z * ca;
      var yp = o.y * cp - zz * spp - CAM_HEIGHT;
      var zp = o.y * spp + zz * cp + camD;
      if (zp <= 1.2) continue;
      var ff = focal / zp;
      var sx2 = cx + xz * ff, sy2 = cy - yp * ff;
      if (sx2 < -30 || sx2 > VW + 30 || sy2 < -30 || sy2 > VH + 30) continue;
      var front = 0.55 + 0.45 * (zz / (o.rad + 0.001));
      var r = Math.max(2.2, H * 0.0085 * o.s * (ff / focal * CAM_DIST / 13) * 1.6);
      var tw = 0.72 + 0.28 * Math.sin(time * 2.2 + i * 1.7);
      var g = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, r * 3.4);
      g.addColorStop(0, o.c);
      g.addColorStop(0.28, hexA(o.c, 0.55 * front * tw));
      g.addColorStop(1, hexA(o.c, 0));
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(sx2, sy2, r * 3.4, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.75 * front * tw).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(sx2, sy2, r * 0.55, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  /* ---------------- 树顶星芒 ---------------- */
  function drawStar(x, y, r, time, alpha) {
    var pulse = 1 + 0.06 * Math.sin(time * 1.6);
    r *= pulse;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : clamp(alpha, 0, 1);
    ctx.globalCompositeOperation = 'lighter';
    var g = ctx.createRadialGradient(x, y, 0, x, y, r * 5.5);
    g.addColorStop(0, 'rgba(210,240,255,0.55)');
    g.addColorStop(0.18, 'rgba(150,215,255,0.22)');
    g.addColorStop(1, 'rgba(90,160,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 5.5, 0, TAU); ctx.fill();

    // 4 + 4 芒的四角星（细长三角）
    ctx.fillStyle = 'rgba(238,250,255,0.95)';
    var k, a, len, hw;
    for (k = 0; k < 8; k++) {
      a = k * Math.PI / 4;
      if (k % 2 === 0) { len = r * 2.5; hw = r * 0.17; }
      else { len = r * 0.95; hw = r * 0.10; }
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.lineTo(x + Math.cos(a + Math.PI / 2) * hw, y + Math.sin(a + Math.PI / 2) * hw);
      ctx.lineTo(x + Math.cos(a - Math.PI / 2) * hw, y + Math.sin(a - Math.PI / 2) * hw);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, r * 0.26, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---------------- 前景雪花 ---------------- */
  var flakes = [];
  function resetFlake(f, W, H) {
    f.x = Math.random() * W;
    f.y = rnd(-90, -10);
    f.r = rnd(9, 17) * (W < 520 ? 0.65 : 1);
    f.v = rnd(30, 48);
    f.spin = Math.random() * TAU;
  }
  function drawSnow(dt, time, W, H) {
    if (!flakes.length) {
      for (var i = 0; i < 9; i++) { var f = {}; resetFlake(f, W, H); f.y = Math.random() * H; flakes.push(f); }
    }
    ctx.globalCompositeOperation = 'lighter';
    for (var j = 0; j < flakes.length; j++) {
      var s = flakes[j];
      s.y += s.v * dt;
      s.x += Math.sin(time * 0.4 + s.spin) * 6 * dt;
      if (s.y > H + 60) resetFlake(s, W, H);
      var fade = clamp((H + 60 - s.y) / 120, 0, 1);
      var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 1.5);
      g.addColorStop(0, 'rgba(255,255,255,' + (0.42 * fade).toFixed(3) + ')');
      g.addColorStop(0.45, 'rgba(215,235,255,' + (0.12 * fade).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(200,225,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 1.5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * fade).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.16, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------------- 文字 ---------------- */
  function drawText(W, H) {
    var appear = clamp((introP - 0.45) / 0.55, 0, 1);
    if (appear <= 0.001) return;
    var small = W < 560;

    // 左下角签名（细衬线斜体，比手写体克制）
    var fs = Math.max(15, Math.min(W * 0.036, 34));
    ctx.save();
    ctx.globalAlpha = appear * 0.8;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'italic 300 ' + fs + 'px Georgia, "Times New Roman", "Songti SC", serif';
    ctx.shadowColor = 'rgba(255,170,205,0.5)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(255,252,250,0.92)';
    ctx.fillText('a cong zhizuo', Math.round(W * (small ? 0.075 : 0.055)), Math.round(H * (small ? 0.80 : 0.62)));
    ctx.restore();

    // 底部祝福：思源宋 Light + 大字距 + 香槟→玫瑰渐变
    var txt = '圣诞快乐呀冬冬';
    var fam = (greetReady ? 'XmasSerif, ' : '') + '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
    var big = clamp(H * (small ? 0.070 : 0.075), small ? 26 : 34, small ? 56 : 72);
    var track = big * 0.30;
    var maxW = W * (small ? 0.84 : 0.72);
    var widths = [], sum = 0, i;
    ctx.font = '300 ' + big + 'px ' + fam;
    for (i = 0; i < txt.length; i++) { widths[i] = ctx.measureText(txt[i]).width; sum += widths[i]; }
    var total = sum + track * (txt.length - 1);
    if (total > maxW) {
      var k = maxW / total;
      big *= k; track *= k;
      ctx.font = '300 ' + big + 'px ' + fam;
      sum = 0;
      for (i = 0; i < txt.length; i++) { widths[i] = ctx.measureText(txt[i]).width; sum += widths[i]; }
      total = sum + track * (txt.length - 1);
    }
    var ty = Math.round(H - clamp(H * (small ? 0.135 : 0.115), 82, 156));
    ctx.save();
    ctx.globalAlpha = appear;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '300 ' + big + 'px ' + fam;
    var pg = ctx.createLinearGradient(0, ty - big * 1.0, 0, ty + big * 0.34);
    pg.addColorStop(0, '#fffaf6');
    pg.addColorStop(0.46, '#ffe2cb');
    pg.addColorStop(1, '#ffb7d6');
    ctx.shadowColor = 'rgba(255,168,206,0.55)';
    ctx.shadowBlur = Math.round(big * 0.55);
    ctx.fillStyle = pg;
    var x = W * 0.5 - total / 2;
    for (i = 0; i < txt.length; i++) { ctx.fillText(txt[i], x, ty); x += widths[i] + track; }
    // 顶部一线高光，做出“压印”质感
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = appear * 0.42;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    x = W * 0.5 - total / 2;
    for (i = 0; i < txt.length; i++) { ctx.fillText(txt[i], x, ty - big * 0.012); x += widths[i] + track; }

    // 拉丁副行：M E R R Y  C H R I S T M A S
    var ls = Math.max(small ? 9 : 11, big * 0.235);
    var ltr = ls * 1.55;
    ctx.font = '300 ' + ls + 'px ' + fam;
    var cap = 'MERRY CHRISTMAS';
    var cw = [], csum = 0;
    for (i = 0; i < cap.length; i++) { cw[i] = ctx.measureText(cap[i]).width; csum += cw[i]; }
    var ctot = csum + ltr * (cap.length - 1);
    if (ctot > W * 0.86) { var ck = W * 0.86 / ctot; ls *= ck; ltr *= ck; ctx.font = '300 ' + ls + 'px ' + fam; }
    ctx.globalAlpha = appear * 0.7;
    ctx.fillStyle = '#f8e9df';
    ctx.shadowColor = 'rgba(255,175,210,0.4)';
    ctx.shadowBlur = Math.round(ls * 1.1);
    x = W * 0.5 - ctot / 2;
    for (i = 0; i < cap.length; i++) { ctx.fillText(cap[i], x, ty + big * 0.92); x += cw[i] + ltr; }
    ctx.restore();
  }

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt); rt = setTimeout(function () { flakes.length = 0; resize(); }, 140);
  }, { passive: true });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { flakes.length = 0; resize(); }, 240);
  }, { passive: true });

  resize();
  requestAnimationFrame(frame);
})();
