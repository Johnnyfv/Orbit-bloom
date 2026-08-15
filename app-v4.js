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
    journey: false,
    journeyHold: 34,
    journeyTransition: 10,
    touchPhysics: true,
    touchStrength: .82,
    touchOpen: 0,
    spectral: true,
    spectralStrength: .86,
    singularity: false,
    singularityStrength: .84,
    horizon: .13,
    singularityX: 0,
    singularityY: 0,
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
  let activeScene = null;
  let renderMorphScale = 1;
  let renderMorphSpin = 0;
  let frameProjectIndex = 0;
  let spectralSamples = [];
  let prevProjected = [];
  let shockwave = null;
  let journeyClock = 0;
  const journey = { target:null, started:0, nextAt:Infinity };
  const touchField = { active:false, x:0, y:0, energy:0, downAt:0, vx:0, vy:0 };
  const inertialSpin = { x:0, y:0 };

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
    const openScale = 1 + state.touchOpen * .28;
    x *= renderMorphScale * openScale;
    y *= renderMorphScale * openScale;
    z *= renderMorphScale * (1 + state.touchOpen * .13);
    if (renderMorphSpin) {
      const c=Math.cos(renderMorphSpin), s=Math.sin(renderMorphSpin);
      const nx=x*c-y*s, ny=x*s+y*c; x=nx; y=ny;
    }

    const auto = time * state.orbitSpeed;
    const ax = (state.rotX + state.dragY) * tiltScale;
    const ay = (state.rotY + state.dragX + auto) * tiltScale;
    const az = state.rotZ + auto*.32;
    const [rx,ry,rz] = rotate3D(x,y,z,ax,ay,az);
    const zz = rz / Math.max(1, scene.scale);
    const p = state.perspective;
    const denom = p - zz*.66;
    const k = Math.abs(denom) < .08 ? 8 : p/denom;
    let sx = scene.cx + rx*k;
    let sy = scene.cy + ry*k;

    // Screen-space gravitational lensing around the movable singularity.
    if (state.singularity && state.singularityStrength > .001) {
      const [gx,gy,horizon] = singularityPoint(scene);
      let dx=sx-gx, dy=sy-gy;
      const d=Math.max(.001,Math.hypot(dx,dy));
      const lens=clamp(state.singularityStrength*(horizon*horizon)/(d*d+horizon*horizon*.22),0,1.85);
      const capture=clamp((horizon*2.35-d)/(horizon*1.8),0,1);
      const a=Math.atan2(dy,dx) + lens*.50 + capture*state.singularityStrength*.52;
      let rr=d*(1+lens*.07);
      if(d<horizon*.94) rr=lerp(d,horizon*.94,capture*.86);
      rr += Math.sin(time*2.1 + d*.05)*capture*horizon*.025;
      sx=gx+Math.cos(a)*rr;
      sy=gy+Math.sin(a)*rr;
    }

    // Direct touch field: nearby geometry is pulled and slightly swirled toward the finger.
    if (state.touchPhysics && touchField.energy > .002) {
      const dx=touchField.x-sx, dy=touchField.y-sy;
      const d=Math.hypot(dx,dy);
      const radius=scene.scale*(.30+.38*clamp(state.touchStrength,0,1.5));
      const hold=clamp((performance.now()-touchField.downAt)/720,.16,1);
      const influence=Math.exp(-(d*d)/(radius*radius))*state.touchStrength*touchField.energy*(.12+.34*hold);
      sx += dx*influence;
      sy += dy*influence;
      const velocity=clamp(Math.hypot(touchField.vx,touchField.vy)*.028,0,.2)*influence;
      if(velocity>.0001 && d>1){
        const sign=Math.sign(touchField.vx*dy-touchField.vy*dx)||1;
        const ca=Math.cos(velocity*sign), sa=Math.sin(velocity*sign);
        const px=sx-touchField.x, py=sy-touchField.y;
        sx=touchField.x+px*ca-py*sa;
        sy=touchField.y+px*sa+py*ca;
      }
    }

    // Double-tap / double-click shockwave propagates through every geometry engine.
    if (shockwave) {
      const age=time-shockwave.time;
      if(age>=0 && age<2.35){
        const dx=sx-shockwave.x, dy=sy-shockwave.y;
        const d=Math.max(1,Math.hypot(dx,dy));
        const radius=age*scene.scale*.92;
        const width=scene.scale*(.075+.035*age);
        const band=Math.exp(-Math.pow((d-radius)/Math.max(8,width),2));
        const kick=band*scene.scale*.072*shockwave.strength*(1-age/2.6);
        sx += dx/d*kick;
        sy += dy/d*kick;
      }
    }

    if (state.spectral && state.spectralStrength>.01) {
      const idx=frameProjectIndex++;
      const skip=coarsePointer ? 12 : 8;
      if(idx%skip===0 && spectralSamples.length<(coarsePointer?340:620)){
        const slot=(idx/skip)|0;
        const prev=prevProjected[slot];
        const speed=prev?Math.hypot(sx-prev[0],sy-prev[1]):0;
        spectralSamples.push({x:sx,y:sy,z:zz,speed});
        prevProjected[slot]=[sx,sy];
      }
    }
    return [sx,sy,k,zz];
  }

  function strokeSetup(hue, alpha, width=state.lineWidth, glow=state.glow) {
    const pal = palettes[state.palette];
    if(state.spectral && state.spectralStrength>.01 && activeScene){
      const energy=clamp(state.spectralStrength,0,1.5);
      const span=70+energy*105;
      const g=ctx.createLinearGradient(
        activeScene.cx-activeScene.scale*.9, activeScene.cy+activeScene.scale*.65,
        activeScene.cx+activeScene.scale*.9, activeScene.cy-activeScene.scale*.65
      );
      g.addColorStop(0,`hsla(${(hue-span+720)%360},${pal.sat}%,${pal.light-4}%,${alpha})`);
      g.addColorStop(.28,`hsla(${(hue+18+720)%360},${Math.min(100,pal.sat+4)}%,${Math.min(88,pal.light+8)}%,${alpha})`);
      g.addColorStop(.55,`hsla(${(hue+span*.52)%360},98%,82%,${alpha})`);
      g.addColorStop(.78,`hsla(${(hue+span)%360},${pal.sat}%,${pal.light}%,${alpha})`);
      g.addColorStop(1,`hsla(${(hue+span*1.62)%360},96%,76%,${alpha})`);
      ctx.strokeStyle=g;
      ctx.shadowColor=`hsla(${(hue+span*.62)%360},100%,76%,${Math.min(.72,alpha*1.45)})`;
    } else {
      ctx.strokeStyle = `hsla(${hue},${pal.sat}%,${pal.light}%,${alpha})`;
      ctx.shadowColor = `hsla(${hue},100%,72%,${Math.min(.7,alpha*1.35)})`;
    }
    ctx.lineWidth = width;
    ctx.shadowBlur = glow;
  }

  function fidelity(min=90,max=230) {
    const q = clamp(state.samples/1100,0,1);
    return Math.round(lerp(min,max,q) * qualityScale);
  }


  function singularityPoint(scene){
    return [
      scene.cx + state.singularityX*scene.scale*.68,
      scene.cy + state.singularityY*scene.scale*.68,
      Math.max(10,scene.scale*state.horizon)
    ];
  }

  function renderSpectralCaustics(time,scene){
    if(!state.spectral || state.spectralStrength<.01 || !spectralSamples.length)return;
    const pal=palettes[state.palette];
    const energy=clamp(state.spectralStrength,0,1.5);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.shadowBlur=3+energy*5;
    for(const s of spectralSamples){
      const kinetic=clamp(s.speed/14,0,1);
      const depth=clamp((s.z+1)*.5,0,1);
      const hue=(pal.h0 + pal.spread*.28 + s.z*155 + kinetic*105 + time*state.hueDrift*.11 + 720)%360;
      const a=energy*(.024 + .055*kinetic + .022*Math.abs(s.z));
      const radius=.38 + kinetic*1.35 + Math.abs(s.z)*.35;
      ctx.fillStyle=`hsla(${hue},100%,82%,${a})`;
      ctx.shadowColor=`hsla(${hue},100%,72%,${Math.min(.45,a*4)})`;
      ctx.beginPath();ctx.arc(s.x,s.y,radius,0,TAU);ctx.fill();
    }
    ctx.restore();
  }

  function drawShockwave(time,scene){
    if(!shockwave)return;
    const age=time-shockwave.time;
    if(age<0 || age>2.35)return;
    const pal=palettes[state.palette];
    const r=age*scene.scale*.92;
    const fade=Math.pow(1-age/2.35,1.7);
    const hue=(pal.h0+120+age*90)%360;
    ctx.save();ctx.globalCompositeOperation='screen';
    ctx.strokeStyle=`hsla(${hue},100%,82%,${.18*fade})`;
    ctx.lineWidth=1+2*fade;ctx.shadowBlur=18*fade;ctx.shadowColor=`hsla(${hue},100%,72%,${.45*fade})`;
    ctx.beginPath();ctx.arc(shockwave.x,shockwave.y,r,0,TAU);ctx.stroke();ctx.restore();
  }

  function drawSingularity(time,scene){
    if(!state.singularity || state.singularityStrength<.001)return;
    const [x,y,horizon]=singularityPoint(scene);
    const pal=palettes[state.palette];
    const hue=(pal.h0+time*state.hueDrift*.08)%360;
    const power=clamp(state.singularityStrength,0,1.6);

    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<3;i++){
      const rr=horizon*(1.25+i*.34);
      ctx.save();ctx.translate(x,y);ctx.rotate(time*(i%2?-.21:.16)+i*.78);ctx.scale(1,.34+i*.055);
      ctx.strokeStyle=`hsla(${(hue+i*72)%360},100%,${78+i*3}%,${(.18-i*.035)*power})`;
      ctx.lineWidth=Math.max(.7,1.35-i*.18);ctx.shadowBlur=12+8*power;ctx.shadowColor=`hsla(${(hue+i*72)%360},100%,70%,${.35*power})`;
      ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.stroke();ctx.restore();
    }
    const halo=ctx.createRadialGradient(x,y,horizon*.55,x,y,horizon*2.8);
    halo.addColorStop(0,`hsla(${(hue+165)%360},100%,86%,${.13*power})`);
    halo.addColorStop(.28,`hsla(${(hue+55)%360},100%,66%,${.08*power})`);
    halo.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=halo;ctx.beginPath();ctx.arc(x,y,horizon*2.8,0,TAU);ctx.fill();ctx.restore();

    // Opaque event horizon, followed by a razor-thin chromatic photon ring.
    ctx.save();ctx.globalCompositeOperation='source-over';
    const shadow=ctx.createRadialGradient(x-horizon*.14,y-horizon*.18,0,x,y,horizon*.82);
    shadow.addColorStop(0,'rgba(3,4,8,.98)');shadow.addColorStop(.62,'rgba(0,0,0,.995)');shadow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(x,y,horizon*.84,0,TAU);ctx.fill();ctx.restore();

    ctx.save();ctx.globalCompositeOperation='screen';ctx.lineWidth=1.15+power*.7;ctx.shadowBlur=16;ctx.shadowColor=`hsla(${(hue+95)%360},100%,74%,.7)`;
    const ring=ctx.createLinearGradient(x-horizon,y-horizon,x+horizon,y+horizon);
    ring.addColorStop(0,`hsla(${(hue-65+360)%360},100%,78%,.22)`);ring.addColorStop(.5,`hsla(${(hue+35)%360},100%,92%,.75)`);ring.addColorStop(1,`hsla(${(hue+155)%360},100%,72%,.28)`);
    ctx.strokeStyle=ring;ctx.beginPath();ctx.arc(x,y,horizon*.89,0,TAU);ctx.stroke();ctx.restore();
  }

  function withStateValues(values,fn){
    const saved={};
    Object.keys(values).forEach(k=>{saved[k]=state[k];state[k]=values[k];});
    try{return fn();}finally{Object.keys(saved).forEach(k=>state[k]=saved[k]);}
  }

  function makeJourneyTarget(excludeEngine){
    const choices=presets.filter(p=>p.engine!==excludeEngine);
    const base=choices[Math.floor(Math.random()*choices.length)]||presets[0];
    const paletteKeys=Object.keys(palettes);
    const target={...base.values,engine:base.engine,palette:paletteKeys[Math.floor(Math.random()*paletteKeys.length)]};
    target.strands=Math.round(clamp(target.strands*rand(.9,1.10),8,110));
    target.samples=Math.round(clamp(target.samples*rand(.92,1.06),260,900)/10)*10;
    target.nStart=Math.round(clamp(target.nStart+rand(-6,10),1,138));
    target.trace=clamp(target.trace*rand(.92,1.11),.18,2.3);
    target.thetaScale=clamp(target.thetaScale*rand(.9,1.12),.05,2.75);
    target.innerScale=clamp(target.innerScale*rand(.9,1.14),.015,.39);
    target.frequency=clamp(target.frequency*rand(.92,1.09),2,159);
    target.twist=clamp(target.twist*rand(.9,1.12),.006,.345);
    target.rotX=clamp(target.rotX+rand(-.16,.16),-1.2,1.2);
    target.rotY=clamp(target.rotY+rand(-.16,.16),-1.2,1.2);
    target.rotZ=clamp(target.rotZ+rand(-.20,.20),-2.7,2.7);
    target.glow=Math.round(clamp(target.glow+rand(-1,2),2,18));
    target.hueDrift=Math.round(clamp(target.hueDrift+rand(-4,15),0,70));
    target.trail=clamp(target.trail+rand(-.008,.025),0,.11);
    return target;
  }

  function scheduleJourney(delay=1.2){
    journey.target=null;journey.started=0;journey.nextAt=journeyClock+delay;
  }

  function toggleJourney(force){
    state.journey=typeof force==='boolean'?force:!state.journey;
    if(state.journey){scheduleJourney(.8);toast('∞ Journey mode — the worlds will evolve into each other');}
    else {journey.target=null;journey.nextAt=Infinity;toast('Journey mode paused');}
    syncControls();updateURLSoon();
  }

  function updateJourney(){
    if(!state.journey){journey.target=null;journey.nextAt=Infinity;return;}
    if(!journey.target && journeyClock>=journey.nextAt){
      journey.target=makeJourneyTarget(state.engine);journey.started=journeyClock;
    }
    if(journey.target && journeyClock-journey.started>=Math.max(1,state.journeyTransition)){
      Object.assign(state,journey.target,{activePreset:-1});
      journey.target=null;journey.started=0;journey.nextAt=journeyClock+Math.max(4,state.journeyHold);
      syncControls();updateURLSoon();
    }
  }

  function journeyBlend(){
    if(!journey.target)return 0;
    const t=clamp((journeyClock-journey.started)/Math.max(1,state.journeyTransition),0,1);
    return t*t*(3-2*t);
  }

  function journeyColorWash(scene,blend){
    if(!journey.target || blend<=.001)return;
    const p=palettes[journey.target.palette]||palettes.prism;
    const g=ctx.createRadialGradient(scene.cx,scene.cy,0,scene.cx,scene.cy,scene.scale*1.45);
    g.addColorStop(0,`hsla(${p.h0},90%,55%,${.035*blend})`);
    g.addColorStop(.6,`hsla(${(p.h0+p.spread*.65)%360},90%,48%,${.018*blend})`);
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore();
  }

  function emitShockwave(x,y,strength=1){
    shockwave={x,y,time:performance.now()/1000,strength};
    toast('◎ Harmonic shockwave');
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

  function renderActiveEngine(time,scene){
    let points=0;
    if(state.engine==='petals') points=renderPetals(time,scene);
    else if(state.engine==='coils') points=renderCoils(time,scene);
    else if(state.engine==='weave') points=renderWeave(time,scene);
    else if(state.engine==='rings') points=renderRings(time,scene);
    else if(state.engine==='knot') points=renderKnot(time,scene);
    else points=renderRawField(time,scene);
    drawCoreGlow(time,scene);
    return points;
  }

  function renderScene(time){
    const scene=sceneMetrics();activeScene=scene;frameProjectIndex=0;spectralSamples=[];
    let points=0;
    const blend=journeyBlend();
    if(journey.target){
      const savedQuality=qualityScale;
      if(coarsePointer)qualityScale=Math.max(.48,qualityScale*.84);

      renderMorphScale=1-.13*blend;renderMorphSpin=.46*blend;
      ctx.save();ctx.globalAlpha=Math.max(0,1-blend);points+=renderActiveEngine(time,scene);ctx.restore();

      withStateValues(journey.target,()=>{
        renderMorphScale=.74+.26*blend;renderMorphSpin=-.52*(1-blend);
        ctx.save();ctx.globalAlpha=blend;points+=renderActiveEngine(time,scene);ctx.restore();
      });
      renderMorphScale=1;renderMorphSpin=0;qualityScale=savedQuality;
      journeyColorWash(scene,blend);
      const to=engines[journey.target.engine];
      $('#engineMeter').textContent=`${engines[state.engine].short}›${to.short}`;
      if($('#formulaMode'))$('#formulaMode').textContent=`DRIFT · ${engines[state.engine].label.toUpperCase()} → ${to.label.toUpperCase()}`;
    } else {
      renderMorphScale=1;renderMorphSpin=0;points=renderActiveEngine(time,scene);
      $('#engineMeter').textContent=engines[state.engine].short;
      if($('#formulaMode'))$('#formulaMode').textContent=`${engines[state.engine].label.toUpperCase()} · SEEDED BY F(n,t)`;
    }
    renderSpectralCaustics(time,scene);
    drawShockwave(time,scene);
    drawSingularity(time,scene);
    lastPointCount=points;
    $('#points').textContent=points>999?`${(points/1000).toFixed(points>9999?0:1)}k`:`${points}`;
  }

  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(state.playing){
      state.phase+=dt*state.speed;
      journeyClock+=dt;
      state.dragX+=inertialSpin.x*dt;
      state.dragY=clamp(state.dragY+inertialSpin.y*dt,-1.35,1.35);
      const decay=Math.exp(-dt*2.15);inertialSpin.x*=decay;inertialSpin.y*=decay;
    }
    if(touchField.active)touchField.energy=lerp(touchField.energy,1,clamp(dt*7,0,1));
    else touchField.energy*=Math.exp(-dt*4.1);
    if(!pinch)state.touchOpen*=Math.exp(-dt*3.3);
    if(shockwave && now/1000-shockwave.time>2.4)shockwave=null;
    updateJourney();
    background(now/1000);
    renderScene(now/1000);
    fpsFrames++;
    if(now-fpsClock>700){
      const fps=Math.round(fpsFrames*1000/(now-fpsClock));
      avgFps=avgFps*.72+fps*.28;
      $('#fps').textContent=fps;
      if(coarsePointer){
        if(avgFps<44)qualityScale=Math.max(.5,qualityScale-.06);
        else if(avgFps>57)qualityScale=Math.min(1,qualityScale+.02);
        $('#quality').textContent=qualityScale>.97?'AUTO':`${Math.round(qualityScale*100)}%`;
      } else $('#quality').textContent='AUTO';
      fpsFrames=0;fpsClock=now;
    }
    requestAnimationFrame(frame);
  }

  function formatValue(key,v){
    if(['strands','samples','nStart','symmetry','glow','hueDrift'].includes(key))return Math.round(v);
    if(['journeyHold','journeyTransition'].includes(key))return `${Math.round(v)}s`;
    if(key==='frequency')return Number(v).toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
    if(key==='denominator')return Math.round(v);
    if(['opacity','trail','speed','orbitSpeed','pulse','coreGlow','touchStrength','spectralStrength','singularityStrength','horizon'].includes(key))return Number(v).toFixed(2);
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
    if(!journey.target){
      if($('#formulaMode'))$('#formulaMode').textContent=`${engines[state.engine].label.toUpperCase()} · SEEDED BY F(n,t)`;
      if($('#engineMeter'))$('#engineMeter').textContent=engines[state.engine].short;
    }
  }

  function syncControls(){
    $$('input[data-key]').forEach(input=>{
      const key=input.dataset.key;input.value=state[key];
      const out=$(`[data-out="${key}"]`);if(out)out.value=formatValue(key,state[key]);
    });
    $('#starsToggle').checked=state.stars;
    $('#depthToggle').checked=state.depthFade;
    if($('#journeyToggle'))$('#journeyToggle').checked=!!state.journey;
    if($('#touchToggle'))$('#touchToggle').checked=!!state.touchPhysics;
    if($('#spectralToggle'))$('#spectralToggle').checked=!!state.spectral;
    if($('#singularityToggle'))$('#singularityToggle').checked=!!state.singularity;
    $$('.palette-btn').forEach(b=>b.classList.toggle('active',b.dataset.palette===state.palette));
    $$('.engine-btn').forEach(b=>b.classList.toggle('active',b.dataset.engine===state.engine));
    $$('.preset-chip').forEach((b,i)=>b.classList.toggle('active',i===state.activePreset));
    $('#playIcon').textContent=state.playing?'❚❚':'▶';
    $('#playBtn').setAttribute('aria-label',state.playing?'Pause animation':'Play animation');
    if($('#mobilePlayIcon'))$('#mobilePlayIcon').textContent=state.playing?'❚❚':'▶';
    if($('#mobilePlayLabel'))$('#mobilePlayLabel').textContent=state.playing?'Pause':'Play';
    if($('#mobilePlayBtn'))$('#mobilePlayBtn').setAttribute('aria-label',state.playing?'Pause animation':'Play animation');
    if($('#journeyBtn'))$('#journeyBtn').classList.toggle('active',!!state.journey);
    if($('#mobileJourneyBtn'))$('#mobileJourneyBtn').classList.toggle('active',!!state.journey);
    if($('#mobileJourneyLabel'))$('#mobileJourneyLabel').textContent=state.journey?'Drifting':'Drift';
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
    $('#journeyToggle').addEventListener('change',e=>toggleJourney(e.target.checked));
    $('#touchToggle').addEventListener('change',e=>{state.touchPhysics=e.target.checked;touchField.active=false;syncControls();updateURLSoon();});
    $('#spectralToggle').addEventListener('change',e=>{state.spectral=e.target.checked;syncControls();updateURLSoon();});
    $('#singularityToggle').addEventListener('change',e=>{state.singularity=e.target.checked;syncControls();toast(state.singularity?'● Singularity online — drag the black core':'Singularity released');updateURLSoon();});
    $('#playBtn').addEventListener('click',togglePlay);$('#journeyBtn').addEventListener('click',()=>toggleJourney());$('#randomBtn').addEventListener('click',randomize);$('#saveBtn').addEventListener('click',saveFrame);
    $('#resetBtn').addEventListener('click',()=>applyPreset(state.activePreset>=0?state.activePreset:Math.max(0,presets.findIndex(p=>p.engine===state.engine))));
    $('#copyLinkBtn').addEventListener('click',copyShareLink);
    $('#panelToggle').addEventListener('click',()=>$('#controlPanel').classList.toggle('collapsed'));
    $('#panelToggleMobile').addEventListener('click',()=>setPanelOpen(!$('#controlPanel').classList.contains('mobile-open')));
    $('#panelCloseMobile').addEventListener('click',()=>setPanelOpen(false));$('#panelBackdrop').addEventListener('click',()=>setPanelOpen(false));
    $('#mobilePanelBtn').addEventListener('click',()=>setPanelOpen(true));$('#mobileJourneyBtn').addEventListener('click',()=>toggleJourney());$('#mobileRandomBtn').addEventListener('click',randomize);$('#mobilePlayBtn').addEventListener('click',togglePlay);$('#mobileSaveBtn').addEventListener('click',saveFrame);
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
    Object.assign(state,p.values,{palette:p.palette,engine:p.engine,activePreset:i});state.dragX=state.dragY=0;hasTrails=false;
    if(state.journey)scheduleJourney(1.4);
    syncControls();toast(`${p.emoji} ${p.name} · new geometry engine`);updateURLSoon();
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
    state.glow=Math.round(clamp(state.glow+rand(-2,3),3,14));state.hueDrift=Math.round(rand(4,38));state.trail=rand(.008,.07);state.activePreset=-1;state.dragX=state.dragY=0;hasTrails=false;
    if(state.journey)scheduleJourney(1.5);
    syncControls();toast(`✦ ${engines[state.engine].label} — totally different geometry`);updateURLSoon();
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
    const keys=['strands','samples','nStart','nStep','trace','exponent','denominator','thetaScale','innerScale','frequency','twist','symmetry','lineWidth','glow','opacity','hueDrift','coreGlow','trail','speed','orbitSpeed','rotX','rotY','rotZ','zoom','perspective','pulse','journeyHold','journeyTransition','touchStrength','spectralStrength','singularityStrength','horizon','singularityX','singularityY'];
    const data={p:state.palette,e:state.engine,fx:{tp:state.touchPhysics?1:0,sp:state.spectral?1:0,bh:state.singularity?1:0}};keys.forEach(k=>data[k]=+Number(state[k]).toFixed(4));
    return btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
  }

  function loadStateFromURL(){
    const token=new URLSearchParams(location.search).get('field');if(!token)return;
    try{
      const base=token.replace(/-/g,'+').replace(/_/g,'/');const padded=base+'='.repeat((4-base.length%4)%4);const data=JSON.parse(decodeURIComponent(escape(atob(padded))));
      if(data.p&&palettes[data.p])state.palette=data.p;if(data.e&&engines[data.e])state.engine=data.e;
      Object.entries(data).forEach(([k,v])=>{if(!['p','e','fx'].includes(k)&&k in state&&Number.isFinite(Number(v)))state[k]=Number(v);});
      if(data.fx){state.touchPhysics=!!data.fx.tp;state.spectral=!!data.fx.sp;state.singularity=!!data.fx.bh;}
      state.activePreset=-1;
    }catch(err){console.warn('Could not parse shared field',err);}
  }

  let urlTimer;
  function updateURLSoon(){clearTimeout(urlTimer);urlTimer=setTimeout(()=>{const u=new URL(location.href);u.searchParams.set('field',shareState());history.replaceState(null,'',u);},300);}
  async function copyShareLink(){updateURLSoon();await new Promise(r=>setTimeout(r,340));try{await navigator.clipboard.writeText(location.href);toast('Share link copied');}catch{const ta=document.createElement('textarea');ta.value=location.href;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('Share link copied');}}
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900);}

  function bindPointer(){
    const updateZoomUI=()=>{const input=$('input[data-key="zoom"]');if(input)input.value=state.zoom;const out=$('[data-out="zoom"]');if(out)out.value=formatValue('zoom',state.zoom);state.activePreset=-1;};
    const recenter=()=>{state.dragX=state.dragY=0;inertialSpin.x=inertialSpin.y=0;toast('Camera recentered');};
    const pointDistance=pts=>Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
    const classify=(x,y)=>{
      const scene=sceneMetrics();
      if(state.singularity){const [gx,gy,hr]=singularityPoint(scene);if(Math.hypot(x-gx,y-gy)<hr*1.35)return 'singularity';}
      if(state.touchPhysics && Math.hypot(x-scene.cx,y-scene.cy)<scene.scale*1.08)return 'field';
      return 'orbit';
    };

    canvas.addEventListener('pointerdown',e=>{
      const now=performance.now();
      const p={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,started:now,lastMove:now,moved:false,type:e.pointerType,vx:0,vy:0,mode:classify(e.clientX,e.clientY)};
      pointers.set(e.pointerId,p);try{canvas.setPointerCapture(e.pointerId);}catch{}
      if(pointers.size===1){
        canvas.classList.toggle('field-touch',p.mode==='field');canvas.classList.toggle('singularity-grab',p.mode==='singularity');
        if(p.mode==='field'){touchField.active=true;touchField.x=p.x;touchField.y=p.y;touchField.downAt=now;touchField.vx=touchField.vy=0;touchField.energy=Math.max(.12,touchField.energy);}
        else canvas.classList.add('dragging');
      }
      if(pointers.size===2){
        const pts=[...pointers.values()];pinch={distance:Math.max(1,pointDistance(pts)),zoom:state.zoom,open:state.touchOpen};touchField.active=false;canvas.classList.remove('dragging','field-touch','singularity-grab');
      }
    });

    canvas.addEventListener('pointermove',e=>{
      const p=pointers.get(e.pointerId);if(!p)return;
      const now=performance.now(),dtm=Math.max(1,now-p.lastMove);const dx=e.clientX-p.x,dy=e.clientY-p.y;
      p.vx=lerp(p.vx,dx/dtm,.45);p.vy=lerp(p.vy,dy/dtm,.45);p.x=e.clientX;p.y=e.clientY;p.lastMove=now;
      if(Math.hypot(p.x-p.startX,p.y-p.startY)>7)p.moved=true;
      if(pointers.size>=2&&pinch){
        const pts=[...pointers.values()].slice(0,2),dist=Math.max(1,pointDistance(pts)),ratio=dist/pinch.distance;
        state.touchOpen=clamp(pinch.open+(ratio-1)*1.08,-.24,.78);
        state.zoom=clamp(pinch.zoom*(1+(ratio-1)*.16),.35,2.3);updateZoomUI();return;
      }
      if(pointers.size===1){
        if(p.mode==='singularity'){
          const scene=sceneMetrics();state.singularityX=clamp((p.x-scene.cx)/(scene.scale*.68),-1.15,1.15);state.singularityY=clamp((p.y-scene.cy)/(scene.scale*.68),-1.15,1.15);
        } else if(p.mode==='field'){
          touchField.active=true;touchField.x=p.x;touchField.y=p.y;touchField.vx=p.vx;touchField.vy=p.vy;
        } else {
          state.dragX+=dx*(coarsePointer?.0068:.0055);state.dragY=clamp(state.dragY+dy*(coarsePointer?.0068:.0055),-1.35,1.35);
        }
      }
    });

    const end=e=>{
      const p=pointers.get(e.pointerId);if(!p)return;
      const wasSolo=pointers.size===1,isTap=wasSolo&&!p.moved&&performance.now()-p.started<320;
      pointers.delete(e.pointerId);
      if(p.mode==='field'){
        touchField.active=false;
        const speed=Math.hypot(p.vx,p.vy);
        if(speed>.22 && performance.now()-p.started<1100){
          inertialSpin.x+=clamp(p.vx*.72,-1.4,1.4);inertialSpin.y+=clamp(p.vy*.58,-1.1,1.1);
          toast('↻ Angular momentum injected');
        }
      }
      if(isTap&&p.type==='touch'){
        const now=performance.now();
        if(now-lastTap<330){emitShockwave(p.x,p.y,1);lastTap=0;}else lastTap=now;
      }
      if(pointers.size<2)pinch=null;
      if(pointers.size===1){
        const remaining=[...pointers.values()][0];remaining.x=remaining.startX=remaining.x;remaining.y=remaining.startY=remaining.y;remaining.mode=classify(remaining.x,remaining.y);
        if(remaining.mode==='field'){touchField.active=true;touchField.x=remaining.x;touchField.y=remaining.y;touchField.downAt=performance.now();canvas.classList.add('field-touch');}
        else canvas.classList.add('dragging');
      } else if(pointers.size===0){touchField.active=false;canvas.classList.remove('dragging','field-touch','singularity-grab');}
      updateURLSoon();
    };
    canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-e.deltaY*.001),.35,2.3);updateZoomUI();updateURLSoon();},{passive:false});
    canvas.addEventListener('dblclick',e=>emitShockwave(e.clientX,e.clientY,1));
    addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c'&&!e.target.matches('input, textarea, select, button'))recenter();});
  }

  function bindKeys(){addEventListener('keydown',e=>{if(e.target.matches('input, textarea, select, button'))return;if(e.code==='Space'){e.preventDefault();togglePlay();}else if(e.key.toLowerCase()==='r')randomize();else if(e.key.toLowerCase()==='d')toggleJourney();else if(e.key.toLowerCase()==='g'){state.singularity=!state.singularity;syncControls();toast(state.singularity?'● Singularity online':'Singularity released');updateURLSoon();}else if(e.key.toLowerCase()==='s')saveFrame();else if(e.key.toLowerCase()==='h')document.body.classList.toggle('ui-hidden');else if(/^[1-6]$/.test(e.key))applyPreset(Number(e.key)-1);});}

  loadStateFromURL();setupUI();bindPointer();bindKeys();resize();
  addEventListener('resize',resize,{passive:true});addEventListener('orientationchange',()=>setTimeout(resize,120),{passive:true});if(window.visualViewport)window.visualViewport.addEventListener('resize',resize,{passive:true});
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true});
  if(standalone)document.documentElement.classList.add('standalone');
  const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(isIOS&&!standalone&&!sessionStorage.getItem('orbit-install-tip')){sessionStorage.setItem('orbit-install-tip','1');setTimeout(()=>toast('Tip: Share → Add to Home Screen for full-screen mode'),2600);}
  requestAnimationFrame(frame);
})();
