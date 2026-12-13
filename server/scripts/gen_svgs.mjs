import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'public', 'images', 'products');
fs.mkdirSync(dir, { recursive: true });

const makeSvg = (bg1, bg2, accent, title, iconSvg) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 320' width='400' height='320'>
  <defs>
    <linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0%' stop-color='${bg1}'/>
      <stop offset='100%' stop-color='${bg2}'/>
    </linearGradient>
    <radialGradient id='glow' cx='50%' cy='45%' r='45%'>
      <stop offset='0%' stop-color='#FFFFFF' stop-opacity='0.65'/>
      <stop offset='100%' stop-color='#FFFFFF' stop-opacity='0'/>
    </radialGradient>
  </defs>
  <rect width='400' height='320' rx='24' fill='url(#bg)'/>
  <circle cx='200' cy='148' r='115' fill='url(#glow)'/>
  <g transform='translate(200,145)'>${iconSvg}</g>
  <text x='200' y='288' text-anchor='middle' font-family='Georgia, serif' font-size='14' fill='${accent}' opacity='0.85' letter-spacing='1'>${title}</text>
</svg>`;

const items = {
  'mate-calabaza.svg': ['#F3ECE1', '#E3D5C1', '#4A3525', 'MATE IMPERIAL CALABAZA',
    `<path d='M-50,-35 C-55,25 -35,62 0,62 C35,62 55,25 50,-35 Z' fill='#5C3A21' stroke='#3B2313' stroke-width='3'/><ellipse cx='0' cy='-35' rx='52' ry='14' fill='#C9B99B' stroke='#8C7B60' stroke-width='3'/><ellipse cx='0' cy='-35' rx='40' ry='9' fill='#4B6B44'/><path d='M12,-35 L32,-92' stroke='#B8BFC4' stroke-width='6' stroke-linecap='round'/><circle cx='34' cy='-95' r='5' fill='#D5DCE0'/>`],
  'mate-acero.svg': ['#EAEFE9', '#D4DFD3', '#2D4632', 'MATE TÉRMICO ACERO',
    `<path d='M-46,-38 L-38,48 C-36,60 36,60 38,48 L46,-38 Z' fill='#3D5A45' stroke='#263A2C' stroke-width='3'/><ellipse cx='0' cy='-38' rx='46' ry='11' fill='#DCE2E6' stroke='#8E9AA0' stroke-width='2.5'/><ellipse cx='0' cy='-38' rx='36' ry='7' fill='#56784E'/><path d='M10,-38 L28,-88' stroke='#C9D1D6' stroke-width='6' stroke-linecap='round'/>`],
  'mate-madera.svg': ['#F4EBE0', '#E2CEB5', '#5A3B22', 'MATE ALGARROBO CURADO',
    `<path d='M-45,-35 C-48,22 -30,58 0,58 C30,58 48,22 45,-35 Z' fill='#9B673E' stroke='#633E22' stroke-width='3'/><path d='M-28,-10 Q0,10 28,-10' fill='none' stroke='#7B4D2B' stroke-width='2' opacity='0.6'/><ellipse cx='0' cy='-35' rx='45' ry='11' fill='#B57E52' stroke='#633E22' stroke-width='2.5'/><ellipse cx='0' cy='-35' rx='34' ry='7' fill='#4E6E46'/><path d='M8,-35 L25,-86' stroke='#BCC4C9' stroke-width='5.5' stroke-linecap='round'/>`],
  'mate-personalizado.svg': ['#F5EDE6', '#E6D6CA', '#5A2E2E', 'MATE CAMIONERO PERSONALIZADO',
    `<path d='M-52,-32 C-54,28 -34,62 0,62 C34,62 54,28 52,-32 Z' fill='#6D2E2E' stroke='#421B1B' stroke-width='3'/><ellipse cx='0' cy='-32' rx='52' ry='13' fill='#D9DFE3' stroke='#7E8A91' stroke-width='3'/><rect x='-24' y='2' width='48' height='24' rx='6' fill='#E5C687' opacity='0.85'/><text x='0' y='19' text-anchor='middle' font-family='Georgia,serif' font-size='13' fill='#421B1B' font-weight='bold'>U·M</text><ellipse cx='0' cy='-32' rx='40' ry='8' fill='#4B6B44'/>`],
  'termo.svg': ['#E8EFEA', '#D0DDD4', '#2C4532', 'TERMO TÉRMICO 1L',
    `<rect x='-32' y='-55' width='64' height='125' rx='10' fill='#3B5943' stroke='#233728' stroke-width='3'/><rect x='-26' y='-72' width='52' height='19' rx='5' fill='#CFD6DA' stroke='#7A858C' stroke-width='2.5'/><path d='M32,-35 L46,-35 L46,35 L32,35' fill='none' stroke='#233728' stroke-width='6' stroke-linecap='round'/><rect x='-18' y='-90' width='36' height='18' rx='4' fill='#233728'/>`],
  'bombilla-alpaca.svg': ['#F2F0EC', '#E1DDD5', '#4A4A46', 'BOMBILLA ALPACA',
    `<path d='M-45,75 L35,-75 Q42,-88 55,-84' fill='none' stroke='#B8C0C5' stroke-width='9' stroke-linecap='round'/><ellipse cx='-48' cy='80' rx='14' ry='18' transform='rotate(28 -48 80)' fill='#CFD6DA' stroke='#889298' stroke-width='2.5'/><circle cx='12' cy='-32' r='8' fill='#D9B36C'/>`],
  'bombilla-acero.svg': ['#EDF0F2', '#D8DFE4', '#2D3A42', 'BOMBILLA ACERO INOX',
    `<path d='M-42,75 L32,-78 Q38,-88 48,-86' fill='none' stroke='#8E9AA2' stroke-width='8' stroke-linecap='round'/><ellipse cx='-45' cy='78' rx='12' ry='17' transform='rotate(25 -45 78)' fill='#A7B2B9' stroke='#5C676E' stroke-width='2.5'/>`],
  'porta-termo.svg': ['#F3EAE0', '#E2CEBC', '#5A3A22', 'PORTA TERMO CUERO',
    `<rect x='-52' y='-45' width='104' height='115' rx='14' fill='#8C5834' stroke='#54321B' stroke-width='3'/><line x1='0' y1='-45' x2='0' y2='70' stroke='#54321B' stroke-width='2.5'/><path d='M-32,-45 C-32,-88 32,-88 32,-45' fill='none' stroke='#6B4023' stroke-width='6'/>`],
  'yuyos-pack.svg': ['#EAF2E6', '#D3E4CD', '#2E4F31', 'YUYOS NATURALES',
    `<rect x='-45' y='-55' width='90' height='118' rx='10' fill='#EFE6D5' stroke='#8C7A5B' stroke-width='2.5'/><rect x='-34' y='-15' width='68' height='46' rx='6' fill='#4B6E48'/><path d='M-12,18 C-12,0 12,-8 18,-8 C18,10 0,24 -12,18 Z' fill='#A3C995'/><path d='M0,22 L0,-2' stroke='#FFFFFF' stroke-width='2' stroke-linecap='round'/>`],
  'accesorios.svg': ['#F1ECE4', '#E0D6C6', '#4D4032', 'ACCESORIOS MATEROS',
    `<rect x='-52' y='-28' width='48' height='78' rx='8' fill='#7D5233' stroke='#4A2E1A' stroke-width='2.5'/><rect x='6' y='-14' width='44' height='64' rx='8' fill='#9B6A44' stroke='#4A2E1A' stroke-width='2.5'/><ellipse cx='-28' cy='-28' rx='24' ry='7' fill='#C7CED3'/><ellipse cx='28' cy='-14' rx='22' ry='6' fill='#C7CED3'/>`],
  'combo-mate-bombilla.svg': ['#ECF1EA', '#D7E2D3', '#2F4A33', 'COMBO MATE + BOMBILLA',
    `<path d='M-50,-25 C-52,32 -32,62 0,62 C32,62 52,32 50,-25 Z' fill='#405D46' stroke='#263A2B' stroke-width='3'/><ellipse cx='0' cy='-25' rx='50' ry='12' fill='#DCE2E6'/><path d='M12,-25 L35,-85' stroke='#BCC4C9' stroke-width='7' stroke-linecap='round'/>`],
  'combo-equipo.svg': ['#F2ECE2', '#DFD2BE', '#4B3624', 'EQUIPO MATERO COMPLETO',
    `<rect x='-62' y='-60' width='46' height='112' rx='8' fill='#3D5A45' stroke='#243829' stroke-width='2.5'/><path d='M-4,0 C-6,38 10,55 34,55 C58,55 74,38 72,0 Z' fill='#6A4226' stroke='#3D2412' stroke-width='2.5'/><ellipse cx='34' cy='0' rx='38' ry='9' fill='#D5DCE0'/><path d='M42,0 L56,-48' stroke='#B8C0C5' stroke-width='5' stroke-linecap='round'/>`],
  'combo-yuyos.svg': ['#EDF3E8', '#D6E5CC', '#2E4F31', 'COMBO MATE + YUYOS',
    `<path d='M-58,-15 C-60,30 -42,58 -15,58 C12,58 30,30 28,-15 Z' fill='#8C5B36' stroke='#54341C' stroke-width='2.5'/><rect x='16' y='-38' width='52' height='84' rx='8' fill='#EFE6D5' stroke='#6E5D42' stroke-width='2.5'/><circle cx='42' cy='4' r='16' fill='#4B6E48'/>`],
};

for (const [name, [bg1, bg2, accent, title, icon]] of Object.entries(items)) {
  fs.writeFileSync(path.join(dir, name), makeSvg(bg1, bg2, accent, title, icon));
}
console.log('Generated', Object.keys(items).length, 'SVGs');
