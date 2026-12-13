// Hand-drawn SVG art for the Keeper and every foe. Silhouette bodies with a rim
// of lantern light and glowing eyes read clearly at screenshot size, which is
// exactly where this game is judged.
const eye = (x, y, r = 4, c = '#ffd166') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity="0.25"/>`;

const BODIES = {
  keeper: `
    <ellipse cx="100" cy="238" rx="62" ry="12" fill="#000" opacity="0.45"/>
    <path d="M100 30 L138 78 L146 232 L54 232 L62 78 Z" fill="url(#cloak)"/>
    <path d="M100 30 L138 78 L142 160 L100 138 L58 160 L62 78 Z" fill="#3a2b52" opacity="0.8"/>
    <circle cx="100" cy="74" r="27" fill="#f2c79b"/>
    <path d="M70 72 Q100 22 130 72 L124 60 Q100 40 76 60 Z" fill="#241a3d"/>
    <path d="M66 100 Q100 84 134 100 L130 114 Q100 100 70 114 Z" fill="#ff9f43"/>
    ${eye(90, 76, 3.4, '#33241a')}${eye(110, 76, 3.4, '#33241a')}
    <path d="M92 90 Q100 95 108 90" stroke="#8a5a3b" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M132 110 L168 142" stroke="#f2c79b" stroke-width="13" stroke-linecap="round"/>
    <g class="lantern-swing"><line x1="168" y1="142" x2="168" y2="158" stroke="#c9a227" stroke-width="4"/>
    <rect x="148" y="158" width="40" height="52" rx="9" fill="#2b2138" stroke="#c9a227" stroke-width="4"/>
    <circle cx="168" cy="184" r="13" fill="#ffd166"/><circle cx="168" cy="184" r="26" fill="#ff9f43" opacity="0.35"/>
    <path d="M168 168 Q178 184 168 198 Q158 184 168 168" fill="#fff3d6"/></g>
    <path d="M66 112 L44 168" stroke="#f2c79b" stroke-width="13" stroke-linecap="round"/>
    <rect x="78" y="196" width="44" height="10" rx="5" fill="#c9a227"/>`,
  imp: `
    <ellipse cx="100" cy="232" rx="52" ry="10" fill="#000" opacity="0.45"/>
    <path d="M58 96 Q20 60 34 22 Q64 44 74 76 Z" fill="#241a33"/><path d="M142 96 Q180 60 166 22 Q136 44 126 76 Z" fill="#241a33"/>
    <ellipse cx="100" cy="150" rx="54" ry="74" fill="url(#soot)"/>
    <path d="M62 70 L46 30 L82 56 Z" fill="#171126"/><path d="M138 70 L154 30 L118 56 Z" fill="#171126"/>
    ${eye(80, 108, 6, '#ff6b6b')}${eye(120, 108, 6, '#ff6b6b')}
    <path d="M72 146 Q100 168 128 146 L118 160 L108 148 L98 162 L88 148 L78 160 Z" fill="#f4ead8"/>
    <path d="M50 150 Q18 180 30 214 M150 150 Q182 180 170 214" stroke="#241a33" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M78 220 L72 240 M122 220 L128 240" stroke="#171126" stroke-width="13" stroke-linecap="round"/>`,
  golem: `
    <ellipse cx="100" cy="240" rx="66" ry="11" fill="#000" opacity="0.45"/>
    <path d="M52 84 Q100 40 148 84 L158 226 Q100 244 42 226 Z" fill="url(#wax)"/>
    <path d="M52 84 Q70 150 58 226 M148 84 Q132 150 144 226 M100 58 L100 232" stroke="#c98f4e" stroke-width="6" fill="none" opacity="0.55"/>
    <path d="M40 110 Q6 150 22 206 M160 110 Q194 150 178 206" stroke="#e8b877" stroke-width="24" fill="none" stroke-linecap="round"/>
    <rect x="88" y="26" width="24" height="34" rx="6" fill="#f6e3c2"/><path d="M100 2 Q112 18 100 30 Q88 18 100 2" fill="#ffd166"/>
    ${eye(82, 104, 5, '#7a3b12')}${eye(118, 104, 5, '#7a3b12')}
    <path d="M78 140 Q100 130 122 140" stroke="#7a3b12" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  moth: `
    <ellipse cx="100" cy="236" rx="48" ry="9" fill="#000" opacity="0.4"/>
    <path d="M96 110 Q10 40 22 130 Q30 196 96 160 Z" fill="url(#wing)"/><path d="M104 110 Q190 40 178 130 Q170 196 104 160 Z" fill="url(#wing)"/>
    <circle cx="58" cy="112" r="17" fill="#ffd166" opacity="0.85"/><circle cx="142" cy="112" r="17" fill="#ffd166" opacity="0.85"/>
    <circle cx="58" cy="112" r="8" fill="#241a33"/><circle cx="142" cy="112" r="8" fill="#241a33"/>
    <ellipse cx="100" cy="150" rx="26" ry="66" fill="#3d2c57"/>
    <path d="M88 92 Q66 48 44 42 M112 92 Q134 48 156 42" stroke="#3d2c57" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eye(90, 112, 5, '#aef3ff')}${eye(110, 112, 5, '#aef3ff')}`,
  acolyte: `
    <ellipse cx="100" cy="240" rx="56" ry="10" fill="#000" opacity="0.45"/>
    <path d="M100 26 L140 84 L150 236 L50 236 L60 84 Z" fill="url(#drown)"/>
    <ellipse cx="100" cy="80" rx="30" ry="36" fill="#0d2233"/>
    ${eye(88, 78, 4.5, '#7fe7ff')}${eye(112, 78, 4.5, '#7fe7ff')}
    <path d="M84 104 Q100 96 116 104" stroke="#7fe7ff" stroke-width="4" fill="none" opacity="0.7"/>
    <path d="M58 130 Q24 170 40 214 M142 130 Q176 170 160 214" stroke="#16405c" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="160" r="15" fill="none" stroke="#7fe7ff" stroke-width="4" opacity="0.8"/>
    <path d="M70 236 Q84 216 100 236 Q116 216 130 236" fill="#7fe7ff" opacity="0.35"/>`,
  hound: `
    <ellipse cx="100" cy="238" rx="70" ry="10" fill="#000" opacity="0.45"/>
    <path d="M34 150 Q30 104 84 96 L138 100 Q178 108 182 142 L168 176 L52 182 Z" fill="url(#rust)"/>
    <path d="M140 100 L196 78 L204 116 L164 140 Z" fill="#8a4a2b"/>
    <path d="M150 84 L142 44 L172 70 Z" fill="#6e3a20"/>
    ${eye(178, 100, 5, '#ffd166')}
    <path d="M168 128 L202 118 L196 140 L172 142 Z" fill="#f4ead8"/>
    <path d="M56 182 L48 234 M84 184 L84 234 M138 182 L146 234 M162 178 L174 232" stroke="#6e3a20" stroke-width="14" stroke-linecap="round"/>
    <path d="M36 140 Q4 120 10 82" stroke="#8a4a2b" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="92" cy="138" r="16" fill="#c96f3b" opacity="0.8"/><circle cx="122" cy="118" r="11" fill="#c96f3b" opacity="0.7"/>`,
  wraith: `
    <ellipse cx="100" cy="242" rx="52" ry="9" fill="#000" opacity="0.4"/>
    <path d="M100 18 Q148 40 150 108 Q168 176 176 234 L132 208 L106 240 L80 208 L26 234 Q36 172 52 106 Q54 40 100 18 Z" fill="url(#ghost)"/>
    <ellipse cx="100" cy="86" rx="34" ry="42" fill="#10182b"/>
    ${eye(86, 82, 5, '#b8c7ff')}${eye(114, 82, 5, '#b8c7ff')}
    <ellipse cx="100" cy="114" rx="9" ry="15" fill="#b8c7ff" opacity="0.75"/>
    <path d="M62 60 Q100 34 138 60 L132 44 Q100 24 68 44 Z" fill="#c9a227"/>
    <circle cx="100" cy="162" r="19" fill="#c9a227"/><path d="M86 176 Q100 190 114 176" stroke="#8a6d14" stroke-width="6" fill="none"/>
    <path d="M54 140 Q16 160 26 198 M146 140 Q184 160 174 198" stroke="#5a6ea8" stroke-width="14" fill="none" stroke-linecap="round" opacity="0.85"/>`,
  matron: `
    <ellipse cx="100" cy="242" rx="64" ry="10" fill="#000" opacity="0.45"/>
    <path d="M100 44 Q146 70 142 150 L156 238 L44 238 L58 150 Q54 70 100 44 Z" fill="url(#thorn)"/>
    <path d="M58 120 Q6 90 14 40 M142 120 Q194 90 186 40 M64 180 Q10 190 22 236 M136 180 Q190 190 178 236" stroke="#2e5d3a" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="86" r="30" fill="#d9e8c9"/>
    <path d="M68 78 Q100 34 132 78 Q118 52 100 58 Q82 52 68 78" fill="#e5638c"/>
    ${eye(88, 88, 4.5, '#274d2e')}${eye(112, 88, 4.5, '#274d2e')}
    <path d="M88 106 Q100 98 112 106" stroke="#8c2f4d" stroke-width="4" fill="none"/>
    <circle cx="66" cy="170" r="12" fill="#e5638c"/><circle cx="134" cy="196" r="14" fill="#e5638c"/><circle cx="112" cy="150" r="9" fill="#f2a0bb"/>`,
  knight: `
    <ellipse cx="100" cy="242" rx="62" ry="10" fill="#000" opacity="0.5"/>
    <path d="M58 92 L142 92 L152 238 L48 238 Z" fill="url(#armor)"/>
    <path d="M62 44 Q100 14 138 44 L136 96 L64 96 Z" fill="#4a3226"/>
    <rect x="72" y="66" width="56" height="9" rx="4" fill="#ff7b33"/><circle cx="100" cy="70" r="16" fill="#ff9f43" opacity="0.35"/>
    <path d="M100 16 Q124 34 112 52 Q100 34 88 52 Q76 34 100 16" fill="#ff7b33"/>
    <circle cx="100" cy="150" r="27" fill="#2b1a12"/><circle cx="100" cy="150" r="17" fill="#ff7b33"/><circle cx="100" cy="150" r="8" fill="#ffd166"/>
    <path d="M56 108 Q14 140 30 196 M144 108 Q188 84 196 34" stroke="#5c4030" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M196 34 L188 96 L206 96 Z" fill="#d8dee9"/><rect x="182" y="92" width="30" height="9" rx="4" fill="#c9a227"/>`,
  warden: `
    <ellipse cx="100" cy="246" rx="78" ry="11" fill="#000" opacity="0.55"/>
    <path d="M100 8 L152 66 L164 244 L36 244 L48 66 Z" fill="url(#warden)"/>
    <path d="M48 66 Q100 108 152 66 L146 128 Q100 162 54 128 Z" fill="#120c22"/>
    <ellipse cx="100" cy="74" rx="36" ry="44" fill="#07040f"/>
    ${eye(84, 70, 6, '#ff4d6d')}${eye(116, 70, 6, '#ff4d6d')}
    <path d="M70 112 Q100 92 130 112 L120 128 L110 112 L100 130 L90 112 L80 128 Z" fill="#e8e2f4"/>
    <path d="M52 30 L30 2 L66 20 M148 30 L170 2 L134 20" stroke="#c9a227" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M46 140 Q2 176 22 228 M154 140 Q198 176 178 228" stroke="#241640" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="182" r="24" fill="none" stroke="#c9a227" stroke-width="6"/><circle cx="100" cy="182" r="9" fill="#ff4d6d"/>
    <path d="M60 244 L74 214 L88 244 M112 244 L126 214 L140 244" fill="#120c22"/>`,
};

const DEFS = `<defs>
  <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4390"/><stop offset="1" stop-color="#2c1f4d"/></linearGradient>
  <linearGradient id="soot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2b52"/><stop offset="1" stop-color="#171126"/></linearGradient>
  <linearGradient id="wax" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9a8"/><stop offset="1" stop-color="#d99e5f"/></linearGradient>
  <linearGradient id="wing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5fa8"/><stop offset="1" stop-color="#3d2c57"/></linearGradient>
  <linearGradient id="drown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d5b7a"/><stop offset="1" stop-color="#0d2233"/></linearGradient>
  <linearGradient id="rust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a85a33"/><stop offset="1" stop-color="#5c3320"/></linearGradient>
  <linearGradient id="ghost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa5d8" stop-opacity="0.95"/><stop offset="1" stop-color="#3c4c7a" stop-opacity="0.55"/></linearGradient>
  <linearGradient id="thorn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7d4e"/><stop offset="1" stop-color="#1d3d27"/></linearGradient>
  <linearGradient id="armor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5540"/><stop offset="1" stop-color="#33221a"/></linearGradient>
  <linearGradient id="warden" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34235e"/><stop offset="1" stop-color="#0d0820"/></linearGradient>
</defs>`;

/** Inline SVG portrait for a combatant ('keeper' or a foe art key). */
export function portrait(artKey) {
  return `<svg viewBox="0 0 200 252" class="portrait-svg" aria-hidden="true">${DEFS}${BODIES[artKey] || BODIES.imp}</svg>`;
}
