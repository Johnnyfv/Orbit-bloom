(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const canvas = $('#field');
  const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
  const TAU = Math.PI * 2;
  const coarsePointer = matchMedia('(pointer: coarse)').matches;
  const isMobileLayout = () => coarsePointer && (innerWidth <= 760 || innerHeight <= 500);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  const palettes = {
    prism:  { label: 'Prism',  h0: 184, spread: 210, sat: 91, light: 73, bg: [4, 5, 10] },
    aurora: { label: 'Aurora', h0: 148, spread: 105, sat: 87, light: 70, bg: [2, 9, 10] },
    plasma: { label: 'Plasma', h0: 278, spread: 124, sat: 92, light: 71, bg: [7, 4, 13] },
    ember:  { label: 'Ember',  h0: 6, spread: 76, sat: 96, light: 66, bg: [11, 4, 3] },
    solar:  { label: 'Solar',  h0: 35, spread: 48, sat: 94, light: 70, bg: [8, 6, 2] },
    ice:    { label: 'Ice',    h0: 193, spread: 38, sat: 82, light: 78, bg: [2, 6, 11] },
  };

  const engines = {
    petals: {
      label: 'Petal Orbits', short: 'PETALS', icon: '✺',
      copy: 'Closed orbital petals that repeatedly return to the origin — closest to the first reference.',
      labels: { strands:'Petal count', samples:'Curve fidelity', nStart:'Core opening', nStep:'Layer spread', trace:'Petal length', exponent:'Length bias', denominator:'Petal softness', thetaScale:'Petal width', innerScale:'Edge ripple', frequency:'Ripple count', twist:'Petal skew', symmetry:'Echo layers' }
    },
    coils: {
      label: 'Coil Sun', short: 'COILS', icon: '☼',
      copy: 'Radial corkscrews built from chained loops — a literal spring-wheel interpretation of the second reference.',
      labels: { strands:'Radial arms', samples:'Curve fidelity', nStart:'Core radius', nStep:'Arm spacing', trace:'Arm reach', exponent:'Reach curve', denominator:'Coil scale', thetaScale:'Coil size', innerScale:'Coil tightness', frequency:'Turns / arm', twist:'Arm curl', symmetry:'Echo shells' }
    },
    weave: {
      label: 'Atomic Weave', short: 'WEAVE', icon: '⚛',
      copy: 'Hypotrochoid lace with a deliberate central void and interlocking star lobes.',
      labels: { strands:'Lace bands', samples:'Curve fidelity', nStart:'Inner void', nStep:'Band spacing', trace:'Path length', exponent:'Lobe tension', denominator:'Outer scale', thetaScale:'Loop reach', innerScale:'Micro weave', frequency:'Lobe count', twist:'Band phase', symmetry:'Weave order' }
    },
    rings: {
      label: 'Ripple Crown', short: 'RINGS', icon: '◎',
      copy: 'Concentric interference waves and radial filaments — no center-burst geometry at all.',
      labels: { strands:'Ring count', samples:'Curve fidelity', nStart:'Inner radius', nStep:'Ring spacing', trace:'Crown size', exponent:'Ring spacing', denominator:'Wave damping', thetaScale:'Wave height', innerScale:'Fine ripple', frequency:'Wave lobes', twist:'Spiral drift', symmetry:'Spokes' }
    },
    knot: {
      label: 'Gravity Knot', short: 'KNOT', icon: '∞',
      copy: 'A true 3D torus-knot ribbon with braided parallel strands and a rotating hollow center.',
      labels: { strands:'Ribbon bands', samples:'Curve fidelity', nStart:'Knot opening', nStep:'Ribbon spread', trace:'Knot turns', exponent:'Tube weight', denominator:'Major radius', thetaScale:'Tube radius', innerScale:'Braiding', frequency:'Knot order', twist:'Ribbon phase', symmetry:'Winding P' }
    },
    field: {
      label: 'Raw Field', short: 'FIELD', icon: '◌',
      copy: 'The original spherical interpretation of F(n,t), preserved as its own family instead of forcing every preset through it.',
      labels: { strands:'Strands', samples:'Curve fidelity', nStart:'n start', nStep:'n spacing', trace:'Trace length', exponent:'Radius exponent', denominator:'Denominator', thetaScale:'Latitude warp', innerScale:'Inner scale', frequency:'Carrier freq', twist:'Azimuth twist', symmetry:'Symmetry' }
    }
  };

  const presets = [
    { name:'Petal Bloom', emoji:'✺', engine:'petals', palette:'prism', values:{ strands:52, samples:560, nStart:16, nStep:5.5, trace:1.02, exponent:1.45, denominator:1040, thetaScale:1.16, innerScale:.085, frequency:23, twist:.074, symmetry:2, lineWidth:.85, glow:7, opacity:.48, hueDrift:18, coreGlow:.38, trail:.025, speed:.25, orbitSpeed:.018, rotX:.18, rotY:-.10, rotZ:0, zoom:.96, perspective:3.0, pulse:.03 } },
    { name:'Coil Sun', emoji:'☼', engine:'coils', palette:'aurora', values:{ strands:72, samples:520, nStart:11, nStep:4.1, trace:1.3, exponent:1.28, denominator:920, thetaScale:.92, innerScale:.16, frequency:82, twist:.085, symmetry:1, lineWidth:.72, glow:6, opacity:.42, hueDrift:10, coreGlow:.18, trail:.02, speed:.34, orbitSpeed:.014, rotX:.48, rotY:-.18, rotZ:.03, zoom:.93, perspective:3.2, pulse:.04 } },
    { name:'Atomic Weave', emoji:'⚛', engine:'weave', palette:'plasma', values:{ strands:46, samples:700, nStart:34, nStep:6.8, trace:1.2, exponent:1.58, denominator:1180, thetaScale:1.24, innerScale:.055, frequency:104, twist:.105, symmetry:6, lineWidth:.68, glow:8, opacity:.34, hueDrift:24, coreGlow:.05, trail:.035, speed:.20, orbitSpeed:.028, rotX:.34, rotY:.18, rotZ:-.11, zoom:.9, perspective:3.55, pulse:.03 } },
    { name:'Ripple Crown', emoji:'◎', engine:'rings', palette:'ice', values:{ strands:58, samples:620, nStart:24, nStep:3.4, trace:.92, exponent:1.36, denominator:1320, thetaScale:.72, innerScale:.11, frequency:71, twist:.05, symmetry:5, lineWidth:.62, glow:5, opacity:.38, hueDrift:8, coreGlow:0, trail:.015, speed:.18, orbitSpeed:.012, rotX:.56, rotY:-.08, rotZ:.0, zoom:.94, perspective:3.9, pulse:.02 } },
    { name:'Gravity Knot', emoji:'∞', engine:'knot', palette:'ember', values:{ strands:54, samples:760, nStart:28, nStep:4.6, trace:1.08, exponent:1.7, denominator:1000, thetaScale:1.18, innerScale:.13, frequency:89, twist:.16, symmetry:3, lineWidth:.86, glow:9, opacity:.42, hueDrift:14, coreGlow:.02, trail:.04, speed:.24, orbitSpeed:.055, rotX:.66, rotY:.28, rotZ:.16, zoom:.9, perspective:3.15, pulse:.04 } },
    { name:'Raw Field', emoji:'◌', engine:'field', palette:'solar', values:{ strands:28, samples:600, nStart:18, nStep:6.2, trace:.86, exponent:1.5, denominator:1000, thetaScale:1.15, innerScale:.1, frequency:83.3333, twist:.1, symmetry:1, lineWidth:.7, glow:6, opacity:.34, hueDrift:10, coreGlow:.22, trail:.02, speed:.27, orbitSpeed:.02, rotX:.22, rotY:-.12, rotZ:0, zoom:.9, perspective:2.9, pulse:.03 } }
  ];

  const state = {
    ...presets[0].values,
    palette: presets[0].palette,
    engine: presets[0].engine,
    playing: true,
    stars: true,
    depthFade: true,
    phase: 0,
    activePreset: 0,
    dragX: 0,
    dragY: 0,
  };

  let w = 1, h = 1, dpr = 1;
  let last = performance.now();
  let fpsClock = last, fpsFrames = 0;
  let toastTimer = null;
  let stars = [];
  const pointers = new Map();
  let pinch = null;
  let lastTap = 0;
  let sheetDrag = null;
  let hasTrails = false;
  let qualityScale = coarsePointer ? .92 : 1;
  let avgFps = 60;
  let lastPointCount = 0;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    const vv = window.visualViewport;
    dpr = Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.45 : 2);
    w = Math.max(1, Math.round(vv && isMobileLayout() ? vv.width : innerWidth));
    h = Math.max(1, Math.round(vv && isMobileLayout() ? vv.height : innerHeight));
    document.documentElement.style.setProperty('--app-height', `${h}px`);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
    hasTrails = false;
  }

  function buildStars() {
    const count = Math.round((w * h) / (coarsePointer ? 19000 : 13000));
    stars = Array.from({ length: count }, () => ({ x:Math.random()*w, y:Math.random()*h, r:rand(.2,.9), a:rand(.04,.23), tw:rand(.4,1.5), p:rand(0,TAU) }));
  }

  function background(time) {
    const pal = palettes[state.palette];
    const [r,g,b] = pal.bg;
    if (!hasTrails || state.trail < .005) {
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0,0,w,h);
      hasTrails = true;
    } else {
      const erase = clamp(1 - state.trail, .055, 1);
      ctx.fillStyle = `rgba(${r},${g},${b},${erase})`;
      ctx.fillRect(0,0,w,h);
    }

    const hue = (pal.h0 + time * state.hueDrift * .05) % 360;
    const grd = ctx.createRadialGradient(w*.48,h*.46,0,w*.48,h*.46,Math.max(w,h)*.78);
    grd.addColorStop(0, `hsla(${hue},80%,25%,.06)`);
    grd.addColorStop(.5, `hsla(${(hue+72)%360},70%,14%,.025)`);
    grd.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0,0,w,h);

    if (state.stars) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const s of stars) {
        const a = s.a * (.72 + .28*Math.sin(time*s.tw+s.p));
        ctx.fillStyle = `rgba(205,225,255,${a})`;
        ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  function rotate3D(x,y,z,ax,ay,az) {
    let c=Math.cos(ax), s=Math.sin(ax);
    let y1=y*c-z*s, z1=y*s+z*c; y=y1; z=z1;
    c=Math.cos(ay); s=Math.sin(ay);
    let x1=x*c+z*s; z1=-x*s+z*c; x=x1; z=z1;
    c=Math.cos(az); s=Math.sin(az);
    x1=x*c-y*s; y1=x*s+y*c;
    return [x1,y1,z];
  }

  function sceneMetrics() {
    const panelAllowance = innerWidth > 760 && !$('#controlPanel').classList.contains('collapsed') ? 250 : 0;
    const usableW = Math.max(240, w - panelAllowance);
    const short = Math.min(usableW, h);
    return {
      cx: usableW*.5 + (w-usableW)*.08,
      cy: h*(isMobileLayout() ? .455 : .48),
      scale: Math.max(76, short*.41)*state.zoom,
    };
  }

  function cameraProject(x,y,z,scene,time,tiltScale=1) {
    const auto = time * state.orbitSpeed;
    const ax = (state.rotX + state.dragY) * tiltScale;
    const ay = (state.rotY + state.dragX + auto) * tiltScale;
    const az = state.rotZ + auto*.32;
    const [rx,ry,rz] = rotate3D(x,y,z,ax,ay,az);
    const zz = rz / Math.max(1, scene.scale);
    const p = state.perspective;
    const denom = p - zz*.66;
    const k = Math.abs(denom) < .08 ? 8 : p/denom;
    return [scene.cx + rx*k, scene.cy + ry*k, k, zz];
  }

  function strokeSetup(hue, alpha, width=state.lineWidth, glow=state.glow) {
    const pal = palettes[state.palette];
    ctx.strokeStyle = `hsla(${hue},${pal.sat}%,${pal.light}%,${alpha})`;
    ctx.lineWidth = width;
    ctx.shadowBlur = glow;
    ctx.shadowColor = `hsla(${hue},100%,72%,${Math.min(.7,alpha*1.35)})`;
  }

  function fidelity(min=90,max=230) {
    const q = clamp(state.samples/1100,0,1);
    return Math.round(lerp(min,max,q) * qualityScale);
  }

  function renderPetals(time, scene) {
    const pal = palettes[state.palette];
    const petalCount = clamp(Math.round(6 + state.strands/3.5), 8, 28);
    const layers = clamp(Math.round(state.symmetry), 1, 4);
    const samples = fidelity(90,190);
    const baseLen = scene.scale * (.72 + .20*state.trace) * (1 + .035*(state.exponent-1.5));
    const widthBase = scene.scale * (.10 + .075*state.thetaScale) * clamp(1100/state.denominator,.72,1.25);
    const core = scene.scale * (.018 + state.nStart/140*.09);
    let points = 0;

    ctx.save(); ctx.globalCompositeOperation='screen'; ctx.lineCap='round'; ctx.lineJoin='round';
    for (let layer=0; layer<layers; layer++) {
      const layerT = layers===1 ? 0 : layer/(layers-1);
      const layerScale = 1 - layerT*.24;
      const layerPhase = layer*.21 + state.phase*.12;
      for (let p=0; p<petalCount; p++) {
        const a = p*TAU/petalCount + state.phase*.025 + layer*.035;
        const hue = (pal.h0 + pal.spread*(p/petalCount) + layer*28 + time*state.hueDrift*.07)%360;
        strokeSetup(hue, state.opacity*(.76+.18*Math.sin(p*1.7+layer)), state.lineWidth*(1-layerT*.18), state.glow);
        ctx.beginPath();
        for (let i=0; i<=samples; i++) {
          const u = i/samples*TAU;
          const f = Math.pow(.5-.5*Math.cos(u), clamp(state.exponent*.74,.7,1.8));
          const ripple = Math.sin(u*clamp(state.frequency/9,1.5,15) + p*.33 + state.phase*1.4) * scene.scale * state.innerScale*.09 * Math.sin(u);
          const forward = core + baseLen*layerScale*f;
          const side = widthBase*layerScale*Math.sin(u) + ripple;
          const skew = state.twist*scene.scale*.42*Math.sin(u*2 + p*.17);
          const lx = forward + skew;
          const ly = side;
          const x = lx*Math.cos(a) - ly*Math.sin(a);
          const y = lx*Math.sin(a) + ly*Math.cos(a);
          const z = side*.2*Math.sin(a*2 + layerPhase) + state.pulse*scene.scale*.12*Math.sin(u*3+state.phase);
          const [sx,sy] = cameraProject(x,y,z,scene,time,.48);
          if (i===0) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
          points++;
        }
        ctx.stroke();
      }
    }
    ctx.restore();
    return points;
  }

  function renderCoils(time, scene) {
    const pal = palettes[state.palette];
    const arms = clamp(Math.round(7 + state.strands/4.7), 9, 25);
    const shells = clamp(Math.round(state.symmetry),1,3);
    const turns = clamp(Math.round(4 + state.frequency/8.2), 6, 22);
    const samples = fidelity(105,220);
    const inner = scene.scale*(.07 + state.nStart/140*.16);
    const reach = scene.scale*(.58 + state.trace*.24);
    const coilR = scene.scale*(.022 + state.thetaScale*.035 + state.innerScale*.06)*clamp(1050/state.denominator,.72,1.22);
    let points=0;

    ctx.save(); ctx.globalCompositeOperation='screen'; ctx.lineCap='round'; ctx.lineJoin='round';
    for (let shell=0; shell<shells; shell++) {
      const shellScale = 1 - shell*.08;
      for (let arm=0; arm<arms; arm++) {
        const aa = arm*TAU/arms + shell*.045 + state.phase*.018;
        const hue=(pal.h0+pal.spread*(arm/arms)+shell*24+time*state.hueDrift*.06)%360;
        strokeSetup(hue,state.opacity*(.74-shell*.11),state.lineWidth*(1-shell*.1),state.glow*.9);
        ctx.beginPath();
        for (let i=0;i<=samples;i++) {
          const q=i/samples;
          const curvedQ=Math.pow(q,clamp(state.exponent*.72,.72,1.7));
          const curl=(q-.25)*state.twist*8.5;
          const angle=aa+curl;
          const r=(inner+reach*curvedQ)*shellScale;
          const spin=TAU*turns*q + arm*.31 + shell*.88 + state.phase*1.1;
          const rr=coilR*(.74+.3*q);
          const bx=r*Math.cos(angle), by=r*Math.sin(angle);
          const nx=-Math.sin(angle), ny=Math.cos(angle);
          const x=bx + nx*rr*Math.cos(spin);
          const y=by + ny*rr*Math.cos(spin);
          const z=rr*1.35*Math.sin(spin) + state.pulse*scene.scale*.08*Math.sin(q*TAU*2+state.phase);
          const [sx,sy]=cameraProject(x,y,z,scene,time,.72);
          if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
          points++;
        }
        ctx.stroke();
      }
    }
    ctx.restore();
    return points;
  }

  function renderWeave(time, scene) {
    const pal=palettes[state.palette];
    const bands=clamp(Math.round(4+state.strands/5.8),5,16);
    const order=clamp(Math.round(4+state.frequency/18),5,11);
    const samples=fidelity(160,320);
    const R=scene.scale*(.68 + state.trace*.06)*clamp(1180/state.denominator,.8,1.15);
    const r=R/order;
    const d=r*(1.15 + state.thetaScale*.72 + (state.exponent-1.4)*.24);
    const hole=scene.scale*(state.nStart/140*.11);
    let points=0;

    ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';ctx.lineJoin='round';
    for(let b=0;b<bands;b++){
      const band=(b-(bands-1)/2)/Math.max(1,bands-1);
      const phaseOffset=b*TAU/bands*state.twist*4.4;
      const hue=(pal.h0+pal.spread*(b/Math.max(1,bands-1))+time*state.hueDrift*.07)%360;
      strokeSetup(hue,state.opacity*(.62+.28*(1-Math.abs(band))),state.lineWidth*(.78+.35*(1-Math.abs(band))),state.glow*.85);
      ctx.beginPath();
      for(let i=0;i<=samples;i++){
        const t=i/samples*TAU;
        const k=(R-r)/r;
        let x=(R-r)*Math.cos(t)+d*Math.cos(k*t+phaseOffset);
        let y=(R-r)*Math.sin(t)-d*Math.sin(k*t+phaseOffset);
        const mag=Math.hypot(x,y)||1;
        x += x/mag*hole*.28;
        y += y/mag*hole*.28;
        const micro=scene.scale*state.innerScale*.06*Math.sin(order*t*2+phaseOffset+state.phase);
        x += Math.cos(t+Math.PI/2)*micro;
        y += Math.sin(t+Math.PI/2)*micro;
        const z=scene.scale*(.035+.02*state.thetaScale)*Math.sin(order*t+phaseOffset+state.phase*.8) + band*scene.scale*.035;
        const [sx,sy]=cameraProject(x*.86,y*.86,z,scene,time,.64);
        if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
        points++;
      }
      ctx.stroke();
    }
    ctx.restore();
    return points;
  }

  function renderRings(time, scene) {
    const pal=palettes[state.palette];
    const rings=clamp(Math.round(7+state.strands/4.8),8,24);
    const samples=fidelity(120,260);
    const lobes=clamp(Math.round(3+state.frequency/15),4,14);
    const inner=scene.scale*(.09+state.nStart/140*.24);
    const outer=scene.scale*(.62+.16*state.trace);
    let points=0;

    ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';ctx.lineJoin='round';
    for(let rix=0;rix<rings;rix++){
      const u=rix/Math.max(1,rings-1);
      const distributed=Math.pow(u,clamp(state.exponent*.72,.72,1.8));
      const base=lerp(inner,outer,distributed);
      const amp=scene.scale*(.012+.026*state.thetaScale)*(0.35+.65*u)*clamp(1300/state.denominator,.72,1.2);
      const hue=(pal.h0+pal.spread*u+time*state.hueDrift*.05)%360;
      strokeSetup(hue,state.opacity*(.45+.45*u),state.lineWidth*(.72+.24*u),state.glow*.62);
      ctx.beginPath();
      for(let i=0;i<=samples;i++){
        const a=i/samples*TAU;
        const wave=amp*Math.sin(lobes*a+rix*.39+state.phase*.9)+amp*.43*Math.sin((lobes-2)*a-state.phase*.55+rix*.16);
        const fine=scene.scale*state.innerScale*.03*Math.sin((lobes*2+1)*a+rix*.5);
        const rr=base+wave+fine;
        const drift=state.twist*(u-.5)*TAU*.8;
        const x=rr*Math.cos(a+drift), y=rr*Math.sin(a+drift);
        const z=amp*.7*Math.cos(lobes*a+state.phase+rix*.21);
        const [sx,sy]=cameraProject(x,y,z,scene,time,.42);
        if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
        points++;
      }
      ctx.stroke();
    }

    const spokes=clamp(Math.round(state.symmetry*2.2),3,18);
    for(let s=0;s<spokes;s++){
      const hue=(pal.h0+pal.spread*(s/spokes)+35)%360;
      strokeSetup(hue,state.opacity*.23,state.lineWidth*.55,state.glow*.35);
      ctx.beginPath();
      const steps=Math.round(samples*.58);
      for(let i=0;i<=steps;i++){
        const q=i/steps;
        const rr=lerp(inner*.65,outer*1.02,q);
        const a=s*TAU/spokes+state.twist*2.5*q+Math.sin(q*TAU*2+state.phase)*state.innerScale*.35;
        const z=scene.scale*.025*Math.sin(q*TAU*lobes+state.phase+s);
        const [sx,sy]=cameraProject(rr*Math.cos(a),rr*Math.sin(a),z,scene,time,.42);
        if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
        points++;
      }
      ctx.stroke();
    }
    ctx.restore();
    return points;
  }

  function renderKnot(time, scene) {
    const pal=palettes[state.palette];
    const bands=clamp(Math.round(4+state.strands/7.5),5,14);
    const samples=fidelity(180,340);
    const p=clamp(Math.round(state.symmetry),2,6);
    let q=clamp(Math.round(3+state.frequency/28),3,8);
    if(q===p)q=Math.min(9,q+1);
    const major=scene.scale*(.48 + state.nStart/140*.12)*clamp(1000/state.denominator,.82,1.18);
    const tube=scene.scale*(.105+.05*state.thetaScale+.018*(state.exponent-1.4));
    let points=0;

    ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';ctx.lineJoin='round';
    for(let b=0;b<bands;b++){
      const v=(b-(bands-1)/2)/Math.max(1,bands-1);
      const ribbon=tube*(1+v*.22);
      const off=b*TAU/bands*state.twist*2.8;
      const hue=(pal.h0+pal.spread*(b/Math.max(1,bands-1))+time*state.hueDrift*.06)%360;
      strokeSetup(hue,state.opacity*(.58+.32*(1-Math.abs(v))),state.lineWidth*(.82+.28*(1-Math.abs(v))),state.glow);
      ctx.beginPath();
      for(let i=0;i<=samples;i++){
        const t=i/samples*TAU;
        const tubeAngle=q*t+off+state.phase*.12;
        const radial=major+ribbon*Math.cos(tubeAngle);
        let x=radial*Math.cos(p*t);
        let y=radial*Math.sin(p*t);
        let z=ribbon*Math.sin(tubeAngle);
        const braid=scene.scale*state.innerScale*.035*Math.sin((p+q)*t+b*1.4+state.phase);
        x += braid*Math.cos(p*t+Math.PI/2);
        y += braid*Math.sin(p*t+Math.PI/2);
        z += state.pulse*scene.scale*.06*Math.sin(t*TAU+state.phase);
        const [sx,sy]=cameraProject(x,y,z,scene,time,1);
        if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
        points++;
      }
      ctx.stroke();
    }
    ctx.restore();
    return points;
  }

  function rawFieldPoint(n,t,phase,scale,symAngle) {
    const rRaw=Math.pow(n,state.exponent)/(n+state.denominator);
    const theta=Math.sin(state.innerScale*n*Math.sin(state.frequency*t+phase))*state.thetaScale;
    const phi=state.twist*n*t+symAngle;
    const pulse=1+state.pulse*Math.sin(phase*.55+n*.021);
    const r=rRaw*scale*pulse;
    const ct=Math.cos(theta), st=Math.sin(theta);
    return [r*ct*Math.cos(phi),r*ct*Math.sin(phi),r*st];
  }

  function renderRawField(time,scene){
    const pal=palettes[state.palette];
    const strands=clamp(Math.round(state.strands*.72),8,42);
    const symmetry=clamp(Math.round(state.symmetry),1,4);
    const samples=fidelity(95,210);
    const unit=scene.scale*.25;
    let points=0;
    ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';ctx.lineJoin='round';
    for(let sym=0;sym<symmetry;sym++){
      const symAngle=sym*TAU/symmetry;
      for(let s=0;s<strands;s++){
        const u=s/Math.max(1,strands-1);
        const n=state.nStart+s*state.nStep;
        const hue=(pal.h0+pal.spread*u+sym*21+time*state.hueDrift*.06)%360;
        strokeSetup(hue,state.opacity*(.62+.26*Math.sin(s*1.4)),state.lineWidth,state.glow);
        ctx.beginPath();
        for(let i=0;i<=samples;i++){
          const q=i/samples;
          const t=(q-.5)*TAU*state.trace;
          let [x,y,z]=rawFieldPoint(n,t,state.phase+s*.003,unit,symAngle);
          const [sx,sy]=cameraProject(x,y,z,scene,time,.85);
          if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
          points++;
        }
        ctx.stroke();
      }
    }
    ctx.restore();
    return points;
  }

  function drawCoreGlow(time,scene){
    if(state.coreGlow<.01)return;
    const factor = state.engine==='rings' || state.engine==='knot' || state.engine==='weave' ? .32 : 1;
    if(factor<=.01)return;
    const pal=palettes[state.palette];
    const strength=state.coreGlow*factor;
    const radius=(7+27*strength)*(1+.05*Math.sin(state.phase));
    const g=ctx.createRadialGradient(scene.cx,scene.cy,0,scene.cx,scene.cy,radius);
    const hue=(pal.h0+time*state.hueDrift*.07)%360;
    g.addColorStop(0,`hsla(${hue},100%,98%,${.42*strength})`);
    g.addColorStop(.16,`hsla(${hue},100%,82%,${.18*strength})`);
    g.addColorStop(1,`hsla(${hue},100%,60%,0)`);
    ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.beginPath();ctx.arc(scene.cx,scene.cy,radius,0,TAU);ctx.fill();ctx.restore();
  }

  function renderScene(time){
    const scene=sceneMetrics();
    let points=0;
    if(state.engine==='petals') points=renderPetals(time,scene);
    else if(state.engine==='coils') points=renderCoils(time,scene);
    else if(state.engine==='weave') points=renderWeave(time,scene);
    else if(state.engine==='rings') points=renderRings(time,scene);
    else if(state.engine==='knot') points=renderKnot(time,scene);
    else points=renderRawField(time,scene);
    drawCoreGlow(time,scene);
    lastPointCount=points;
    $('#points').textContent=points>999?`${(points/1000).toFixed(points>9999?0:1)}k`:`${points}`;
  }

  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(state.playing)state.phase+=dt*state.speed;
    background(now/1000);
    renderScene(now/1000);
    fpsFrames++;
    if(now-fpsClock>700){
      const fps=Math.round(fpsFrames*1000/(now-fpsClock));
      avgFps=avgFps*.72+fps*.28;
      $('#fps').textContent=fps;
      if(coarsePointer){
        if(avgFps<46)qualityScale=Math.max(.58,qualityScale-.06);
        else if(avgFps>57)qualityScale=Math.min(1,qualityScale+.02);
        $('#quality').textContent=qualityScale>.97?'AUTO':`${Math.round(qualityScale*100)}%`;
      } else $('#quality').textContent='AUTO';
      fpsFrames=0;fpsClock=now;
    }
    requestAnimationFrame(frame);
  }

  function formatValue(key,v){
    if(['strands','samples','nStart','symmetry','glow','hueDrift'].includes(key))return Math.round(v);
    if(key==='frequency')return Number(v).toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
    if(key==='denominator')return Math.round(v);
    if(['opacity','trail','speed','orbitSpeed','pulse','coreGlow'].includes(key))return Number(v).toFixed(2);
    return Number(v).toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
  }

  function updateControlLabels(){
    const labels=engines[state.engine]?.labels||engines.field.labels;
    $$('input[data-key]').forEach(input=>{
      const label=labels[input.dataset.key];
      if(!label)return;
      const span=input.previousElementSibling;
      if(span && span.firstChild)span.firstChild.nodeValue=`${label} `;
    });
    if($('#engineCopy'))$('#engineCopy').textContent=engines[state.engine].copy;
    if($('#formulaMode'))$('#formulaMode').textContent=`${engines[state.engine].label.toUpperCase()} · SEEDED BY F(n,t)`;
    if($('#engineMeter'))$('#engineMeter').textContent=engines[state.engine].short;
  }

  function syncControls(){
    $$('input[data-key]').forEach(input=>{
      const key=input.dataset.key;input.value=state[key];
      const out=$(`[data-out="${key}"]`);if(out)out.value=formatValue(key,state[key]);
    });
    $('#starsToggle').checked=state.stars;
    $('#depthToggle').checked=state.depthFade;
    $$('.palette-btn').forEach(b=>b.classList.toggle('active',b.dataset.palette===state.palette));
    $$('.engine-btn').forEach(b=>b.classList.toggle('active',b.dataset.engine===state.engine));
    $$('.preset-chip').forEach((b,i)=>b.classList.toggle('active',i===state.activePreset));
    $('#playIcon').textContent=state.playing?'❚❚':'▶';
    $('#playBtn').setAttribute('aria-label',state.playing?'Pause animation':'Play animation');
    if($('#mobilePlayIcon'))$('#mobilePlayIcon').textContent=state.playing?'❚❚':'▶';
    if($('#mobilePlayLabel'))$('#mobilePlayLabel').textContent=state.playing?'Pause':'Play';
    if($('#mobilePlayBtn'))$('#mobilePlayBtn').setAttribute('aria-label',state.playing?'Pause animation':'Play animation');
    updateControlLabels();
  }

  function setupUI(){
    const presetRow=$('#presetRow');
    presets.forEach((p,i)=>{
      const b=document.createElement('button');b.className='preset-chip';b.innerHTML=`<span>${p.emoji}</span> ${p.name}`;
      b.addEventListener('click',()=>applyPreset(i));presetRow.appendChild(b);
    });

    const engineRow=$('#engineRow');
    if(engineRow){
      Object.entries(engines).forEach(([key,e])=>{
        const b=document.createElement('button');b.className='engine-btn';b.dataset.engine=key;b.innerHTML=`<span>${e.icon}</span><small>${e.label}</small>`;
        b.addEventListener('click',()=>applyEngine(key));engineRow.appendChild(b);
      });
    }

    const paletteRow=$('#paletteRow');
    Object.entries(palettes).forEach(([key,p])=>{
      const b=document.createElement('button');b.className='palette-btn';b.dataset.palette=key;b.textContent=p.label;
      b.addEventListener('click',()=>{state.palette=key;state.activePreset=-1;hasTrails=false;syncControls();updateURLSoon();});paletteRow.appendChild(b);
    });

    $$('input[data-key]').forEach(input=>input.addEventListener('input',e=>{
      const key=e.currentTarget.dataset.key;state[key]=Number(e.currentTarget.value);state.activePreset=-1;
      const out=$(`[data-out="${key}"]`);if(out)out.value=formatValue(key,state[key]);
      if(key==='trail')hasTrails=false;updateURLSoon();
    }));

    $('#starsToggle').addEventListener('change',e=>{state.stars=e.target.checked;updateURLSoon();});
    $('#depthToggle').addEventListener('change',e=>{state.depthFade=e.target.checked;updateURLSoon();});
    $('#playBtn').addEventListener('click',togglePlay);$('#randomBtn').addEventListener('click',randomize);$('#saveBtn').addEventListener('click',saveFrame);
    $('#resetBtn').addEventListener('click',()=>applyPreset(state.activePreset>=0?state.activePreset:Math.max(0,presets.findIndex(p=>p.engine===state.engine))));
    $('#copyLinkBtn').addEventListener('click',copyShareLink);
    $('#panelToggle').addEventListener('click',()=>$('#controlPanel').classList.toggle('collapsed'));
    $('#panelToggleMobile').addEventListener('click',()=>setPanelOpen(!$('#controlPanel').classList.contains('mobile-open')));
    $('#panelCloseMobile').addEventListener('click',()=>setPanelOpen(false));$('#panelBackdrop').addEventListener('click',()=>setPanelOpen(false));
    $('#mobilePanelBtn').addEventListener('click',()=>setPanelOpen(true));$('#mobileRandomBtn').addEventListener('click',randomize);$('#mobilePlayBtn').addEventListener('click',togglePlay);$('#mobileSaveBtn').addEventListener('click',saveFrame);
    bindSheetDrag();
    if(isMobileLayout())$('#controlPanel').setAttribute('aria-hidden','true');
    $$('.refs button').forEach(b=>b.addEventListener('click',()=>{$('#dialogImage').src=b.dataset.ref;$('#refDialog').showModal();}));
    $('#closeDialog').addEventListener('click',()=>$('#refDialog').close());$('#refDialog').addEventListener('click',e=>{if(e.target===$('#refDialog'))$('#refDialog').close();});
    syncControls();
  }

  function setPanelOpen(open){
    const panel=$('#controlPanel');panel.style.transform='';panel.classList.remove('sheet-dragging');panel.classList.toggle('mobile-open',open);
    $('#panelBackdrop').classList.toggle('open',open);$('#panelBackdrop').setAttribute('aria-hidden',open?'false':'true');
    panel.setAttribute('aria-hidden',open?'false':(isMobileLayout()?'true':'false'));$('#panelToggleMobile').setAttribute('aria-label',open?'Close controls':'Open controls');
  }

  function bindSheetDrag(){
    const panel=$('#controlPanel'),head=$('.panel-head',panel);
    head.addEventListener('pointerdown',e=>{if(!isMobileLayout()||!panel.classList.contains('mobile-open')||e.target.closest('button'))return;sheetDrag={id:e.pointerId,y:e.clientY,dy:0};head.setPointerCapture(e.pointerId);panel.classList.add('sheet-dragging');});
    head.addEventListener('pointermove',e=>{if(!sheetDrag||sheetDrag.id!==e.pointerId)return;sheetDrag.dy=Math.max(0,e.clientY-sheetDrag.y);panel.style.transform=`translateY(${sheetDrag.dy}px)`;$('#panelBackdrop').style.opacity=String(Math.max(0,1-sheetDrag.dy/260));});
    const finish=e=>{if(!sheetDrag||sheetDrag.id!==e.pointerId)return;const shouldClose=sheetDrag.dy>92;sheetDrag=null;panel.classList.remove('sheet-dragging');panel.style.transform='';$('#panelBackdrop').style.opacity='';if(shouldClose)setPanelOpen(false);};
    head.addEventListener('pointerup',finish);head.addEventListener('pointercancel',finish);
  }

  function applyPreset(i){
    const p=presets[i];if(!p)return;
    Object.assign(state,p.values,{palette:p.palette,engine:p.engine,activePreset:i});state.dragX=state.dragY=0;hasTrails=false;syncControls();
    toast(`${p.emoji} ${p.name} · new geometry engine`);updateURLSoon();
  }

  function applyEngine(key){
    const i=presets.findIndex(p=>p.engine===key);
    if(i>=0)applyPreset(i);
  }

  function randomize(){
    const choices=presets.filter(p=>p.engine!==state.engine);
    const base=choices[Math.floor(Math.random()*choices.length)]||presets[0];
    Object.assign(state,base.values);
    state.engine=base.engine;
    const paletteKeys=Object.keys(palettes);state.palette=paletteKeys[Math.floor(Math.random()*paletteKeys.length)];
    state.strands=Math.round(clamp(state.strands*rand(.82,1.18),10,100));
    state.samples=Math.round(clamp(state.samples*rand(.9,1.12),300,900)/10)*10;
    state.nStart=Math.round(clamp(state.nStart+rand(-10,18),1,130));
    state.nStep=clamp(state.nStep*rand(.82,1.22),1,14);
    state.trace=clamp(state.trace*rand(.82,1.22),.2,2.2);
    state.thetaScale=clamp(state.thetaScale*rand(.82,1.22),.15,2.7);
    state.innerScale=clamp(state.innerScale*rand(.8,1.25),.02,.36);
    state.frequency=clamp(state.frequency*rand(.82,1.2),8,155);
    state.twist=clamp(state.twist*rand(.8,1.25),.012,.32);
    if(state.engine!=='knot')state.symmetry=Math.max(1,Math.round(clamp(state.symmetry+rand(-1.4,1.6),1,8)));
    state.rotX=clamp(state.rotX+rand(-.18,.18),-.75,.9);state.rotY=clamp(state.rotY+rand(-.18,.18),-.75,.75);state.rotZ=clamp(state.rotZ+rand(-.18,.18),-.7,.7);
    state.glow=Math.round(clamp(state.glow+rand(-2,3),3,14));state.hueDrift=Math.round(rand(4,38));state.trail=rand(.008,.07);state.activePreset=-1;state.dragX=state.dragY=0;hasTrails=false;syncControls();
    toast(`✦ ${engines[state.engine].label} — totally different geometry`);updateURLSoon();
  }

  function togglePlay(){state.playing=!state.playing;syncControls();toast(state.playing?'Animation resumed':'Field frozen');}

  async function saveFrame(){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)return;
    const filename=`orbit-bloom-${state.engine}-${Date.now()}.png`;const file=typeof File==='function'?new File([blob],filename,{type:'image/png'}):null;
    let canShareFile=false;if(file&&coarsePointer&&navigator.share){try{canShareFile=!navigator.canShare||navigator.canShare({files:[file]});}catch{}}
    if(canShareFile){try{await navigator.share({files:[file],title:'Orbit Bloom',text:`${engines[state.engine].label} generated in Orbit Bloom.`});toast('Frame opened in the Share Sheet');return;}catch(err){if(err&&err.name==='AbortError')return;}}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast(coarsePointer?'Image ready — use Share to save to Photos':'Frame saved as PNG');
  }

  function shareState(){
    const keys=['strands','samples','nStart','nStep','trace','exponent','denominator','thetaScale','innerScale','frequency','twist','symmetry','lineWidth','glow','opacity','hueDrift','coreGlow','trail','speed','orbitSpeed','rotX','rotY','rotZ','zoom','perspective','pulse'];
    const data={p:state.palette,e:state.engine};keys.forEach(k=>data[k]=+Number(state[k]).toFixed(4));
    return btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
  }

  function loadStateFromURL(){
    const token=new URLSearchParams(location.search).get('field');if(!token)return;
    try{const base=token.replace(/-/g,'+').replace(/_/g,'/');const padded=base+'='.repeat((4-base.length%4)%4);const data=JSON.parse(decodeURIComponent(escape(atob(padded))));
      if(data.p&&palettes[data.p])state.palette=data.p;if(data.e&&engines[data.e])state.engine=data.e;
      Object.entries(data).forEach(([k,v])=>{if(!['p','e'].includes(k)&&k in state&&Number.isFinite(Number(v)))state[k]=Number(v);});state.activePreset=-1;
    }catch(err){console.warn('Could not parse shared field',err);}
  }

  let urlTimer;
  function updateURLSoon(){clearTimeout(urlTimer);urlTimer=setTimeout(()=>{const u=new URL(location.href);u.searchParams.set('field',shareState());history.replaceState(null,'',u);},300);}
  async function copyShareLink(){updateURLSoon();await new Promise(r=>setTimeout(r,340));try{await navigator.clipboard.writeText(location.href);toast('Share link copied');}catch{const ta=document.createElement('textarea');ta.value=location.href;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('Share link copied');}}
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900);}

  function bindPointer(){
    const updateZoomUI=()=>{const input=$('input[data-key="zoom"]');if(input)input.value=state.zoom;const out=$('[data-out="zoom"]');if(out)out.value=formatValue('zoom',state.zoom);state.activePreset=-1;};
    const recenter=()=>{state.dragX=state.dragY=0;toast('Camera recentered');};
    const pointDistance=pts=>Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
    canvas.addEventListener('pointerdown',e=>{const p={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,started:performance.now(),moved:false,type:e.pointerType};pointers.set(e.pointerId,p);try{canvas.setPointerCapture(e.pointerId);}catch{}if(pointers.size===1)canvas.classList.add('dragging');if(pointers.size===2){const pts=[...pointers.values()];pinch={distance:Math.max(1,pointDistance(pts)),zoom:state.zoom};canvas.classList.remove('dragging');}});
    canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.startX,p.y-p.startY)>7)p.moved=true;if(pointers.size>=2&&pinch){const pts=[...pointers.values()].slice(0,2),dist=Math.max(1,pointDistance(pts));state.zoom=clamp(pinch.zoom*(dist/pinch.distance),.35,2.3);updateZoomUI();return;}if(pointers.size===1){state.dragX+=dx*(coarsePointer?.0068:.0055);state.dragY=clamp(state.dragY+dy*(coarsePointer?.0068:.0055),-1.35,1.35);}});
    const end=e=>{const p=pointers.get(e.pointerId);if(!p)return;const wasSolo=pointers.size===1,isTap=wasSolo&&!p.moved&&performance.now()-p.started<320;pointers.delete(e.pointerId);if(isTap&&p.type==='touch'){const now=performance.now();if(now-lastTap<330){recenter();lastTap=0;}else lastTap=now;}if(pointers.size<2)pinch=null;if(pointers.size===1){const remaining=[...pointers.values()][0];remaining.x=remaining.startX=remaining.x;remaining.y=remaining.startY=remaining.y;canvas.classList.add('dragging');}else if(pointers.size===0)canvas.classList.remove('dragging');updateURLSoon();};
    canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-e.deltaY*.001),.35,2.3);updateZoomUI();updateURLSoon();},{passive:false});canvas.addEventListener('dblclick',recenter);
  }

  function bindKeys(){addEventListener('keydown',e=>{if(e.target.matches('input, textarea, select, button'))return;if(e.code==='Space'){e.preventDefault();togglePlay();}else if(e.key.toLowerCase()==='r')randomize();else if(e.key.toLowerCase()==='s')saveFrame();else if(e.key.toLowerCase()==='h')document.body.classList.toggle('ui-hidden');else if(/^[1-6]$/.test(e.key))applyPreset(Number(e.key)-1);});}

  loadStateFromURL();setupUI();bindPointer();bindKeys();resize();
  addEventListener('resize',resize,{passive:true});addEventListener('orientationchange',()=>setTimeout(resize,120),{passive:true});if(window.visualViewport)window.visualViewport.addEventListener('resize',resize,{passive:true});
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true});
  if(standalone)document.documentElement.classList.add('standalone');
  const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(isIOS&&!standalone&&!sessionStorage.getItem('orbit-install-tip')){sessionStorage.setItem('orbit-install-tip','1');setTimeout(()=>toast('Tip: Share → Add to Home Screen for full-screen mode'),2600);}
  requestAnimationFrame(frame);
})();
