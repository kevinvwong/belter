const $ = id => document.getElementById(id);
const el = (tag, props={}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const load = (k,d) => { try { return JSON.parse(localStorage.getItem("belter."+k)) ?? d; } catch { return d; } };
const save = (k,v) => { try { localStorage.setItem("belter."+k, JSON.stringify(v)); } catch {} };

const MODES = { solo:"Solo", pass:"Pass the mic", duel:"Duel" };
const LEVELS = { easy:["Easy",2.4], medium:["Medium",1.5], hard:["Hard",.8] };
const COLORS = ["#ff5a3c","#2fd0c0"];
const cfg = Object.assign({ mode:"solo", level:"easy", names:["Brush","Spoon"], phones:false, guide:.5, delay:80, song:"washing" }, load("cfg",{}));
const best = load("best",{});
const songs = SONGS.map(compile);
const tubeSongs = load("tube",[]), canTube = !window.claude;   // a claude.ai page can't show other sites' players
const tubeSong = r => { let c = null; if (r.chart) try { c = parseChart(r.chart); } catch {}
  return { id:"yt-"+r.key, own:true, yt:r.yt, rec:r, offset:r.offset||0, title:r.title||c?.title||"YouTube song", by:c?.by||"YouTube", level:"YouTube", scene:"wallpaper", lines:c?.lines||[], length:c?c.length:0, free:!c }; };
if (canTube) songs.push(...tubeSongs.map(tubeSong));
let song = songs.find(s=>s.id===cfg.song) || songs[0], preview = null, G = null;
const keep = () => save("cfg", cfg);
const show = id => { for (const s of ["home","stage","end"]) $(s).hidden = s!==id; };
const setScene = n => { if ($("scene").dataset.n!==n) { $("scene").dataset.n = n; $("scene").innerHTML = sceneSvg(n); } };
const people = () => cfg.mode==="solo" ? 1 : 2;

// ---------- Home ----------
function drawHome() {
  setScene(song.scene);
  $("title").textContent = song.title; $("by").textContent = song.by;
  $("preview").hidden = $("demo").hidden = $("forget").hidden = false; if (song.yt) $("preview").hidden = $("demo").hidden = true; else $("forget").hidden = true;
  const secs = Math.round(song.length), top = best[song.id+"/"+cfg.level];
  $("facts").textContent = song.yt ? (song.free ? "YouTube video, scored on tuning" : "YouTube video, scored note by note") : `${song.level}, ${Math.floor(secs/60)}:${String(secs%60).padStart(2,"0")}` + (top ? `. Best ${top.score.toLocaleString()} by ${top.name}` : "");
  $("rack").replaceChildren(...songs.map(s => {
    const b = el("button", { type:"button", onclick(){ stopPreview(); song = s; if (!s.own) { cfg.song = s.id; keep(); } drawHome(); [...$("rack").children][songs.indexOf(s)].focus(); } });
    b.setAttribute("aria-pressed", s===song); b.innerHTML = sceneSvg(s.scene).replaceAll('"tl"',`"tl-${s.scene}"`).replaceAll("#tl)",`#tl-${s.scene})`); b.append(el("b",{textContent:s.title})); return b; }));
}
function segment(id, options, key) {
  $(id).replaceChildren(...Object.entries(options).map(([v,t]) => el("label", {}, el("input", { type:"radio", name:id, value:v, checked:cfg[key]===v, onchange(){ cfg[key] = v; keep(); drawHome(); } }), el("span",{textContent:Array.isArray(t)?t[0]:t}))));
}
function stopPreview() { if (preview) { preview.stop(); clearTimeout(preview.timer); preview = null; } $("preview").textContent = "Preview"; }
$("preview").onclick = () => {
  if (preview) return stopPreview();
  initAudio(); const from = song.own ? song.length*.35 : song.lines[song.chorus].notes[0].t;
  preview = playSong(song, { from, guide:.8 }); preview.timer = setTimeout(stopPreview, 15000); $("preview").textContent = "Stop preview";
};
$("cast").innerHTML = `<span>${singer(0,true)}</span><span>${singer(1,true)}</span>`;

// ---------- Inputs: every player has a read() giving { level, midi } ----------
let streams = [], devices = [];
const closeMics = () => { streams.forEach(s=>s.stream.getTracks().forEach(t=>t.stop())); streams = []; };
async function openMic(deviceId) {
  const have = streams.find(s=>s.id===deviceId); if (have) return have;
  const stream = await navigator.mediaDevices.getUserMedia({ audio:{ deviceId:deviceId?{exact:deviceId}:undefined, channelCount:{ideal:2}, echoCancellation:!cfg.phones, noiseSuppression:false, autoGainControl:false } });
  const node = ctx.createMediaStreamSource(stream), s = { id:deviceId, stream, node }; streams.push(s); return s;
}
async function micInput(choice) {          // choice: "deviceId|side", side is "", "L" or "R"
  const [id,side] = choice.split("|"), s = await openMic(id), an = ctx.createAnalyser(), buf = new Float32Array(2048);
  an.fftSize = 2048;
  if (side) { const sp = ctx.createChannelSplitter(2); s.node.connect(sp); sp.connect(an, side==="L"?0:1); } else s.node.connect(an);
  return { mic:true, node:s.node, read(){ an.getFloatTimeDomainData(buf); return detectPitch(buf, ctx.sampleRate); } };
}
const touch = { y:null, midi:64, keys:false };
const touchInput = () => ({ touch:true, read:()=>({ level:touch.y!=null||touch.keys?.1:0, midi:touch.y!=null||touch.keys?touch.midi:null }) });
const robotInput = (skill,seed) => ({ robot:true, read(t){ const n = G && noteAt(t, seed); if (!n) return { level:0, midi:null };
  const wob = Math.sin(t*5+seed)*.35 + Math.sin(t*1.3+seed*9)*(1-skill)*4; return { level:.1, midi:n.midi + wob - Math.max(0,.1-(t-n.t))*14 }; } });

// ---------- Sound check ----------
let checkInputs = [], checkLoop = 0, checkRun = 0;
const NOTE = ["C","C sharp","D","D sharp","E","F","F sharp","G","G sharp","A","A sharp","B"];
async function openCheck() {
  stopPreview(); initAudio(); $("phones").checked = cfg.phones; $("guide").value = cfg.guide; $("delay").value = cfg.delay; showDelay();
  $("guide").closest("label").hidden = !!song.own;
  if (!$("check").open) $("check").showModal();
  await wireMics();
}
const showDelay = () => $("delayOut").textContent = `${cfg.delay} ms`;
async function wireMics() {
  const run = ++checkRun; closeMics(); checkInputs = []; let ok = true, msg = "Sing a note and watch your meter move.";
  $("checkMsg").textContent = "Asking for your microphone."; $("mics").replaceChildren(); $("start").disabled = true;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(),{name:"NotFoundError"});
    await openMic(""); if (run!==checkRun) return closeMics();
    devices = (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audioinput" && d.deviceId!=="default" && d.deviceId!=="communications");
  } catch (e) {
    if (run!==checkRun) return;
    ok = false; msg = e.name==="NotFoundError" ? "No microphone found. Plug one in and come back, or play by touch: hold and drag up or down to match the notes."
      : "The microphone is off for this page. If you just allowed it, press Back and then Sing again. If it stays off, open Belter in a desktop browser, or play by touch: hold and drag up or down to match the notes.";
  }
  $("checkMsg").textContent = msg;
  const opts = [];
  if (ok) { opts.push(["|","Default microphone"]); devices.forEach((d,i)=>{ const n = d.label||`Microphone ${i+1}`; opts.push([d.deviceId+"|",n],[d.deviceId+"|L",n+", left channel"],[d.deviceId+"|R",n+", right channel"]); }); }
  opts.push(["touch","Touch, mouse or keyboard"]);
  if (cfg.mode!=="solo" && !song.free) opts.push(["robot","Computer"]);
  const slots = cfg.mode==="duel" ? 2 : 1;
  const real = devices.filter(d=>d.deviceId);
  const first = !ok ? "touch" : "|", second = ok && real.length>1 ? real[1].deviceId+"|" : song.free ? "touch" : "robot";
  $("mics").replaceChildren(...Array.from({length:people()},(_,p) => {
    const name = el("input",{ id:"name"+p, value:cfg.names[p], maxLength:14, autocomplete:"off", oninput(){ cfg.names[p] = this.value.trim()||["Brush","Spoon"][p]; keep(); } });
    const box = el("div",{className:"mic p"+p}, el("label",{className:"f"},"Name",name));
    if (p<slots) {
      const sel = el("select",{ id:"src"+p, onchange:()=>pick(p,sel.value) }, ...opts.filter(o=>o[0]!=="robot"||p>0).map(([v,t])=>el("option",{value:v,textContent:t})));
      sel.value = p ? second : first;
      box.append(el("label",{className:"f"},"Sings with",sel), el("div",{className:"meter"},el("i",{id:"lv"+p})), el("div",{className:"heard",id:"hd"+p}));
      pick(p, sel.value);
    } else box.append(el("p",{textContent:song.free ? "Shares the mic. You swap every 20 seconds." : "Shares the mic. You swap after every line."}));
    return box; }));
  $("tip").textContent = cfg.mode==="duel" ? "Two mics on one adapter often arrive as its left and right channels." : "Headphones stop the music leaking into your score.";
  $("start").disabled = false; cancelAnimationFrame(checkLoop);
  (function tick(){ if (!$("check").open) return; checkInputs.forEach((c,p)=>{ if (!c||!$("lv"+p)) return; const r = c.robot||c.touch ? {level:0,midi:null} : c.read();
    $("lv"+p).style.width = Math.min(100,Math.sqrt(r.level)*180)+"%"; $("hd"+p).textContent = c.robot ? "Always in the mood" : c.touch ? "Hold and drag, or space with up and down" : r.midi==null ? (r.level>.006?"Hearing sound, no clear note":"Listening") : `Hearing ${NOTE[(Math.round(r.midi)%12+12)%12]}`; });
    checkLoop = requestAnimationFrame(tick); })();
}
async function pick(p, v) {
  checkInputs[p] = null;
  try { checkInputs[p] = v==="touch" ? touchInput() : v==="robot" ? robotInput(.72,1) : await micInput(v); }
  catch { $("hd"+p).textContent = "That microphone didn't open. Choose another."; }
}
$("phones").onchange = e => { cfg.phones = e.target.checked; keep(); wireMics(); };
$("guide").oninput = e => { cfg.guide = +e.target.value; keep(); };
$("delay").oninput = e => { cfg.delay = +e.target.value; showDelay(); keep(); };
$("cancel").onclick = () => $("check").close();
$("check").onclose = () => { if (!G) { checkRun++; closeMics(); } };
$("sing").onclick = openCheck;
$("start").onclick = () => {
  const slots = cfg.mode==="duel" ? 2 : 1;
  for (let p=0;p<slots;p++) if (!checkInputs[p]) { $("hd"+p).textContent = "Choose something to sing with first."; return; }
  const inputs = cfg.mode==="pass" ? [checkInputs[0],checkInputs[0]] : checkInputs.slice(0,slots);
  begin(inputs); $("check").close();
};
$("demo").onclick = () => { stopPreview(); initAudio(); begin([robotInput(.95,0), ...(people()>1?[robotInput(.75,1)]:[])], true); };

// ---------- Game ----------
const lineOwner = (i,p) => cfg.mode!=="pass" || i%2===p;
function noteAt(t, p) {
  for (let i=0;i<G.song.lines.length;i++) { const ns = G.song.lines[i].notes; if (t<ns[0].t) return null; if (t>ns.at(-1).t+ns.at(-1).d) continue;
    if (p!=null && !lineOwner(i,p)) return null; return ns.find(n=>t>=n.t&&t<n.t+n.d)||null; }
  return null;
}
function begin(inputs, demo=false) {
  if (song.free) return beginFree(inputs);
  const all = song.lines.flatMap(l=>l.notes), sung = all.filter(n=>n.kind!=="rap"&&n.kind!=="free");
  const ms = (sung.length?sung:all).map(n=>n.midi);
  let lo = Math.min(...ms), hi = Math.max(...ms); const pad = Math.max(2.5,(12-(hi-lo))/2); lo -= pad; hi += pad;
  const worth = n => n.kind==="free" ? 0 : n.d*(n.gold?2:1);
  const players = inputs.map((input,p) => {
    const lines = song.lines.map((l,i)=>({ mine:lineOwner(i,p), max:l.notes.reduce((a,n)=>a+worth(n),0), got:0 }));
    return { p, input, name:cfg.names[p], lines, max:lines.reduce((a,l)=>a+(l.mine?l.max:0),0)||1, count:lines.filter(l=>l.mine&&l.max).length||1, hits:new Map(), trail:[], score:0, bonus:0, open:false, y:(lo+hi)/2 };
  });
  G = { song, players, lo, hi, worth, demo, line:-1, done:-1, last:0, cueUntil:0, inputs };
  touch.y = null; touch.keys = false; touch.midi = (lo+hi)/2;
  setScene(song.scene); show("stage"); $("s1").hidden = players.length<2; $("cue").textContent = "";
  G.clock = startClock(demo);
  if (!demo) record(inputs);
  $("pause").focus({preventScroll:true}); G.raf = requestAnimationFrame(frame);
}
function startClock(demo) {
  const yt = !!song.yt; $("tube").hidden = $("tubeBar").hidden = !yt; $("stage").classList.toggle("free",!!song.free); $("nudge").hidden = !yt||song.free;
  if (!yt) return playSong(song, { guide:demo?.8:cfg.guide, lead:song.own?2:.4 });
  $("tubeMsg").textContent = "If the video doesn't start, press play on it."; nudge(0);
  return playTube(song, $("tube"), { onEnd:()=>{ if (G) finish(); }, onError:m=>{ $("tubeMsg").textContent = m; } });
}
function nudge(by) { song.offset = Math.round((song.offset+by)*10)/10; $("nudgeOut").textContent = song.offset ? `${song.offset>0?"Earlier":"Later"} by ${Math.abs(song.offset).toFixed(1)} s` : "";
  if (by) { song.rec.offset = song.offset; save("tube",tubeSongs); } }
$("early").onclick = () => nudge(.1); $("late").onclick = () => nudge(-.1);

// Free singing: no melody to compare with, so score tuning and steadiness
const TURN = 20, CLEAN = { easy:.36, medium:.26, hard:.17 };
function beginFree(inputs) {
  G = { song, free:true, lo:40, hi:80, last:0, cueUntil:0, inputs, turn:0,
    players:inputs.map((input,p)=>({ p, input, name:cfg.names[p], trail:[], recent:[], score:0, open:false, y:60, time:0, voiced:0, held:0, clean:0, parts:Array.from({length:12},()=>[0,0]) })) };
  touch.y = null; touch.keys = false; touch.midi = 60; setScene(song.scene); show("stage"); $("s1").hidden = inputs.length<2; $("cue").textContent = ""; $("words").className = "words";
  G.clock = startClock(false); record(inputs); $("pause").focus({preventScroll:true}); G.raf = requestAnimationFrame(frame);
}
function judgeFree(t, dt, total) {
  G.turn = cfg.mode==="pass" ? Math.floor(t/TURN)%2 : 0;
  if (cfg.mode==="pass" && G.shownTurn!==G.turn) { G.shownTurn = G.turn; $("cue").textContent = `${cfg.names[G.turn]} sings`; $("cue").style.color = COLORS[G.turn]; G.cueUntil = t+2; }
  for (const P of G.players) {
    if (cfg.mode==="pass" && P.p!==G.turn) { P.open = false; P.recent = []; P.trail.push(null); continue; }
    const r = P.input.read(t), part = P.parts[Math.min(11,Math.max(0,Math.floor(t/total*12)))]; P.time += dt; P.open = r.level>.006;
    if (r.midi==null) { P.recent = []; P.trail.push(null); } else {
      P.recent.push([t,r.midi]); while (P.recent[0][0]<t-.18) P.recent.shift();
      const ms = P.recent.map(x=>x[1]), held = t-P.recent[0][0]>.12 && Math.max(...ms)-Math.min(...ms)<1.1, mean = ms.reduce((a,b)=>a+b,0)/ms.length;
      const clean = held && Math.abs(mean-Math.round(mean))<=CLEAN[cfg.level];
      P.voiced += dt; if (held) P.held += dt; if (clean) P.clean += dt; part[0] += dt; if (clean) part[1] += dt;
      P.y = Math.max(G.lo,Math.min(G.hi,r.midi)); P.trail.push({t,y:P.y,hit:clean});
    }
    if (P.trail.length>900) P.trail.splice(0,200);
    // quality of what was sung, scaled by how far in we are, and by having sung at least a fifth of the time
    const q = P.voiced ? (.2*P.voiced+.3*P.held+.5*P.clean)/P.voiced : 0;
    P.score = Math.round(1000*q*Math.min(1,t/total)*Math.min(1,P.voiced/(.2*P.time||1)))*10;
  }
}
function drawFree(t) {
  const head = cw*.72, pps = Math.max(45,cw/6), X = s => head+(s-t)*pps, Y = m => 20+(G.hi-m)/(G.hi-G.lo)*(chh-40);
  g.clearRect(0,0,cw,chh); g.font = "700 14px Figtree,sans-serif"; g.fillStyle = "#fff4d6";
  for (let m=G.lo;m<=G.hi;m++) { const c = m%12===0; g.fillStyle = c?"#fff4d655":"#fff4d614"; g.fillRect(0,Y(m)-1,cw,2); if (c) { g.fillStyle = "#fff4d6"; g.fillText("C",10,Y(m)-5); } }
  g.fillStyle = "#fff4d6"; g.fillRect(head-2,8,4,chh-16); g.lineCap = g.lineJoin = "round";
  for (const P of G.players) { let was = null; for (const q of P.trail) { if (q && was && X(q.t)>-10 && q.t-was.t<.15) { g.beginPath(); g.moveTo(X(was.t),Y(was.y)); g.lineTo(X(q.t),Y(q.y)); g.strokeStyle = q.hit?"#ffd55c":COLORS[P.p]; g.lineWidth = q.hit?9:5; g.stroke(); } was = q; }
    if (cfg.mode==="pass" && P.p!==G.turn) continue; const img = sprites[P.p][P.open?1:0], sh = Math.min(130,chh*.4), sw = sh*200/440;
    if (img.complete) g.drawImage(img,head+8+(P.p&&cfg.mode==="duel"?sw*.6:0),Y(P.y)-sh*.26,sw,sh); }
}
function frameFree() {
  const t = G.clock.now(), dt = Math.min(.1,Math.max(0,t-G.last)); G.last = t;
  const total = G.clock.duration();
  if (total && !song.rec.title) { const n = G.clock.title(); if (n) { song.title = song.rec.title = n; save("tube",tubeSongs); } }
  if (dt && total) judgeFree(t,dt,total);
  if (t>G.cueUntil) $("cue").textContent = "";
  drawFree(t); $("prog").style.width = (total?Math.min(100,t/total*100):0)+"%"; showScores();
  G.raf = requestAnimationFrame(frame);
}
const showScores = () => G.players.forEach(P=>{ if (P.shown!==P.score) { P.shown = P.score; $("s"+P.p).replaceChildren(el("span",{textContent:P.name}),el("span",{className:"big",textContent:P.score.toLocaleString()})); } });

function record(inputs) {
  const mics = [...new Set(inputs.filter(i=>i.mic).map(i=>i.node))]; if (!mics.length || !window.MediaRecorder) return;
  try {
    const dest = ctx.createMediaStreamDestination(), late = ctx.createDelay(1), mg = ctx.createGain(); late.delayTime.value = cfg.delay/1000; mg.gain.value = 1.6;
    music.connect(late); late.connect(dest); mics.forEach(m=>m.connect(mg)); mg.connect(dest);
    const rec = new MediaRecorder(dest.stream), parts = []; rec.ondataavailable = e => parts.push(e.data);
    G.rec = { rec, parts, end(){ try{music.disconnect(late)}catch{} mics.forEach(m=>{try{m.disconnect(mg)}catch{}}); } }; rec.start();
  } catch { G.rec = null; }
}
const fold = d => ((d+6)%12+12)%12-6;

function judge(t, dt) {
  const tol = LEVELS[cfg.level][1];
  for (const P of G.players) {
    const r = P.input.read(t), n = noteAt(t, P.p); P.open = false;
    if (G.demo||r.level>.006) P.open = r.level>.006;
    if (!n && cfg.mode==="pass") { const i = G.song.lines.findIndex(l=>t<l.notes.at(-1).t+l.notes.at(-1).d+.2); if (i<0||!lineOwner(i,P.p)) { P.open = false; continue; } }
    let hit = false, y = null;
    if (n && n.kind==="rap") { hit = r.level>.012; if (hit) y = n.midi; }
    else if (r.midi!=null) {
      const ref = n ? n.midi : P.y, d = P.input.touch ? r.midi-ref : fold(r.midi-ref); y = ref + d; hit = !!n && n.kind!=="free" && Math.abs(d)<=tol;
      if (hit) y = n.midi + d*.35;
    }
    if (y!=null) { y = Math.max(G.lo,Math.min(G.hi,y)); P.y += (y-P.y)*Math.min(1,dt*22); P.trail.push({t,y:P.y,hit}); } else P.trail.push(null);
    if (P.trail.length>700) P.trail.splice(0,200);
    if (hit) {
      let h = P.hits.get(n); if (!h) P.hits.set(n, h = { sum:0, segs:[] });
      h.sum += dt; const s = h.segs.at(-1), a = Math.max(n.t,t-dt); if (s && a-s[1]<.05) s[1] = t; else h.segs.push([a,t]);
    }
    P.lines.forEach((l,i)=>{ if (!l.mine) return; const ns = G.song.lines[i].notes; if (t<ns[0].t || l.closed) return;
      l.got = ns.reduce((a,x)=>a+G.worth(x)*Math.min(1,(P.hits.get(x)?.sum||0)/(x.d*.82)),0);
      if (t>ns.at(-1).t+ns.at(-1).d+.15) { l.closed = true; const q = l.max?l.got/l.max:0; P.bonus += l.max && q>.5 ? (q-.5)*2*1000/P.count : 0;
        if (l.max && P.p===(cfg.mode==="pass"?i%2:0) || q>=.85) { $("cue").textContent = q>=.85?"Belter!":q>=.65?"Cooking":q>=.4?"Warming up":"Next line"; $("cue").style.color = q>=.85?"":COLORS[P.p]; G.cueUntil = t+1; } } });
    P.score = Math.round((9000*P.lines.reduce((a,l)=>a+l.got,0)/P.max + Math.min(1000,P.bonus))/10)*10;
  }
}

const cv = $("lane"), g = cv.getContext("2d"); let cw = 0, chh = 0;
const sizeLane = new ResizeObserver(()=>{ const r = cv.getBoundingClientRect(), q = Math.min(2,devicePixelRatio||1); if (!r.width) return; cw = r.width; chh = r.height; cv.width = cw*q; cv.height = chh*q; g.setTransform(q,0,0,q,0,0); });
sizeLane.observe(cv);
const sprites = [0,1].map(p=>[false,true].map(o=>{ const i = new Image(); i.src = "data:image/svg+xml,"+encodeURIComponent(singer(p,o)); return i; }));
const pill = (x,y,w,h) => { g.beginPath(); g.roundRect(x,y,Math.max(w,2),h,Math.min(h/2,Math.max(w,2)/2)); };

function drawLane(t) {
  const head = Math.max(90,cw*.24), pps = Math.max(75,Math.min(190,cw/6.5)), X = s => head+(s-t)*pps, Y = m => 26+(G.hi-m)/(G.hi-G.lo)*(chh-52);
  const nh = Math.max(14,Math.min(34,(chh-52)/(G.hi-G.lo)*1.5)), duel = G.players.length>1 && cfg.mode==="duel";
  g.clearRect(0,0,cw,chh);
  g.strokeStyle = "#fff4d61c"; g.lineWidth = 2; for (let m=Math.ceil(G.lo);m<=G.hi;m+=2) { g.beginPath(); g.moveTo(0,Y(m)); g.lineTo(cw,Y(m)); g.stroke(); }
  g.fillStyle = "#fff4d6"; g.fillRect(head-2,10,4,chh-20);
  G.song.lines.forEach((l,i)=>{
    const a = l.notes[0].t, z = l.notes.at(-1); if (X(z.t+z.d)<-20||X(a)>cw+20) return;
    const owner = cfg.mode==="pass" ? i%2 : -1;
    for (const n of l.notes) {
      const x = X(n.t), w = n.d*pps, y = Y(Math.max(G.lo,Math.min(G.hi,n.midi)))-nh/2; if (x>cw||x+w<0) continue;
      pill(x,y,w,nh); g.fillStyle = n.gold ? "#8a6a1c" : owner<0 ? "#6d5179" : owner ? "#22625f" : "#84382f"; g.fill();
      if (n.kind==="rap"||n.kind==="free") { g.setLineDash([5,5]); g.strokeStyle = "#fff4d6"; g.lineWidth = 2; g.stroke(); g.setLineDash([]); }
      g.save(); pill(x,y,w,nh); g.clip();
      for (const P of G.players) for (const [s,e] of P.hits.get(n)?.segs||[]) { g.fillStyle = n.gold&&!duel ? "#ffd55c" : COLORS[P.p]; g.fillRect(X(s),duel?y+P.p*nh/2:y,(e-s)*pps+1,duel?nh/2:nh); }
      g.restore();
      if (n.gold) { pill(x,y,w,nh); g.strokeStyle = "#ffd55c"; g.lineWidth = 4; g.stroke(); }
    }
  });
  g.lineCap = g.lineJoin = "round";
  for (const P of G.players) {
    let pen = false, was = 0; g.beginPath(); for (const q of P.trail) { if (!q) { pen = false; continue; } if (q.t-was>.15) pen = false; was = q.t; const x = X(q.t); if (x<-10) continue; pen ? g.lineTo(x,Y(q.y)) : g.moveTo(x,Y(q.y)); pen = true; }
    g.strokeStyle = "#23122b"; g.lineWidth = 10; g.stroke(); g.strokeStyle = P.p ? "#b8fff6" : "#ffc9b0"; g.lineWidth = 5; g.stroke();
  }
  const sh = Math.min(190,Math.max(110,chh*.42)), sw = sh*200/440;
  G.players.forEach(P=>{ if (cfg.mode==="pass" && P.p!==G.turn) return; const img = sprites[P.p][P.open?1:0]; if (!img.complete) return;
    g.save(); g.translate(head-sw*.62-(duel&&P.p?sw*.55:0),Y(P.y)); g.rotate(P.p?.16:-.12); g.drawImage(img,-sw/2,-sh*.32,sw,sh); g.restore(); });
}

function drawWords(t) {
  const L = G.song.lines; let i = L.findIndex(l=>t<l.notes.at(-1).t+l.notes.at(-1).d+.12); if (i<0) i = L.length-1;
  if (i!==G.line) {
    G.line = i; G.turn = cfg.mode==="pass" ? i%2 : 0; $("words").className = "words p"+G.turn;
    $("who").textContent = cfg.mode==="pass" ? `${cfg.names[G.turn]} sings` : ""; $("who").hidden = cfg.mode!=="pass";
    $("now").replaceChildren(...L[i].notes.map(n=>el("span",{textContent:n.text+(n.space?" ":"")})));
    $("next").textContent = L[i+1] ? L[i+1].notes.map(n=>n.text+(n.space?" ":"")).join("") : "";
  }
  L[i].notes.forEach((n,k)=>$("now").children[k].style.setProperty("--k",Math.max(0,Math.min(1,(t-n.t)/n.d)).toFixed(3)));
}
function frame() {
  if (!G || G.held) return;
  if (G.free) return frameFree();
  const t = G.clock.now(), dt = Math.min(.1,Math.max(0,t-G.last)); G.last = t;
  const lag = G.demo ? 0 : cfg.delay/1000;
  if (dt) judge(t - (G.players.some(P=>P.input.mic)?lag:0), dt);
  const first = G.song.lines[0].notes[0].t, togo = Math.ceil((first-t)/(G.song.spb||.7));
  if (t<first && togo<=3 && togo>0) { $("cue").style.color = ""; $("cue").textContent = togo; G.cueUntil = first; } else if (t>G.cueUntil) $("cue").textContent = "";
  drawWords(t); drawLane(t); $("prog").style.width = Math.max(0,Math.min(100,t/G.song.length*100))+"%";
  showScores();
  if (t>G.song.length) return finish();
  G.raf = requestAnimationFrame(frame);
}

// Touch, mouse and keyboard play
const aim = e => { const r = cv.getBoundingClientRect(); touch.y = e.clientY; touch.midi = Math.max(G.lo,Math.min(G.hi, G.hi-(e.clientY-r.top-26)/(r.height-52)*(G.hi-G.lo))); };
cv.addEventListener("pointerdown", e=>{ if (!G) return; cv.setPointerCapture(e.pointerId); aim(e); });
cv.addEventListener("pointermove", e=>{ if (G && touch.y!=null) aim(e); });
for (const k of ["pointerup","pointercancel"]) cv.addEventListener(k, ()=>touch.y = null);
addEventListener("keydown", e=>{ if (!G || $("stage").hidden || $("paused").open) return;
  if (e.key==="Escape") { e.preventDefault(); hold(); }
  if (!G.inputs.some(i=>i.touch)) return;
  if (e.key===" ") { e.preventDefault(); touch.keys = true; } if (e.key==="ArrowUp") { e.preventDefault(); touch.midi = Math.min(G.hi,touch.midi+1); } if (e.key==="ArrowDown") { e.preventDefault(); touch.midi = Math.max(G.lo,touch.midi-1); } });
addEventListener("keyup", e=>{ if (e.key===" ") { if (touch.keys) e.preventDefault(); touch.keys = false; } });

// Pausing freezes the audio clock, and everything reads that clock
async function hold() { if (!G||G.held) return; G.held = true; cancelAnimationFrame(G.raf); G.clock.pause?.(); try{G.rec?.rec.pause()}catch{} await ctx.suspend(); if (G && !$("paused").open) $("paused").showModal(); }
$("pause").onclick = hold;
document.addEventListener("visibilitychange", ()=>{ if (document.hidden) { hold(); stopPreview(); } });
$("paused").addEventListener("cancel", e=>{ e.preventDefault(); $("resume").click(); });
$("resume").onclick = async () => { $("paused").close(); await ctx.resume(); if (!G) return; G.held = false; G.clock.resume?.(); try{G.rec?.rec.resume()}catch{} frame(); };
$("restart").onclick = async () => { const { inputs, demo } = G; $("paused").close(); dropGame(); await ctx.resume(); begin(inputs, demo); };
$("quit").onclick = async () => { $("paused").close(); dropGame(); await ctx.resume(); goHome(); };
function dropGame() { if (!G) return; cancelAnimationFrame(G.raf); G.clock.stop(); if (G.rec) { G.rec.end(); try{G.rec.rec.stop()}catch{} } G = null; }
function goHome() { closeMics(); releaseTape(); show("home"); drawHome(); $("sing").focus({preventScroll:true}); }

// ---------- Results ----------
let tapeUrl = null, lastRun = null;
function releaseTape() { $("play").pause(); $("play").removeAttribute("src"); if (tapeUrl) URL.revokeObjectURL(tapeUrl); tapeUrl = null; $("tape").hidden = true; }
const RANK = [[9000,"Take it on tour"],[7500,"The neighbours are clapping"],[5500,"Good enough for the kitchen"],[3000,"Pipes warming up"],[0,"Brave, and that counts"]];
const rank = s => RANK.find(r=>s>=r[0])[1];
function finish() {
  const { players, rec, demo, inputs, free } = G; lastRun = { inputs, demo }; G.clock.stop(); cancelAnimationFrame(G.raf); G = null; releaseTape();
  if (rec) { rec.rec.onstop = () => { rec.end(); if ($("end").hidden) return; tapeUrl = URL.createObjectURL(new Blob(rec.parts,{type:rec.rec.mimeType})); $("play").src = tapeUrl; $("tape").hidden = false; }; rec.rec.stop(); }
  const [a,b] = players;
  $("verdict").textContent = !b ? rank(a.score) : a.score===b.score ? "A dead heat" : `${(a.score>b.score?a:b).name} wins`;
  $("res").replaceChildren(...players.map(P => {
    if (free) P.lines = P.parts.map(([v,c])=>({ mine:true, max:v, got:c }));
    const mine = P.lines.filter(l=>l.mine), belters = mine.filter(l=>l.max&&l.got/l.max>=.85).length, d = el("div",{className:"p"+P.p}); d.innerHTML = singer(P.p,!b||P.score>=Math.max(a.score,b.score));
    const bars = el("div",{className:"bars"},...mine.map(l=>{ const i = el("i"); i.style.height = (l.max?l.got/l.max*100:0)+"%"; return i; })); bars.setAttribute("role","img"); bars.setAttribute("aria-label","How well each line went, in order");
    let line = b ? rank(P.score) : free ? `In tune for ${Math.round(P.voiced?P.clean/P.voiced*100:0)}% of your singing` : `${belters} of ${mine.length} lines were belters`;
    if (!demo && !song.own && !P.input.robot && P.score>0) { const k = song.id+"/"+cfg.level; if (P.score>(best[k]?.score||0)) { best[k] = { score:P.score, name:P.name }; save("best",best); line = "New best score"; } }
    d.append(el("div",{}, el("p",{textContent:P.name}), el("div",{className:"big",textContent:P.score.toLocaleString()}), el("p",{textContent:line})), bars); return d; }));
  show("end"); $("again").focus({preventScroll:true});
}
$("again").onclick = () => { releaseTape(); ctx.resume(); begin(lastRun.inputs, lastRun.demo); };
$("home2").onclick = goHome;

// ---------- Your own songs ----------
$("addBtn").onclick = () => { stopPreview(); $("addErr").hidden = true; $("add").showModal(); };
$("addNo").onclick = () => $("add").close();
$("addGo").onclick = async () => {
  const txt = $("fTxt").files[0], aud = $("fAud").files[0], err = m => { $("addErr").textContent = m; $("addErr").hidden = false; };
  if (!txt || !aud) return err("Choose both a chart and an audio file.");
  $("addGo").disabled = true; $("addGo").textContent = "Reading files";
  try {
    initAudio(); const bytes = await txt.arrayBuffer(); let s; try { s = new TextDecoder("utf-8",{fatal:true}).decode(bytes); } catch { s = new TextDecoder("windows-1252").decode(bytes); }
    const n = parseChart(s);
    try { n.audio = await ctx.decodeAudioData(await aud.arrayBuffer()); } catch { throw new Error("This browser can't play that audio file. Try an mp3 or wav."); }
    songs.push(n); song = n; $("add").close(); $("fTxt").value = $("fAud").value = ""; drawHome(); $("rack").lastChild.scrollIntoView({inline:"end",block:"nearest"});
  } catch (e) { err(e.message); }
  $("addGo").disabled = false; $("addGo").textContent = "Add song";
};

// ---------- YouTube songs ----------
$("ytBtn").hidden = !canTube;
$("ytBtn").onclick = () => { stopPreview(); $("ytErr").hidden = location.protocol!=="file:"; $("ytErr").textContent = TUBE_ERR[153]; $("yt").showModal(); };
$("ytNo").onclick = () => $("yt").close();
$("ytGo").onclick = async () => {
  const err = m => { $("ytErr").textContent = m; $("ytErr").hidden = false; }, id = videoId($("ytUrl").value), f = $("ytTxt").files[0];
  if (!id) return err("Paste the link to a YouTube video, such as one from its Share button.");
  let chart = "";
  if (f) { const bytes = await f.arrayBuffer(); try { chart = new TextDecoder("utf-8",{fatal:true}).decode(bytes); } catch { chart = new TextDecoder("windows-1252").decode(bytes); }
    try { parseChart(chart); } catch (e) { return err(e.message); } }
  const r = { key:Date.now().toString(36), yt:id, title:$("ytName").value.trim(), chart, offset:0 }; tubeSongs.push(r); save("tube",tubeSongs);
  song = tubeSong(r); songs.push(song); $("yt").close(); $("ytUrl").value = $("ytName").value = $("ytTxt").value = ""; drawHome(); $("rack").lastChild.scrollIntoView({inline:"end",block:"nearest"});
};
$("forget").onclick = () => { songs.splice(songs.indexOf(song),1); tubeSongs.splice(tubeSongs.indexOf(song.rec),1); save("tube",tubeSongs); song = songs[0]; drawHome(); $("sing").focus(); };

segment("modes", MODES, "mode"); segment("levels", LEVELS, "level"); drawHome();
