/* Dumpling Advent: dumpling data + SVG drawing.
   Every dumpling is drawn from a small "spec" object, so the advent roster
   and the Dumpling Kitchen share one renderer. */
'use strict';

const Dumplings = (() => {
  const INK = '#3B2620';
  const RED = '#E2463F';
  const CREAM = '#FFF8F0';
  const GREEN = '#2FA35B';
  const GOLD = '#FFC93C';

  const TIERS = {
    common:    { label: 'Common',     stars: 1, color: '#BFE8D2' },
    rare:      { label: 'Rare',       stars: 2, color: '#9AD2FF' },
    ultra:     { label: 'Ultra rare', stars: 3, color: '#FF9AD5' },
    super:     { label: 'Super rare', stars: 4, color: '#C9AEFF' },
    legendary: { label: 'Legendary',  stars: 5, color: '#FFD36E' },
  };

  const SIZES = {
    mini:    { label: 'Mini',      scale: 0.72, about: 'Mini size, as small as a grape' },
    regular: { label: 'Regular',   scale: 1,    about: 'Regular size, as big as a plum' },
    mega:    { label: 'Mega',      scale: 1.2,  about: 'Mega size, as big as a grapefruit!' },
    trio:    { label: 'Tiny trio', scale: 1,    about: 'Three minis in one steamer' },
  };

  /* The 24 advent dumplings. Based on the real squishy line-up:
     solid colors are common, rainbow / holographic / glow are rare,
     glitter is ultra rare, galaxy glitter gel is the chase piece,
     and the golden dumpling is the legend everybody hopes for. */
  const ADVENT = [
    { day: 1,  name: 'Snowy Puff',        tier: 'common', body: 'solid', color: '#FBF6EF', face: 'happy',   topper: 'holly' },
    { day: 2,  name: 'Strawberry Puff',         tier: 'common', body: 'solid', color: '#FFB5C8', face: 'joy',     topper: 'bow' },
    { day: 3,  name: 'Frosty Blue',       tier: 'common', body: 'solid', color: '#AFDAF5', face: 'sleepy',  topper: 'snowflake' },
    { day: 4,  name: 'Tiny Triplets',     tier: 'rare',   size: 'trio',
      trio: [
        { body: 'solid', color: '#FFB5C8', face: 'joy',   topper: 'santa' },
        { body: 'solid', color: '#FBF6EF', face: 'happy', topper: 'elf' },
        { body: 'solid', color: '#AFDAF5', face: 'wink',  topper: 'holly' },
      ] },
    { day: 5,  name: 'Peppermint Twist',  tier: 'common', body: 'stripes', colors: [RED, CREAM], face: 'wink', topper: 'candycane' },
    { day: 6,  name: 'Rainbow Jingle',    tier: 'rare',   body: 'rainbow', face: 'joy',     topper: 'bell' },
    { day: 7,  name: 'Ginger Gus',        tier: 'common', body: 'solid', color: '#C98A4B', face: 'happy',   extras: ['icing'] },
    { day: 8,  name: 'Pink Sparkle',      tier: 'ultra',  body: 'glitter', color: '#FFC6DC',
      glitter: ['#FF3F93', '#FFFFFF', '#FF9AC8', '#B86BFF', '#FFD36E'], face: 'joy', topper: 'bow', bowColor: '#FFFFFF' },
    { day: 9,  name: 'Rudy Bun',          tier: 'common', body: 'solid', color: '#B9845A', face: 'happy',   topper: 'antlers', extras: ['rednose'] },
    { day: 10, name: 'Purple Shimmer',    tier: 'rare',   body: 'holo',  color: '#C7A6FF', face: 'wow',     topper: 'holly' },
    { day: 11, name: 'Snowman Sam',       tier: 'common', body: 'solid', color: '#FFFFFF', face: 'happy',   topper: 'tophat', extras: ['carrot', 'scarf'] },
    { day: 12, name: 'Nightlight Nugget', tier: 'rare',   body: 'glow',  color: '#E6FFD4', face: 'sleepy' },
    { day: 13, name: 'Elfie Jingles',     tier: 'common', body: 'solid', color: '#9BD88A', face: 'tongue',  topper: 'elf' },
    { day: 14, name: 'Sherbet Swirl',     tier: 'rare',   body: 'ombre', stops: ['#FFE380', '#FFB36B', '#FF8FB1'], face: 'joy', topper: 'beanie' },
    { day: 15, name: 'Pip Penguin',       tier: 'common', body: 'solid', color: '#34405A', face: 'happy',   topper: 'earmuffs', extras: ['facepatch', 'beak'] },
    { day: 16, name: 'Gold Glitter Gem',  tier: 'ultra',  body: 'gold',  face: 'wow',     topper: 'bow' },
    { day: 17, name: 'Twinkle Tree',      tier: 'common', body: 'solid', color: '#3FA35B', face: 'happy',   topper: 'star', extras: ['ornaments'] },
    { day: 18, name: 'Neon Zoomer',       tier: 'rare',   body: 'neon',  color: '#FF5BD8', face: 'cool' },
    { day: 19, name: 'Cocoa Cuddle',      tier: 'common', body: 'solid', color: '#8B5A3C', face: 'sleepy',  topper: 'marshmallows' },
    { day: 20, name: 'Starlight Shimmer', tier: 'ultra',  body: 'glitter', color: '#DCEBFF',
      glitter: ['#FFFFFF', '#9CC9FF', '#C9B6FF', '#FFF2A8'], stars: true, face: 'wow', topper: 'snowflake' },
    { day: 21, name: 'Polar Pal',         tier: 'common', body: 'solid', color: '#FFFFFF', face: 'joy',     extras: ['ears', 'scarf'], scarf: '#5AA9E6' },
    { day: 22, name: 'Galaxy Goo',        tier: 'super',  body: 'galaxy', face: 'sparkle' },
    { day: 23, name: 'Santa Squish',      tier: 'super',  body: 'solid', color: '#FFD8C2', face: 'joy',     topper: 'santa', extras: ['beard', 'rednose'] },
    { day: 24, name: 'Giant Golden King', tier: 'legendary', body: 'gold', size: 'mega', holo: true, face: 'sparkle', topper: 'crown' },
  ];

  /* Kitchen options */
  const DOUGH = [
    ['#FBF6EF', 'Snow'], ['#FFE9C7', 'Cream'], ['#FFB5C8', 'Pink'], ['#FFC9A3', 'Peach'],
    ['#FFE380', 'Lemon'], ['#B5EBC8', 'Mint'], ['#8FD27F', 'Green'], ['#AFDAF5', 'Sky'],
    ['#D9C2FF', 'Lilac'], ['#F0645C', 'Cherry'], ['#B9845A', 'Cocoa'], ['#34405A', 'Night'],
  ];
  const SPECIALS = [
    ['plain', 'Plain'], ['glitter', 'Glitter'], ['holo', 'Shimmer'], ['rainbow', 'Rainbow'],
    ['stripes', 'Peppermint'], ['galaxy', 'Galaxy'], ['gold', 'Gold'], ['glow', 'Glow'], ['neon', 'Neon'],
  ];
  const FACES = [
    ['happy', 'Happy'], ['joy', 'Giggly'], ['sleepy', 'Sleepy'], ['wink', 'Wink'],
    ['wow', 'Wow'], ['tongue', 'Silly'], ['sparkle', 'Sparkly'], ['cool', 'Cool'],
  ];
  const TOPPERS = [
    ['none', 'None'], ['santa', 'Santa hat'], ['elf', 'Elf hat'], ['antlers', 'Antlers'],
    ['holly', 'Holly'], ['bow', 'Bow'], ['star', 'Star'], ['tophat', 'Top hat'],
    ['earmuffs', 'Earmuffs'], ['beanie', 'Beanie'], ['bell', 'Bell'], ['candycane', 'Candy cane'],
    ['marshmallows', 'Cocoa'], ['crown', 'Crown'], ['snowflake', 'Snowflake'],
  ];
  const EXTRAS = [
    ['none', 'None'], ['rednose', 'Red nose'], ['carrot', 'Carrot'], ['beard', 'Beard'],
    ['scarf', 'Scarf'], ['ears', 'Bear ears'], ['ornaments', 'Ornaments'], ['icing', 'Icing'],
  ];

  /* ---------- helpers ---------- */
  function hexToRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function rgbToHex(c) { return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(h, a) { const c = hexToRgb(h); return rgbToHex(c.map(v => a >= 0 ? v + (255 - v) * a : v * (1 + a))); }
  function lum(h) { const [r, g, b] = hexToRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function seeded(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  let UID = 0;
  const uid = () => 'dp' + (++UID).toString(36);

  const BODY = 'M100 42 C 134 42, 161 64, 174 100 C 186 133, 182 160, 166 171 C 148 181, 52 181, 34 171 C 18 160, 14 133, 26 100 C 39 64, 66 42, 100 42 Z';
  const VB = '-14 -50 228 240';

  function baseColor(spec) {
    switch (spec.body) {
      case 'gold': return '#F7BE2E';
      case 'galaxy': return '#3A1F78';
      case 'rainbow': return '#FFB777';
      case 'stripes': return (spec.colors || [RED, CREAM])[1];
      case 'ombre': return (spec.stops || ['#FFE380'])[1];
      default: return spec.color || '#FBF6EF';
    }
  }

  function inBody(x, y) { return ((x - 100) / 74) ** 2 + ((y - 120) / 58) ** 2 <= 1 && y > 52; }

  function star4(r) { const k = r * 0.32; return `M0 ${-r} L${k} ${-k} L${r} 0 L${k} ${k} L0 ${r} L${-k} ${k} L${-r} 0 L${-k} ${-k} Z`; }
  function star5(cx, cy, R, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r : R; const a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  function wedges(colors, n) {
    let s = '';
    const a0 = -12, a1 = 192, R = 260;
    for (let i = 0; i < n; i++) {
      const s0 = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      const s1 = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180;
      s += `<path d="M100 40 L${(100 + R * Math.cos(s0)).toFixed(1)} ${(40 + R * Math.sin(s0)).toFixed(1)} L${(100 + R * Math.cos(s1)).toFixed(1)} ${(40 + R * Math.sin(s1)).toFixed(1)} Z" fill="${colors[i % colors.length]}"/>`;
    }
    return s;
  }

  function glitterParticles(spec, rnd, count, palette, withStars) {
    let s = '<g class="glitter">';
    let made = 0, guard = 0;
    while (made < count && guard++ < count * 20) {
      const x = 22 + rnd() * 156, y = 50 + rnd() * 130;
      if (!inBody(x, y)) continue;
      if (x > 56 && x < 144 && y > 106 && y < 152 && rnd() < 0.85) continue; // keep the face readable
      const col = palette[Math.floor(rnd() * palette.length)];
      const big = rnd() < 0.18;
      const r = big ? 3.4 + rnd() * 2.6 : 1.1 + rnd() * 2.1;
      const op = (0.65 + rnd() * 0.35).toFixed(2);
      const t = `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
      if ((withStars && rnd() < 0.35) || (big && rnd() < 0.5)) {
        s += `<path class="gp" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" d="${star4(r * 1.5)}" fill="${col}" opacity="${op}" transform="${t}"/>`;
      } else {
        s += `<circle class="gp" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" opacity="${op}" transform="${t}"/>`;
      }
      made++;
    }
    return s + '</g>';
  }

  /* ---------- faces ---------- */
  function face(spec, ink, cheekCol, noseShift) {
    const m = noseShift ? 7 : 0;
    const f = spec.face || 'happy';
    const sw = 'stroke="' + ink + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    const dot = (x, r = 6.5) => `<g class="eye"><circle cx="${x}" cy="122" r="${r}" fill="${ink}"/><circle cx="${x + 2.3}" cy="119.6" r="${(r * 0.33).toFixed(1)}" fill="#fff"/></g>`;
    const up = x => `<path d="M${x - 7} 125 Q${x} 115 ${x + 7} 125" ${sw}/>`;
    const down = x => `<path d="M${x - 7} 120 Q${x} 127 ${x + 7} 120" ${sw}/>`;
    const smile = `<path d="M91 ${134 + m} Q100 ${142 + m} 109 ${134 + m}" ${sw}/>`;
    const open = `<path d="M90 ${133 + m} L110 ${133 + m} Q109 ${147 + m} 100 ${147 + m} Q91 ${147 + m} 90 ${133 + m} Z" fill="${ink}"/><path d="M94 ${142 + m} Q100 ${138 + m} 106 ${142 + m} Q104 ${146 + m} 100 ${146 + m} Q96 ${146 + m} 94 ${142 + m} Z" fill="#FF7E95"/>`;
    const cheeks = `<ellipse cx="62" cy="134" rx="10.5" ry="6.5" fill="${cheekCol}" opacity="0.6"/><ellipse cx="138" cy="134" rx="10.5" ry="6.5" fill="${cheekCol}" opacity="0.6"/>`;
    let eyes = '', mouth = smile;
    switch (f) {
      case 'joy': eyes = up(78) + up(122); mouth = open; break;
      case 'sleepy': eyes = down(78) + down(122); mouth = `<path d="M95 ${136 + m} Q100 ${140 + m} 105 ${136 + m}" ${sw}/>`; break;
      case 'wink': eyes = dot(78) + up(122); break;
      case 'wow': eyes = dot(78, 7.5) + dot(122, 7.5); mouth = `<ellipse cx="100" cy="${139 + m}" rx="5.5" ry="6.5" fill="${ink}"/>`; break;
      case 'tongue': eyes = dot(78) + dot(122); mouth = smile + `<path d="M96 ${138 + m} Q96 ${148 + m} 101 ${148 + m} Q106 ${148 + m} 105 ${138 + m} Z" fill="#FF7E95" stroke="${ink}" stroke-width="2.5"/>`; break;
      case 'sparkle': {
        const glint = ink === CREAM ? '#8A5BD6' : '#FFFFFF';
        const tw = x => `<g class="eye"><circle cx="${x}" cy="122" r="7.4" fill="${ink}"/><path d="${star4(4.6)}" transform="translate(${x + 2.2} 119)" fill="${glint}"/><circle cx="${x - 2.8}" cy="125.6" r="1.4" fill="${glint}" opacity=".85"/></g>`;
        eyes = tw(78) + tw(122);
        mouth = open; break;
      }
      case 'cool':
        eyes = `<path d="M62 114 L138 114 L136 122 Q133 132 120 132 Q107 132 104 121 L96 121 Q93 132 80 132 Q67 132 64 122 Z" fill="#1E1A2E"/><path d="M70 117 L80 117" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/><path d="M112 117 L122 117" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
        mouth = `<path d="M90 ${136 + m} Q102 ${144 + m} 112 ${133 + m}" ${sw}/>`; break;
      default: eyes = dot(78) + dot(122);
    }
    const normal = `<g class="face-normal">${eyes}${mouth}</g>`;
    const squish = `<g class="face-squish"><path d="M70 115 L82 122 L70 129" ${sw}/><path d="M130 115 L118 122 L130 129" ${sw}/><path d="M89 ${138 + m} Q94.5 ${133 + m} 100 ${138 + m} Q105.5 ${143 + m} 111 ${138 + m}" ${sw}/></g>`;
    const relief = `<g class="face-relief">${up(78)}${up(122)}${open}</g>`;
    return cheeks + normal + squish + relief;
  }

  /* ---------- toppers ---------- */
  function topper(spec, c) {
    const t = spec.topper || 'none';
    switch (t) {
      case 'santa':
        return `<path d="M50 64 C 52 30, 80 6, 116 4 C 140 3, 160 12, 174 30 C 160 24, 146 25, 136 31 C 146 41, 150 53, 151 64 Z" fill="${RED}"/>
          <path d="M120 10 C 138 14, 146 30, 151 64 L 138 64 C 136 44, 130 26, 120 10 Z" fill="#B42F2A" opacity="0.45"/>
          <rect x="43" y="54" width="114" height="21" rx="10.5" fill="${CREAM}"/>
          <circle cx="176" cy="32" r="11.5" fill="${CREAM}"/>`;
      case 'elf':
        return `<path d="M54 64 C 62 30, 92 -6, 152 -16 C 134 0, 130 24, 146 64 Z" fill="${GREEN}"/>
          <path d="M118 -2 C 132 -10, 140 -14, 152 -16 C 136 0, 132 24, 146 64 L 134 64 C 122 36, 120 14, 118 -2 Z" fill="#1E7A42" opacity="0.5"/>
          <rect x="47" y="54" width="106" height="19" rx="9.5" fill="${RED}"/>
          <circle cx="66" cy="63.5" r="3.2" fill="${CREAM}"/><circle cx="88" cy="63.5" r="3.2" fill="${CREAM}"/><circle cx="110" cy="63.5" r="3.2" fill="${CREAM}"/><circle cx="132" cy="63.5" r="3.2" fill="${CREAM}"/>
          <circle cx="153" cy="-16" r="8" fill="${GOLD}" stroke="#C9921C" stroke-width="2"/>`;
      case 'antlers': {
        const a = `<path d="M76 62 C 70 44, 62 28, 50 12 M64 36 C 54 34, 44 28, 38 18 M57 24 C 64 18, 66 8, 64 -2" stroke="#7A4B22" stroke-width="8" stroke-linecap="round" fill="none"/>`;
        return a + `<g transform="translate(200 0) scale(-1 1)">${a}</g>
          <ellipse cx="58" cy="70" rx="13" ry="8" fill="${shade(c, -0.12)}" transform="rotate(-30 58 70)"/><ellipse cx="142" cy="70" rx="13" ry="8" fill="${shade(c, -0.12)}" transform="rotate(30 142 70)"/>`;
      }
      case 'holly': {
        const leaf = (x, y, r) => `<path d="M0 0 C 6 -4, 9 -11, 16 -9 C 15 -4, 21 -1, 26 0 C 21 1, 15 4, 16 9 C 9 11, 6 4, 0 0 Z" fill="${GREEN}" stroke="#1E7A42" stroke-width="1.6" stroke-linejoin="round" transform="translate(${x} ${y}) rotate(${r}) scale(1.25)"/>`;
        return leaf(112, 52, -20) + leaf(110, 54, 200) +
          `<circle cx="108" cy="46" r="6" fill="${RED}"/><circle cx="117" cy="51" r="6" fill="${RED}"/><circle cx="106" cy="56" r="6" fill="${RED}"/>
           <circle cx="106" cy="44" r="1.8" fill="#fff" opacity="0.8"/><circle cx="115" cy="49" r="1.8" fill="#fff" opacity="0.8"/>`;
      }
      case 'bow': {
        const bc = spec.bowColor || RED;
        const dk = shade(bc, -0.22);
        return `<path d="M100 42 C 82 20, 62 26, 66 40 C 69 52, 86 52, 100 42 Z" fill="${bc}" stroke="${dk}" stroke-width="2"/>
          <path d="M100 42 C 118 20, 138 26, 134 40 C 131 52, 114 52, 100 42 Z" fill="${bc}" stroke="${dk}" stroke-width="2"/>
          <path d="M96 46 L86 66 L93 63 L96 70 L100 48 Z M104 46 L114 66 L107 63 L104 70 L100 48 Z" fill="${bc}" stroke="${dk}" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="100" cy="43" r="7.5" fill="${dk}"/>`;
      }
      case 'star':
        return `<rect x="96" y="22" width="8" height="24" rx="3" fill="#C9921C"/>
          <path d="${star5(100, 12, 25, 11)}" fill="${GOLD}" stroke="#C9921C" stroke-width="3" stroke-linejoin="round"/>
          <path d="${star4(5)}" transform="translate(92 4)" fill="#fff" opacity="0.85"/>`;
      case 'tophat':
        return `<ellipse cx="100" cy="58" rx="54" ry="11" fill="#2B2B36"/>
          <path d="M68 58 L70 2 Q100 -6 130 2 L132 58 Q100 66 68 58 Z" fill="#2B2B36"/>
          <path d="M69 40 Q100 48 131 40 L131.6 52 Q100 60 68.6 52 Z" fill="${RED}"/>
          <path d="M80 6 L80 36" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.15"/>
          <circle cx="122" cy="44" r="4.5" fill="${RED}" stroke="#7A1F1A" stroke-width="1.5"/>`;
      case 'earmuffs':
        return `<path d="M30 112 C 26 40, 174 40, 170 112" stroke="#F06A8A" stroke-width="9" fill="none" stroke-linecap="round"/>
          <circle cx="27" cy="114" r="19" fill="#FFD3E0"/><circle cx="27" cy="114" r="11" fill="#FFB0C8"/>
          <circle cx="173" cy="114" r="19" fill="#FFD3E0"/><circle cx="173" cy="114" r="11" fill="#FFB0C8"/>`;
      case 'beanie':
        return `<path d="M40 84 C 38 34, 162 34, 160 84 Z" fill="${RED}"/>
          <path d="M70 50 L72 82 M100 44 L100 82 M130 50 L128 82" stroke="#B42F2A" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
          <rect x="35" y="72" width="130" height="20" rx="10" fill="${CREAM}"/>
          <circle cx="100" cy="34" r="14" fill="${CREAM}"/>`;
      case 'bell':
        return `<path d="M90 30 C 80 22, 72 26, 76 34 C 80 40, 88 36, 96 32 Z M110 30 C 120 22, 128 26, 124 34 C 120 40, 112 36, 104 32 Z" fill="${RED}"/>
          <path d="M84 56 C 84 38, 90 30, 100 30 C 110 30, 116 38, 116 56 Z" fill="${GOLD}" stroke="#C9921C" stroke-width="2.5"/>
          <rect x="80" y="52" width="40" height="8" rx="4" fill="#E2A72A"/>
          <circle cx="100" cy="62" r="5" fill="#C9921C"/>
          <path d="M92 38 Q94 34 98 33" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>`;
      case 'candycane':
        return `<g transform="rotate(14 120 50)">
          <path d="M116 66 L116 18 C 116 2, 140 2, 140 18 L140 24" stroke="${CREAM}" stroke-width="11" fill="none" stroke-linecap="round"/>
          <path d="M116 66 L116 18 C 116 2, 140 2, 140 18 L140 24" stroke="${RED}" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="7 7"/></g>`;
      case 'marshmallows':
        return `<rect x="70" y="30" width="24" height="22" rx="7" fill="#FFFFFF" stroke="#EBD8C8" stroke-width="2" transform="rotate(-14 82 41)"/>
          <rect x="92" y="22" width="24" height="22" rx="7" fill="#FFE1EA" stroke="#EBC8D3" stroke-width="2" transform="rotate(8 104 33)"/>
          <rect x="110" y="34" width="22" height="20" rx="7" fill="#FFFFFF" stroke="#EBD8C8" stroke-width="2" transform="rotate(18 121 44)"/>`;
      case 'crown':
        return `<path d="M62 58 L56 14 L80 34 L100 4 L120 34 L144 14 L138 58 Q100 66 62 58 Z" fill="${GOLD}" stroke="#C9921C" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="56" cy="13" r="6" fill="${GOLD}" stroke="#C9921C" stroke-width="2"/><circle cx="100" cy="4" r="6" fill="${GOLD}" stroke="#C9921C" stroke-width="2"/><circle cx="144" cy="13" r="6" fill="${GOLD}" stroke="#C9921C" stroke-width="2"/>
          <circle cx="100" cy="42" r="7" fill="${RED}"/><circle cx="78" cy="46" r="5" fill="#4FB3FF"/><circle cx="122" cy="46" r="5" fill="${GREEN}"/>`;
      case 'snowflake': {
        let s = '<g transform="translate(134 58)" stroke="#6CB6EC" stroke-width="3.6" stroke-linecap="round">';
        for (let i = 0; i < 6; i++) s += `<g transform="rotate(${i * 60})"><path d="M0 0 L0 -17 M0 -10 L-5 -15 M0 -10 L5 -15"/></g>`;
        return s + '<circle r="3.5" fill="#6CB6EC" stroke="none"/></g>';
      }
      default: return '';
    }
  }

  /* ---------- one dumpling as an SVG group ---------- */
  function parts(spec, id, opts = {}) {
    const rnd = seeded(hashStr(JSON.stringify(spec)));
    const c = baseColor(spec);
    const dark = lum(c) < 0.38 && !['gold'].includes(spec.body);
    const ink = spec.body === 'galaxy' ? CREAM : (dark && !(spec.extras || []).includes('facepatch') ? CREAM : INK);
    const extras = spec.extras || [];
    let defs = '', behind = '', clip = '', top = '';

    // body fill
    let fill = `url(#${id}-f)`;
    if (spec.body === 'gold') {
      defs += `<linearGradient id="${id}-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF2B0"/><stop offset=".32" stop-color="#FFCB3D"/><stop offset=".6" stop-color="#F2A60E"/><stop offset=".82" stop-color="#FFE07A"/><stop offset="1" stop-color="#D48D0A"/></linearGradient>`;
    } else if (spec.body === 'galaxy') {
      defs += `<radialGradient id="${id}-f" cx=".62" cy=".42" r=".75"><stop offset="0" stop-color="#8A47C9"/><stop offset=".45" stop-color="#43218A"/><stop offset="1" stop-color="#150E38"/></radialGradient>`;
    } else if (spec.body === 'ombre') {
      const st = spec.stops || ['#FFE380', '#FFB36B', '#FF8FB1'];
      defs += `<linearGradient id="${id}-f" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="${st[0]}"/><stop offset=".55" stop-color="${st[1]}"/><stop offset="1" stop-color="${st[2]}"/></linearGradient>`;
    } else {
      defs += `<linearGradient id="${id}-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, 0.22)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.07)}"/></linearGradient>`;
    }
    defs += `<clipPath id="${id}-c"><path d="${BODY}"/></clipPath>`;
    defs += `<radialGradient id="${id}-h" cx=".34" cy=".26" r=".55"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? 0.35 : 0.7}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
    defs += `<linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#5A2814" stop-opacity="0"/><stop offset="1" stop-color="#5A2814" stop-opacity="${dark ? 0.4 : 0.2}"/></linearGradient>`;
    defs += `<radialGradient id="${id}-d"><stop offset="0" stop-color="#5A2814" stop-opacity=".38"/><stop offset="1" stop-color="#5A2814" stop-opacity="0"/></radialGradient>`;

    if (spec.body === 'neon' || spec.body === 'glow') {
      const hc = spec.body === 'neon' ? c : '#B8FF8C';
      defs += `<radialGradient id="${id}-g"><stop offset=".45" stop-color="${hc}" stop-opacity=".75"/><stop offset="1" stop-color="${hc}" stop-opacity="0"/></radialGradient>`;
      behind += `<ellipse class="${spec.body === 'glow' ? 'glow-halo' : 'neon-halo'}" cx="100" cy="116" rx="112" ry="92" fill="url(#${id}-g)"/>`;
    }
    if (extras.includes('ears')) {
      behind += `<circle cx="50" cy="68" r="18" fill="${shade(c, -0.04)}"/><circle cx="50" cy="68" r="9" fill="#FFC2D1"/><circle cx="150" cy="68" r="18" fill="${shade(c, -0.04)}"/><circle cx="150" cy="68" r="9" fill="#FFC2D1"/>`;
    }

    // inside the body
    if (spec.body === 'rainbow') clip += wedges(['#FF9AA2', '#FFB777', '#FFE27A', '#9BE59B', '#8CC8FF', '#C3A6FF'], 6);
    if (spec.body === 'stripes') clip += wedges(spec.colors || [RED, CREAM], 12);
    if (spec.body === 'galaxy') {
      defs += `<radialGradient id="${id}-n1"><stop offset="0" stop-color="#FF5FB8" stop-opacity=".55"/><stop offset="1" stop-color="#FF5FB8" stop-opacity="0"/></radialGradient><radialGradient id="${id}-n2"><stop offset="0" stop-color="#3FD3FF" stop-opacity=".5"/><stop offset="1" stop-color="#3FD3FF" stop-opacity="0"/></radialGradient>`;
      clip += `<ellipse cx="70" cy="140" rx="58" ry="34" fill="url(#${id}-n1)"/><ellipse cx="135" cy="90" rx="50" ry="28" fill="url(#${id}-n2)"/>`;
      clip += glitterParticles(spec, rnd, 90, ['#FFFFFF', '#FFFFFF', '#9DEBFF', '#FF9AD8', '#FFE27A', '#C9AEFF'], true);
    }
    if (spec.body === 'holo' || spec.holo) {
      defs += `<linearGradient id="${id}-o" x1="0" y1="0" x2="1" y2="1" spreadMethod="reflect"><stop offset="0" stop-color="#FFB3F0"/><stop offset=".33" stop-color="#B3E5FF"/><stop offset=".66" stop-color="#C8FFD4"/><stop offset="1" stop-color="#FFF2B3"/>
        ${opts.still ? '' : '<animateTransform attributeName="gradientTransform" type="translate" values="-1 -1;1 1;-1 -1" dur="5s" repeatCount="indefinite"/>'}</linearGradient>`;
      clip += `<rect x="0" y="30" width="200" height="160" fill="url(#${id}-o)" opacity="${spec.holo ? 0.3 : 0.42}"/>`;
    }
    if (spec.body === 'glitter') clip += glitterParticles(spec, rnd, 70, spec.glitter || [shade(c, -0.4), '#FFFFFF', shade(c, 0.5), '#FFD36E'], spec.stars);
    if (spec.body === 'gold') clip += glitterParticles(spec, rnd, 60, ['#FFFFFF', '#FFF6C8', '#FFE07A', '#FFFFFF'], true);
    if (spec.body === 'glow') clip += `<rect class="glow-layer" x="0" y="30" width="200" height="160" fill="#CBFF97"/>`;
    if (extras.includes('ornaments')) {
      const pts = [[56, 96, RED], [144, 92, GOLD], [100, 72, '#4FB3FF'], [40, 142, GOLD], [160, 146, RED], [78, 164, '#4FB3FF'], [124, 166, GOLD], [168, 118, '#FF9AD5'], [32, 116, '#FF9AD5']];
      clip += pts.map(([x, y, col]) => `<circle cx="${x}" cy="${y}" r="7" fill="${col}"/><circle cx="${x - 2}" cy="${y - 2.5}" r="2" fill="#fff" opacity=".8"/>`).join('');
      clip += `<path d="M18 104 Q 60 124 100 106 Q 140 90 186 110" stroke="${GOLD}" stroke-width="3" fill="none" stroke-dasharray="2 6" stroke-linecap="round"/>`;
    }
    if (extras.includes('icing')) {
      clip += `<path d="M14 90 Q 26 80 38 90 T 62 90 T 86 90 T 110 90 T 134 90 T 158 90 T 182 90" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round"/>
        <circle cx="100" cy="158" r="5.5" fill="${RED}"/><circle cx="100" cy="171" r="5.5" fill="${GREEN}"/>`;
    }
    if (extras.includes('facepatch')) clip += `<path d="M100 92 C 120 82, 156 92, 160 130 C 164 168, 128 182, 100 182 C 72 182, 36 168, 40 130 C 44 92, 80 82, 100 92 Z" fill="${CREAM}"/>`;
    if (opts.sheen) clip += `<path class="sheen" d="M-30 20 L0 20 L-40 200 L-70 200 Z" fill="#fff" opacity=".45"/>`;
    clip += `<ellipse class="dimple" cx="100" cy="110" rx="22" ry="12" fill="url(#${id}-d)" opacity="0"/>`;
    clip += `<rect x="0" y="30" width="200" height="160" fill="url(#${id}-s)"/><rect x="0" y="30" width="200" height="160" fill="url(#${id}-h)"/>`;

    // pleats + knot
    const pleatCol = (spec.body === 'galaxy' || dark) ? 'rgba(255,255,255,.35)' : shade(c, -0.32);
    let pleats = '';
    for (let i = -2; i <= 2; i++) {
      pleats += `<path d="M100 46 Q${100 + i * 13 + 9} 58 ${100 + i * 26} ${80 - Math.abs(i) * 5}" stroke="${pleatCol}" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".55"/>`;
    }
    pleats += `<ellipse cx="100" cy="45" rx="9" ry="5.5" fill="${spec.body === 'galaxy' ? '#6B3BB0' : shade(c, 0.18)}" stroke="${pleatCol}" stroke-width="2" opacity=".95"/>`;

    // shine
    const shine = `<ellipse cx="66" cy="80" rx="15" ry="8" fill="#fff" opacity="${dark ? 0.3 : 0.6}" transform="rotate(-32 66 80)"/><circle cx="84" cy="64" r="3.4" fill="#fff" opacity="${dark ? 0.3 : 0.65}"/>`;

    // extras drawn over body
    let under = '', over = '';
    const noseShift = extras.includes('rednose') || extras.includes('carrot') || extras.includes('beak');
    if (extras.includes('beard')) under += `<path d="M44 128 C 40 158, 62 184, 100 186 C 138 184, 160 158, 156 128 C 148 138, 136 144, 126 138 C 118 148, 82 148, 74 138 C 64 144, 52 138, 44 128 Z" fill="${CREAM}"/><path d="M60 150 Q66 156 72 150 M128 150 Q134 156 140 150 M92 168 Q100 174 108 168" stroke="#E9D9C9" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (extras.includes('rednose')) over += `<circle cx="100" cy="129" r="7.5" fill="${RED}"/><circle cx="97.5" cy="126.5" r="2.3" fill="#fff" opacity=".85"/>`;
    if (extras.includes('carrot')) over += `<path d="M97 125 L128 130 L97 135 Z" fill="#FF8C2B" stroke="#D96A12" stroke-width="2" stroke-linejoin="round"/>`;
    if (extras.includes('beak')) over += `<path d="M92 127 L108 127 L100 136 Z" fill="#FFA53B" stroke="#D97D12" stroke-width="2" stroke-linejoin="round"/>`;
    if (extras.includes('scarf')) {
      const sc = spec.scarf || RED;
      over += `<path d="M26 150 C 60 166, 140 166, 174 150 L176 165 C 140 181, 60 181, 24 165 Z" fill="${sc}"/>
        <path d="M60 160 L58 176 M100 164 L100 180 M140 160 L142 176" stroke="#fff" stroke-width="5" opacity=".8"/>
        <path d="M140 162 L150 196 L170 192 L156 158 Z" fill="${shade(sc, -0.12)}"/>
        <path d="M148 186 L170 182" stroke="#fff" stroke-width="5" opacity=".8"/>`;
    }

    const cheekCol = spec.body === 'galaxy' ? '#FF7EC8' : (c.toUpperCase() === '#FFD8C2' ? '#FF8E8E' : '#FF8FA3');
    const faceSvg = face(spec, ink, cheekCol, noseShift);
    top = topper(spec, c);

    const body = `${behind}
      <ellipse class="ground" cx="100" cy="182" rx="74" ry="9" fill="#000" opacity=".18"/>
      <path d="${BODY}" fill="${fill}"/>
      <g clip-path="url(#${id}-c)">${clip}</g>
      <path d="${BODY}" fill="none" stroke="${shade(c, -0.18)}" stroke-width="2" opacity=".35"/>
      ${pleats}${shine}${under}${faceSvg}${over}${top}`;
    return { defs, body };
  }

  function svg(spec, opts = {}) {
    const id = uid();
    const attrs = [];
    if (spec.body === 'glow') attrs.push('data-glow="1"');
    if (spec.body === 'neon') attrs.push(`data-neon="1" style="--neon:${spec.color}"`);
    const bd = (opts.blinkDelay != null ? opts.blinkDelay : Math.random() * 4).toFixed(2);
    const label = opts.label ? `role="img" aria-label="${opts.label}"` : 'aria-hidden="true"';
    if (spec.size === 'trio') {
      const list = spec.trio || [];
      const pos = [[-6, 70], [92, 58], [190, 70]];
      let defs = '', body = '';
      list.forEach((s, i) => {
        const p = parts(s, id + 't' + i, { still: opts.still });
        defs += p.defs;
        body += `<g transform="translate(${pos[i][0]} ${pos[i][1]}) scale(.6)">${p.body}</g>`;
      });
      return `<svg class="dumpling-svg" ${attrs.join(' ')} viewBox="-14 -50 328 240" ${label} style="--bd:${bd}s"><defs>${defs}</defs>${body}</svg>`;
    }
    const p = parts(spec, id, { sheen: opts.sheen && !opts.still, still: opts.still });
    return `<svg class="dumpling-svg" ${attrs.join(' ')} viewBox="${VB}" ${label} style="--bd:${bd}s${spec.body === 'neon' ? ';--neon:' + spec.color : ''}"><defs>${p.defs}</defs>${p.body}</svg>`;
  }

  /* ---------- bamboo steamer ---------- */
  const STEAMER_VB = '0 0 200 170';
  function steamerBack() {
    return `<ellipse cx="100" cy="86" rx="80" ry="18" fill="#5E3B1A"/>
      <ellipse cx="100" cy="90" rx="70" ry="13" fill="#4A2D12"/>
      <path d="M36 90 Q100 100 164 90" stroke="#6E4520" stroke-width="2" fill="none"/>
      <ellipse cx="100" cy="86" rx="80" ry="18" fill="none" stroke="#F3CF8E" stroke-width="4"/>`;
  }
  function steamerFront(tag) {
    return `<path d="M20 86 L20 140 C20 156 60 162 100 162 C140 162 180 156 180 140 L180 86 C180 98 140 104 100 104 C60 104 20 98 20 86 Z" fill="url(#bambooGrad)"/>
      <path d="M20 116 C 20 128, 180 128, 180 116" stroke="#A8732F" stroke-width="3" fill="none" opacity=".7"/>
      <path d="M20 134 C 20 146, 180 146, 180 134" stroke="#A8732F" stroke-width="3" fill="none" opacity=".7"/>
      <path d="M48 104 L48 158 M152 104 L152 158" stroke="#B98039" stroke-width="2.5" opacity=".55"/>
      <path d="M20 86 C20 98 60 104 100 104 C140 104 180 98 180 86" stroke="#F6D79C" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${tag != null ? `<path d="M100 104 L100 112" stroke="#7A1F1A" stroke-width="2.5"/>
      <circle cx="100" cy="133" r="21" fill="#FFF4E6" stroke="${RED}" stroke-width="3.5"/>
      <text x="100" y="141.5" text-anchor="middle" font-family="Fredoka, ui-rounded, system-ui, sans-serif" font-weight="700" font-size="${String(tag).length > 1 ? 23 : 26}" fill="#8A2420">${tag}</text>` : ''}`;
  }
  function steamerLid() {
    return `<path d="M22 68 L22 86 C22 98 60 104 100 104 C140 104 178 98 178 86 L178 68 C178 80 140 86 100 86 C60 86 22 80 22 68 Z" fill="url(#bambooGrad)"/>
      <path d="M22 86 C22 98 60 104 100 104 C140 104 178 98 178 86" stroke="#F6D79C" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="68" rx="78" ry="18" fill="url(#weave)"/>
      <ellipse cx="100" cy="68" rx="78" ry="18" fill="none" stroke="#F6D79C" stroke-width="4"/>
      <ellipse cx="100" cy="68" rx="62" ry="12.5" fill="none" stroke="#C48A3C" stroke-width="2" opacity=".6"/>
      <g class="ribbon"><path d="M92 86 L92 103 Q100 104.5 108 103 L108 86 Q100 87 92 86 Z" fill="${RED}"/>
      <path d="M93 50.5 L93 85.5 Q100 86.6 107 85.5 L107 50.5 Q100 49.6 93 50.5 Z" fill="${RED}" opacity=".95"/>
      <path d="M28 66 Q100 82 172 66" stroke="${RED}" stroke-width="7" fill="none" opacity=".95"/>
      <path d="M100 64 C 84 48, 70 54, 74 64 C 77 72, 90 70, 100 64 Z M100 64 C 116 48, 130 54, 126 64 C 123 72, 110 70, 100 64 Z" fill="${RED}" stroke="#B42F2A" stroke-width="2"/>
      <circle cx="100" cy="64" r="6" fill="#B42F2A"/></g>`;
  }
  function steamerClosed(tag) {
    return `<svg class="steamer-svg" viewBox="0 -34 200 204" aria-hidden="true">${steamerFront(tag)}${steamerLid()}</svg>`;
  }
  function steamerOpen(tag, spec) {
    const trio = spec.size === 'trio';
    const inner = svg(spec, { still: true }).replace('<svg ', trio ? '<svg x="6" y="-20" width="188" height="138" ' : '<svg x="34" y="-28" width="132" height="139" ');
    return `<svg class="steamer-svg" viewBox="0 -34 200 204" aria-hidden="true">${steamerBack()}${inner}${steamerFront(tag)}</svg>`;
  }

  function christmasTile(locked) {
    return `<svg class="steamer-svg" viewBox="0 -34 200 204" aria-hidden="true">
      <rect x="90" y="128" width="20" height="22" rx="3" fill="#7A4B22"/>
      <path d="M100 10 L150 70 L126 70 L162 112 L136 112 L172 142 L28 142 L64 112 L38 112 L74 70 L50 70 Z" fill="${GREEN}" stroke="#1E7A42" stroke-width="3" stroke-linejoin="round"/>
      <path d="M62 104 Q100 120 140 100 M54 134 Q100 146 150 128" stroke="${GOLD}" stroke-width="3" fill="none" stroke-dasharray="2 7" stroke-linecap="round"/>
      <circle cx="84" cy="62" r="6" fill="${RED}"/><circle cx="116" cy="84" r="6" fill="#4FB3FF"/><circle cx="76" cy="100" r="6" fill="${GOLD}"/><circle cx="128" cy="122" r="6" fill="${RED}"/><circle cx="66" cy="130" r="6" fill="#FF9AD5"/><circle cx="104" cy="110" r="6" fill="${GOLD}"/>
      <path d="${star5(100, 4, 20, 9)}" fill="${GOLD}" stroke="#C9921C" stroke-width="3" stroke-linejoin="round"/>
      <rect x="36" y="138" width="40" height="30" rx="4" fill="${RED}"/><rect x="52" y="138" width="8" height="30" fill="${GOLD}"/>
      <rect x="124" y="142" width="40" height="26" rx="4" fill="#4FB3FF"/><rect x="140" y="142" width="8" height="26" fill="${CREAM}"/>
      <circle cx="100" cy="148" r="19" fill="#FFF4E6" stroke="${RED}" stroke-width="3.5"/>
      <text x="100" y="156" text-anchor="middle" font-family="Fredoka, ui-rounded, system-ui, sans-serif" font-weight="700" font-size="22" fill="#8A2420">25</text>
    </svg>`;
  }

  /* ---------- dumpling fact cards (every few days) ---------- */
  const FACTS = {
    1:  { pic: 'basket', text: 'Real dumplings cook in baskets made of bamboo. Hot steam from boiling water puffs the dough up soft and squishy.' },
    4:  { pic: 'filling', text: 'A dumpling is soft dough wrapped around a yummy filling, like meat or veggies.' },
    7:  { pic: 'pleats', text: 'The swirly folds on top are pinched by hand to close the dumpling up tight.' },
    10: { pic: 'stack', text: 'Bamboo baskets stack up like a tower, so lots of dumplings can cook at once.' },
    13: { pic: 'bao', text: 'A soft, round dumpling bun is called a bao. You say it like "bow," and it rhymes with "wow!"' },
    16: { pic: 'newyear', text: 'In China, lots of families make dumplings together to celebrate the New Year.' },
    19: { pic: 'world', text: 'Lots of places have their own dumplings, like pierogi in Poland, gyoza in Japan, and momos in Nepal.' },
    22: { pic: 'sweet', text: 'Some dumplings are a sweet treat, filled with creamy custard or sweet red beans.' },
  };
  function nest(svgStr, x, y, w, h) { return svgStr.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `); }
  function halfBun(fill, bits) {
    return `<path d="M30 130 C 30 60, 210 60, 210 130 Z" fill="#FFF1DE" stroke="#E6CDAA" stroke-width="3"/>
      <path d="M58 130 C 60 88, 180 88, 182 130 Z" fill="${fill}"/>
      ${bits}
      <path d="M30 130 L210 130" stroke="#E6CDAA" stroke-width="3"/>
      <path d="M80 78 Q100 70 120 74" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>`;
  }
  function crescent(x, y, col, s) {
    let crimp = '';
    for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; crimp += `<circle cx="${(x + Math.cos(a) * 34 * s).toFixed(1)}" cy="${(y + Math.sin(a) * 28 * s).toFixed(1)}" r="${(4.5 * s).toFixed(1)}" fill="${shade(col, -0.08)}"/>`; }
    return `<g>${crimp}<path d="M${x - 34 * s} ${y} A ${34 * s} ${28 * s} 0 0 1 ${x + 34 * s} ${y} Z" fill="${col}"/><circle cx="${x - 9 * s}" cy="${y - 9 * s}" r="${2.6 * s}" fill="${INK}"/><circle cx="${x + 9 * s}" cy="${y - 9 * s}" r="${2.6 * s}" fill="${INK}"/><path d="M${x - 5 * s} ${y - 3 * s} Q${x} ${y + 1 * s} ${x + 5 * s} ${y - 3 * s}" stroke="${INK}" stroke-width="${2 * s}" fill="none" stroke-linecap="round"/></g>`;
  }
  function factPic(kind) {
    const cream = { body: 'solid', color: '#FFF1DE', face: 'happy' };
    let inner = '';
    switch (kind) {
      case 'basket':
        inner = `<path d="M60 150 Q 70 158 120 158 Q 170 158 180 150 L184 132 L56 132 Z" fill="#6C7A89"/><rect x="46" y="124" width="148" height="12" rx="6" fill="#8B9AA9"/>
          <path d="M70 146 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#AFDAF5" stroke-width="3" fill="none"/>
          ${nest(steamerOpen(null, cream), 52, -8, 136, 139)}
          <circle cx="86" cy="12" r="12" fill="#fff" opacity=".7"/><circle cx="104" cy="2" r="9" fill="#fff" opacity=".55"/><circle cx="152" cy="14" r="11" fill="#fff" opacity=".6"/>`;
        break;
      case 'filling': inner = halfBun('#B5653A', '<circle cx="96" cy="112" r="6" fill="#5FAE4E"/><circle cx="132" cy="104" r="5" fill="#5FAE4E"/><circle cx="114" cy="120" r="4" fill="#E0874A"/><circle cx="148" cy="118" r="5" fill="#5FAE4E"/>'); break;
      case 'sweet': inner = halfBun('#FFD45C', '<path d="M80 120 Q100 108 118 118 Q140 106 160 120" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>'); break;
      case 'pleats': inner = nest(svg(cream, { blinkDelay: 99, still: true }), 50, -6, 140, 147); break;
      case 'bao': inner = nest(svg({ body: 'solid', color: '#FBF6EF', face: 'joy' }, { blinkDelay: 99, still: true }), 50, -6, 140, 147); break;
      case 'stack':
        inner = `<g transform="translate(46 -20) scale(.74)"><g transform="translate(0 112)">${steamerFront(null)}</g><g transform="translate(0 56)">${steamerFront(null)}</g>${steamerFront(null)}${steamerLid()}</g>`;
        break;
      case 'newyear':
        inner = `${nest(svg({ body: 'solid', color: '#FFF1DE', face: 'joy' }, { blinkDelay: 99, still: true }), 22, 40, 90, 95)}${nest(svg({ body: 'solid', color: '#FFE9C7', face: 'happy' }, { blinkDelay: 99, still: true }), 92, 52, 76, 80)}
          <path d="M196 6 L196 22" stroke="#C9921C" stroke-width="3"/><rect x="180" y="20" width="32" height="8" rx="3" fill="${GOLD}"/>
          <ellipse cx="196" cy="54" rx="30" ry="28" fill="${RED}"/><path d="M196 26 Q178 54 196 82 M196 26 Q214 54 196 82" stroke="#B42F2A" stroke-width="2.5" fill="none"/>
          <rect x="180" y="80" width="32" height="8" rx="3" fill="${GOLD}"/><path d="M190 88 L190 110 M196 88 L196 114 M202 88 L202 110" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>`;
        break;
      case 'world':
        inner = crescent(62, 112, '#FFE9C7', 1.1) + crescent(150, 112, '#FFF1DE', 1.1) + nest(svg({ body: 'solid', color: '#FBF6EF', face: 'happy' }, { blinkDelay: 99, still: true }), 160, 50, 68, 72) +
          `<path d="M18 128 L222 128" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-linecap="round"/>`;
        break;
      default: inner = '';
    }
    return `<svg class="fact-svg" viewBox="0 0 240 160" aria-hidden="true">${inner}</svg>`;
  }

  function sharedDefs() {
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
      <linearGradient id="bambooGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#B57A33"/><stop offset=".18" stop-color="#E3B66B"/><stop offset=".5" stop-color="#F1CC85"/><stop offset=".82" stop-color="#E3B66B"/><stop offset="1" stop-color="#A86E2A"/>
      </linearGradient>
      <pattern id="weave" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="9" height="9" fill="#EDC47C"/><rect width="4.5" height="9" fill="#DCAA5E"/><rect y="4.5" width="9" height="1.2" fill="#C99447" opacity=".5"/>
      </pattern>
    </defs></svg>`;
  }

  /* ---------- kitchen names + rarity ---------- */
  const ADJ = {
    glitter: ['Sparkle', 'Glitter', 'Twinkle', 'Dazzle'], holo: ['Shimmer', 'Glimmer', 'Dreamy'],
    rainbow: ['Rainbow', 'Jelly', 'Confetti'], stripes: ['Peppermint', 'Minty', 'Candy'],
    galaxy: ['Galaxy', 'Cosmic', 'Starry', 'Rocket'], gold: ['Golden', 'Shiny', 'Treasure'],
    glow: ['Glowy', 'Moonbeam', 'Nightlight'], neon: ['Neon', 'Zappy', 'Electric'],
  };
  const COLOR_ADJ = {
    '#FBF6EF': ['Snowy', 'Fluffy', 'Marshmallow'], '#FFE9C7': ['Buttery', 'Cozy', 'Toasty'], '#FFB5C8': ['Berry', 'Bubblegum', 'Rosy'],
    '#FFC9A3': ['Peachy', 'Apricot'], '#FFE380': ['Lemony', 'Sunny', 'Banana'], '#B5EBC8': ['Minty', 'Pistachio'],
    '#8FD27F': ['Pickle', 'Froggy', 'Evergreen'], '#AFDAF5': ['Frosty', 'Icy', 'Puddle'], '#D9C2FF': ['Grape', 'Lilac', 'Plummy'],
    '#F0645C': ['Cherry', 'Jolly', 'Rosy'], '#B9845A': ['Cocoa', 'Cookie', 'Gingery'], '#34405A': ['Midnight', 'Sleepy', 'Shadow'],
  };
  const NOUN = {
    santa: ['Claus', 'Santa', 'Ho-Ho'], elf: ['Elf', 'Jingles', 'Helper'], antlers: ['Reindeer', 'Prancer', 'Antler'],
    holly: ['Holly', 'Berry'], bow: ['Present', 'Gift'], star: ['Star', 'Twinkle'], tophat: ['Snowman', 'Gentleman'],
    earmuffs: ['Muffin', 'Snowbun'], beanie: ['Beanie', 'Skater'], bell: ['Jingle', 'Ding-Dong'], candycane: ['Cane', 'Candy'],
    marshmallows: ['Cocoa', 'Marshmallow'], crown: ['King', 'Queen', 'Royal'], snowflake: ['Flake', 'Frost'],
  };
  const GENERIC = ['Puff', 'Bun', 'Squish', 'Nugget', 'Pillow', 'Wobble', 'Noodle', 'Pudding', 'Dumpling', 'Bonk', 'Biscuit', 'Gumdrop'];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function makeName(spec) {
    const special = ADJ[spec.body];
    const adjs = special ? special.concat(COLOR_ADJ[spec.color] || []) : (COLOR_ADJ[spec.color] || ['Squishy']);
    const nouns = (NOUN[spec.topper] || []).concat(GENERIC, GENERIC);
    let a = pick(adjs), n = pick(nouns);
    if (a === n) n = pick(GENERIC);
    return a + ' ' + n;
  }

  function kitchenTier(spec) {
    let score = 0;
    if (['glitter', 'holo', 'rainbow', 'glow', 'neon'].includes(spec.body)) score += 1;
    if (['galaxy', 'gold'].includes(spec.body)) score += 2;
    if (spec.size === 'mega') score += 1;
    if (spec.topper === 'crown') score += 1;
    if (spec.face === 'sparkle') score += 1;
    return score >= 4 ? 'legendary' : score === 3 ? 'super' : score === 2 ? 'ultra' : score === 1 ? 'rare' : 'common';
  }

  return {
    TIERS, SIZES, ADVENT, DOUGH, SPECIALS, FACES, TOPPERS, EXTRAS,
    svg, steamerClosed, christmasTile, FACTS, factPic, steamerOpen, steamerBack, steamerFront, steamerLid, STEAMER_VB, sharedDefs,
    makeName, kitchenTier, baseColor, shade, star5, star4,
  };
})();
