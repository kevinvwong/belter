const W = 1600, H = 900;
const many = (n,f) => Array.from({length:n},(_,i)=>f(i)).join("");
const rnd = i => { const x = Math.sin(i*127.1+11.7)*43758.5; return x-Math.floor(x); };
const box = (x,y,w,h,f,r=0,e="") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const dot = (x,y,r,f,e="") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const tiles = (a,b,s) => `<defs><pattern id="tl" width="${s}" height="${s}" patternUnits="userSpaceOnUse">${box(0,0,s,s,b)}${box(3,3,s-6,s-6,a,6)}<path d="M10 ${s-14}V10H${s-20}" stroke="#fff" stroke-opacity=".22" stroke-width="4" fill="none" stroke-linecap="round"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#tl)"/>`;
const plate = (x,y,w,c) => `<path d="M${x-w} ${y}h${w*2}q-14 22-${w*.6} 24h-${w*.8}q-${w*.5}-2-${w*.6}-24z" fill="${c}"/><rect x="${x-w}" y="${y-4}" width="${w*2}" height="9" rx="4" fill="#fff"/>`;
const bubble = (x,y,r) => dot(x,y,r,"#d9f6ff",'fill-opacity=".45" stroke="#fff" stroke-width="4"')+`<path d="M${x-r*.55} ${y-r*.1}a${r*.6} ${r*.6} 0 0 1 ${r*.5}-${r*.5}" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>`;

const SCENES = {
 kitchen: () => tiles("#1f8f86","#187069",100) +
  box(560,60,480,330,"#fff4d6",14)+box(585,85,205,280,"#ffb457")+box(810,85,205,280,"#ffb457")+dot(905,250,70,"#ff6a3d")+`<path d="M585 330q110-70 205 0v35H585zM810 320q100-50 205 20v25H810z" fill="#7a2f4d"/>`+
  `<path d="M530 50h540v70q-45 50-90 0-45 50-90 0-45 50-90 0-45 50-90 0-45 50-90 0-45 50-90 0z" fill="#ff5a3c"/>`+
  box(0,640,W,40,"#ffe3a3")+box(0,680,W,220,"#7a2f4d")+many(5,i=>box(30+i*320,710,280,190,"#8f3a5b",10)+box(140+i*320,730,60,14,"#ffd55c",7))+
  many(13,i=>plate(230+Math.sin(i*.9)*18,612-i*27,95+(i*37%5)*7,["#ff8f6b","#ffd55c","#bfe9e2","#fff4d6"][i%4]))+
  `<path d="M1010 640V470q0-70 70-70t70 70v30" stroke="#dfe8ea" stroke-width="30" fill="none" stroke-linecap="round"/>`+box(960,560,100,22,"#dfe8ea",11)+
  `<path d="M1080 640h420l-20 40h-380z" fill="#c4d3d6"/>`+many(16,i=>bubble(1100+rnd(i)*370,625-rnd(i+40)*70,18+rnd(i+9)*32))+many(9,i=>bubble(1120+rnd(i+70)*360,90+rnd(i+90)*380,14+rnd(i+3)*34)),
 bus: () => box(0,0,W,H,"#3b2a6b")+
  many(26,i=>{const h=120+rnd(i)*330;return box(i*64-10,560-h,66,h,["#241a4a","#2d2159","#1c143c"][i%3])+many(5,j=>rnd(i*7+j)>.45?box(i*64+6+(j%2)*26,580-h+j*38,14,20,"#ffcf5a",2):"")})+
  many(22,i=>dot(rnd(i)*W,430+rnd(i+50)*130,12+rnd(i+7)*38,["#ff5a3c","#ffd55c","#2fd0c0","#ff8fb1"][i%4],'fill-opacity=".55"'))+
  many(70,i=>{const x=rnd(i+200)*W,y=rnd(i+300)*540;return `<path d="M${x} ${y}l-14 ${30+rnd(i)*50}" stroke="#cfe3ff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`})+
  box(0,0,W,60,"#e2402f")+box(0,540,W,60,"#e2402f")+many(4,i=>box(i*530-22,0,44,600,"#e2402f"))+box(0,600,W,300,"#f3dfb5")+box(0,600,W,14,"#b93022")+
  many(4,i=>{const x=60+i*400;return box(x,640,320,280,"#1d6f78",50)+many(12,k=>dot(x+45+(k%4)*76,705+Math.floor(k/4)*70,15,k%2?"#ffd55c":"#ff5a3c"))+`<path d="M${x+20} 660q140-60 280 0" stroke="#ffd55c" stroke-width="16" fill="none" stroke-linecap="round"/>`})+
  many(2,i=>box(395+i*800,60,18,600,"#ffd55c",8)),
 shower: () => tiles("#ff9db0","#ef7f97",100)+
  `<path d="M1600 120h-250q-60 0-60 60v30" stroke="#fff" stroke-width="28" fill="none"/><path d="M1190 270q0-70 100-70t100 70z" fill="#fff"/>`+
  many(11,i=>`<path d="M${1200+i*18} 290l${(i-5)*16} 610" stroke="#e8fbff" stroke-opacity=".75" stroke-width="7" stroke-dasharray="46 26" stroke-dashoffset="${i*31}" stroke-linecap="round"/>`)+
  box(0,46,1120,20,"#ffd55c",10)+
  many(7,i=>`<path d="M${i*74-20} 66h82q14 400-8 834h-82q22-420 8-834z" fill="${i%2?"#2a6fdb":"#fff4d6"}"/>`+dot(i*74+20,56,15,"#fff"))+
  box(560,470,330,22,"#fff",8)+box(600,340,70,130,"#2fb39f",18)+box(616,315,38,30,"#fff",6)+box(695,370,64,100,"#ffd55c",14)+box(710,346,34,28,"#e2402f",6)+`<ellipse cx="830" cy="452" rx="46" ry="18" fill="#7a2f4d"/>`+
  many(18,i=>dot(rnd(i+20)*W,850+rnd(i)*50,60+rnd(i+5)*60,"#fff",'fill-opacity=".8"'))+many(10,i=>bubble(560+rnd(i+30)*600,120+rnd(i+60)*600,14+rnd(i)*30)),
 snow: () => box(0,0,W,H,"#1f5fa8")+dot(1280,190,95,"#fff1c4")+`<path d="M0 520q380-190 800-30t800-60v470H0z" fill="#8fc1ea"/><path d="M0 660q420-150 860-20t740-70v330H0z" fill="#d7ecfb"/><path d="M0 790q500-90 1000 0t600-30v140H0z" fill="#fff"/>`+
  many(13,i=>{const x=40+i*128+rnd(i)*40,y=600+rnd(i+8)*70,s=.7+rnd(i+2)*.7;return `<g transform="translate(${x} ${y}) scale(${s})">${box(-9,0,18,40,"#6b3a2a")}<path d="M0-190l60 90h-26l46 70h-30l40 60H-90l40-60h-30l46-70h-26z" fill="#14543f"/><path d="M0-190l28 42q-28 18-56 0z" fill="#fff"/></g>`})+
  `<g transform="translate(1020 730)"><path d="M0 0q-10-90 40-110 0 60 60 60h90q50 0 60-60 60 60 10 110z" fill="#e2402f"/><path d="M-30 40h300q50 0 40-40M40 0v40M200 0v40" stroke="#ffd55c" stroke-width="12" fill="none" stroke-linecap="round"/></g>`+
  many(80,i=>dot(rnd(i+400)*W,rnd(i+500)*H,3+rnd(i)*6,"#fff")),
 rooftops: () => box(0,0,W,H,"#4a1d52")+
  [[300,230,"#ffd55c"],[760,150,"#ff5a3c"],[1240,260,"#2fd0c0"],[1010,380,"#ff8fb1"],[520,400,"#fff4d6"]].map(([x,y,c],k)=>many(18,i=>{const a=i*Math.PI/9,r=k<3?130:80;return `<path d="M${x+Math.cos(a)*r*.35} ${y+Math.sin(a)*r*.35}L${x+Math.cos(a)*r} ${y+Math.sin(a)*r}" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`+dot(x+Math.cos(a)*(r+20),y+Math.sin(a)*(r+20),5,c)})).join("")+
  many(9,i=>{const x=i*190-60,y=600+rnd(i+3)*90;return `<path d="M${x} ${y+100}l100-110 100 110v300H${x}z" fill="${["#25102e","#331640","#2c1238"][i%3]}"/>`+box(x+135,y-30,34,80,"#1b0a22")+box(x+50,y+140,38,50,"#ffcf5a",4)+box(x+112,y+140,38,50,rnd(i)>.4?"#ffcf5a":"#4a1d52",4)}),
 wallpaper: () => box(0,0,W,H,"#d94f3a")+many(60,i=>{const x=(i%10)*170+(Math.floor(i/10)%2)*85,y=Math.floor(i/10)*160+20;return `<g transform="translate(${x} ${y}) rotate(${i%2?24:-20})"><ellipse rx="24" ry="34" fill="${i%2?"#ffd55c":"#f7836d"}"/>${box(-7,28,14,62,i%2?"#ffd55c":"#f7836d",7)}</g>`}),
};
const sceneSvg = n => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENES[n]()}</svg>`;

// The singers: a hairbrush and a wooden spoon
const face = (y,open) => `<ellipse cx="74" cy="${y}" rx="17" ry="21" fill="#fff"/><ellipse cx="126" cy="${y}" rx="17" ry="21" fill="#fff"/>`+dot(78,y+4,9,"#23122b")+dot(122,y+4,9,"#23122b")+
  (open?`<ellipse cx="100" cy="${y+54}" rx="26" ry="28" fill="#4a0f24"/><path d="M82 ${y+72}q18-18 36 0-18 14-36 0z" fill="#ff8fb1"/>`:`<path d="M78 ${y+44}q22 20 44 0" stroke="#4a0f24" stroke-width="8" fill="none" stroke-linecap="round"/>`);
const singer = (who,open) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 440" width="200" height="440" aria-hidden="true">`+(who===0
  ? many(22,i=>{const a=i/22*Math.PI*2,x=100+Math.cos(a)*76,y=115+Math.sin(a)*96;return `<path d="M${x} ${y}L${100+Math.cos(a)*94} ${115+Math.sin(a)*112}" stroke="#23122b" stroke-width="7" stroke-linecap="round"/>`})+
    `<path d="M82 200h36l10 200q0 30-28 30t-28-30z" fill="#c93a24"/><ellipse cx="100" cy="115" rx="80" ry="100" fill="#ff5a3c"/><ellipse cx="100" cy="115" rx="64" ry="83" fill="#ffc9b0"/>`+face(92,open)
  : `<path d="M84 190h32l8 60v150q0 30-24 30t-24-30V250z" fill="#d99a4e"/><path d="M76 290h48v110q0 30-24 30t-24-30z" fill="#17a899"/><ellipse cx="100" cy="112" rx="76" ry="102" fill="#e8b36a"/><ellipse cx="100" cy="112" rx="60" ry="84" fill="#f7d193"/>`+face(90,open))+`</svg>`;
