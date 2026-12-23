// Song notation: syllable:pitch:beats   trailing "-" joins to the next syllable
// "*" prefix = belter note (double points)   "~" = hold on to a new pitch   "_:n" = rest
// Three originals written for Belter, two songs in the public domain.
const DISCO_CHORUS = [
  "Wash:c5:.5 it:c5:.5 up:a4:1 wash:c5:.5 it:c5:.5 up:a4:1 shake:b4:1 it:b4:.5 *dry:d5:2 _:.5",
  "Spoons:c5:1 on:b4:.5 the:a4:.5 coun-:g4:1 ter:g4:.5 are:a4:.5 keep-:c5:1 ing:b4:1 time:a4:1.5 _:.5",
  "Wash:c5:.5 it:c5:.5 up:a4:1 wash:c5:.5 it:c5:.5 up:a4:1 you:b4:1 and:b4:.5 *I:d5:2 _:.5",
  "The:c5:.5 kitch-:c5:.5 en:c5:.5 is:a4:.5 ours:b4:1 un-:a4:.5 til:g4:.5 half:c5:1 past:b4:1 *nine:a4:1.5 _:.5"];
const BUS_CHORUS = [
  "So:g4:.5 take:c5:1 me:b4:.5 *home:c5:2 on:a4:.5 the:a4:.5 last:d5:1 bus:c5:.5 home:a4:1 _:.5",
  "Up-:b4:.5 stairs:b4:.5 at:a4:.5 the:g4:.5 front:b4:1 on:a4:.5 a:g4:.5 paint-:g4:1 ed:a4:1 throne:b4:1.5 _:.5",
  "So:g4:.5 take:c5:1 me:b4:.5 *home:c5:2 let:a4:.5 the:a4:.5 whole:d5:1 town:c5:.5 glow:a4:1 _:.5",
  "I'm:c5:.5 nev-:c5:.5 er:b4:.5 a-:c5:.5 lone:d5:1 with:a4:.5 the:a4:.5 ra-:b4:1 di-:a4:1 *o:g4:1.5 _:.5"];
const SHOWER_CHORUS = [
  "Ohh:c5:3 *ohh:e5:3 hear:c5:1 the:a4:1 tiles:c5:1 ring:d5:2 _:1",
  "Ohh:c5:3 *ohh:e5:3 sham-:d5:1 poo:b4:1 is:g4:1 king:c5:2 _:1",
  "Rinse:a4:1 me:a4:1 in:a4:1 thun-:g4:1 der:c5:1 and:g4:1 ech-:b4:1 o:a4:1 and:b4:1 steam:c5:2 _:1",
  "No-:c5:1 bod-:a4:1 y's:a4:1 this:c5:1 good:g4:1 un-:e4:1 less:f4:1 they:g4:1 are:b4:1 *clean:c5:2 _:1"];

const SONGS = [
 { id:"washing", title:"Washing Up Disco", by:"A Belter original", level:"Medium", bpm:118, bar:4, style:"disco", scene:"kitchen", chorus:4,
   chords:"Am F C G Am F C G F G C Am F G F/G Am Am F C G Am F C G F G C Am F G F/G Am",
   lines:[
  "Plates:a4:1 in:a4:.5 a:g4:.5 pile:a4:1 like:c5:.5 a:b4:.5 lean-:a4:1 ing:g4:.5 tow-:f4:1 er:a4:1 _:.5",
  "Been:e4:.5 build-:g4:.5 ing:g4:.5 it:e4:.5 up:g4:1 since:a4:.5 the:g4:.5 break-:b4:1 fast:a4:1 hour:g4:1.5 _:.5",
  "Pull:a4:1 on:a4:.5 the:g4:.5 gloves:a4:1 turn:c5:.5 the:b4:.5 tap:a4:1 up:c5:1 high:a4:1.5 _:.5",
  "Bub-:g4:1 bles:g4:.5 like:e4:.5 mir-:g4:.5 ror:a4:.5 balls:g4:1 float-:b4:1 ing:a4:1 by:b4:1.5 _:.5",
  ...DISCO_CHORUS,
  "Forks:a4:1 in:a4:.5 the:g4:.5 rack:a4:1 like:c5:.5 a:b4:.5 pick-:a4:1 et:g4:.5 line:a4:2 _:.5",
  "Ev-:g4:1 ery:g4:.5 last:e4:.5 sau-:g4:.5 cer:a4:.5 has:g4:1 got:b4:1 to:a4:1 shine:g4:1.5 _:.5",
  "Steam:a4:1 on:a4:.5 the:g4:.5 win-:a4:1 dow:c5:.5 I:b4:.5 draw:a4:1 a:c5:1 heart:a4:1.5 _:.5",
  "Put:g4:1 down:g4:.5 the:e4:.5 tow-:g4:.5 el:a4:.5 the:g4:1 cho-:b4:1 rus:a4:1 starts:b4:1.5 _:.5",
  ...DISCO_CHORUS]},
 { id:"bus", title:"Last Bus Home", by:"A Belter original", level:"Easy", bpm:84, bar:4, style:"ballad", scene:"bus", chorus:4,
   chords:"G D Em C G D Em C C D G Em C D C/D G G D Em C G D Em C C D G Em C D C/D G",
   lines:[
  "Rain:b4:1 on:a4:.5 the:g4:.5 glass:b4:1 and:a4:.5 the:g4:.5 street-:a4:1 lights:b4:1 run:a4:1.5 _:.5",
  "I:g4:.5 count:g4:.5 all:g4:.5 the:f#4:.5 stops:e4:1 till:e4:.5 there's:g4:.5 on-:g4:1 ly:a4:1 one:g4:1.5 _:.5",
  "My:g4:.5 shoes:b4:1 are:a4:.5 wet:g4:1 and:g4:.5 my:g4:.5 phone:a4:1 is:b4:1 dead:d5:1.5 _:.5",
  "But:g4:.5 there's:g4:.5 a:g4:1 song:b4:1 go-:a4:.5 ing:g4:.5 round:e4:1 my:g4:1 head:g4:1.5 _:.5",
  ...BUS_CHORUS,
  "Some-:b4:1 bod-:a4:.5 y's:g4:.5 chips:b4:1 and:a4:.5 a:g4:.5 sax-:a4:1 o-:b4:1 phone:a4:1.5 _:.5",
  "The:g4:.5 dri-:g4:.5 ver:g4:.5 is:f#4:.5 hum-:e4:1 ming:e4:.5 it:g4:.5 low:g4:1 and:a4:1 slow:g4:1.5 _:.5",
  "We:g4:.5 pass:b4:1 the:a4:.5 park:g4:1 and:g4:.5 the:g4:.5 all-:a4:1 night:b4:1 shop:d5:1.5 _:.5",
  "And:g4:.5 no-:g4:.5 bod-:g4:.5 y:g4:.5 rings:b4:1 to:g4:1 make:e4:1 it:g4:1 stop:g4:1.5 _:.5",
  ...BUS_CHORUS]},
 { id:"shower", title:"Shower Opera", by:"A Belter original", level:"Hard", bpm:138, bar:3, style:"waltz", scene:"shower", chorus:4,
   chords:"C C G C C Am D G C C F F F C G C C Am F G C Am G C F C G C F C G C C C G C C Am D G C C F F F C G C C Am F G C Am G C F C G C F C G C",
   lines:[
  "Hot:g4:1 wa-:e4:1 ter:e4:1 hot:g4:1 wa-:e4:1 ter:e4:1 stay:f4:1 with:e4:1 me:d4:1 do:e4:2 _:1",
  "Some-:e4:1 bod-:e4:1 y:g4:1 down-:a4:1 stairs:g4:1 is:e4:1 turn-:f#4:1 ing:e4:1 you:f#4:1 blue:g4:2 _:1",
  "Reach:g4:1 for:g4:1 the:g4:1 high:c5:1 note:b4:1 and:c5:1 reach:a4:1 for:a4:1 the:g4:1 soap:a4:2 _:1",
  "One:c5:1 of:a4:1 them's:a4:1 slip-:g4:1 ping:e4:1 a-:e4:1 way:f4:1 down:e4:1 the:d4:1 slope:c4:2 _:1",
  ...SHOWER_CHORUS,
  "Hair:g4:1 full:e4:1 of:e4:1 bub-:g4:1 bles:e4:1 and:e4:1 eyes:f4:1 full:e4:1 of:d4:1 foam:e4:2 _:1",
  "Cur-:e4:1 tains:e4:1 are:g4:1 ris-:a4:1 ing:g4:1 in:e4:1 my:f#4:1 lit-:e4:1 tle:f#4:1 home:g4:2 _:1",
  "Neigh-:g4:1 bours:g4:1 are:g4:1 knock-:c5:1 ing:b4:1 they:c5:1 call:a4:1 it:a4:1 ap-:g4:1 plause:a4:2 _:1",
  "Bow:c5:1 to:a4:1 the:a4:1 show-:g4:1 er-:e4:1 head:e4:1 o-:f4:1 pen:e4:1 the:d4:1 doors:c4:2 _:1",
  ...SHOWER_CHORUS]},
 { id:"jingle", title:"Jingle Bells", by:"James Pierpont, 1857", level:"Easy", bpm:176, bar:4, style:"sleigh", scene:"snow", chorus:6,
   chords:"C C C F F G G C C C C F F G G C C C C C F C D G C C C C F C G C",
   lines:[
  "Dash-:g3:1 ing:e4:1 through:d4:1 the:c4:1 snow:g3:3",
  "in:g3:.5 a:g3:.5 one:g3:1 horse:e4:1 o-:d4:1 pen:c4:1 sleigh:a3:3 _:1",
  "O'er:a3:1 the:f4:1 fields:e4:1 we:d4:1 go:b3:3 _:1 laugh-:g4:1 ing:g4:1 all:f4:1 the:d4:1 way:e4:3 _:1",
  "Bells:g3:1 on:e4:1 bob-:d4:1 tails:c4:1 ring:g3:3 _:1 mak-:g3:1 ing:e4:1 spir-:d4:1 its:c4:1 bright:a3:3",
  "what:a3:1 fun:a3:1 it:f4:1 is:e4:1 to:d4:1 ride:g4:1 and:g4:1 sing:g4:1 a:g4:1",
  "sleigh-:a4:1 ing:g4:1 song:f4:1 to-:d4:1 night:c4:2 *oh!:g4:2",
  "Jin-:e4:1 gle:e4:1 bells:e4:2 jin-:e4:1 gle:e4:1 bells:e4:2 jin-:e4:1 gle:g4:1 all:c4:1.5 the:d4:.5 way:e4:3 _:1",
  "Oh:f4:1 what:f4:1 fun:f4:1.5 it:f4:.5 is:f4:1 to:e4:1 ride:e4:1 in:e4:.5 a:e4:.5 one:e4:1 horse:d4:1 o-:d4:1 pen:e4:1 sleigh:d4:2 *hey!:g4:2",
  "Jin-:e4:1 gle:e4:1 bells:e4:2 jin-:e4:1 gle:e4:1 bells:e4:2 jin-:e4:1 gle:g4:1 all:c4:1.5 the:d4:.5 way:e4:3 _:1",
  "Oh:f4:1 what:f4:1 fun:f4:1.5 it:f4:.5 is:f4:1 to:e4:1 ride:e4:1 in:e4:.5 a:e4:.5 one:g4:1 horse:g4:1 o-:f4:1 pen:d4:1 *sleigh:c4:3 _:1"]},
 { id:"auld", title:"Auld Lang Syne", by:"Robert Burns, traditional tune", level:"Medium", bpm:92, bar:4, style:"folk", scene:"rooftops", chorus:4, pickup:1,
   chords:"F C F Bb F C Dm/C F F C F Bb F C Dm/C F",
   lines:[
  "Should:c4:1 auld:f4:1.5 ac-:f4:.5 quaint-:f4:1 ance:a4:1 be:g4:1.5 for-:f4:.5 got:g4:1",
  "and:a4:1 nev-:f4:1.5 er:f4:.5 brought:a4:1 to:c5:1 *mind:d5:3",
  "Should:d5:1 auld:c5:1.5 ac-:a4:.5 quaint-:a4:1 ance:f4:1 be:g4:1.5 for-:f4:.5 got:g4:1",
  "and:a4:1 days:f4:1.5 of:d4:.5 auld:d4:1 lang:c4:1 syne:f4:3",
  "For:d5:1 auld:c5:1.5 ~:a4:.5 lang:a4:1 ~:f4:1 syne:g4:1.5 my:f4:.5 dear:g4:1",
  "for:d5:1 auld:c5:1.5 ~:a4:.5 lang:a4:1 ~:c5:1 *syne:d5:3",
  "We'll:d5:1 take:c5:1.5 a:a4:.5 cup:a4:1 o':f4:1 kind-:g4:1.5 ness:f4:.5 yet:g4:1",
  "for:a4:1 auld:f4:1.5 ~:d4:.5 lang:d4:1 ~:c4:1 *syne:f4:3"]},
];

const SEMI = {c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const toMidi = s => { const m = /^([a-g])(#|b)?(\d)$/.exec(s); return SEMI[m[1]] + (m[2]==="#"?1:m[2]==="b"?-1:0) + 12*(+m[3]+1); };
const INTRO = 2; // bars

function compile(s) {
  const spb = 60/s.bpm; let beat = INTRO*s.bar - (s.pickup||0);
  const lines = s.lines.map(txt => {
    const notes = [];
    for (const tok of txt.split(" ")) {
      const p = tok.split(":");
      if (p[0]==="_") { beat += +p[1]; continue; }
      const gold = p[0][0]==="*", d = +p[2];
      let t = gold ? p[0].slice(1) : p[0];
      const join = t.endsWith("-"); if (join) t = t.slice(0,-1);
      notes.push({ t:beat*spb, d:d*spb*.94, midi:toMidi(p[1]), text:t==="~"?"":t, space:!join, gold, kind:gold?"gold":"sing" });
      beat += d;
    }
    return { notes };
  });
  return { ...s, spb, lines, chordList:s.chords.split(" "), length:beat*spb + 1.5 };
}

// UltraStar-format .txt, the common open karaoke chart format
function parseChart(txt) {
  const h = {}, lines = [[]]; let seenP2 = false;
  for (const raw of txt.replace(/^\uFEFF/,"").split(/\r?\n/)) {
    if (raw[0]==="#") { const i = raw.indexOf(":"); if (i>0) h[raw.slice(1,i).trim().toUpperCase()] = raw.slice(i+1).trim(); continue; }
    if (/^P\s*2/.test(raw)) seenP2 = true;
    if (seenP2) continue;
    if (raw[0]==="E") break;
    if (raw[0]==="-") { if (lines.at(-1).length) lines.push([]); continue; }
    const m = /^([:*FRG])\s*(-?\d+)\s+(\d+)\s+(-?\d+) ?(.*)$/.exec(raw);
    if (m) lines.at(-1).push(m);
  }
  const bpm = parseFloat((h.BPM||"").replace(",","."));
  if (!(bpm>0)) throw new Error("This chart has no #BPM line, so its timing can't be read.");
  if (/yes/i.test(h.RELATIVE||"")) throw new Error("This chart uses relative timing, which Belter can't read.");
  const gap = (parseFloat((h.GAP||"0").replace(",","."))||0)/1000, u = 15/bpm;
  const out = lines.filter(l=>l.length).map(l=>({ notes:l.map((m,i)=>({
    t:gap+m[2]*u, d:Math.max(.05,m[3]*u), midi:60+ +m[4], text:m[5].trim()==="~"?"":m[5].trim(),
    space:/\s$/.test(m[5])||/^\s/.test(l[i+1]?.[5]||" "), gold:m[1]==="*"||m[1]==="G",
    kind:m[1]==="*"?"gold":m[1]==="F"?"free":m[1]==="R"||m[1]==="G"?"rap":"sing" })) }));
  if (!out.length) throw new Error("No notes found in this chart.");
  const last = out.at(-1).notes.at(-1);
  return { id:"own-"+Date.now(), title:h.TITLE||"Untitled", by:h.ARTIST||"Your song", level:"Your song", scene:"wallpaper", lines:out, length:last.t+last.d+2, own:true, bpm:null };
}
