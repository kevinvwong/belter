let ctx, master, music, reverb, noiseBuf;
function initAudio() {
  if (ctx) { ctx.resume(); return; }
  ctx = new (window.AudioContext||window.webkitAudioContext)({ latencyHint:"interactive" });
  master = ctx.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 5;
  music = ctx.createGain(); music.connect(master); master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const n = noiseBuf.getChannelData(0); for (let i=0;i<n.length;i++) n[i] = Math.random()*2-1;
  const len = ctx.sampleRate*1.8|0, ir = ctx.createBuffer(2,len,ctx.sampleRate);
  for (let c=0;c<2;c++) { const d = ir.getChannelData(c); for (let i=0;i<len;i++) d[i] = (Math.random()*2-1)*(1-i/len)**3; }
  reverb = ctx.createConvolver(); reverb.buffer = ir;
  const wet = ctx.createGain(); wet.gain.value = .22; reverb.connect(wet); wet.connect(music);
  ctx.resume();
}
const hz = m => 440*2**((m-69)/12);
function tone(out,t,m,d,{type="triangle",vol=.2,cut=3000,att=.01,rel=.12,detune=0,vib=0,send=0}) {
  const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = type; o.frequency.value = hz(m); o.detune.value = detune; f.type = "lowpass"; f.frequency.value = cut;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+att); g.gain.setTargetAtTime(vol*.65,t+att,.15);
  g.gain.setTargetAtTime(0,t+Math.max(att,d),rel/3);
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(vib,t+.35); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t+d+rel+.1); }
  o.connect(f); f.connect(g); g.connect(out.dry); if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(out.wet); }
  o.start(t); o.stop(t+d+rel+.1);
}
function hit(out,t,kind,vol=1) {
  if (kind==="kick") { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140,t); o.frequency.exponentialRampToValueAtTime(42,t+.12); g.gain.setValueAtTime(.75*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.3); o.connect(g); g.connect(out.dry); o.start(t); o.stop(t+.32); return; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf;
  const [type,freq,len,v] = { hat:["highpass",8000,.05,.16], open:["highpass",7000,.2,.14], snare:["bandpass",1900,.17,.5], bell:["bandpass",9500,.09,.4], brush:["bandpass",3600,.14,.2] }[kind];
  f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(v*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+len);
  s.connect(f); f.connect(g); g.connect(out.dry); s.start(t,Math.random()*.5); s.stop(t+len+.02);
}
function chordOf(name) { const m = /^([A-G])(#|b)?(m)?$/.exec(name); const r = (SEMI[m[1].toLowerCase()]+(m[2]==="#"?1:m[2]==="b"?-1:0)+12)%12; const root = 48+r; return { root, tones:[root,root+(m[3]?3:4),root+7].map(n=>n<55?n+12:n) }; }

// One bar of backing, as [beat, function(time, out)]
function barEvents(style,ch,ch2,bar,last) {
  const e = [], at = (b,f) => e.push([b,f]), c = b => b>=bar/2 && ch2 ? ch2 : ch;
  const spread = (b,d,o) => at(b,(t,out,s)=>c(b).tones.forEach(n=>tone(out,t,n,d*s,o)));
  const bass = (b,up,d,o={}) => at(b,(t,out,s)=>tone(out,t,c(b).root-12+up,d*s,{type:"sawtooth",vol:.26,cut:520,rel:.08,...o}));
  if (last) { spread(0,3,{type:"triangle",vol:.12,send:.6}); bass(0,0,3); at(0,(t,o)=>hit(o,t,"kick")); return e; }
  if (style==="disco") {
    for (let b=0;b<4;b++) { at(b,(t,o)=>hit(o,t,"kick",.9)); at(b+.5,(t,o)=>hit(o,t,"open")); at(b,(t,o)=>hit(o,t,"hat",.6)); bass(b,0,.35); bass(b+.5,12,.3); if (b%2) at(b,(t,o)=>hit(o,t,"snare",.8)); }
    [.5,1.25,2.5,3.25].forEach(b=>spread(b,.18,{type:"sawtooth",vol:.055,cut:2600,rel:.05,send:.3}));
    spread(0,3.8,{type:"sawtooth",vol:.022,cut:1100,att:.2,rel:.3,send:.5});
  } else if (style==="ballad") {
    at(0,(t,o)=>hit(o,t,"kick",.8)); at(2.5,(t,o)=>hit(o,t,"kick",.5)); at(2,(t,o)=>hit(o,t,"snare",.55)); for (let b=0;b<4;b+=.5) at(b,(t,o)=>hit(o,t,"hat",b%1?.35:.6));
    bass(0,0,1.8,{type:"triangle",cut:700,vol:.34}); bass(2,0,1.4,{type:"triangle",cut:700,vol:.3});
    for (let i=0;i<8;i++) at(i*.5,(t,o,s)=>tone(o,t,c(i*.5).tones[[0,1,2,1][i%4]]+(i%4===3?12:0),.6*s,{type:"triangle",vol:.1,cut:2200,rel:.4,send:.5}));
    spread(0,3.8,{type:"sawtooth",vol:.024,cut:900,att:.4,rel:.5,send:.6});
  } else if (style==="waltz") {
    bass(0,0,.8,{vol:.32}); [1,2].forEach(b=>{ spread(b,.28,{type:"square",vol:.05,cut:1700,rel:.06,send:.4}); at(b,(t,o)=>hit(o,t,"brush",.8)); }); at(0,(t,o)=>hit(o,t,"kick",.6));
    spread(0,2.7,{type:"sawtooth",vol:.018,cut:1300,att:.15,rel:.3,send:.8});
  } else if (style==="sleigh") {
    for (let b=0;b<4;b++) { at(b,(t,o)=>hit(o,t,"bell",.9)); at(b+.5,(t,o)=>hit(o,t,"bell",.4)); }
    bass(0,0,.8); bass(2,7,.8); [1,3].forEach(b=>{ spread(b,.3,{type:"square",vol:.05,cut:1900,rel:.06,send:.3}); at(b,(t,o)=>hit(o,t,"snare",.35)); }); at(0,(t,o)=>hit(o,t,"kick",.7)); at(2,(t,o)=>hit(o,t,"kick",.6));
  } else {
    spread(0,3.9,{type:"sawtooth",vol:.03,cut:1500,att:.08,rel:.2,send:.4}); bass(0,0,1.8,{type:"triangle",vol:.34}); bass(2,ch2?0:7,1.6,{type:"triangle",vol:.3});
    [0,1.5,2,3,3.5].forEach((b,i)=>at(b,(t,o,s)=>tone(o,t,c(b).tones[i%3]+12,.4*s,{type:"triangle",vol:.09,cut:3000,rel:.3,send:.5}))); at(0,(t,o)=>hit(o,t,"kick",.55)); [1,3].forEach(b=>at(b,(t,o)=>hit(o,t,"brush",.7)));
  }
  return e;
}

// Start a song. `from` is seconds into it. Returns a clock and a stop().
function playSong(song, { from=0, guide=.5, lead=.3 }={}) {
  const dry = ctx.createGain(), wet = ctx.createGain(); dry.connect(music); wet.connect(reverb);
  const out = { dry, wet }, t0 = ctx.currentTime + lead - from, ev = []; let src, timer, i = 0;
  if (song.audio) {
    src = ctx.createBufferSource(); src.buffer = song.audio; src.connect(dry); src.start(t0+from, from);
  } else {
    const s = song.spb, chords = song.chordList, all = [...chords.slice(0,INTRO), ...chords, null];
    all.forEach((c,b) => { const [a,a2] = (c||chords.at(-1)).split("/").map(chordOf);
      for (const [beat,f] of barEvents(song.style,a,a2,song.bar,!c)) ev.push([(b*song.bar+beat)*s, t=>f(t,out,s)]); });
    if (guide>0) for (const l of song.lines) for (const n of l.notes) ev.push([n.t, t=>tone(out,t,n.midi+(song.id==="jingle"?12:0),n.d*.92,{type:"square",vol:.13*guide,cut:1500,att:.02,vib:12,send:.35})]);
    ev.sort((a,b)=>a[0]-b[0]); while (i<ev.length && ev[i][0]<from-.01) i++;
    const pump = () => { while (i<ev.length && t0+ev[i][0] < ctx.currentTime+1.3) { ev[i][1](Math.max(ctx.currentTime,t0+ev[i][0])); i++; } };
    pump(); timer = setInterval(pump,200);
  }
  return { now:()=>ctx.currentTime-t0-(ctx.outputLatency||0),
    stop() { clearInterval(timer); dry.gain.setTargetAtTime(0,ctx.currentTime,.05); wet.gain.setTargetAtTime(0,ctx.currentTime,.05); setTimeout(()=>{ try{src?.stop()}catch{} dry.disconnect(); wet.disconnect(); },400); } };
}

// Pitch: normalised difference function (YIN) on a 2:1 downsample
const ds = new Float32Array(1024), diff = new Float32Array(400);
function detectPitch(buf, rate) {
  let sum = 0; for (let i=0;i<1024;i++) { ds[i] = (buf[2*i]+buf[2*i+1])/2; sum += ds[i]*ds[i]; }
  const level = Math.sqrt(sum/1024); if (level<.006) return { level, midi:null };
  const r = rate/2, lo = Math.floor(r/1100), hi = Math.min(399,Math.ceil(r/70)), win = 1024-hi; let run = 0, best = -1;
  for (let k=1;k<=hi;k++) { let d = 0; for (let i=0;i<win;i++) { const x = ds[i]-ds[i+k]; d += x*x; } run += d; diff[k] = run ? d*k/run : 1; }
  for (let k=Math.max(2,lo);k<hi;k++) if (diff[k]<.16) { while (k+1<hi && diff[k+1]<diff[k]) k++; best = k; break; }
  if (best<0) return { level, midi:null };
  const a = diff[best-1], b = diff[best], c = diff[best+1]??b, den = a+c-2*b, shift = den ? (a-c)/(2*den) : 0;
  return { level, midi:69+12*Math.log2(r/(best+shift)/440) };
}
