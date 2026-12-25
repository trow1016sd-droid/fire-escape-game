/* 所有畫面都是程式畫的向量圖，座標範圍 1600 x 900。 */
const DEFS = `<defs>
<radialGradient id="sk"><stop offset="0" stop-color="#17171c"/><stop offset=".55" stop-color="#1d1d23" stop-opacity=".92"/><stop offset="1" stop-color="#26262d" stop-opacity="0"/></radialGradient>
<radialGradient id="sn"><stop offset="0" stop-color="#d5d8de" stop-opacity=".5"/><stop offset="1" stop-color="#d5d8de" stop-opacity="0"/></radialGradient>
<radialGradient id="hot"><stop offset="0" stop-color="#ff7a2f" stop-opacity=".95"/><stop offset=".5" stop-color="#f2542d" stop-opacity=".5"/><stop offset="1" stop-color="#f2542d" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#141c40"/><stop offset="1" stop-color="#3d4c86"/></linearGradient>
</defs>`;

/* 煙：固定的假亂數，讓每次畫面一致 */
function smoke(kind, x, y, w, h, n) {
  let s = 7, out = '';
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const rx = w * (0.22 + r() * 0.2);
    out += `<ellipse class="puff" style="animation-delay:-${(r() * 9).toFixed(1)}s" cx="${(x + r() * w).toFixed()}" cy="${(y + r() * h).toFixed()}" rx="${rx.toFixed()}" ry="${(rx * 0.7).toFixed()}" fill="url(#${kind === 'thick' ? 'sk' : 'sn'})"/>`;
  }
  return `<g pointer-events="none">${out}</g>`;
}

const flame = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="flick"><path d="M0 0C-70 0-92-52-66-104C-56-82-44-78-38-84C-52-136-10-168 4-214C22-168 74-140 62-82C72-86 78-96 80-108C102-52 66 0 0 0Z" fill="#f2542d"/><path d="M0 0C-44 0-54-36-36-68C-28-56-20-56-16-64C-20-98 2-112 8-140C22-108 48-90 40-52C46-54 50-60 52-68C62-32 40 0 0 0Z" fill="#ffa62b"/><path d="M2 0C-22 0-26-22-14-40C-6-32 0-44 4-66C16-46 30-30 24-14C20-4 12 0 2 0Z" fill="#ffe27a"/></g></g>`;

/* 人物：原點在腳底中央 */
function person(x, y, k, o = {}) {
  const skin = '#f3c29b', c = o.color || '#4f9ad6', arm = `stroke="${c}" stroke-width="34" stroke-linecap="round" fill="none"`;
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26-120V-14M26-120V-14" stroke="#3a4468" stroke-width="36" stroke-linecap="round"/><path d="M-46 0h36M10 0h36" stroke="#23262f" stroke-width="18" stroke-linecap="round"/>
<path d="M-52-270Q0-296 52-270L58-108H-58Z" fill="${c}"/><path d="${o.arms || 'M-46-246L-84-150M46-246L84-150'}" ${arm}/>
<circle cy="-350" r="68" fill="${skin}"/><path d="M-70-350Q-76-432 0-430T70-350Q48-392 4-388T-70-350Z" fill="${o.hair || '#4a2f22'}"/><circle cx="-22" cy="-346" r="7" fill="#33241a"/><circle cx="24" cy="-346" r="7" fill="#33241a"/>${o.shout ? '<ellipse cy="-314" rx="16" ry="19" fill="#8e2f3f"/>' : '<path d="M-16-316q16 12 32 0" stroke="#33241a" stroke-width="6" fill="none" stroke-linecap="round"/>'}${o.extra || ''}</g>`;
}

const city = (x, y, w, h, id) => {
  let b = '';
  [[0, .5, .2], [.17, .3, .18], [.36, .58, .2], [.55, .38, .17], [.7, .62, .3]].forEach(([a, t, c]) => {
    b += `<rect x="${x + w * a}" y="${y + h * t}" width="${w * c}" height="${h}" fill="#222c58"/>`;
    for (let k = 0; k < 3; k++) b += `<rect x="${x + w * (a + c * .25)}" y="${y + h * (t + .08 + k * .11)}" width="${w * .035}" height="${h * .045}" fill="#f5cf7a" opacity="${k % 2 ? .35 : .9}"/>`;
  });
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sky)"/><circle cx="${x + w * .74}" cy="${y + h * .22}" r="${w * .09}" fill="#fdf1c7"/>${b}</g>`;
};

const door = (x, y, w, h) => `<rect x="${x - 22}" y="${y - 22}" width="${w + 44}" height="${h + 22}" fill="#7d5233"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c48a56"/>
<rect x="${x + w * .14}" y="${y + h * .07}" width="${w * .72}" height="${h * .36}" rx="8" fill="#b57b48"/>
<rect x="${x + w * .14}" y="${y + h * .52}" width="${w * .72}" height="${h * .4}" rx="8" fill="#b57b48"/>
<circle cx="${x + w * .9}" cy="${y + h * .5}" r="${w * .055}" fill="#f0d58a"/>`;

const hand = (x, y, k, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">
<path d="M-62 120 L-80 560 L80 560 L62 120Z" fill="#4f9ad6"/><path d="M-66 118h132v44h-132z" fill="#3b7fb8" />
<g fill="#f3c29b" stroke="#d99c70" stroke-width="5" stroke-linejoin="round"><rect x="-62" y="-96" width="29" height="130" rx="14"/><rect x="-31" y="-126" width="30" height="160" rx="15"/><rect x="1" y="-118" width="30" height="152" rx="15"/><rect x="33" y="-88" width="28" height="122" rx="14"/><path d="M-62 10 Q-62 -8 -40 -8 H60 Q62 60 58 124 H-52 Q-66 70 -62 10Z"/><path d="M-56 84 Q-118 50 -112 14 Q-100 -4 -84 18 Q-70 40 -48 44" /></g></g>`;

function bedroom(o = {}) {
  return `<rect width="1600" height="900" fill="#51609c"/><rect y="690" width="1600" height="210" fill="#8a6a52"/><rect y="676" width="1600" height="18" fill="#3e4a80"/>
<g data-spot="window"><rect x="150" y="190" width="370" height="300" rx="8" fill="#e8ecf7"/>${city(170, 210, 330, 260, 'c1')}<path d="M335 210v260M170 340h330" stroke="#e8ecf7" stroke-width="12"/><path d="M120 170h430v24H120z" fill="#d9b13b"/><path d="M130 194h70q-6 170-44 320h-26zM540 194h-70q6 170 44 320h26z" fill="#e8c65a"/></g>
<rect x="590" y="430" width="230" height="20" rx="4" fill="#dba56d"/><path d="M606 450h18v240h-18zM786 450h18v240h-18z" fill="#b98350"/><circle cx="640" cy="350" r="170" fill="url(#lamp)"/><path d="M612 330h64l18 46h-100z" fill="#ffd97a"/><path d="M640 376h8v50h-8zM620 422h48v8h-48z" fill="#e8ecf7"/><path d="M715 392h20v38h-20zM738 380h16v50h-16zM757 396h22v34h-22z" fill="#e2694f"/><path d="M738 380h16v50h-16z" fill="#4fb38a"/>
<g data-spot="door">${door(890, 230, 240, 460)}${o.seal ? '<path d="M872 694q10-44 60-34q40-22 76 2q46-24 80 4q56-14 62 28q-140 20-278 0z" fill="#e2694f"/><path d="M900 676q60-14 110 4M1040 672q40-8 74 8" stroke="#b94c36" stroke-width="6" fill="none"/>' : ''}</g>
${o.leak ? smoke('thin', 880, 620, 250, 70, 9) : ''}
<g data-spot="bath"><rect x="1320" y="250" width="216" height="440" fill="#aab6d8"/><rect x="1338" y="268" width="180" height="422" fill="#dfe8f5"/><path d="M1360 570h136M1360 592h136M1360 614h136" stroke="#aab6d8" stroke-width="8"/><circle cx="1500" cy="480" r="10" fill="#8593bd"/><rect x="1368" y="320" width="120" height="56" rx="10" fill="#3f7fc0"/>${sign(1428, 360, 36, '廁所', '#fff', 700)}</g>
<g data-spot="bag"><path d="M1190 600q0-40 46-40t46 40" fill="none" stroke="#8e2f3f" stroke-width="12"/><rect x="1172" y="592" width="128" height="140" rx="26" fill="#d24b5e"/><rect x="1190" y="660" width="92" height="56" rx="12" fill="#b43a4d"/><rect x="1222" y="650" width="28" height="22" rx="4" fill="#f0d58a"/></g>
${o.fire ? `<path d="M600 470q-30 120 10 210t60 60" stroke="#f4f6fb" stroke-width="9" fill="none"/><rect x="600" y="722" width="170" height="36" rx="10" fill="#f4f6fb" transform="rotate(4 680 740)"/><circle cx="640" cy="740" r="6" fill="#51609c"/><circle cx="740" cy="746" r="6" fill="#51609c"/>${flame(690, 740, 1.15)}${smoke('thin', 560, 60, 330, 420, 12)}${smoke('thick', 520, -40, 420, 70, 7)}` : ''}
<g transform="translate(760 70)"><ellipse rx="66" ry="24" fill="#f4f6fb"/><ellipse cy="10" rx="40" ry="14" fill="#cfd6ea"/><circle class="alarm" cy="14" r="10" fill="#ff4b3a"/><g class="alarm" stroke="#ff8a75" stroke-width="8" fill="none" stroke-linecap="round"><path d="M-92-6q-16 22 0 44M92-6q16 22 0 44"/></g></g>
<path d="M0 900V800Q240 720 520 770Q800 700 1080 780Q1360 740 1600 830V900Z" fill="#3f8f86"/><path d="M0 836Q260 760 520 806Q800 740 1080 814Q1360 776 1600 862" stroke="#6fbab0" stroke-width="14" fill="none"/>`;
}

function touch(isHot) {
  return `<rect width="1600" height="900" fill="#51609c"/><rect x="360" width="880" height="900" fill="#7d5233"/><rect x="410" y="30" width="780" height="870" fill="#c48a56"/><rect x="510" y="110" width="580" height="380" rx="18" fill="#b57b48"/><rect x="510" y="600" width="580" height="300" rx="18" fill="#b57b48"/><circle cx="1130" cy="560" r="34" fill="#f0d58a"/>
${isHot ? `<ellipse class="glow" cx="800" cy="250" rx="520" ry="330" fill="url(#hot)"/><g class="heat" fill="none" stroke="#fff0d0" stroke-width="14" stroke-linecap="round"><path d="M600 300q-30-40 0-80t0-80"/><path d="M1010 300q-30-40 0-80t0-80"/></g><g class="ouch">${hand(850, 500, 1.35, 14)}</g><g fill="#ffe27a" stroke="#d2492a" stroke-width="8" stroke-linejoin="round"><path d="M1090 170l34 42 50-22-10 54 52 20-48 28 16 52-54-14-30 44-26-46-52 14 14-52-48-26 52-22-12-52 50 18z"/></g>${sign(1108, 280, 54, '燙！', '#c23a1e', 900)}` : hand(800, 360, 1.35, 4)}`;
}

function livingGap(x, w) { /* 從房門縫看到的客廳 */
  return `<rect x="${x}" width="${w}" height="900" fill="#f3e3c3"/><rect x="${x}" y="640" width="${w}" height="260" fill="#b98f63"/><rect x="${x}" y="626" width="${w}" height="16" fill="#d8c39a"/>
<rect x="${x + 110}" y="170" width="230" height="150" rx="6" fill="#8a5a3a"/><rect x="${x + 126}" y="186" width="198" height="118" fill="#a9d3e6"/><path d="M${x + 126} 304l60-64 46 40 40-30 52 54z" fill="#5fa777"/>
<rect x="${x + 60}" y="440" width="340" height="130" rx="30" fill="#4c9a8f"/><rect x="${x + 40}" y="530" width="380" height="96" rx="22" fill="#3c8278"/><rect x="${x + 90}" y="470" width="84" height="74" rx="14" fill="#f0c65a"/><path d="M${x + 70} 626v26M${x + 390} 626v26" stroke="#5b3a22" stroke-width="14"/>
<ellipse cx="${x + 230}" cy="760" rx="210" ry="50" fill="#d98a6a"/>`;
}
function peek(kind) {
  return `<rect width="1600" height="900" fill="#51609c"/><rect x="330" width="900" height="900" fill="#7d5233"/><clipPath id="gap"><rect x="760" y="30" width="420" height="870"/></clipPath>
<g clip-path="url(#gap)">${livingGap(760, 420)}${kind === 'thick' ? '<rect x="760" width="420" height="900" fill="#1a1a20" opacity=".86"/>' + smoke('thick', 740, 0, 460, 900, 26) : kind === 'thin' ? '<rect x="760" width="420" height="900" fill="#c9ccd3" opacity=".3"/>' + smoke('thin', 700, 0, 540, 620, 22) : ''}</g>
${kind === 'thick' ? smoke('thick', 700, -40, 420, 130, 9) : kind === 'thin' ? smoke('thin', 700, 0, 380, 160, 8) : ''}
<g data-spot="door"><path d="M380 30L790 -30V930L380 900Z" fill="#c48a56"/><path d="M790-30h26V930h-26z" fill="#9a6a3f"/><path d="M440 110L720 80V460L440 450ZM440 560L720 575V850L440 820Z" fill="#b57b48"/><circle cx="742" cy="520" r="30" fill="#f0d58a"/></g>${hand(700, 640, .95, 12)}`;
}

function corridor() {
  return `<rect width="1600" height="900" fill="#efe3ca"/><path d="M0 900L520 600H1080L1600 900Z" fill="#b9a586"/><path d="M0 0L520 180H1080L1600 0Z" fill="#fbf5e6"/><rect x="520" y="180" width="560" height="420" fill="#e2d4b6"/><path d="M620 40h360l-30 40H650z" fill="#fff"/>
<g data-spot="lift"><path d="M110 210L400 262V668L110 800Z" fill="#8e98ab"/><path d="M140 244L372 284V654L140 756Z" fill="#c5ccd9"/><path d="M256 264V705" stroke="#8e98ab" stroke-width="8"/><rect x="420" y="430" width="34" height="70" rx="8" fill="#5c667a"/><circle cx="437" cy="450" r="8" fill="#ffd97a"/><circle cx="437" cy="480" r="8" fill="#ffd97a"/><rect x="170" y="150" width="170" height="62" rx="10" fill="#5c667a"/>${sign(255, 196, 44, '電梯', '#fff', 700)}</g>
<rect x="600" y="240" width="400" height="360" fill="#6b7280"/><rect x="680" y="196" width="240" height="40" rx="6" fill="#0b8f58"/>${sign(800, 228, 32, '安全梯', '#fff', 700)}
<g data-spot="up"><path d="M600 240H800V600H600Z" fill="#8a92a0"/><path d="M610 600h180v-44h-150zM640 556h150v-44H668zM668 512h122v-44H694zM694 468h96v-44h-70zM720 424h70v-44h-46z" fill="#cfd4dc" stroke="#7a8290" stroke-width="4"/><path d="M660 330l40-46 40 46M700 290v66" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
<g data-spot="down"><path d="M800 240H1000V600H800Z" fill="#59616f"/><path d="M810 470h180v26H830zM830 500h160v26H850zM850 530h140v26H870zM870 560h120v36H890z" fill="#aab1bd" stroke="#59616f" stroke-width="4"/><path d="M810 470V360L990 470" stroke="#e8c65a" stroke-width="12" fill="none"/><path d="M880 330l40 46 40-46M920 370v-66" stroke="#8ff0bd" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
<g data-none><path d="M1200 262L1490 210V800L1200 668Z" fill="#7d5233"/><path d="M1224 286L1462 246V760L1224 650Z" fill="#c48a56"/><circle cx="1250" cy="470" r="13" fill="#f0d58a"/></g>`;
}

function stairs() {
  let st = '';
  for (let i = 0; i < 7; i++) { const y = 330 + i * 26 + i * i * 9, w = 300 + i * 70; st = `<path d="M${800 - w / 2} ${y}h${w}v${60 + i * 12}h-${w}z" fill="${i % 2 ? '#aab1bd' : '#bcc3ce'}"/><path d="M${800 - w / 2} ${y}h${w}v10h-${w}z" fill="#e8c65a"/>` + st; }
  /* 近的階梯在下方，越遠越低越暗 */
  return `<rect width="1600" height="900" fill="#d9d3c3"/><path d="M0 0H1600V120L1000 250H600L0 120Z" fill="#ece7da"/><path d="M600 250H1000V420H600Z" fill="#6b7280"/><path d="M0 120L600 250V420L0 900Z" fill="#c9c2af"/><path d="M1600 120L1000 250V420L1600 900Z" fill="#c9c2af"/>${st}<path d="M60 700L600 330M1540 700L1000 330" stroke="#8e5a3a" stroke-width="22" stroke-linecap="round"/><rect x="1190" y="250" width="220" height="70" rx="8" fill="#0b8f58"/>${sign(1300, 298, 36, '往下↓', '#fff', 700)}
${smoke('thick', 560, 260, 480, 240, 16)}${smoke('thick', 480, 120, 600, 200, 5)}`;
}

const truck = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="0" y="0" width="420" height="150" rx="14" fill="#d8342b"/><path d="M420 30h90l50 60v60H420z" fill="#d8342b"/><path d="M438 46h64l36 46h-100z" fill="#cfe6f5"/><rect y="88" width="560" height="16" fill="#fff"/><g transform="rotate(-8 20 -10)"><rect x="10" y="-34" width="400" height="24" fill="#e8ecf2"/><path d="M50-34v24M100-34v24M150-34v24M200-34v24M250-34v24M300-34v24M350-34v24" stroke="#8e98ab" stroke-width="7"/></g><rect class="alarm" x="446" y="8" width="42" height="24" rx="8" fill="#4aa3ff"/><g fill="#23262f"><circle cx="100" cy="156" r="40"/><circle cx="440" cy="156" r="40"/></g><g fill="#aab1bd"><circle cx="100" cy="156" r="17"/><circle cx="440" cy="156" r="17"/></g></g>`;

const fighter = `<g><path d="M40 330Q40 214 150 214T260 330V360H40Z" fill="#2f3440"/><path d="M40 306h220v20H40z" fill="#f2d13d"/><path d="M132 214h36v146h-36z" fill="#f2d13d"/><circle cx="150" cy="140" r="74" fill="#f3c29b"/><path d="M62 122Q62 30 150 30T238 122Z" fill="#d8342b"/><path d="M46 112h208q8 0 8 12t-8 12H46q-8 0-8-12t8-12z" fill="#b32820"/><path d="M150 46l26 14v24q0 18-26 28-26-10-26-28V60z" fill="#f2d13d"/><circle cx="124" cy="158" r="8" fill="#33241a"/><circle cx="176" cy="158" r="8" fill="#33241a"/><path d="M126 182q24 20 48 0" stroke="#33241a" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;

function windowEnd() {
  return `<rect width="1600" height="900" fill="#51609c"/><rect x="180" y="40" width="1240" height="700" rx="12" fill="#e8ecf7"/>${city(220, 80, 1160, 620, 'c2')}<path d="M220 640H1380V700H220Z" fill="#39415f"/>${truck(330, 520, .8)}
<g transform="translate(920 250)"><path d="M-40 460H380V330H-40Z" fill="#e8ecf2"/><path d="M-40 330H380v16H-40z" fill="#d8342b"/><g transform="translate(20 0)">${fighter}</g></g><rect x="160" y="700" width="1280" height="50" rx="8" fill="#fff"/>
<path d="M90 0h170q-10 420-100 760H90zM1510 0h-170q10 420 100 760h70z" fill="#e8c65a"/><g transform="translate(600 640) rotate(-8)"><rect x="-70" y="-120" width="140" height="240" rx="20" fill="#23262f"/><rect x="-58" y="-98" width="116" height="190" rx="8" fill="#dff5e9"/><text y="16" text-anchor="middle" font-size="60" font-weight="900" fill="#0b7a4b">119</text></g><path d="M500 900q-10-160 50-190 30-4 20 40l-10 50h110l10-60q30-20 40 30t-10 130z" fill="#f3c29b" stroke="#d99c70" stroke-width="5"/>`;
}
function outside() {
  let w = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) w += `<rect x="${200 + c * 120}" y="${110 + r * 110}" width="70" height="66" rx="4" fill="${(r + c) % 3 ? '#39466f' : '#f5cf7a'}"/>`;
  return `<rect width="1600" height="900" fill="url(#sky)"/><circle cx="1300" cy="150" r="64" fill="#fdf1c7"/><path d="M760 700V420h120v-90h150v370zM1240 700V380h200v320z" fill="#222c58"/><rect x="150" y="60" width="540" height="640" fill="#b8866b"/>${w}<rect x="360" y="610" width="120" height="90" fill="#f5e3b5"/><rect y="690" width="1600" height="210" fill="#4b5575"/><path d="M0 800h1600" stroke="#f2d13d" stroke-width="10" stroke-dasharray="90 60"/>${truck(900, 560, 1)}<g transform="translate(640 420)">${fighter}</g>`;
}

/* 大門前（在家裡） */
function frontDoor() {
  return `<rect width="1600" height="900" fill="#f3e3c3"/><rect y="700" width="1600" height="200" fill="#b98f63"/><rect y="684" width="1600" height="18" fill="#d8c39a"/>
<g data-spot="door"><rect x="600" y="130" width="400" height="570" fill="#47536b"/><rect x="626" y="156" width="348" height="544" fill="#6d3f35"/><rect x="664" y="196" width="272" height="200" rx="8" fill="#7f4c40"/><rect x="664" y="440" width="272" height="220" rx="8" fill="#7f4c40"/><circle cx="800" cy="296" r="13" fill="#f0d58a"/><rect x="908" y="400" width="26" height="86" rx="12" fill="#f0d58a"/></g>
<rect x="690" y="70" width="220" height="46" rx="8" fill="#47536b"/>${sign(800, 105, 34, '大門', '#fff', 700)}
<rect x="1100" y="470" width="330" height="214" rx="10" fill="#8a5a3a"/><path d="M1116 540h298M1116 610h298" stroke="#6d4529" stroke-width="10"/><g fill="#d24b5e"><path d="M1140 536q0-34 34-30l36 20q14 4 12 10z"/><path d="M1240 536q0-34 34-30l36 20q14 4 12 10z"/></g><g fill="#4f9ad6"><path d="M1140 606q0-34 34-30l36 20q14 4 12 10z"/><path d="M1240 606q0-34 34-30l36 20q14 4 12 10z"/></g><path d="M1240 470q-30-90 24-120q54 30 24 120z" fill="#4fa06c"/>
<rect x="190" y="210" width="270" height="190" rx="8" fill="#8a5a3a"/><rect x="208" y="228" width="234" height="154" fill="#fdf1c7"/><g fill="#d9855f"><circle cx="270" cy="300" r="26"/><path d="M230 382q0-54 40-54t40 54z"/></g><g fill="#4f9ad6"><circle cx="370" cy="290" r="28"/><path d="M326 382q0-60 44-60t44 60z"/></g><g data-spot="toy" ><rect x="180" y="600" width="250" height="110" rx="12" fill="#4c9a8f"/><circle cx="250" cy="580" r="40" fill="#e2694f"/><rect x="310" y="540" width="70" height="70" rx="8" fill="#f0c65a"/><rect x="180" y="620" width="250" height="90" rx="12" fill="#3c8278"/></g>
<ellipse cx="800" cy="770" rx="290" ry="40" fill="#d98a6a"/>`;
}

/* 站在房門外，房間裡有火 */
function roomExit() {
  return `<rect width="1600" height="900" fill="#f3e3c3"/><rect y="760" width="1600" height="140" fill="#b98f63"/><rect x="478" y="80" width="484" height="690" fill="#7d5233"/><clipPath id="rm"><rect x="506" y="108" width="428" height="662"/></clipPath>
<g clip-path="url(#rm)"><rect x="506" y="108" width="428" height="662" fill="#51609c"/><rect x="506" y="640" width="428" height="140" fill="#8a6a52"/><rect x="560" y="420" width="180" height="16" fill="#dba56d"/><path d="M574 436v210M726 436v210" stroke="#b98350" stroke-width="16"/>${flame(690, 690, 1.7)}${smoke('thick', 480, 90, 480, 150, 13)}${smoke('thin', 500, 200, 440, 220, 10)}</g>
<g data-spot="door"><path d="M962 108L1290 40V850L962 770Z" fill="#c48a56"/><path d="M1010 170L1240 128V410L1010 416ZM1010 480L1240 484V764L1010 710Z" fill="#b57b48"/><circle cx="1244" cy="450" r="26" fill="#f0d58a"/></g>${hand(1210, 560, .9, 6)}<rect x="120" y="250" width="230" height="160" rx="6" fill="#8a5a3a"/><rect x="138" y="268" width="194" height="124" fill="#a9d3e6"/>`;
}

function kitchen(big) {
  let tiles = '';
  for (let i = 0; i < 9; i++) tiles += `<path d="M${430 + i * 90} 150V520" stroke="#cfe0dc" stroke-width="5"/>`;
  for (let i = 0; i < 4; i++) tiles += `<path d="M430 ${220 + i * 80}H1240" stroke="#cfe0dc" stroke-width="5"/>`;
  return `<rect width="1600" height="900" fill="#e6efe9"/>${tiles}<rect y="740" width="1600" height="160" fill="#b9a586"/>
<path d="M690 0h220v150H690z" fill="#aab1bd"/><path d="M640 150h320l40 70H600z" fill="#8e98ab"/><rect x="600" y="220" width="400" height="24" fill="#6b7280"/>
<rect x="430" y="520" width="810" height="30" rx="6" fill="#f6f7f4"/><rect x="430" y="550" width="810" height="200" fill="#7fb3a8"/><path d="M632 550v200M968 550v200" stroke="#5f978b" stroke-width="8"/><rect x="646" y="570" width="308" height="160" rx="10" fill="#3a4152"/><rect x="676" y="600" width="248" height="100" rx="8" fill="#59616f"/><rect x="660" y="506" width="280" height="16" rx="6" fill="#3a4152"/>
<path d="M690 440h220l-20 66H710z" fill="#23262f"/><path d="M906 452h150" stroke="#23262f" stroke-width="18" stroke-linecap="round"/>
${big ? `<path d="M680 440q120-70 240 0z" fill="#c5ccd9"/><circle cx="800" cy="398" r="13" fill="#59616f"/>${flame(720, 236, .95)}${flame(800, 226, 1.25)}${flame(890, 236, .95)}${smoke('thick', 520, -60, 560, 90, 12)}` : `${flame(800, 446, 1.05)}${flame(745, 446, .6)}${flame(858, 446, .6)}`}
<rect x="1290" y="190" width="240" height="560" rx="18" fill="#f6f7f4"/><path d="M1290 410h240" stroke="#c5ccd9" stroke-width="8"/><path d="M1318 310v70M1318 440v90" stroke="#8e98ab" stroke-width="14" stroke-linecap="round"/>
<g data-spot="ext"><rect x="1110" y="604" width="76" height="150" rx="26" fill="#d8342b"/><rect x="1134" y="578" width="28" height="30" fill="#23262f"/><path d="M1130 580h56" stroke="#23262f" stroke-width="12" stroke-linecap="round"/><path d="M1134 594q-46 10-40 80" stroke="#23262f" stroke-width="10" fill="none"/><rect x="1122" y="654" width="52" height="46" fill="#fff"/></g>
<g data-spot="water"><path d="M470 440h110l-12 80h-86z" fill="#4f9ad6"/><path d="M470 440h110l-3 18H473z" fill="#a9d3e6"/></g>${person(300, 830, 1.5, { color: '#d9855f', shout: true, arms: big ? 'M-46-246L-104-300M46-246L104-300' : 'M-46-246L-84-150M46-246L84-150' })}`;
}

function sleeve(out) {
  const arm = (sx, rot) => `<g transform="translate(${sx} 470) rotate(${rot})"><path d="M-58 90L-84 560H84L58 90Z" fill="#4f9ad6"/><path d="M-62 86H62v36H-62z" fill="#3b7fb8"/><g fill="#f3c29b" stroke="#d99c70" stroke-width="5"><path d="M-50 90Q-60 0-46-40Q0-70 46-40Q60 0 50 90Z"/><path d="M-22-46v52M2-52v54M26-46v50" fill="none"/><path d="M${sx < 800 ? '46-6q40 0 44 40t-40 30' : '-46-6q-40 0-44 40t40 30'}"/></g></g>`;
  return `<rect width="1600" height="900" fill="#f3e3c3"/><rect y="600" width="1600" height="300" fill="#b98f63"/><rect y="586" width="1600" height="16" fill="#d8c39a"/><rect x="980" y="330" width="460" height="170" rx="36" fill="#4c9a8f"/><rect x="950" y="450" width="520" height="130" rx="28" fill="#3c8278"/><rect x="240" y="150" width="250" height="170" rx="6" fill="#8a5a3a"/><rect x="258" y="168" width="214" height="134" fill="#a9d3e6"/>
${out ? person(820, 640, 1.15, { color: '#d9855f', arms: 'M-46-246L-84-150M46-246L78-300', extra: '<rect x="60" y="-376" width="30" height="62" rx="7" fill="#23262f"/>' }) : ''}${arm(560, 12)}${arm(1060, -12)}
${out ? `<g transform="translate(560 470) rotate(12)"><path d="M-66 190q30-34 60-6t58-8l8 90q-60 34-128 4z" fill="#3a4152"/></g>${smoke('thin', 420, 500, 200, 110, 5)}` : `${flame(505, 730, 1.35)}${flame(560, 640, .8)}`}`;
}

/* 以下是「比一比」用的圖 */
const thickBack = () => `<rect width="1600" height="900" fill="#3c4157"/><rect y="740" width="1600" height="160" fill="#8a6a52"/>${smoke('thick', 100, -40, 1400, 330, 20)}`;
function towelFace() {
  return thickBack() + person(800, 850, 1.75, { arms: 'M-46-240L-92-280L-34-310M46-240L92-280L34-310', extra: '<rect x="-52" y="-338" width="104" height="52" rx="12" fill="#e2694f"/><path d="M-40-312h80" stroke="#b94c36" stroke-width="5"/>' });
}
function towelDoor() {
  return `<rect width="1600" height="900" fill="#51609c"/><rect y="700" width="1600" height="200" fill="#8a6a52"/>${door(520, -260, 560, 960)}<path d="M470 716q20-84 130-64q90-44 180 4q104-50 190 8q130-28 160 52q-330 36-660 0z" fill="#e2694f"/><path d="M540 690q140-32 260 8M880 682q90-18 180 16" stroke="#b94c36" stroke-width="10" fill="none"/>`;
}
function plasticDoor() {
  return `<rect width="1600" height="900" fill="#51609c"/><rect y="760" width="1600" height="140" fill="#8a6a52"/><rect x="500" y="60" width="600" height="700" fill="#1f1f26"/>${smoke('thick', 500, 60, 600, 600, 16)}
<path d="M530 90H1070V430q-26 90-60 20t-70 40t-80-10t-76 50t-70-60t-60 30t-64-60t-60-10z" fill="#dfe8f5"/><path d="M530 760V640q60-60 120 0t130-10t120 20t170-20V760Z" fill="#dfe8f5"/><path d="M590 700h420" stroke="#aab6d8" stroke-width="14"/><rect x="655" y="180" width="290" height="90" rx="14" fill="#3f7fc0"/>${sign(800, 244, 56, '塑膠門', '#fff', 700)}${smoke('thick', 420, -60, 760, 90, 9)}`;
}
function woodDoor() {
  return `<rect width="1600" height="900" fill="#51609c"/><rect y="760" width="1600" height="140" fill="#8a6a52"/>${door(530, 90, 540, 670)}<rect x="690" y="180" width="220" height="90" rx="14" fill="#7d5233"/>${sign(800, 244, 56, '木門', '#fff', 700)}`;
}
function adultFight() {
  return `<rect width="1600" height="900" fill="#e6efe9"/><rect y="760" width="1600" height="140" fill="#b9a586"/>${flame(1240, 800, 1.1)}<path d="M760 560L1210 640V780L760 580Z" fill="#fff" opacity=".85"/>${person(520, 840, 1.75, { color: '#d9855f', arms: 'M-46-246L20-170M46-246L104-170' })}<g transform="rotate(8 680 580)"><rect x="620" y="520" width="80" height="170" rx="28" fill="#d8342b"/><rect x="646" y="492" width="28" height="32" fill="#23262f"/><path d="M660 506q80-10 110 60" stroke="#23262f" stroke-width="14" fill="none"/></g>`;
}
function childShout() {
  return `<rect width="1600" height="900" fill="#f3e3c3"/><rect y="760" width="1600" height="140" fill="#b98f63"/>${person(560, 850, 1.6, { shout: true, arms: 'M-46-246L-110-290M46-246L30-300' })}<path d="M800 130h560q40 0 40 40v170q0 40-40 40H900l-150 90 60-110q-50-10-50-60V170q0-40 40-40z" fill="#fff" stroke="#23262f" stroke-width="9"/>${sign(1082, 290, 96, '失火了！', '#c23a1e', 900)}`;
}

const SCENES = {
  /* 橫式畫面：[內容, 視線焦點 x, 焦點 y]，裁切時以焦點為中心 */
  bedroom: () => [bedroom(), 1060, 470],
  bedroomShut: () => [bedroom({ leak: true }), 1060, 520],
  bedroomSealed: () => [bedroom({ seal: true }), 500, 430],
  touchHot: () => [touch(true), 860, 360],
  touchCool: () => [touch(false), 800, 360],
  peekThick: () => [peek('thick'), 850, 380],
  peekThin: () => [peek('thin'), 850, 380],
  peekClear: () => [peek('clear'), 850, 380],
  frontDoor: () => [frontDoor(), 800, 420],
  roomFire: () => [bedroom({ fire: true }), 840, 500],
  roomExit: () => [roomExit(), 880, 440],
  kitchen: () => [kitchen(false), 760, 440],
  kitchenBig: () => [kitchen(true), 760, 330],
  sleeveFire: () => [sleeve(false), 640, 560],
  sleeveOut: () => [sleeve(true), 760, 500],
  towelFace: () => [towelFace(), 800, 450],
  towelDoor: () => [towelDoor(), 800, 450],
  woodDoor: () => [woodDoor(), 800, 450],
  plasticDoor: () => [plasticDoor(), 800, 450],
  adultFight: () => [adultFight(), 800, 450],
  childShout: () => [childShout(), 800, 450],
  corridor: () => [corridor(), 800, 440],
  stairSmoke: () => [stairs(), 800, 420],
  window: () => [windowEnd(), 1000, 440],
  outside: () => [outside(), 900, 500]
};

/* 直式畫面：手機，以及橫放平板左側的場景。
 * 每個畫面：[內容, 看現場時的範圍, 選做法時的範圍]，範圍是 [左, 上, 右, 下]，會完整放進可見區域。
 * 範圍外的牆和地板也要畫，因為螢幕比例不同時會露出來。 */
const backdrop = (top, bottom, y) => `<rect x="-1500" y="-2500" width="4600" height="${2500 + y}" fill="${top}"/><rect x="-1500" y="${y}" width="4600" height="2500" fill="${bottom}"/>`;
const column = (x, w, fill, y = -2500, h = 5500) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

/* 從橫式畫面取出單一物件，直式版共用同一份圖 */
const pick = (body, spot) => {
  const box = document.createElement('div');
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  return box.querySelector(`[data-spot="${spot}"]`).outerHTML;
};

function bedroomTall(o = {}) {
  return `${backdrop('#51609c', '#8a6a52', 985)}<rect x="-1500" y="971" width="4600" height="18" fill="#3e4a80"/>
<g transform="translate(450 235) scale(1.25)"><ellipse rx="66" ry="24" fill="#f4f6fb"/><ellipse cy="10" rx="40" ry="14" fill="#cfd6ea"/><circle class="alarm" cy="14" r="10" fill="#ff4b3a"/><path class="alarm" d="M-92-6q-16 22 0 44M92-6q16 22 0 44" stroke="#ff8a75" stroke-width="8" fill="none" stroke-linecap="round"/></g>
<g data-spot="window"><rect x="36" y="410" width="250" height="300" rx="8" fill="#e8ecf7"/>${city(54, 428, 214, 264, 'c3')}<path d="M161 428v264M54 560h214" stroke="#e8ecf7" stroke-width="11"/><path d="M14 392h294v22H14z" fill="#d9b13b"/><path d="M20 414h50q-4 180-30 330H20zM302 414h-50q4 180 30 330h20z" fill="#e8c65a"/></g>
<g data-spot="door">${door(345, 440, 272, 532)}${o.seal ? '<g transform="translate(-663 190) scale(1.133)"><path d="M872 694q10-44 60-34q40-22 76 2q46-24 80 4q56-14 62 28q-140 20-278 0z" fill="#e2694f"/><path d="M900 676q60-14 110 4M1040 672q40-8 74 8" stroke="#b94c36" stroke-width="6" fill="none"/></g>' : ''}</g>
${o.leak ? smoke('thin', 335, 880, 290, 90, 10) : ''}
<g data-spot="bath"><rect x="672" y="490" width="196" height="482" fill="#aab6d8"/><rect x="688" y="506" width="164" height="466" fill="#dfe8f5"/><path d="M706 860h128M706 884h128" stroke="#aab6d8" stroke-width="8"/><circle cx="836" cy="740" r="10" fill="#8593bd"/><rect x="694" y="556" width="152" height="66" rx="10" fill="#3f7fc0"/>${sign(770, 604, 44, '廁所')}</g>
${o.fire ? `<path d="M40 760q-20 120 20 200t50 50" stroke="#f4f6fb" stroke-width="9" fill="none"/><rect x="76" y="1000" width="170" height="36" rx="10" fill="#f4f6fb"/><circle cx="110" cy="1018" r="6" fill="#51609c"/><circle cx="212" cy="1018" r="6" fill="#51609c"/>${flame(162, 1012, 1.15)}${smoke('thin', 20, 330, 330, 430, 12)}${smoke('thick', 0, 200, 420, 80, 7)}` : `<g transform="translate(-1055 288)">${pick(bedroom(), 'bag')}</g>`}
<path d="M-1500 3000V1130Q-700 1070 0 1120Q160 1060 330 1100Q520 1050 700 1110Q1400 1070 3100 1130V3000Z" fill="#3f8f86"/>`;
}

function corridorTall() {
  const side = corridor();
  return `${backdrop('#efe3ca', '#b9a586', 960)}<rect x="-1500" y="944" width="4600" height="18" fill="#d8c39a"/>
<g data-spot="lift"><rect x="40" y="470" width="290" height="490" fill="#8e98ab"/><rect x="66" y="496" width="238" height="464" fill="#c5ccd9"/><path d="M185 496v464" stroke="#8e98ab" stroke-width="8"/><rect x="345" y="690" width="34" height="80" rx="8" fill="#5c667a"/><circle cx="362" cy="714" r="8" fill="#ffd97a"/><circle cx="362" cy="746" r="8" fill="#ffd97a"/><rect x="85" y="376" width="200" height="74" rx="10" fill="#5c667a"/>${sign(185, 430, 54, '電梯')}</g>
<g transform="translate(-320 180) scale(1.2 1.3)">${pick(side, 'up')}${pick(side, 'down')}</g><rect x="500" y="376" width="280" height="74" rx="10" fill="#0b8f58"/>${sign(640, 430, 54, '安全梯')}`;
}

const touchTall = hot => column(-1500, 4600, '#51609c') + column(360, 880, '#7d5233') + column(410, 780, '#c48a56') + touch(hot);
const peekTall = kind => backdrop('#51609c', '#8a6a52', 900) + '<rect x="330" y="-60" width="900" height="70" fill="#7d5233"/>' + peek(kind);
const kitchenTall = big => backdrop('#e6efe9', '#b9a586', 740) + column(690, 220, '#aab1bd', -2500, 2510) + kitchen(big);
const stairsTall = () => backdrop('#ece7da', '#c9c2af', 450) + column(440, 720, '#bcc3ce', 890, 2100) + stairs();
const windowTall = () => column(-1500, 4600, '#51609c') + column(90, 170, '#e8c65a', -2500, 2510) + column(1340, 170, '#e8c65a', -2500, 2510) + windowEnd();
const homeTop = '#f3e3c3', homeFloor = '#b98f63';

const TALL = {
  bedroom: () => [bedroomTall(), [0, 180, 900, 1070], [0, 385, 900, 1040]],
  bedroomShut: () => [bedroomTall({ leak: true }), [0, 180, 900, 1070], [0, 385, 900, 1040]],
  bedroomSealed: () => [bedroomTall({ seal: true }), [0, 180, 900, 1070], [0, 385, 900, 1040]],
  roomFire: () => [bedroomTall({ fire: true }), [0, 180, 900, 1070], [0, 385, 900, 1050]],
  touchHot: () => [touchTall(true), [360, 40, 1240, 900]],
  touchCool: () => [touchTall(false), [360, 40, 1240, 900]],
  peekThick: () => [peekTall('thick'), [330, -40, 1230, 900]],
  peekThin: () => [peekTall('thin'), [330, -40, 1230, 900]],
  peekClear: () => [peekTall('clear'), [330, -40, 1230, 900]],
  frontDoor: () => [backdrop(homeTop, homeFloor, 700) + frontDoor(), [500, 50, 1450, 820]],
  corridor: () => [corridorTall(), [0, 340, 900, 1000]],
  stairSmoke: () => [stairsTall(), [400, 80, 1420, 900]],
  roomExit: () => [backdrop(homeTop, homeFloor, 760) + roomExit(), [440, 40, 1310, 860]],
  kitchen: () => [kitchenTall(false), [170, 120, 1200, 850]],
  kitchenBig: () => [kitchenTall(true), [170, 60, 1200, 850]],
  sleeveFire: () => [backdrop(homeTop, homeFloor, 600) + sleeve(false), [380, 300, 1240, 900]],
  sleeveOut: () => [backdrop(homeTop, homeFloor, 600) + sleeve(true), [380, 100, 1240, 900]],
  window: () => [windowTall(), [320, 40, 1290, 860]],
  outside: () => [backdrop('#141c40', '#4b5575', 690) + outside(), [150, 40, 1470, 860]]
};

const drawScene = (name, tall) => {
  const wrap = body => `<svg viewBox="0 0 1600 900" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${DEFS}${body}</svg>`;
  if (tall) {
    const [body, look, choose = look] = TALL[name]();
    return { look, choose, svg: wrap(body) };
  }
  const [body, x, y] = SCENES[name]();
  return { x, y, svg: wrap(body) };
};
const FIGHTER = `<svg viewBox="30 20 240 340" aria-hidden="true">${fighter}</svg>`;
