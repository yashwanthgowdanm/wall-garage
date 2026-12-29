const $ = id => document.getElementById(id);
// Shelf units in the order they hang: A to D on top, E to H underneath
const UNITS = {A: 'Movies and heroes', B: 'Hot Wheels originals', C: 'Hot rods and engines', D: 'American metal', E: 'Dream cars', F: 'Matchbox and work vehicles', G: 'Japan and rally', H: 'Europe'};
const ZONES = Object.keys(UNITS);
const PINS = GARAGE.filter(i => i.bay[0] === 'P');
const label = code => code[0] === 'P' ? 'Pin ' + code[1] : code;
const PAINT = {red:'#c81e25',orange:'#ee7220',yellow:'#f6c816',green:'#24924a',teal:'#168b92',blue:'#1f5fd0',purple:'#6b3fa6',pink:'#f0a3c5',gold:'#c39a3a',black:'#0c0d0f',gray:'#8f969c',white:'#fff'};
const KINDS = [['', 'All'], ['car', 'Cars'], ['lego', 'LEGO']];
const byBay = new Map(GARAGE.map(i => [i.bay, i]));
const cars = GARAGE.filter(i => i.kind === 'car').length;
const lego = GARAGE.filter(i => i.kind === 'lego').length;
// Add ?check to the address to list only the names still to be confirmed
const checking = new URLSearchParams(location.search).has('check');
const state = {q: '', kind: '', color: ''};
let shown = GARAGE;

const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const pressed = (n, on) => (n.setAttribute('aria-pressed', on), n);
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

$('count').textContent = `${cars} cars and ${lego} LEGO pieces, parked indoors.`;

// The front row under the lights. Swap in any bays you like
$('lineup').append(...['E34', 'C26', 'E24', 'E23', 'E16', 'E27', 'D27'].map(code => {
  const i = byBay.get(code), src = `img/cars/${code}.webp`;
  return el('button', {type: 'button', title: i.name, ariaLabel: `${i.name}, bay ${code}`, onclick: () => open(code)},
    el('img', {src, alt: ''}), el('img', {src, alt: '', className: 'mirror'}));
}));

// The wall, with a keychain pin at each spot where four units meet
for (const z of ZONES) {
  $('map').append(el('a', {href: '#' + z, className: 'z' + z, onclick: () => clear()},
        el('img', {src: `img/shelves/${z}-small.webp`, alt: ''}),
        el('b', {textContent: z, ariaLabel: `Shelf unit ${z}, ${UNITS[z]}`})));
}
PINS.forEach((i, n) => {
  const pin = el('button', {type: 'button', title: i.name, ariaLabel: `${i.name}, ${label(i.bay)}`, onclick: () => open(i.bay)}, el('img', {src: `img/cars/${i.bay}.webp`, alt: ''}));
  pin.style.left = (n + 1) * 25 + '%';
  $('map').append(pin);
});

// Crazy numbers, worked out from garage.js so they grow with the collection
const NOT_FIGURES = ['ATM', 'TIE Advanced', 'Red brick keychain'];
const figures = GARAGE.filter(i => i.kind === 'lego' && !NOT_FIGURES.includes(i.name)).length;
const races = cars * (cars - 1) / 2;
const jam = cars * 3 * 64 / 12; // feet, at real size
let zeros = 0; // log10 of the number of ways to order every item
for (let n = 2; n <= GARAGE.length; n++) zeros += Math.log10(n);
const num = (n, d = 0) => n.toLocaleString('en-US', {maximumFractionDigits: d});
$('odds').append(el('strong', {}, '10', el('sup', {textContent: Math.floor(zeros)})),
  el('p', {}, `ways to rearrange all ${GARAGE.length} items on the wall. The observable universe only has about 10`, el('sup', {textContent: '80'}), ' atoms.'));
for (const [big, text] of [
  [num(races), `drag races for every car to face every other car once. At one a minute, that is ${num(races / 1440, 1)} days without sleep.`],
  [num(jam) + ' ft', `of traffic if the cars were real and parked bumper to bumper. The toys themselves would stretch ${num(cars / 4)} ft.`],
  [num(64 ** 3), 'toy cars take up as much space as one real one.'],
  [num(cars / figures, 1), `cars for each of the ${figures} minifigs. They need more drivers.`],
]) $('numbers').append(el('div', {}, el('dt', {textContent: big}), el('dd', {textContent: text})));

// Speedometer, needle at the scale speed
(function gauge() {
  const top = 360, speed = 320, at = v => (v / top * 240 - 210) * Math.PI / 180;
  const pt = (v, r) => `${(150 + r * Math.cos(at(v))).toFixed(1)} ${(150 + r * Math.sin(at(v))).toFixed(1)}`;
  let ticks = '', marks = '';
  for (let v = 0; v <= top; v += 10) ticks += `<path d="M${pt(v, 136)}L${pt(v, v % 40 ? 128 : 118)}" stroke="${v >= 300 ? '#ff4a3d' : '#fff'}" stroke-width="${v % 40 ? 1.5 : 3.5}"/>`;
  for (let v = 0; v <= top; v += 40) { const [x, y] = pt(v, 100).split(' '); if (v !== speed) marks += `<text x="${x}" y="${+y + 5}">${v}</text>`; }
  const deg = speed / top * 240 - 210;
  $('gauge').innerHTML = `<svg viewBox="0 0 300 300" role="img" aria-label="Speedometer reading ${speed} miles per hour">
    <defs><linearGradient id="g-rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="#7d848b"/><stop offset=".55" stop-color="#e9edf0"/><stop offset="1" stop-color="#50565c"/></linearGradient>
    <radialGradient id="g-face" cx=".5" cy=".35" r=".75"><stop stop-color="#33383e"/><stop offset="1" stop-color="#0d0f11"/></radialGradient></defs>
    <circle cx="150" cy="150" r="149" fill="url(#g-rim)"/><circle cx="150" cy="150" r="141" fill="url(#g-face)"/>${ticks}
    <g fill="#fff" font-size="15" font-weight="600" text-anchor="middle">${marks}</g>
    <g class="needle" style="--deg:${deg}deg"><path d="M126 146L262 149.2V150.8L126 154Z" fill="#ff4a3d"/></g>
    <circle cx="150" cy="150" r="15" fill="url(#g-rim)"/><circle cx="150" cy="150" r="10" fill="#1a1d20"/>
    <text x="150" y="222" fill="#fff" font-size="38" font-weight="750" text-anchor="middle">${speed}</text><text x="150" y="243" fill="#c5cbd1" font-size="14" text-anchor="middle">mph</text></svg>
    <p>is the scale speed of a car rolling across the floor at just 5 mph.</p>`;
})();

function bay(item) {
  return el('li', {className: 'bay'},
    el('button', {type: 'button', onclick: () => open(item.bay)},
      el('span', {className: 'spot'}, el('img', {src: `img/cars/${item.bay}.webp`, alt: '', loading: 'lazy', width: 440, height: 550})),
      el('span', {className: 'lab'}, el('b', {textContent: label(item.bay)}), el('span', {className: 'n', textContent: item.name}))));
}
function shelf(items) {
  const ul = el('ul', {className: 'shelf'}, ...items.map(bay));
  ul.style.setProperty('--n', Math.max(items.length, 5));
  return ul;
}

function draw() {
  const words = plain(state.q).split(/\s+/).filter(Boolean);
  const filtered = words.length || state.kind || state.color || checking;
  shown = !filtered ? GARAGE : GARAGE.filter(i => {
    const text = plain(`${i.bay} ${label(i.bay)} ${i.name} ${i.color} ${i.kind === 'lego' ? 'lego minifig' : i.kind} ${i.note}`);
    return words.every(w => text.includes(w)) && (!state.kind || i.kind === state.kind)
      && (!state.color || i.color === state.color) && (!checking || i.check);
  });
  if (!filtered) {
    $('main').replaceChildren(...ZONES.map(z => el('section', {className: 'zone z' + z, id: z},
      el('div', {className: 'pillar'}, el('h2', {}, el('b', {textContent: z}), el('span', {textContent: UNITS[z]}))),
      el('div', {}, ...['1', '2', '3'].map(s => shelf(GARAGE.filter(i => i.bay.startsWith(z + s))))))),
      el('section', {className: 'zone zP', id: 'P'}, el('div', {className: 'pillar'}, el('h2', {}, el('span', {textContent: 'Keychain pins'}))), el('div', {}, shelf(PINS))));
  } else {
    const n = shown.length;
    const title = checking ? `${n} names to confirm` : n ? `${n} parked here` : 'Nothing parked under that';
    $('main').replaceChildren(el('section', {className: 'results', id: 'results'},
      el('h2', {textContent: title, role: 'status'}), shelf(shown),
      ...(checking ? [] : [el('button', {type: 'button', className: 'reset', textContent: 'Show the whole wall', onclick: clear})])));
  }
  for (const b of $('kinds').children) pressed(b, b.value === state.kind);
  for (const b of $('paints').children) pressed(b, b.value === state.color);
}
function clear() {
  Object.assign(state, {q: '', kind: '', color: ''});
  $('q').value = '';
  draw();
}

for (const [value, label] of KINDS)
  $('kinds').append(el('button', {type: 'button', value, textContent: label, onclick: () => { state.kind = value; draw(); }}));
for (const [name, hex] of Object.entries(PAINT)) {
  const chip = el('span');
  chip.style.setProperty('--p', hex);
  $('paints').append(el('button', {type: 'button', value: name, title: name, ariaLabel: name,
    onclick: () => { state.color = state.color === name ? '' : name; draw(); }}, chip));
}
$('q').oninput = e => { state.q = e.target.value; draw(); };
$('finder').onsubmit = e => { e.preventDefault(); $('q').blur(); };

let now = null;
function open(code) {
  const i = byBay.get(code);
  if (!i) return;
  now = i;
  const z = i.photo || i.bay[0], d = $('detail');
  d.className = 'z' + i.bay[0];
  $('d-img').src = `img/cars/${i.bay}.webp`;
  $('d-img').alt = i.name;
  $('d-bay').textContent = label(i.bay);
  $('d-name').textContent = i.name;
  $('d-note').textContent = i.note;
  $('d-shelf').src = `img/shelves/${z}.webp`;
  $('d-shelf').alt = `Shelf unit ${z}, with ${i.name} marked`;
  const [l, t, w, h] = i.at;
  Object.assign($('d-ring').style, {left: l + '%', top: t + '%', width: w + '%', height: h + '%'});
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  history.replaceState(null, '', '#' + i.bay);
}
function step(by) {
  const list = shown.includes(now) ? shown : GARAGE;
  open(list[(list.indexOf(now) + by + list.length) % list.length].bay);
}
$('d-prev').onclick = () => step(-1);
$('d-next').onclick = () => step(1);
$('d-close').onclick = () => $('detail').close();
$('detail').onclick = e => { if (e.target === $('detail')) $('detail').close(); };
$('detail').onkeydown = e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
$('detail').onclose = () => history.replaceState(null, '', location.pathname + location.search);

// Prices and stats
(function stats() {
  const usd = (n, d = 0) => n.toLocaleString('en-US', {style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d});
  const num = n => Math.round(n).toLocaleString('en-US');
  const other = GARAGE.length - cars - lego;
  const minifigs = lego - SETS.flat().length - SINGLES.length - KEYCHAINS.length;
  const paid = {car: cars * RATES.car, set: SETS.length * RATES.set, minifig: minifigs / MINIFIG_DEAL.count * MINIFIG_DEAL.price,
    single: SINGLES.reduce((sum, s) => sum + s.price, 0), keychain: KEYCHAINS.length * RATES.keychain, other: other * RATES.other};
  const total = Object.values(paid).reduce((a, b) => a + b, 0);
  const rows = [['Cars', `${cars} at ${usd(RATES.car, 2)}`, usd(paid.car, 2)],
    ['LEGO sets', `${SETS.length} at ${usd(RATES.set, 2)}`, usd(paid.set, 2)],
    ['LEGO minifigs', `${minifigs} at ${MINIFIG_DEAL.count} for ${usd(MINIFIG_DEAL.price)}`, usd(paid.minifig, 2)],
    ...SINGLES.map(s => [GARAGE.find(i => i.bay === s.bay).name, `1 at ${usd(s.price, 2)}`, usd(s.price, 2)]),
    ['LEGO keychains', `${KEYCHAINS.length} at ${usd(RATES.keychain, 2)}`, usd(paid.keychain, 2)]];
  if (other) rows.push(['Cactus', `${other} at ${usd(RATES.other, 2)}`, usd(paid.other, 2)]);
  rows.push(['Total', '', usd(total, 2)]);
  $('rates').tBodies[0].append(...rows.map(([a, b, c]) =>
    el('tr', {}, el('th', {scope: 'row', textContent: a}), el('td', {textContent: b}), el('td', {textContent: c}))));

  const list = (id, items) => $(id).append(...items.map(([n, text]) =>
    el('div', {}, el('dt', {textContent: n}), el('dd', {textContent: text}))));
  list('facts', [
    [`${(cars / 22.5).toFixed(1)} seconds`, `is all Mattel needs to make this many cars. It turns out about 22.5 Hot Wheels toys every second.`],
    [`${num(175000 / RATES.car)} cars`, `is what you could buy for the price of one: the pink 1969 Beach Bomb prototype, appraised at around $175,000.`],
    [`${num(30000 / cars)} walls`, `like this one would match the Guinness World Record collection of 30,000 different Hot Wheels.`],
    [`${(cars / 50).toFixed(1)} kids`, `is how many average American childhoods are parked here, at 50 Hot Wheels each.`],
  ]);

  // Hard to believe, but true
  const fall = Math.sqrt(2 * 32.174 * 5) * 3600 / 5280 * 64; // off a 5 ft shelf, times 64
  const doublings = Math.ceil(Math.log2(8e9 / cars));
  $('hang').onclick = () => open('E36');
  $('wow').append(...[
    [`${num(fall)} mph`, 'is the scale speed of a car that falls off a 5 ft high shelf. It breaks the sound barrier in about half a second.'],
    [`${doublings} doublings`, `is all it takes. Double these ${cars} cars ${doublings} times and you pass 8 billion, roughly every Hot Wheels ever made.`],
    ['915,103,765', 'ways to snap six ordinary LEGO bricks together. It took a mathematician and a computer to count them.'],
    ['381 million', 'tires came out of LEGO in 2010. The biggest tire maker in the world is a toy company.'],
    ['950 pounds', 'is about what one LEGO brick can hold before it gives way. That is a horse, standing on a single brick.'],
  ].map(([n, text]) => el('div', {}, el('dt', {textContent: n}), el('dd', {textContent: text}))));

  const tally = {};
  for (const i of GARAGE) if (i.kind === 'car') tally[i.color] = (tally[i.color] || 0) + 1;
  const ranked = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  $('bars').append(...ranked.map(([name, n]) => {
    const bar = el('i');
    bar.style.setProperty('--p', PAINT[name]);
    bar.style.setProperty('--w', n / ranked[0][1]);
    return el('li', {}, el('button', {type: 'button', title: `Show the ${name} cars`, onclick: () => {
      Object.assign(state, {q: '', kind: 'car', color: name});
      $('q').value = '';
      draw();
      $('finder').scrollIntoView();
    }}, el('span', {className: 'name', textContent: name[0].toUpperCase() + name.slice(1)}),
      el('span', {className: 'track'}, bar, el('b', {textContent: n}))));
  }));

  const shelves = {};
  const parked = GARAGE.filter(i => !PINS.includes(i));
  for (const i of parked) shelves[i.bay.slice(0, 2)] = (shelves[i.bay.slice(0, 2)] || 0) + 1;
  const [busy, most] = Object.entries(shelves).sort((a, b) => b[1] - a[1])[0];
  const twins = GARAGE.filter(i => i.kind === 'car' && /\b(twin|one is)\b.*\b[A-H][1-3]\d/.test(i.note)).length / 2;
  list('around', [
    [num(twins), 'pairs of twins: the same car parked twice, some in a different color'],
    [(parked.length / Object.keys(shelves).length).toFixed(1), `items on the average shelf, across ${Object.keys(shelves).length} shelves`],
    [most, `on the fullest shelf, the ${['top', 'middle', 'bottom'][busy[1] - 1]} of unit ${busy[0]}`],
  ]);

  const real = REAL.reduce((s, r) => s + r.price, 0);
  $('real-sum').textContent = `The ten costliest cars here would run ${usd(real)} at full size. On this wall, all ten come to ${usd(REAL.length * RATES.car, 2)}.`;
  $('real').append(...REAL.map(r => el('li', {}, el('button', {type: 'button', onclick: () => open(r.bay)},
    el('span', {className: 'spot'}, el('img', {src: `img/cars/${r.bay}.webp`, alt: '', loading: 'lazy', width: 440, height: 550})),
    el('span', {className: 'lab'}, el('b', {textContent: usd(r.price)}), byBay.get(r.bay).name, el('br'), r.when)))));
})();

draw();
const start = decodeURIComponent(location.hash.slice(1)).toUpperCase();
if (byBay.has(start)) open(start);
else if (start === 'STATS') $('stats').scrollIntoView();
else if ($(start) && (ZONES.includes(start) || start === 'P')) $(start).scrollIntoView();
