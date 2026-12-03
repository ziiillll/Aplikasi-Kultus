import { useId } from 'react';
import { shade } from './util';

// ---------- Ubin ikon bergaya 3D ----------
const GL = {
  home: () => <path d="M11 25 24 13l13 12v11a2 2 0 0 1-2 2h-6v-9h-10v9h-6a2 2 0 0 1-2-2z" fill="#fff" />,
  jadwal: (c) => <><rect x="11" y="15" width="26" height="23" rx="5" fill="#fff" /><rect x="11" y="15" width="26" height="8" rx="4" fill="#fff" opacity=".7" /><rect x="17" y="10" width="3.5" height="9" rx="1.7" fill="#fff" /><rect x="28" y="10" width="3.5" height="9" rx="1.7" fill="#fff" /><circle cx="18" cy="29" r="2.2" fill={c} /><circle cx="24" cy="29" r="2.2" fill={c} /><circle cx="30" cy="29" r="2.2" fill={c} /></>,
  tugas: (c) => <><rect x="13" y="11" width="22" height="28" rx="5" fill="#fff" /><rect x="19" y="8" width="10" height="6" rx="3" fill="#fff" opacity=".75" /><path d="M18.5 26l4 4 7.5-9" stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>,
  matkul: (c) => <><rect x="11" y="14" width="8" height="24" rx="2.5" fill="#fff" /><rect x="21" y="10" width="8" height="28" rx="2.5" fill="#fff" opacity=".85" /><rect x="31" y="16" width="8" height="22" rx="2.5" fill="#fff" opacity=".7" transform="rotate(9 35 27)" /><rect x="13" y="19" width="4" height="2" fill={c} /><rect x="23" y="16" width="4" height="2" fill={c} /></>,
  inspirasi: () => <path d="M24 9l4.3 9 9.7 1.3-7 6.8 1.7 9.7L24 31.2l-8.7 4.6 1.7-9.7-7-6.8 9.7-1.3z" fill="#fff" />,
  notif: () => <><path d="M24 10a9 9 0 0 0-9 9v6l-3.5 5h25L33 25v-6a9 9 0 0 0-9-9z" fill="#fff" /><circle cx="24" cy="35" r="3.4" fill="#fff" /></>,
  profil: () => <><circle cx="24" cy="19" r="7" fill="#fff" /><path d="M10 39a14 14 0 0 1 28 0z" fill="#fff" /></>,
  more: () => <><circle cx="14" cy="24" r="3.4" fill="#fff" /><circle cx="24" cy="24" r="3.4" fill="#fff" /><circle cx="34" cy="24" r="3.4" fill="#fff" /></>,
};
const TILE = { home: ['#7DB4FF', '#2F6BDB'], jadwal: ['#62CCFF', '#1F8FE0'], tugas: ['#4EDDA6', '#1FB57A'], matkul: ['#8FA8FF', '#3F4FD0'], inspirasi: ['#A6C8FF', '#4A7FE0'], notif: ['#FF9494', '#F25555'], profil: ['#5CC8D6', '#1E8FA5'], more: ['#B8C4E6', '#7E8DBD'] };
export function Tile({ name, size = 40 }) {
  return <svg className="tile" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><rect className="tile-bg" x="2" y="2" width="44" height="44" rx="12" />{GL[name]('var(--tilec)')}</svg>;
}
export function CTile({ color, size = 40 }) {
  const c = /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#2F6BDB';
  return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="12" fill={c} />{GL.matkul(c)}</svg>;
}

// ---------- Ikon garis ----------
const IC = {
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>, trash: <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />, check: <path d="M5 13l4 4L19 7" />,
  clip: <path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9" />,
  chevl: <path d="M15 5l-7 7 7 7" />, chevr: <path d="M9 5l7 7-7 7" />, move: <><path d="M4 8h14M14 4l4 4-4 4" /><path d="M20 16H6M10 12l-4 4 4 4" /></>, undo: <><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>, cal: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 11h18" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></>, bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>,
  link: <><path d="M14 3h7v7M10 14L21 3" /><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4" /></>, video: <><rect x="2" y="6" width="14" height="12" rx="3" /><path d="M16 10l6-3v10l-6-3z" /></>,
  instagram: <><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></>,
  linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>,
  github: <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />,
};
export const Icon = ({ name, size = 18, sw = 2.2 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IC[name]}</svg>;

// ---------- Maskot: harimau putih "Maung" (syal biru-putih, loreng navy, mata es, topi bucket, tangan berbalut hand wrap) ----------
const NAVY = '#0F1B3D', BLUE = '#2F6BDB';

// Satu lengan + kepalan berbalut hand wrap merah-hitam (bercak seperti camo). Titik tumpu (0,0) = pergelangan.
const ARM = 'M-13 -36Q-13 -44-4 -44L4 -44Q13 -44 13 -36L13 -24Q13 -20 10 -18L9 -3Q9 2 4 2L-4 2Q-9 2-9 -3L-10 -18Q-13 -20-13 -24Z';
const INK = '#1A0709';
const CROWN = 'M23 38C19 14 37 2 60 2C83 2 101 14 97 38Q60 32 23 38Z';
const BRIM = 'M29 37Q60 31 91 37Q96 42 89 46Q60 54 31 46Q24 42 29 37Z';
const BLOTCH = [[-6, -39, 5.5, 3.4, -20], [6, -37, 4.8, 3, 30], [-7, -29, 4, 2.6, 10], [7, -29, 5.5, 3.2, -10], [-3, -14, 6.5, 3.2, 25], [4, -8, 5.5, 2.8, -30], [-5, -2, 4, 2.4, 15], [4, -21, 3.6, 2.2, 0], [0, -43, 4, 2.2, 0], [-9, -20, 2.6, 1.8, 0]];
const SPOT = [[-3, -35, 2.4, 1.5, 30], [6, -41, 2.2, 1.4, 0], [-6, -22, 2.6, 1.6, -20], [4, -12, 2.8, 1.6, 20], [-4, -2, 2.4, 1.4, -15], [5, 2, 2, 1.2, 10]];
function Arm({ x, y = 139, angle, u }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(.9)`}>
    {[-9, -3, 3, 9].map((x) => <circle key={x} cx={x} cy="-43" r="4.1" fill="#7C0D1E" stroke={INK} strokeWidth="1.5" />)}
    <path d={ARM} fill="#2A0A10" />
    <g clipPath={`url(#tg-arm-${u})`}>
      {BLOTCH.map(([x, y, rx, ry, r], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#B3122A" opacity=".92" transform={`rotate(${r} ${x} ${y})`} />)}
      {SPOT.map(([x, y, rx, ry, r], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#14090B" opacity=".85" transform={`rotate(${r} ${x} ${y})`} />)}
      {[[-4, -33], [5, -38], [-6, -17], [4, -9], [-3, 1]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".9" fill="#E2394F" opacity=".7" />)}
      {[-14, -9, -4, 1].map((y) => <path key={y} d={`M-10 ${y + 4}L10 ${y - 3}`} stroke={INK} strokeWidth=".9" opacity=".55" />)}
      <path d="M-11 -34h22" stroke={INK} strokeWidth="1" opacity=".5" />
    </g>
    <path d={ARM} fill="none" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    {[-6, 0, 6].map((x) => <path key={x} d={`M${x + 3} -44q.5 3 0 5.5`} stroke={INK} strokeWidth="1.1" strokeLinecap="round" fill="none" />)}
    <rect x="-11.8" y="-23" width="23.6" height="4" rx="1.6" fill="#EDE6D8" stroke={INK} strokeWidth="1.3" /><path d="M-7 -21.2h7" stroke="#C9BFA8" strokeWidth="1" />
    <path d="M-5 -37q-2 5 1 9" stroke="#E2394F" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity=".6" />
  </g>;
}

export function Tiger({ mood = 'happy', size = 104, head = false }) {
  const u = useId().replace(/:/g, ''); // ID unik per gambar: gradien/klip tidak bentrok antar-instans (dan tetap jalan bila instans lain tersembunyi)
  const eyeBrow = mood === 'worried' ? ['M31 48l22-6', 'M89 48L67 42'] : mood === 'cheer' ? ['M31 44q11-9 22-1', 'M89 44q-11-9-22-1'] : ['M31 44q11-4 22-1', 'M89 44q-11-4-22-1'];
  const eyes = mood === 'cheer'
    ? <path d="M33 54q10-10 20 0M67 54q10-10 20 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
    : [[43, 1], [77, -1]].map(([x]) => <g key={x}>
        <path d={`M${x - 11} 52q11-10 22 0q-11 8-22 0z`} fill="#EAF6FF" stroke="#fff" strokeWidth="1" />
        <circle cx={x} cy="52" r="4.6" fill="#7FC0FF" /><ellipse cx={x} cy="52" rx="1.7" ry="3.6" fill={NAVY} /><circle cx={x + 1.5} cy="50.4" r="1.1" fill="#fff" /></g>);
  const mouth = mood === 'worried' ? <path d="M50 93q10-9 20 0" stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    : mood === 'cheer' ? <><path d="M48 87q12 16 24 0z" fill="#E4475B" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" /><path d="M54 93q6 4 12 0" stroke="#FF9CAA" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>
    : <path d="M49 88q5 7 11 0q6 7 11 0" stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const stripes = <>
    <path d="M12 52q15 1 25 9-12 0-25-4z" /><path d="M11 66q14 0 24 8-12 1-24-3z" /><path d="M16 80q11-1 20 5-10 2-19-1z" /></>;
  const rot = mood === 'cheer' ? 14 : 0;
  return <svg width={size} height={head ? size * 1.09 : size * 1.25} viewBox={head ? '6 -8 108 118' : '0 -6 120 150'} aria-hidden="true"><defs>
    <linearGradient id={`tg-fur-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DDE8F8" /></linearGradient>
    <pattern id={`tg-check-${u}`} width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#F1E8D3" /><rect width="3" height="6" fill="#B58F52" opacity=".55" /><rect width="6" height="3" fill="#B58F52" opacity=".55" /><rect width=".8" height="6" fill="#2B2A3A" opacity=".7" /><rect width="6" height=".8" fill="#2B2A3A" opacity=".7" /></pattern>
    <radialGradient id={`tg-capshade-${u}`} cx=".5" cy=".35" r=".75"><stop offset=".55" stopColor={NAVY} stopOpacity="0" /><stop offset="1" stopColor={NAVY} stopOpacity=".32" /></radialGradient>
    <linearGradient id={`tg-brimshade-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NAVY} stopOpacity="0" /><stop offset="1" stopColor={NAVY} stopOpacity=".22" /></linearGradient>
    <clipPath id={`tg-band-${u}`}><path d="M8 96Q60 124 112 96L116 114Q60 140 4 114z" /></clipPath>
    <clipPath id={`tg-arm-${u}`}><path d={ARM} /></clipPath>
    <clipPath id={`tg-tl-${u}`}><path d="M22 108l28 8-3 26-28-6z" /></clipPath><clipPath id={`tg-tr-${u}`}><path d="M70 116l28-8 3 26-28 6z" /></clipPath></defs>
    {!head && <ellipse cx="60" cy="140" rx="36" ry="3.5" fill={NAVY} opacity=".14" />}
    {!head && <>
    <g clipPath={`url(#tg-tl-${u})`}><rect x="10" y="100" width="50" height="50" fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x="10" y={104 + i * 9} width="50" height="4.8" fill={BLUE} transform="rotate(8 35 125)" />)}</g>
    <path d="M22 108l28 8-3 26-28-6z" fill="none" stroke={NAVY} strokeWidth="1.6" strokeLinejoin="round" />
    <g clipPath={`url(#tg-tr-${u})`}><rect x="70" y="100" width="50" height="50" fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x="70" y={104 + i * 9} width="50" height="4.8" fill={BLUE} transform="rotate(-8 95 125)" />)}</g>
    <path d="M70 116l28-8 3 26-28 6z" fill="none" stroke={NAVY} strokeWidth="1.6" strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i} stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d={`M${22 + i * 5.6} ${133 + i * -.6}v6`} /><path d={`M${70 + i * 5.6} ${141 - i * .6 - 6}v6`} /></g>)}
    </>}
    <g clipPath={`url(#tg-band-${u})`}><rect x="0" y="90" width="120" height="56" fill="#fff" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-34 + i * 18} y="90" width="9" height="56" fill={BLUE} transform="skewX(-14)" />)}</g>
    <path d="M8 96Q60 124 112 96L116 114Q60 140 4 114z" fill="none" stroke={NAVY} strokeWidth="1.8" strokeLinejoin="round" />
    {!head && <g transform="translate(41 131) rotate(8)"><path d="M0-8 8-5v6q0 6-8 9-8-3-8-9v-6z" fill="#fff" stroke={NAVY} strokeWidth="1.4" strokeLinejoin="round" /><path d="M-3-2l3 3 3-3M0 1v4" stroke={BLUE} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
    <path d="M17 36Q10 14 26 14q8 2 12 8z" fill={`url(#tg-fur-${u})`} stroke={NAVY} strokeWidth="1.8" strokeLinejoin="round" /><path d="M103 36Q110 14 94 14q-8 2-12 8z" fill={`url(#tg-fur-${u})`} stroke={NAVY} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M20 31q-1-9 5-10 3 2 5 5z" fill={NAVY} /><path d="M100 31q1-9-5-10-3 2-5 5z" fill={NAVY} />
    <path d="M60 12C84 12 105 28 107 54 109 70 103 84 92 94 84 102 72 106 60 106 48 106 36 102 28 94 17 84 11 70 13 54 15 28 36 12 60 12z" fill={`url(#tg-fur-${u})`} stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
    <path d="M13 62l-7 6 8 0-5 7 9-2M107 62l7 6-8 0 5 7-9-2" fill={`url(#tg-fur-${u})`} stroke={NAVY} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    <g fill={NAVY}>{stripes}<g transform="translate(120 0) scale(-1 1)">{stripes}</g></g>
    <path d="M28 52q15-14 29 0-14 12-29 0zM63 52q14-14 29 0-15 12-29 0z" fill={NAVY} opacity=".92" />
    {eyes}<g stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round">{eyeBrow.map((d) => <path key={d} d={d} />)}</g>
    <path d="M44 74q16-9 32 0 3 18-16 22-19-4-16-22z" fill="#fff" opacity=".85" />
    <path d="M51 70q9-5 18 0-2 8-9 11-7-3-9-11z" fill="#F7A6BB" stroke={NAVY} strokeWidth="1.8" strokeLinejoin="round" /><path d="M60 81v6" stroke={NAVY} strokeWidth="2.4" strokeLinecap="round" />{mouth}
    <g fill="#FF9DB5" opacity=".34"><ellipse cx="38" cy="72" rx="6" ry="3.6" /><ellipse cx="82" cy="72" rx="6" ry="3.6" /></g>
    <g fill={NAVY} opacity=".7">{[[48, 80], [53, 84], [45, 85], [72, 80], [67, 84], [75, 85]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1" />)}</g>
    <g stroke={NAVY} strokeWidth=".9" strokeLinecap="round" opacity=".45"><path d="M44 80L26 76M44 84L26 87M76 80l18-4M76 84l18 3" /></g>
    {/* topi baseball motif kotak-kotak (gingham) dengan logo karangan daun kecil */}
    <g transform="translate(0 -7)">
      <path d={BRIM} transform="translate(0 3.4)" fill="#2A2320" stroke={NAVY} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={CROWN} fill={`url(#tg-check-${u})`} stroke={NAVY} strokeWidth="1.8" strokeLinejoin="round" /><path d={CROWN} fill={`url(#tg-capshade-${u})`} />
      <g stroke={NAVY} strokeWidth="1" opacity=".35" fill="none"><path d="M60 2Q57 18 60 33" /><path d="M60 2Q37 8 29 34" /><path d="M60 2Q83 8 91 34" /></g>
      <circle cx="60" cy="2.8" r="2.5" fill={`url(#tg-check-${u})`} stroke={NAVY} strokeWidth="1.2" />
      <g transform="translate(81 19)" fill="#2B2A3A">{[1, -1].flatMap((sd) => [25, 55, 85, 115, 145].map((a) => <ellipse key={sd * a} cx={sd * 5.4 * Math.sin(a * Math.PI / 180)} cy={-5.4 * Math.cos(a * Math.PI / 180)} rx="1.8" ry=".85" transform={`rotate(${sd * a} ${sd * 5.4 * Math.sin(a * Math.PI / 180)} ${-5.4 * Math.cos(a * Math.PI / 180)})`} />))}<circle r="1.7" fill="none" stroke="#2B2A3A" strokeWidth=".9" /></g>
      <path d={BRIM} fill={`url(#tg-check-${u})`} stroke={NAVY} strokeWidth="1.8" strokeLinejoin="round" /><path d={BRIM} fill={`url(#tg-brimshade-${u})`} />
      <path d="M34 41Q60 47 86 41" stroke="#8C6B38" strokeWidth=".9" strokeDasharray="2.4 1.6" opacity=".75" fill="none" strokeLinecap="round" />
    </g>
    {/* dua kepalan terangkat di kiri & kanan, berbalut hand wrap merah-hitam */}
    {!head && <><Arm u={u} x={21} y={141 - rot / 4} angle={10 + rot / 2} /><Arm u={u} x={99} y={141 - rot / 4} angle={-10 - rot / 2} /></>}
    {mood === 'worried' && <path d="M104 44q6 9 0 12q-6-3 0-12z" fill="#6EC6FF" />}
    {mood === 'cheer' && <g fill="#fff" stroke={NAVY} strokeWidth="1"><path d="M8 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" /><path d="M112 12l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" /></g>}
  </svg>;
}

// ---------- Lambang besar di tengah latar halaman: perisai emas-navy-gelombang dan mahkota tembok, tanpa tulisan (simetris di sumbu tengah) ----------
const C_GOLD = '#F0AE0B', C_NAVY = '#1C2A78', C_BLUE = '#4A86D0', C_RIM = '#C9B47C';
const SHIELD = 'M40 70H260V245L150 345L40 245Z';

export function CityCrest() {
  return <svg className="bg-crest" viewBox="0 22 300 340" aria-hidden="true"><defs>
    <clipPath id="cc-shield"><path d={SHIELD} /></clipPath></defs>
    {/* mahkota tembok: lima menara sama besar, sumbu simetri di x = 150 */}
    <g stroke={C_NAVY} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M96 70L102 52H198L204 70Z" fill={C_RIM} />
      {[0, 1, 2, 3, 4].map((i) => { const x = 104 + i * 20; return <g key={i}><rect x={x} y="34" width="16" height="20" fill="#E3CF99" />
        {[0, 1, 2].map((d) => <rect key={d} x={x + d * 6} y="29" width="4" height="6" fill="#E3CF99" />)}<rect x={x + 5} y="41" width="6" height="9" rx="3" fill={C_NAVY} stroke="none" /></g>; })}</g>
    {/* isi perisai */}
    <g clipPath="url(#cc-shield)"><rect x="30" y="60" width="240" height="300" fill="#fff" />
      <g fill="none" stroke={C_BLUE} strokeWidth="27" strokeLinecap="butt">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-30 ${112 + i * 52}q27.5-15 55 0t55 0t55 0t55 0t55 0t55 0t55 0`} />)}</g>
      <g transform="translate(40 70) rotate(39.3)"><rect x="-120" y="-420" width="720" height="420" fill={C_GOLD} />
        <rect x="-40" y="-16" width="340" height="32" fill={C_NAVY} />
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={-26 + i * 17} y="-24" width="8" height="8" fill={C_NAVY} />)}</g></g>
    <path d={SHIELD} fill="none" stroke={C_NAVY} strokeWidth="9" strokeLinejoin="miter" /><path d={SHIELD} fill="none" stroke={C_RIM} strokeWidth="4.6" strokeLinejoin="miter" />
  </svg>;
}

// Siluet Bandung dan Cirebon: Gedung Sate (kiri), gapura candi bentar dan atap bertingkat Masjid Sang Cipta Rasa (kanan),
// dengan awan Mega Mendung berlapis di belakangnya. Satu warna, hanya garis besar.
const CLOUD = 'M-70 0C-70-26-48-34-34-26C-30-48 0-54 12-36C32-46 58-34 54-14C70-12 76 0 66 0Z';
const Cloud = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="currentColor" strokeWidth="2">
  {[1, .76, .52, .3].map((k) => <path key={k} d={CLOUD} transform={`scale(${k})`} vectorEffect="non-scaling-stroke" />)}</g>;
function Skyline() {
  return <svg className="bg-sky" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" fill="currentColor">
    <Cloud x={110} y={214} s={1.25} /><Cloud x={270} y={190} s={.8} /><Cloud x={600} y={120} s={.6} /><Cloud x={900} y={160} s={.75} /><Cloud x={1000} y={216} s={1.3} /><Cloud x={1130} y={176} s={.8} />
    {/* Gedung Sate */}
    <rect x="340" y="196" width="260" height="44" /><polygon points="340,196 360,186 580,186 600,196" />
    <rect x="420" y="160" width="100" height="80" /><polygon points="412,160 470,140 528,160" />
    <rect x="452" y="118" width="36" height="24" /><polygon points="446,118 470,98 494,118" /><rect x="461" y="82" width="18" height="18" />
    <rect x="468.5" y="40" width="3" height="44" /><rect x="463" y="52" width="14" height="3" /><rect x="465" y="60" width="10" height="3" /><circle cx="470" cy="36" r="4" />
    {/* Gapura candi bentar */}
    <polygon points="644,240 644,200 652,200 652,178 660,178 660,156 668,156 668,134 676,134 676,116 686,116 686,240" />
    <polygon points="706,240 706,116 716,116 716,134 724,134 724,156 732,156 732,178 740,178 740,200 748,200 748,240" />
    <rect x="600" y="222" width="44" height="18" /><rect x="748" y="214" width="24" height="26" />
    {/* Masjid Sang Cipta Rasa: atap tumpang bertingkat */}
    <rect x="772" y="206" width="96" height="34" /><polygon points="764,206 792,180 848,180 876,206" />
    <polygon points="786,180 806,154 834,154 854,180" /><polygon points="802,154 816,128 824,128 838,154" />
    <rect x="818.5" y="108" width="3" height="22" /><circle cx="820" cy="106" r="3" />
    <rect x="0" y="234" width="1200" height="6" />
  </svg>;
}
// Lambang gaya Cirebon (rancangan sendiri, terinspirasi gapura candi bentar bata dan ombak; bukan lambang resmi daerah)
const star = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; return `${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`; }).join(' ');
const GATE_L = 'M142 215V118H130V136H118V154H106V172H94V190H82V215Z', GATE_R = 'M158 215V118H170V136H182V154H194V172H206V190H218V215Z', C_BRICK = '#B83A2B';
export function CirebonCrest() {
  return <svg className="bg-crest" viewBox="0 22 300 340" aria-hidden="true"><defs>
    <clipPath id="cr-shield"><path d={SHIELD} /></clipPath><clipPath id="cr-gate"><path d={GATE_L} /><path d={GATE_R} /></clipPath></defs>
    <g clipPath="url(#cr-shield)"><rect x="30" y="60" width="240" height="300" fill="#fff" /><rect x="30" y="60" width="240" height="155" fill={C_GOLD} />
      <g fill="none" stroke={C_BLUE} strokeWidth="17">{[0, 1, 2, 3].map((i) => <path key={i} d={`M-30 ${236 + i * 34}q27.5-12 55 0t55 0t55 0t55 0t55 0t55 0t55 0`} />)}</g>
      <rect x="30" y="213" width="240" height="3" fill={C_NAVY} />
      {Array.from({ length: 9 }, (_, i) => { const a = (-170 + i * 20) * Math.PI / 180; return <polygon key={i} points={star(150 + 66 * Math.cos(a), 150 + 66 * Math.sin(a), 8)} fill="#D93A2B" />; })}
      <g stroke={C_NAVY} strokeWidth="1.8" strokeLinejoin="round" fill={C_BRICK}><path d={GATE_L} /><path d={GATE_R} /></g>
      <g clipPath="url(#cr-gate)" stroke="#8E2A1E" strokeWidth="1">{Array.from({ length: 9 }, (_, i) => <line key={i} x1="70" x2="230" y1={124 + i * 10} y2={124 + i * 10} />)}</g></g>
    <path d={SHIELD} fill="none" stroke={C_NAVY} strokeWidth="9" strokeLinejoin="miter" /><path d={SHIELD} fill="none" stroke={C_RIM} strokeWidth="4.6" strokeLinejoin="miter" />
  </svg>;
}
export function PageBackdrop() { return <div className="page-bg" aria-hidden="true"><Skyline /><div className="bg-crests"><CityCrest /><CirebonCrest /></div></div>; }

const EXT = { pdf: ['#E5484D', 'PDF'], doc: ['#3B82F6', 'DOC'], docx: ['#3B82F6', 'DOC'], ppt: ['#F97316', 'PPT'], pptx: ['#F97316', 'PPT'], xls: ['#22A06B', 'XLS'], xlsx: ['#22A06B', 'XLS'], csv: ['#22A06B', 'CSV'], png: ['#8B5CF6', 'IMG'], jpg: ['#8B5CF6', 'IMG'], jpeg: ['#8B5CF6', 'IMG'], zip: ['#64748B', 'ZIP'], txt: ['#64748B', 'TXT'], md: ['#64748B', 'MD'] };
export function ExtTile({ name }) { const [c, l] = EXT[String(name).split('.').pop().toLowerCase()] || ['#64748B', 'FILE']; return <span className="ext" style={{ background: c }}>{l}</span>; }
