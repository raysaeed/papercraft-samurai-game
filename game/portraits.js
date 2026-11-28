// Paper Samurai: anime-style portraits for the dialogue box, drawn as SVG (no image files). Each is a bust in a
// 120 x 120 frame: dark outlines, flat cel shading, big eyes with highlights, each character's own hair, headwear,
// expression and clothes. Shared pieces (head, eyes, shoulders) are functions; each character composes them.

const INK = '#1a1210';
const face = (skin, shadow, { jaw = 0 } = {}) =>
  `<path d="M38 52 C37 38 47 30 60 30 C73 30 83 38 82 52 C82 68 77 ${82 + jaw} 60 ${92 + jaw} C43 ${82 + jaw} 38 68 38 52 Z" fill="${skin}" stroke="${INK}" stroke-width="2.2"/>` +
  `<path d="M40 54 C44 60 48 62 50 61 C47 70 52 ${80 + jaw} 60 ${90 + jaw} C48 ${84 + jaw} 40 72 40 54 Z" fill="${shadow}" opacity="0.55"/>`;
const ear = (skin, x) => `<path d="M${x} 56 c${x < 60 ? -6 : 6} -2 ${x < 60 ? -7 : 7} 8 0 12" fill="${skin}" stroke="${INK}" stroke-width="2"/>`;
const neck = (skin, shadow) => `<path d="M52 86 L52 98 L68 98 L68 86 Z" fill="${skin}" stroke="${INK}" stroke-width="2"/><path d="M52 88 L68 92 L68 98 L52 98 Z" fill="${shadow}" opacity="0.6"/>`;
// anime eyes: a heavy upper lash, the iris filling most of the eye, a pupil, two highlights
const eye = (cx, cy, iris, { w = 9, h = 7, look = 0, lid = 0, sharp = false } = {}) => {
  const top = sharp ? `M${cx - w} ${cy + 1} L${cx - w * 0.2} ${cy - h + lid} L${cx + w} ${cy - 2}` : `M${cx - w} ${cy} Q${cx} ${cy - h * 1.3 + lid} ${cx + w} ${cy - 1}`;
  return `<path d="M${cx - w} ${cy} Q${cx} ${cy - h * 1.3 + lid} ${cx + w} ${cy - 1} Q${cx} ${cy + h * 0.9} ${cx - w} ${cy} Z" fill="#fbf7ee"/>` +
    `<ellipse cx="${cx + look}" cy="${cy + 0.5}" rx="${w * 0.55}" ry="${h * 0.8}" fill="${iris}"/>` +
    `<ellipse cx="${cx + look}" cy="${cy + 1.5}" rx="${w * 0.25}" ry="${h * 0.42}" fill="${INK}"/>` +
    `<circle cx="${cx + look - w * 0.22}" cy="${cy - h * 0.28}" r="${w * 0.17}" fill="#fff"/><circle cx="${cx + look + w * 0.2}" cy="${cy + h * 0.35}" r="${w * 0.08}" fill="#fff"/>` +
    `<path d="${top}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
};
const closedEye = (cx, cy, w = 8) => `<path d="M${cx - w} ${cy - 1} Q${cx} ${cy + 5} ${cx + w} ${cy - 1}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
const brow = (x1, y1, x2, y2, c = INK, wdt = 2.6) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 2} ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${wdt}" stroke-linecap="round"/>`;
const nose = `<path d="M60 63 L58 70 L61 70" fill="none" stroke="#8a5a40" stroke-width="1.6" stroke-linecap="round"/>`;
const mouth = (kind) => ({
  flat: `<path d="M54 79 L66 79" stroke="#6a2e22" stroke-width="2.2" stroke-linecap="round"/>`,
  frown: `<path d="M54 80 Q60 77 66 80" fill="none" stroke="#6a2e22" stroke-width="2.2" stroke-linecap="round"/>`,
  smile: `<path d="M53 77 Q60 83 67 77" fill="none" stroke="#6a2e22" stroke-width="2.2" stroke-linecap="round"/>`,
  open: `<path d="M53 76 Q60 86 67 76 Q60 79 53 76 Z" fill="#8a2a22" stroke="#4a1a14" stroke-width="1.6"/><path d="M55 77 Q60 78 65 77" stroke="#fff" stroke-width="1.6"/>`,
  calm: `<path d="M55 79 Q60 81 65 79" fill="none" stroke="#6a2e22" stroke-width="2" stroke-linecap="round"/>`,
}[kind]);
const blush = `<ellipse cx="45" cy="72" rx="5" ry="2.6" fill="#e8806a" opacity="0.45"/><ellipse cx="75" cy="72" rx="5" ry="2.6" fill="#e8806a" opacity="0.45"/>`;
const shoulders = (c, shade2, extra = '') => `<path d="M14 120 C16 104 30 96 50 94 L70 94 C90 96 104 104 106 120 Z" fill="${c}" stroke="${INK}" stroke-width="2.2"/>` +
  `<path d="M14 120 C16 108 24 101 36 98 C32 106 30 112 32 120 Z" fill="${shade2}" opacity="0.7"/>${extra}`;
const svg = (body) => `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

const SKIN = { warm: ['#f0d2ac', '#c9906a'], tan: ['#dcb088', '#a8724e'], pale: ['#f6dcc0', '#d0a080'], old: ['#e2bc98', '#ad7f5c'] };

export const PORTRAITS = {
  // Hayato: a wide conical straw hat throwing his eyes into shadow (they glint under it), long wild black hair, stubble,
  // the olive-brown cloak over an ochre robe and white chest cloth
  hayato: svg(
    `<path d="M24 46 C14 66 16 96 26 112 L40 100 C34 84 34 66 38 52 Z" fill="#14100c" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M96 46 C108 64 112 90 104 110 L84 100 C88 84 88 66 84 52 Z" fill="#14100c" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M24 44 C10 52 6 60 2 64 C12 62 18 60 24 58 Z M96 44 C110 50 116 56 120 60 C110 60 102 58 96 56 Z" fill="#14100c"/>` +
    `<g fill="none" stroke="#5a505e" stroke-width="1.8" stroke-linecap="round" opacity="0.9"><path d="M28 54 C22 70 22 90 28 106"/><path d="M33 56 C28 74 29 92 34 102"/><path d="M92 54 C98 70 100 90 96 106"/><path d="M87 56 C92 74 92 92 88 102"/><path d="M22 50 C14 56 8 60 4 63"/><path d="M98 50 C106 54 112 57 118 59"/></g>` +
    shoulders('#6e5e48', '#4e4232', `<path d="M48 94 L60 118 L72 94 Z" fill="#cfa864" stroke="${INK}" stroke-width="2"/><path d="M53 96 L60 110 L67 96 Z" fill="#f2ecdf"/><path d="M44 94 L58 120 M76 94 L62 120" stroke="#3e3226" stroke-width="3"/>`) +
    neck(...SKIN.tan) + face(...SKIN.tan) +
    `<path d="M38 50 C42 42 50 40 60 41 C70 40 78 42 82 50 L82 62 L38 62 Z" fill="#1a1208" opacity="0.55"/>` +
    `<path d="M41 60 L52 57 L52 59 Z M79 60 L68 57 L68 59 Z" fill="#f4e6b0"/><circle cx="49" cy="58.5" r="1.6" fill="#fff6d0"/><circle cx="71" cy="58.5" r="1.6" fill="#fff6d0"/>` +
    nose + mouth('flat') + `<g fill="#6a4a34" opacity="0.6">${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<circle cx="${50 + k * 2.8}" cy="${84 + (k % 2)}" r="0.9"/>`).join('')}</g>` +
    `<path d="M6 46 L60 4 L114 46 C96 52 24 52 6 46 Z" fill="#d2b98e" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<g stroke="#8a6f4a" stroke-width="1.6" opacity="0.8">${[-48, -34, -20, -7, 7, 20, 34, 48].map((x) => `<path d="M60 6 L${60 + x} 48"/>`).join('')}</g>` +
    `<path d="M6 46 C24 52 96 52 114 46" fill="none" stroke="#6e5a3a" stroke-width="3"/><path d="M40 62 L38 90 M80 62 L82 90" stroke="#f4efe2" stroke-width="1.6"/>`),
  // Constable Mori: a navy peaked cap with a gold badge, a thick moustache, stern eyes, a high-collared navy jacket
  mori: svg(
    shoulders('#24304a', '#18203a', `<path d="M48 94 L48 104 L72 104 L72 94" fill="#1a2234" stroke="${INK}" stroke-width="2"/>${[0, 1].map((k) => `<circle cx="60" cy="${108 + k * 8}" r="2.4" fill="#d9b44a" stroke="${INK}" stroke-width="1"/>`).join('')}<path d="M22 104 L36 100 M98 104 L84 100" stroke="#d9b44a" stroke-width="2.4"/>`) +
    neck(...SKIN.warm) + ear(SKIN.warm[0], 38) + ear(SKIN.warm[0], 82) + face(...SKIN.warm) +
    `<path d="M38 52 C36 44 38 40 40 40 L40 56 Z M82 52 C84 44 82 40 80 40 L80 56 Z" fill="#2a1d14"/>` +
    eye(50, 60, '#3a2a1e', { w: 8, h: 5.5, sharp: true }) + eye(70, 60, '#3a2a1e', { w: 8, h: 5.5, sharp: true }) +
    brow(42, 52, 56, 54, INK, 3.4) + brow(64, 54, 78, 52, INK, 3.4) + nose +
    `<path d="M46 76 C50 71 56 72 60 74 C64 72 70 71 74 76 C70 79 64 77 60 76 C56 77 50 79 46 76 Z" fill="#2a1d14"/>` + mouth('flat') +
    `<path d="M32 42 C32 24 46 16 60 16 C74 16 88 24 88 42 Z" fill="#1e2840" stroke="${INK}" stroke-width="2.2"/>` +
    `<path d="M30 42 L90 42 L86 50 C70 47 50 47 34 50 Z" fill="#141a28" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M32 38 L88 38" stroke="#d9b44a" stroke-width="2"/><circle cx="60" cy="29" r="5" fill="#d9b44a" stroke="${INK}" stroke-width="1.4"/><circle cx="60" cy="29" r="2" fill="#a8842a"/>`),
  // Okiku: a warm older woman, black hair with a grey streak in a bun with a red comb, smiling closed eyes, a plum kimono
  okiku: svg(
    `<ellipse cx="60" cy="26" rx="16" ry="11" fill="#2a2220" stroke="${INK}" stroke-width="2"/><path d="M46 20 L74 18" stroke="#c8303a" stroke-width="4" stroke-linecap="round"/>` +
    shoulders('#7a4a6a', '#5a3450', `<path d="M46 94 L60 116 L74 94 L68 94 L60 106 L52 94 Z" fill="#f2ead8" stroke="${INK}" stroke-width="1.6"/><path d="M22 114 L98 114 L98 120 L22 120 Z" fill="#d9a33a"/>`) +
    neck(...SKIN.pale) + ear(SKIN.pale[0], 38) + ear(SKIN.pale[0], 82) + face(...SKIN.pale) +
    `<path d="M36 54 C34 36 46 30 60 30 C74 30 86 36 84 54 C80 44 72 38 62 40 C66 44 58 46 52 42 C46 44 40 48 36 54 Z" fill="#2a2220" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M70 32 C76 34 80 40 82 46" stroke="#9a9490" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    closedEye(50, 61) + closedEye(70, 61) + brow(43, 52, 55, 52, '#3a2e28', 2) + brow(65, 52, 77, 52, '#3a2e28', 2) +
    `<path d="M44 66 L48 67 M76 66 L72 67" stroke="#b08060" stroke-width="1.2"/>` + nose + mouth('smile') + blush),
  // old Genzo: a farmer in his seventies, a straw hat pushed back, a bald crown fringed with white, bushy white brows,
  // a white stubble beard, a blue work jacket
  genzo: svg(
    `<ellipse cx="60" cy="22" rx="44" ry="10" fill="#c9a86a" stroke="${INK}" stroke-width="2"/><path d="M28 22 Q60 -2 92 22" fill="#d8b878" stroke="${INK}" stroke-width="2"/>` +
    shoulders('#3e5a7a', '#2c4460', `<path d="M48 94 L60 112 L72 94" fill="none" stroke="#f2ead8" stroke-width="3"/><path d="M30 104 L44 100 M90 104 L76 100" stroke="#2c4460" stroke-width="2"/>`) +
    neck(...SKIN.old) + ear(SKIN.old[0], 38) + ear(SKIN.old[0], 82) + face(...SKIN.old, { jaw: -2 }) +
    `<path d="M37 56 C35 44 38 38 42 36 L44 52 Z M83 56 C85 44 82 38 78 36 L76 52 Z" fill="#e8e4dc" stroke="${INK}" stroke-width="1.6"/>` +
    eye(50, 61, '#4a3a2a', { w: 6.5, h: 4, lid: 2 }) + eye(70, 61, '#4a3a2a', { w: 6.5, h: 4, lid: 2 }) +
    `<path d="M41 53 Q48 47 56 52 M64 52 Q72 47 79 53" fill="none" stroke="#f4f0e8" stroke-width="4.2" stroke-linecap="round"/><path d="M41 53 Q48 47 56 52 M64 52 Q72 47 79 53" fill="none" stroke="${INK}" stroke-width="1" />` +
    `<path d="M46 42 Q60 39 74 42 M48 46 Q60 44 72 46" stroke="#b08060" stroke-width="1.2" fill="none"/><path d="M42 68 L46 70 M78 68 L74 70" stroke="#a07050" stroke-width="1.2"/>` +
    nose + `<path d="M44 76 C48 92 72 92 76 76 C70 84 50 84 44 76 Z" fill="#f2eee6" stroke="${INK}" stroke-width="1.4"/>` + mouth('calm')),
  // little Taro: a bowl haircut, huge bright eyes, rosy cheeks, an open grin, a striped blue kimono
  taro: svg(
    shoulders('#5a7a9a', '#44607e', `${[30, 42, 54, 66, 78, 90].map((x) => `<path d="M${x} 100 L${x - 4} 120" stroke="#3a5470" stroke-width="2.4"/>`).join('')}<path d="M48 94 L60 108 L72 94" fill="none" stroke="#f2ead8" stroke-width="3"/>`) +
    neck(...SKIN.warm) + ear(SKIN.warm[0], 38) + ear(SKIN.warm[0], 82) + face(...SKIN.warm, { jaw: -6 }) +
    eye(49, 62, '#5a3a1e', { w: 9.5, h: 8.5 }) + eye(71, 62, '#5a3a1e', { w: 9.5, h: 8.5 }) +
    mouth('open') + blush +
    `<path d="M34 56 C32 34 44 24 60 24 C76 24 88 34 86 56 L81 48 L77 42 L71 46 L65 41 L59 46 L53 41 L47 46 L43 42 L39 48 Z" fill="#1a1210" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M46 30 Q56 26 66 29" stroke="#4a3a34" stroke-width="2" fill="none"/>`),
  // the shrine priest: a tall black court hat tied under the chin, calm half-closed eyes, a thin grey beard, white robes
  priest: svg(
    shoulders('#f4f0e6', '#d8d0c0', `<path d="M48 94 L60 114 L72 94" fill="none" stroke="#c8c0ae" stroke-width="2.4"/><path d="M22 112 L98 112" stroke="#8fb0c8" stroke-width="6"/>`) +
    neck(...SKIN.pale) + ear(SKIN.pale[0], 38) + ear(SKIN.pale[0], 82) + face(...SKIN.pale) +
    `<path d="M38 50 C38 40 46 34 60 34 C74 34 82 40 82 50 L80 46 L40 46 Z" fill="#3a3430" stroke="${INK}" stroke-width="1.6"/>` +
    eye(50, 61, '#3a3430', { w: 7.5, h: 5, lid: 3.4 }) + eye(70, 61, '#3a3430', { w: 7.5, h: 5, lid: 3.4 }) +
    brow(43, 53, 56, 54, '#6a645e', 2) + brow(64, 54, 77, 53, '#6a645e', 2) + nose + mouth('calm') +
    `<path d="M56 84 Q60 96 64 84" fill="#c8c4bc" stroke="${INK}" stroke-width="1.2"/>` +
    `<path d="M44 40 L48 4 C56 0 68 2 74 8 L76 40 Z" fill="#1a1a1e" stroke="${INK}" stroke-width="2.2"/><path d="M60 8 C66 10 70 16 72 24" stroke="#3a3a42" stroke-width="2" fill="none"/>` +
    `<path d="M40 44 L38 84 M80 44 L82 84" stroke="#f4f0e6" stroke-width="1.6"/>`),
};
