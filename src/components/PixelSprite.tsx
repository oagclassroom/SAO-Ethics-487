import React, { useMemo } from 'react';
import { AccessoryId, SpriteName } from '../types/game';

const PIXEL_PALETTE: Record<string, string> = {
  K: '#23192D', // Deep Nintendo outline
  V: '#27272A', // SAO Black Vest
  v: '#3F3F46', // Vest highlight
  Z: '#71717A', // Vest zipper metallic
  H: '#2C2230', // Boy hair
  b: '#524563', // Boy hair shine
  h: '#5D3A29', // Girl chestnut hair
  A: '#9C6B4F', // Girl hair shine
  S: '#FFE0C2', // Warm peach skin
  s: '#F3C19D', // Soft skin shadow
  P: '#FF9EBB', // Nintendo rosy cheeks
  E: '#2E1E2B', // Warm dark eyes
  M: '#D95D67', // Rosy smile
  m: '#B83240', // Joyful open mouth
  R: '#C81E2B', // SAO Crimson Red
  G: '#D9A01C', // SAO Gold
  Y: '#FACC15', // Bright Gold
  W: '#FFFFFF', // Crisp White
  w: '#E2E8F0', // White shadow
  D: '#1F2937', // Trousers / Skirt
  d: '#374151', // Skirt highlight
  U: '#3E2723', // Shoes
  f: '#DC2626', // Thai Flag Red
  B: '#1E3A8A', // Thai Flag Navy Blue
  L: '#60A5FA', // Light Blue
  T: '#0D9488', // Teal
  C: '#94A3B8', // Metallic gray
  O: '#F97316', // Orange accent
  X: '#38BDF8', // Cyan visor
};

const SPRITES: Record<SpriteName, string[]> = {
  boyMascot: [
    '..........KKKKKKKKKKKK..........',
    '........KKHHHHHHHHHHHHKK........',
    '.......KHHbbbbHHHHbbbbHHK.......',
    '......KHHHHHHHHHHHHHHHHHHK......',
    '.....KHHHbbHHHHHHHHHHbbHHHK.....',
    '.....KHHHHHHHHHHHHHHHHHHHHK.....',
    '.....KHHHHKHHHKHHHKHHKHHHHK.....',
    '.....KHHHKsSSSsSSSsSSsKHHHK.....',
    '.....KHHKsSSSSSSSSSSSSsKHHK.....',
    '....KSHHKSSSSSSSSSSSSSSKHHSK....',
    '....KSKKSSSEESSSSSSEESSSKKSK....',
    '....KSKKSSESSESSSSESSESSKKSK....',
    '.....KKKSPPSSSMSSMSSSPPSKKK.....',
    '......KKSSSSSSSMMSSSSSSSKK......',
    '.......KKssssssssssssssKK.......',
    '.........KKWWWWKKWWWWKK.........',
    '.....KKWWKVVVVvZZvVVVVKWWKK.....',
    '.....KWWwKVVVVVZZVVVVVKwWWK.....',
    '.....KWWwKVYYYVZZVVGRVKwWWK.....',
    '.....KWWwKVVVVVZZVVRRVKwWWK.....',
    '.....KSSSKVVVVVZZVVVVVKSSSK.....',
    '.......KKKVVVVVZZVVVVVKKK.......',
    '.........KvvvvvZZvvvvvK.........',
    '.........KDDDDDDDDDDDDK.........',
    '.........KDDDDdKKdDDDDK.........',
    '.........KDDDDK..KDDDDK.........',
    '.........KDDDDK..KDDDDK.........',
    '.........KDDDDK..KDDDDK.........',
    '........KKUUUUK..KUUUUKK........',
    '........KUUUUUK..KUUUUUK........',
    '........KKKKKKK..KKKKKKK........',
    '................................',
  ],
  boyCheer: [
    '..Y.......KKKKKKKKKKKK.......Y..',
    '.YYY....KKHHHHHHHHHHHHKK....YYY.',
    '..Y....KHHbbbbHHHHbbbbHHK....Y..',
    '......KHHHHHHHHHHHHHHHHHHK......',
    '.....KHHHbbHHHHHHHHHHbbHHHK.....',
    '.....KHHHHHHHHHHHHHHHHHHHHK.....',
    '.....KHHHHKHHHKHHHKHHKHHHHK.....',
    '.....KHHHKsSSSsSSSsSSsKHHHK.....',
    '.....KHHKsSSSSSSSSSSSSsKHHK.....',
    '....KSHHKSSSSSSSSSSSSSSKHHSK....',
    '....KSKKSSSEESSSSSSEESSSKKSK....',
    '..KKKSKKSSESSESSSSESSESSKKSKKK..',
    '.KSSSKKKSPPSSSMMMMSSSPPSKKKSSSK.',
    '.KWWwKKKSSSSSSMmmMSSSSSSKKKwWWK.',
    '..KWWwKKKssssssssssssssKKKwWWK..',
    '...KWWwKKKWWWWKKKKWWWWKKKwWWK...',
    '....KKWWKKVVVVvZZvVVVVKKWWKK....',
    '......KKKKVVVVVZZVVVVVKKKK......',
    '.........KVYYYVZZVVGRVK.........',
    '.........KVVVVVZZVVRRVK.........',
    '.........KVVVVVZZVVVVVK.........',
    '.........KVVVVVZZVVVVVK.........',
    '.........KvvvvvZZvvvvvK.........',
    '.........KDDDDDDDDDDDDK.........',
    '.........KDDDDdKKdDDDDK.........',
    '........KDDDDK....KDDDDK........',
    '........KDDDDK....KDDDDK........',
    '.......KKUUUUK....KUUUUKK.......',
    '.......KUUUUUK....KUUUUUK.......',
    '.......KKKKKKK....KKKKKKK.......',
    '................................',
    '................................',
  ],
  boyOops: [
    '..........KKKKKKKKKKKK..........',
    '........KKHHHHHHHHHHHHKK........',
    '.......KHHbbbbHHHHbbbbHHK.......',
    '......KHHHHHHHHHHHHHHHHHHK......',
    '.....KHHHbbHHHHHHHHHHbbHHHK.....',
    '.....KHHHHHHHHHHHHHHHHHHHHK.....',
    '.....KHHHHKHHHKHHHKHHKHHHHK.....',
    '.....KHHHKsSSSsSSSsSSsKHHHK..L..',
    '.....KHHKsSSSSSSSSSSSSsKHHK.LLL.',
    '....KSHHKSSSSSSSSSSSSSSKHHSK.L..',
    '....KSKKSSSWESSSSSSWESSSKKSK....',
    '....KSKKSSSEESSSSSSEESSSKKSK....',
    '.....KKKSPPSSSSMMSSSSPPSKKK.....',
    '......KKSSSSSSSMMSSSSSSSKK......',
    '.......KKssssssssssssssKK.......',
    '.........KKWWWWKKWWWWKK.........',
    '.....KKWWKVVVVvZZvVVVVKWWKK.....',
    '.....KWWwKVVVVVZZVVVVVKwWWK.....',
    '.....KWWwKVYYYVZZVVGRVKwWWK.....',
    '.....KWWwKVVVVVZZVVRRVKwWWK.....',
    '.....KSSSKVVVVVZZVVVVVKSSSK.....',
    '.......KKKVVVVVZZVVVVVKKK.......',
    '.........KvvvvvZZvvvvvK.........',
    '.........KDDDDDDDDDDDDK.........',
    '.........KDDDDdKKdDDDDK.........',
    '.........KDDDDK..KDDDDK.........',
    '.........KDDDDK..KDDDDK.........',
    '.........KDDDDK..KDDDDK.........',
    '........KKUUUUK..KUUUUKK........',
    '........KUUUUUK..KUUUUUK........',
    '........KKKKKKK..KKKKKKK........',
    '................................',
  ],
  girlMascot: [
    '..........KKKKKKKKKKKK..........',
    '........KKhhhhhhhhhhhhKK........',
    '.......KhhAAAAhhhhAAAAhhK.......',
    '......KhhhhhhhhhhhhhhhhhhK......',
    '.....KhhhAAhhhhhhhhhhAAhhhK.....',
    '....KhhhhhhhhhhhhhhhhhhhhhhK....',
    '....KhhhhKhhhKhhhhKhhhKhhhhK....',
    '....KhhhKsSSSsSSSSsSSSsKhhhK....',
    '....KhhhKSSSSSSSSSSSSSSKhhhK....',
    '....KhhKSSSSSSSSSSSSSSSSKhhK....',
    '....KhhKSSSEESSSSSSEESSSKhhK....',
    '....KhhKSSESSESSSSESSESSKhhK....',
    '....KhhKSPPSSSMSSMSSSPPSKhhK....',
    '....KhhKKSSSSSSMMSSSSSSKKhhK....',
    '.....KhhhKKssssssssssKKhhhK.....',
    '.....KKKKKKWWWWKKWWWWKKKKKK.....',
    '.....KKWWKVVVVvZZvVVVVKWWKK.....',
    '.....KWWwKVVVVVZZVVVVVKwWWK.....',
    '.....KWWwKVYYYVZZVVGRVKwWWK.....',
    '.....KWWwKVVVVVZZVVRRVKwWWK.....',
    '.....KSSSKVVVVVZZVVVVVKSSSK.....',
    '.......KKKVVVVVZZVVVVVKKK.......',
    '.........KvvvvvZZvvvvvK.........',
    '........KDDDDDDDDDDDDDDK........',
    '.......KDDDDdDDDDDDdDDDDK.......',
    '.......KDDDDdDDDDDDdDDDDK.......',
    '.......KKKKKKKKKKKKKKKKKK.......',
    '.........KSSSK....KSSSK.........',
    '.........KWWWK....KWWWK.........',
    '........KUUUUK....KUUUUK........',
    '........KKKKKK....KKKKKK........',
    '................................',
  ],
  girlCheer: [
    '..Y.......KKKKKKKKKKKK.......Y..',
    '.YYY....KKhhhhhhhhhhhhKK....YYY.',
    '..Y....KhhAAAAhhhhAAAAhhK....Y..',
    '......KhhhhhhhhhhhhhhhhhhK......',
    '.....KhhhAAhhhhhhhhhhAAhhhK.....',
    '....KhhhhhhhhhhhhhhhhhhhhhhK....',
    '....KhhhhKhhhKhhhhKhhhKhhhhK....',
    '....KhhhKsSSSsSSSSsSSSsKhhhK....',
    '....KhhhKSSSSSSSSSSSSSSKhhhK....',
    '....KhhKSSSSSSSSSSSSSSSSKhhK....',
    '....KhhKSSSEESSSSSSEESSSKhhK....',
    '..KKKhhKSSESSESSSSESSESSKhhKKK..',
    '.KSSSKhKSPPSSSMMMMSSSPPSKhKSSSK.',
    '.KWWwKKKSSSSSSMmmMSSSSSSKKKwWWK.',
    '..KWWwKKKssssssssssssssKKKwWWK..',
    '...KWWwKKKWWWWKKKKWWWWKKKwWWK...',
    '....KKWWKKVVVVvZZvVVVVKKWWKK....',
    '......KKKKVVVVVZZVVVVVKKKK......',
    '.........KVYYYVZZVVGRVK.........',
    '.........KVVVVVZZVVRRVK.........',
    '.........KVVVVVZZVVVVVK.........',
    '.........KVVVVVZZVVVVVK.........',
    '.........KvvvvvZZvvvvvK.........',
    '........KDDDDDDDDDDDDDDK........',
    '.......KDDDDdDDDDDDdDDDDK.......',
    '.......KKKKKKKKKKKKKKKKKK.......',
    '........KSSSK......KSSSK........',
    '........KWWWK......KWWWK........',
    '.......KUUUUK......KUUUUK.......',
    '.......KKKKKK......KKKKKK.......',
    '................................',
    '................................',
  ],
  girlOops: [
    '..........KKKKKKKKKKKK..........',
    '........KKhhhhhhhhhhhhKK........',
    '.......KhhAAAAhhhhAAAAhhK.......',
    '......KhhhhhhhhhhhhhhhhhhK......',
    '.....KhhhAAhhhhhhhhhhAAhhhK.....',
    '....KhhhhhhhhhhhhhhhhhhhhhhK....',
    '....KhhhhKhhhKhhhhKhhhKhhhhK....',
    '....KhhhKsSSSsSSSSsSSSsKhhhK.L..',
    '....KhhhKSSSSSSSSSSSSSSKhhhKLLL.',
    '....KhhKSSSSSSSSSSSSSSSSKhhK.L..',
    '....KhhKSSSWESSSSSSWESSSKhhK....',
    '....KhhKSSSEESSSSSSEESSSKhhK....',
    '....KhhKSPPSSSSMMSSSSPPSKhhK....',
    '....KhhKKSSSSSSMMSSSSSSKKhhK....',
    '.....KhhhKKssssssssssKKhhhK.....',
    '.....KKKKKKWWWWKKWWWWKKKKKK.....',
    '.....KKWWKVVVVvZZvVVVVKWWKK.....',
    '.....KWWwKVVVVVZZVVVVVKwWWK.....',
    '.....KWWwKVYYYVZZVVGRVKwWWK.....',
    '.....KWWwKVVVVVZZVVRRVKwWWK.....',
    '.....KSSSKVVVVVZZVVVVVKSSSK.....',
    '.......KKKVVVVVZZVVVVVKKK.......',
    '.........KvvvvvZZvvvvvK.........',
    '........KDDDDDDDDDDDDDDK........',
    '.......KDDDDdDDDDDDdDDDDK.......',
    '.......KDDDDdDDDDDDdDDDDK.......',
    '.......KKKKKKKKKKKKKKKKKK.......',
    '.........KSSSK....KSSSK.........',
    '.........KWWWK....KWWWK.........',
    '........KUUUUK....KUUUUK........',
    '........KKKKKK....KKKKKK........',
    '................................',
  ],
  scaleGold: [
    '......KK......',
    '.....KYYK.....',
    '..KKKKKKKKKK..',
    '.KYYYYYYYYYYK.',
    '..K..KGGK..K..',
    '.K.K.KGGK.K.K.',
    'K...KKGGKK...K',
    'KYYYK.GG.KYYYK',
    '.KKK..GG..KKK.',
    '.....KGGK.....',
    '....KYYYYK....',
    '...KKKKKKKK...',
  ],
  thaiFlag: [
    '.KK...........',
    '.KCKKKKKKKKKK.',
    '.KCKffffffffK.',
    '.KCKWWWWWWWWK.',
    '.KCKBBBBBBBBK.',
    '.KCKBBBBBBBBK.',
    '.KCKWWWWWWWWK.',
    '.KCKffffffffK.',
    '.KCKKKKKKKKKK.',
    '.KCK..........',
    '.KCK..........',
    'KKKKK.........',
  ],
  magnifier: [
    '...KKKKKK.....',
    '..KLLLLLLK....',
    '.KLLWWLLLLK...',
    '.KLLWLLLLLK...',
    '.KLLLLLLLLK...',
    '..KLLLLLLK....',
    '...KKKKKKK....',
    '........KCK...',
    '.........KCK..',
    '..........KCK.',
    '...........KK.',
  ],
  heartShield: [
    '..KKKKKKKK..',
    '.KTTTTTTTTK.',
    '.KTWWKKWWTK.',
    '.KTRRRRRRTK.',
    '.KTRRRRRRTK.',
    '..KTRRRRTK..',
    '...KTRRTK...',
    '....KTTK....',
    '.....KK.....',
  ],
  trophy: [
    '..KKKKKKKKKK..',
    'KKYYYYYYYYYYKK',
    'K.KYYWWYYYYK.K',
    'K.KYYYYYYYYK.K',
    '.KKYYYYYYYYKK.',
    '...KYYYYYYK...',
    '....KKGGKK....',
    '.....KGGK.....',
    '....KYYYYK....',
    '...KKKKKKKK...',
  ],
  megaphone: [
    '........KK..',
    '......KKRK..',
    '....KKRRRK..',
    '..KKRRRRRKY.',
    '.KWWWRRRRK.Y',
    '.KWWWRRRRK..',
    '..KKRRRRRKY.',
    '....KKRRRK..',
    '...KK.KKRK..',
    '...KCK..KK..',
    '....KK......',
  ],
  coin: [
    '...KKKKKK...',
    '..KYYYYYYK..',
    '.KYYWWWWYYK.',
    '.KYWGGGGYYK.',
    '.KYWGYGGYYK.',
    '.KYWGYGGYYK.',
    '.KYWGGGGYYK.',
    '.KYYYYYYYYK.',
    '..KGGGGGGK..',
    '...KKKKKK...',
  ],
  capsule: [
    '...KKKKKK...',
    '..KRRRRRRK..',
    '.KRRWWRRRRK.',
    '.KRRWRRRRRK.',
    '.KKKKKKKKKK.',
    '.KWWKYYKWWK.',
    '.KWWWKKWWWK.',
    '.KWWWWWWWWK.',
    '..KwwwwwwK..',
    '...KKKKKK...',
  ],
  star: [
    '.....KK.....',
    '....KYYK....',
    '....KYYK....',
    'KKKKKYYKKKKK',
    '.KYYWYYYYYK.',
    '..KYYYYYYK..',
    '...KYYYYK...',
    '..KYYKKYYK..',
    '.KYYK..KYYK.',
    '.KKK....KKK.',
  ],
  coffeeCup: [
    '....C..C....',
    '...C..C.....',
    '..KKKKKKKK..',
    '.KWWWWWWWWKK',
    '.KWWGGGGWWWK',
    '.KWWGGGGWWWK',
    '.KWWWWWWWWKK',
    '..KWWWWWWK..',
    '..KRRRRRRK..',
    '...KKKKKK...',
  ],
  gamepad: [
    '............',
    '..KKKKKKKK..',
    '.KDDDDDDDDK.',
    'KDWDDDDRDYDK',
    'KWWWDDDBDGPK',
    'KDWDDDDDDDDK',
    '.KDDKKKKDDK.',
    '.KKK....KKK.',
    '............',
    '............',
  ],
  rubberStamp: [
    '....KKKK....',
    '...KRRRRK...',
    '...KRRRRK...',
    '....KRRK....',
    '..KKKKKKKK..',
    '.KGGGGGGGGK.',
    '.KKKKKKKKKK.',
    '.KDDDDDDDDK.',
    '..KKKKKKKK..',
    '............',
  ],
  diamondGem: [
    '...KKKKKK...',
    '..KXXWWXXK..',
    '.KXXWLLLLXK.',
    'KXXLLLLLLXXK',
    '.KXXLLLLXXK.',
    '..KXXLLXXK..',
    '...KXXXXK...',
    '....KXXK....',
    '.....KK.....',
    '............',
  ],
  rocket: [
    '.....KK.....',
    '....KRRK....',
    '...KRRRRK...',
    '...KWWWWK...',
    '..KWWXXWWK..',
    '..KWWWWWWK..',
    '.KRKWWWWKRK.',
    '.KRRKKKKRRK.',
    '...KOYOYK...',
    '....KYYK....',
  ],
  scroll: [
    '..KKKKKKKK..',
    '.KYYWWWWYYK.',
    '..KKKKKKKK..',
    '...KWGGWK...',
    '...KWGGWK...',
    '...KWWWWK...',
    '...KWGGWK...',
    '..KKKKKKKK..',
    '.KYYWWWWYYK.',
    '..KKKKKKKK..',
  ],
  giftNo: [
    '....KKKK....',
    '..KKYKKYKK..',
    '.KKKKKKKKKK.',
    '.KRRKYYKRRK.',
    '.KRRRRRRRRK.',
    '..KRRYYRRK..',
    '..KRKYYKRK..',
    '..KRRYYRRK..',
    '..KKKKKKKK..',
    '............',
  ],
  catMascot: [
    '.KK......KK.',
    'KWWK....KWWK',
    'KWPKKKKKKPWK',
    'KWWWWWWWWWWK',
    'KWWKWWWWKWWK',
    'KWPWWMMWWPWK',
    '.KWWWWWWWWK.',
    '..KWRRRRKK..',
    '..KWWYYWWK..',
    '...KKKKKK...',
  ],
};

const MASCOT_SET = new Set<SpriteName>([
  'boyMascot',
  'boyCheer',
  'boyOops',
  'girlMascot',
  'girlCheer',
  'girlOops',
]);

interface PixelSpriteProps {
  name: SpriteName;
  pixelSize?: number;
  accessory?: AccessoryId;
  className?: string;
}

export const PixelSprite: React.FC<PixelSpriteProps> = ({
  name,
  pixelSize = 3,
  accessory = 'none',
  className = '',
}) => {
  const grid = SPRITES[name];
  const isMascot = MASCOT_SET.has(name);
  const hasHatSpace = isMascot && accessory !== 'none';

  const { rects, cols, rows } = useMemo(() => {
    const rCount = grid.length;
    const cCount = grid[0].length;
    const yOffset = hasHatSpace ? 6 : 0;
    const items: Array<{ x: number; y: number; fill: string }> = [];

    for (let y = 0; y < rCount; y++) {
      for (let x = 0; x < cCount; x++) {
        const ch = grid[y][x];
        const fill = PIXEL_PALETTE[ch];
        if (fill) {
          items.push({ x, y: y + yOffset, fill });
        }
      }
    }

    return { rects: items, cols: cCount, rows: rCount + yOffset };
  }, [grid, hasHatSpace]);

  const width = cols * pixelSize;
  const height = rows * pixelSize;

  return (
    <svg
      className={`pixel-art shrink-0 ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${cols} ${rows}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={1} height={1} fill={r.fill} />
      ))}

      {/* Dynamic Equippable Nintendo Accessories for Mascots */}
      {isMascot && accessory === 'crown' && (
        <g>
          <rect x="11" y="1" width="2" height="5" fill="#FACC15" />
          <rect x="15" y="0" width="2" height="6" fill="#FACC15" />
          <rect x="19" y="1" width="2" height="5" fill="#FACC15" />
          <rect x="11" y="4" width="10" height="3" fill="#D9A01C" />
          <rect x="12" y="5" width="2" height="1" fill="#DC2626" />
          <rect x="15" y="5" width="2" height="1" fill="#2563EB" />
          <rect x="18" y="5" width="2" height="1" fill="#DC2626" />
          <rect x="10" y="6" width="12" height="1" fill="#23192D" />
        </g>
      )}

      {isMascot && accessory === 'detective_hat' && (
        <g>
          <rect x="8" y="5" width="16" height="2" fill="#92400E" />
          <rect x="10" y="2" width="12" height="4" fill="#B45309" />
          <rect x="11" y="1" width="10" height="2" fill="#D97706" />
          <rect x="10" y="4" width="12" height="1" fill="#23192D" />
          <rect x="15" y="4" width="2" height="1" fill="#FACC15" />
        </g>
      )}

      {isMascot && accessory === 'halo' && (
        <g>
          <rect x="10" y="1" width="12" height="1" fill="#FACC15" />
          <rect x="9" y="2" width="2" height="1" fill="#FDE047" />
          <rect x="21" y="2" width="2" height="1" fill="#FDE047" />
          <rect x="10" y="3" width="12" height="1" fill="#F59E0B" />
        </g>
      )}

      {isMascot && accessory === 'party_cap' && (
        <g>
          <rect x="9" y="5" width="15" height="2" fill="#C81E2B" />
          <rect x="10" y="2" width="12" height="3" fill="#EF4444" />
          <rect x="12" y="1" width="8" height="2" fill="#EF4444" />
          <rect x="14" y="2" width="4" height="3" fill="#FFFFFF" />
          <rect x="15" y="3" width="2" height="1" fill="#FACC15" />
          <rect x="22" y="5" width="4" height="2" fill="#991B24" />
        </g>
      )}

      {isMascot && accessory === 'star_visor' && (
        <g>
          <rect x="9" y="15" width="14" height="3" fill="#0F172A" />
          <rect x="10" y="16" width="5" height="2" fill="#38BDF8" />
          <rect x="17" y="16" width="5" height="2" fill="#38BDF8" />
          <rect x="11" y="16" width="2" height="1" fill="#FFFFFF" />
          <rect x="18" y="16" width="2" height="1" fill="#FFFFFF" />
        </g>
      )}

      {isMascot && accessory === 'cat_ears' && (
        <g>
          <rect x="9" y="3" width="4" height="4" fill="#23192D" />
          <rect x="10" y="4" width="2" height="3" fill="#FF9EBB" />
          <rect x="19" y="3" width="4" height="4" fill="#23192D" />
          <rect x="20" y="4" width="2" height="3" fill="#FF9EBB" />
          <rect x="10" y="2" width="2" height="1" fill="#23192D" />
          <rect x="20" y="2" width="2" height="1" fill="#23192D" />
        </g>
      )}

      {isMascot && accessory === 'graduation_cap' && (
        <g>
          <rect x="7" y="3" width="18" height="2" fill="#1E293B" />
          <rect x="10" y="2" width="12" height="1" fill="#334155" />
          <rect x="11" y="5" width="10" height="2" fill="#0F172A" />
          <rect x="23" y="4" width="2" height="4" fill="#FACC15" />
          <rect x="22" y="7" width="3" height="2" fill="#D9A01C" />
        </g>
      )}

      {isMascot && accessory === 'headphones' && (
        <g>
          <rect x="8" y="4" width="16" height="2" fill="#2563EB" />
          <rect x="6" y="6" width="2" height="8" fill="#1E293B" />
          <rect x="24" y="6" width="2" height="8" fill="#1E293B" />
          <rect x="4" y="13" width="3" height="6" fill="#C81E2B" />
          <rect x="25" y="13" width="3" height="6" fill="#C81E2B" />
          <rect x="5" y="14" width="1" height="4" fill="#FACC15" />
          <rect x="26" y="14" width="1" height="4" fill="#FACC15" />
        </g>
      )}

      {isMascot && accessory === 'wizard_hat' && (
        <g>
          <rect x="7" y="5" width="18" height="2" fill="#312E81" />
          <rect x="10" y="3" width="12" height="2" fill="#4338CA" />
          <rect x="12" y="1" width="8" height="2" fill="#4F46E5" />
          <rect x="14" y="0" width="4" height="1" fill="#6366F1" />
          <rect x="10" y="4" width="12" height="1" fill="#FACC15" />
          <rect x="15" y="2" width="2" height="1" fill="#FDE047" />
        </g>
      )}

      {isMascot && accessory === 'flower_clip' && (
        <g>
          <rect x="20" y="3" width="2" height="2" fill="#FB7185" />
          <rect x="24" y="3" width="2" height="2" fill="#FB7185" />
          <rect x="22" y="1" width="2" height="2" fill="#FB7185" />
          <rect x="22" y="5" width="2" height="2" fill="#FB7185" />
          <rect x="22" y="3" width="2" height="2" fill="#FACC15" />
        </g>
      )}
    </svg>
  );
};
