(() => {
  const canvas = document.getElementById("networkCanvas");
  const wrapper = document.getElementById("networkBackdrop");
  if (!canvas || !wrapper) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Editorial palette (ink + eucalyptus green on paper)
  const COLOR_INK = "26, 29, 26";
  const COLOR_ACCENT = "46, 90, 68";

  // Approximate lat/lon (degrees) of global network hubs (incl. Japan/Okayama)
  const NODES = [
    { lat: 34.7, lon: 133.9, primary: true },  // Okayama
    { lat: 35.7, lon: 139.7, primary: true },  // Tokyo
    { lat: 1.3, lon: 103.8 },                  // Singapore
    { lat: -33.9, lon: 151.2 },                // Sydney
    { lat: 37.8, lon: -122.4, primary: true }, // San Francisco
    { lat: 40.7, lon: -74.0 },                 // New York
    { lat: 51.5, lon: -0.1, primary: true },   // London
    { lat: 50.1, lon: 8.7 },                   // Frankfurt
    { lat: 59.3, lon: 18.1 },                  // Stockholm
    { lat: 25.2, lon: 55.3 },                  // Dubai
    { lat: 19.1, lon: 72.9 },                  // Mumbai
    { lat: 37.6, lon: 127.0 },                 // Seoul
    { lat: -23.5, lon: -46.6 },                // Sao Paulo
    { lat: 49.3, lon: -123.1 },                // Vancouver
  ];

  // Logical links between hubs (including multipath-like redundant routes)
  const LINKS = [
    [0, 1], [1, 4], [1, 13], [1, 2], [0, 11],
    [11, 1], [11, 2], [2, 3], [2, 10], [10, 9],
    [9, 7], [7, 6], [6, 8], [6, 5], [7, 5],
    [5, 4], [5, 12], [4, 13], [4, 3], [8, 7],
    [0, 2], [6, 12],
  ];

  const DEG = Math.PI / 180;
  const AXIAL_TILT = 21 * DEG;

  function latLonToVec(latDeg, lonDeg) {
    const lat = latDeg * DEG;
    const lon = lonDeg * DEG;
    return {
      x: Math.cos(lat) * Math.cos(lon),
      y: Math.sin(lat),
      z: Math.cos(lat) * Math.sin(lon),
    };
  }

  const nodeVecs = NODES.map((n) => ({
    ...n,
    v: latLonToVec(n.lat, n.lon),
  }));

  // Spherical linear interpolation (slerp) for great-circle arcs
  function slerp(a, b, t, lift = 0) {
    const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
    const omega = Math.acos(dot);
    let x, y, z;
    if (omega < 0.0001) {
      x = a.x;
      y = a.y;
      z = a.z;
    } else {
      const sinO = Math.sin(omega);
      const s0 = Math.sin((1 - t) * omega) / sinO;
      const s1 = Math.sin(t * omega) / sinO;
      x = s0 * a.x + s1 * b.x;
      y = s0 * a.y + s1 * b.y;
      z = s0 * a.z + s1 * b.z;
    }
    const altitude = 1 + Math.sin(t * Math.PI) * lift;
    return { x: x * altitude, y: y * altitude, z: z * altitude };
  }

  // Precompute arc sample points for crisp, fast rendering
  const arcs = LINKS.map(([fromIdx, toIdx], i) => {
    const a = nodeVecs[fromIdx].v;
    const b = nodeVecs[toIdx].v;
    const lift = 0.06 + (i % 3) * 0.03;
    const steps = 28;
    const points = [];
    for (let s = 0; s <= steps; s++) {
      points.push(slerp(a, b, s / steps, lift));
    }
    return { fromIdx, toIdx, lift, points };
  });

  // Active packets traversing links
  const packets = [];
  const ripples = [];

  function spawnPacket(initialOffset = null) {
    const arcIdx = Math.floor(Math.random() * arcs.length);
    const reverse = Math.random() < 0.5;
    packets.push({
      arcIdx,
      reverse,
      t: initialOffset !== null ? initialOffset : 0,
      speed: 0.22 + Math.random() * 0.2,
    });
  }

  for (let i = 0; i < 11; i++) {
    spawnPacket(Math.random());
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cx = 0;
  let cy = 0;
  let radius = 240;

  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  function resize() {
    const rect = wrapper.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isMobile = width < 820;
    if (isMobile) {
      radius = Math.min(width * 0.52, 230);
      cx = width * 0.78;
      cy = 240;
    } else {
      radius = Math.min(width * 0.27, 310);
      cx = width * 0.74;
      cy = Math.min(height * 0.44, 340);
    }
  }

  function rotatePoint(p, yaw, pitch, roll) {
    // Rotate around Y (Earth spin)
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const x1 = p.x * cosY - p.z * sinY;
    const y1 = p.y;
    const z1 = p.x * sinY + p.z * cosY;

    // Rotate around X (latitude tilt)
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const x2 = x1;
    const y2 = y1 * cosX - z1 * sinX;
    const z2 = y1 * sinX + z1 * cosX;

    // Rotate around Z (axial tilt)
    const cosZ = Math.cos(roll);
    const sinZ = Math.sin(roll);
    const x3 = x2 * cosZ - y2 * sinZ;
    const y3 = x2 * sinZ + y2 * cosZ;
    const z3 = z2;

    return {
      sx: cx + x3 * radius,
      sy: cy - y3 * radius,
      z: z3,
    };
  }

  function drawGraticule(yaw, pitch, roll) {
    // Outer silhouette circle
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${COLOR_INK}, 0.13)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Subtle outer orbital guide ring (technical diagram aesthetic)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.07, 0, Math.PI * 2);
    ctx.setLineDash([2, 6]);
    ctx.strokeStyle = `rgba(${COLOR_ACCENT}, 0.14)`;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();

    // Parallels (latitude lines)
    const latitudes = [-60, -30, 0, 30, 60];
    latitudes.forEach((latDeg) => {
      const isEquator = latDeg === 0;
      const steps = 72;
      let prev = null;

      for (let i = 0; i <= steps; i++) {
        const lonDeg = (i / steps) * 360 - 180;
        const proj = rotatePoint(latLonToVec(latDeg, lonDeg), yaw, pitch, roll);
        if (prev) {
          const front = proj.z > 0 && prev.z > 0;
          ctx.beginPath();
          ctx.moveTo(prev.sx, prev.sy);
          ctx.lineTo(proj.sx, proj.sy);
          const alpha = front
            ? (isEquator ? 0.13 : 0.085)
            : (isEquator ? 0.04 : 0.025);
          ctx.strokeStyle = `rgba(${COLOR_INK}, ${alpha})`;
          ctx.lineWidth = isEquator && front ? 0.95 : 0.7;
          ctx.stroke();
        }
        prev = proj;
      }
    });

    // Meridians (longitude lines)
    for (let lonDeg = 0; lonDeg < 180; lonDeg += 30) {
      const steps = 72;
      let prev = null;

      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const latRad = Math.asin(Math.sin(angle));
        const lonShift = Math.cos(angle) >= 0 ? lonDeg : lonDeg + 180;
        const vec = {
          x: Math.cos(latRad) * Math.cos(lonShift * DEG),
          y: Math.sin(latRad),
          z: Math.cos(latRad) * Math.sin(lonShift * DEG),
        };
        const proj = rotatePoint(vec, yaw, pitch, roll);
        if (prev) {
          const front = proj.z > 0 && prev.z > 0;
          ctx.beginPath();
          ctx.moveTo(prev.sx, prev.sy);
          ctx.lineTo(proj.sx, proj.sy);
          ctx.strokeStyle = `rgba(${COLOR_INK}, ${front ? 0.08 : 0.025})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
        prev = proj;
      }
    }
  }

  function drawArcs(yaw, pitch, roll) {
    arcs.forEach((arc) => {
      let prev = null;
      for (let i = 0; i < arc.points.length; i++) {
        const proj = rotatePoint(arc.points[i], yaw, pitch, roll);
        if (prev && (proj.z > -0.15 || prev.z > -0.15)) {
          const depth = Math.max(0, Math.min(1, (proj.z + 0.15) / 1.15));
          ctx.beginPath();
          ctx.moveTo(prev.sx, prev.sy);
          ctx.lineTo(proj.sx, proj.sy);
          ctx.strokeStyle = `rgba(${COLOR_ACCENT}, ${0.06 + depth * 0.2})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
        prev = proj;
      }
    });
  }

  function drawNodes(yaw, pitch, roll) {
    nodeVecs.forEach((node) => {
      const proj = rotatePoint(node.v, yaw, pitch, roll);
      if (proj.z < -0.1) return;

      const depth = Math.max(0, Math.min(1, (proj.z + 0.1) / 1.1));
      const r = node.primary ? 2.6 : 1.8;

      if (node.primary) {
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, r + 3.2, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${COLOR_ACCENT}, ${depth * 0.35})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, r, 0, Math.PI * 2);
      ctx.fillStyle = node.primary
        ? `rgba(${COLOR_ACCENT}, ${0.25 + depth * 0.65})`
        : `rgba(${COLOR_INK}, ${0.15 + depth * 0.45})`;
      ctx.fill();
    });
  }

  function drawPacketsAndRipples(dt, yaw, pitch, roll, animate) {
    // Update & render packets
    for (let i = 0; i < packets.length; i++) {
      const p = packets[i];
      if (animate) {
        p.t += p.speed * dt;
      }

      if (p.t >= 1) {
        const arc = arcs[p.arcIdx];
        const destIdx = p.reverse ? arc.fromIdx : arc.toIdx;
        ripples.push({
          nodeIdx: destIdx,
          age: 0,
          duration: 0.95,
        });
        // Re-route packet to another link
        p.arcIdx = Math.floor(Math.random() * arcs.length);
        p.reverse = Math.random() < 0.5;
        p.t = 0;
        p.speed = 0.22 + Math.random() * 0.2;
      }

      const arc = arcs[p.arcIdx];
      const a = nodeVecs[arc.fromIdx].v;
      const b = nodeVecs[arc.toIdx].v;
      const progress = p.reverse ? 1 - p.t : p.t;

      // Subtle trailing tail
      const trailSteps = 5;
      for (let s = trailSteps; s >= 1; s--) {
        const trailT = p.t - s * 0.022;
        if (trailT < 0) continue;
        const tp = p.reverse ? 1 - trailT : trailT;
        const pt = rotatePoint(slerp(a, b, tp, arc.lift), yaw, pitch, roll);
        if (pt.z < -0.05) continue;
        const depth = Math.max(0, Math.min(1, (pt.z + 0.05) / 1.05));
        const fade = (1 - s / (trailSteps + 1)) * depth;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 1.35, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COLOR_ACCENT}, ${fade * 0.45})`;
        ctx.fill();
      }

      // Packet head
      const head = rotatePoint(slerp(a, b, progress, arc.lift), yaw, pitch, roll);
      if (head.z > -0.05) {
        const depth = Math.max(0, Math.min(1, (head.z + 0.05) / 1.05));
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COLOR_ACCENT}, ${0.3 + depth * 0.7})`;
        ctx.fill();
      }
    }

    // Update & render arrival ripples (ACK rings)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      if (animate) {
        r.age += dt;
      }
      if (r.age >= r.duration) {
        ripples.splice(i, 1);
        continue;
      }
      const k = r.age / r.duration;
      const proj = rotatePoint(nodeVecs[r.nodeIdx].v, yaw, pitch, roll);
      if (proj.z < 0) continue;
      const depth = Math.max(0, Math.min(1, proj.z));
      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, 3 + k * 14, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${COLOR_ACCENT}, ${(1 - k) * depth * 0.5})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Smooth fade as user scrolls past the hero
  function updateScrollOpacity() {
    const fadeStart = 60;
    const fadeEnd = 560;
    const progress = Math.min(Math.max((window.scrollY - fadeStart) / (fadeEnd - fadeStart), 0), 1);
    wrapper.style.opacity = String(1 - progress * 0.88);
  }

  let yaw = -2.2; // Start centered roughly around Asia-Pacific / Japan
  let lastTime = performance.now();
  let rafId = null;

  function render(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const animate = !reducedMotion.matches;
    if (animate) {
      yaw += dt * 0.11;
      smoothPointerX += (pointerX - smoothPointerX) * 0.05;
      smoothPointerY += (pointerY - smoothPointerY) * 0.05;
    }

    const pitch = 0.34 + smoothPointerY * 0.06;
    const roll = AXIAL_TILT + smoothPointerX * 0.04;

    ctx.clearRect(0, 0, width, height);
    drawGraticule(yaw, pitch, roll);
    drawArcs(yaw, pitch, roll);
    drawNodes(yaw, pitch, roll);
    drawPacketsAndRipples(dt, yaw, pitch, roll, animate);

    if (animate) {
      rafId = requestAnimationFrame(render);
    }
  }

  window.addEventListener("resize", () => {
    resize();
    if (reducedMotion.matches) {
      render(performance.now());
    }
  });

  window.addEventListener("scroll", updateScrollOpacity, { passive: true });

  window.addEventListener("pointermove", (e) => {
    if (width === 0 || height === 0) return;
    pointerX = (e.clientX / width - 0.5) * 2;
    pointerY = (e.clientY / height - 0.5) * 2;
  }, { passive: true });

  reducedMotion.addEventListener("change", () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTime = performance.now();
    render(lastTime);
  });

  resize();
  updateScrollOpacity();
  render(lastTime);
})();
