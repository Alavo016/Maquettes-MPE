/**
 * Les 7 zones du plateau vu du dessus (photo instagram/plat-plateau-vue-dessus-composition.jpg,
 * 1440 × 1860). Le plateau est détouré (src/assets/photos/plateau-detoure.png = la zone TRAY_VIEW
 * de la photo) pour flotter sur l'orange du macaron.
 * Contours dessinés à la main sur la photo, en coordonnées de la photo d'origine.
 */

/** Cadre du détourage dans la photo d'origine (sert de viewBox SVG). */
export const TRAY_VIEW = { x: 100, y: 235, width: 1286, height: 1550 } as const;

type Point = readonly [number, number];

/** Bord du plateau en bambou (coins arrondis au rendu). */
export const PLATE_OUTLINE: readonly Point[] = [[216, 259], [1294, 266], [1358, 1762], [128, 1748]];

export interface Zone {
  id: string;
  name: string;
  /** Une ligne, factuelle : ce qu'on voit sur la photo ou ce que dit le dossier. */
  line: string;
  /** Contour de la zone (polygone, lissé au rendu). */
  outline: readonly Point[];
  /** Point de départ du trait, sur la zone. */
  anchor: Point;
  /** Bureau : libellé à gauche ou à droite du plateau, à cette hauteur (y de la photo). */
  desk: { side: 'l' | 'r'; y: number };
  /** Mobile : position de l'étiquette posée sur la photo. */
  chip: Point;
}

/** Ordre d'allumage : l'attiéké d'abord, le reste se pose autour. */
export const ZONES: readonly Zone[] = [
  {
    id: 'attieke',
    name: 'Attiéké',
    line: 'Le grand monticule, frais, qui tient tout le plateau.',
    outline: [[780,495],[900,490],[1020,510],[1150,560],[1235,620],[1290,700],[1310,820],[1318,950],[1312,1100],[1290,1210],[1230,1290],[1130,1360],[1020,1370],[880,1345],[760,1300],[700,1230],[655,1130],[630,1000],[615,880],[595,760],[600,700],[660,640],[720,570]],
    anchor: [1010, 900],
    desk: { side: 'r', y: 930 },
    chip: [1040, 700],
  },
  {
    id: 'tilapia',
    name: 'Tilapia braisé',
    line: 'Entier, saisi au charbon, la peau bien marquée.',
    outline: [[165,1455],[260,1450],[345,1400],[440,1345],[560,1315],[700,1305],[860,1320],[1000,1345],[1120,1395],[1210,1460],[1270,1530],[1285,1590],[1250,1650],[1150,1690],[1000,1705],[820,1700],[640,1690],[480,1665],[360,1625],[300,1600],[220,1620],[160,1610],[150,1540]],
    anchor: [760, 1500],
    desk: { side: 'l', y: 1560 },
    chip: [760, 1735],
  },
  {
    id: 'alloco',
    name: 'Alloco',
    line: 'La banane plantain frite, dorée sur les bords.',
    outline: [[250,320],[330,275],[420,268],[480,300],[545,320],[590,420],[600,470],[595,560],[590,650],[570,730],[560,800],[480,830],[380,815],[290,800],[270,760],[240,720],[210,650],[215,560],[235,470],[240,390]],
    anchor: [400, 540],
    desk: { side: 'l', y: 470 },
    chip: [400, 300],
  },
  {
    id: 'chou',
    name: 'Chou-oignons',
    line: 'Oignons et chou en salade crémeuse, avec des dés de poivron.',
    outline: [[215,830],[330,795],[450,790],[560,800],[615,850],[635,930],[645,1050],[660,1160],[615,1245],[550,1300],[470,1360],[380,1390],[300,1400],[240,1390],[190,1340],[180,1250],[160,1160],[165,1050],[185,950]],
    anchor: [400, 1080],
    desk: { side: 'l', y: 1080 },
    chip: [330, 1300],
  },
  {
    id: 'piment-rouge',
    name: 'Piment rouge',
    line: 'Écrasé, en petit dôme : on en prend selon son courage.',
    outline: [[665,340],[720,300],[800,290],[890,300],[945,340],[965,410],[950,470],[900,505],[820,515],[740,505],[680,465],[655,400]],
    anchor: [805, 400],
    desk: { side: 'r', y: 300 },
    chip: [800, 300],
  },
  {
    id: 'sauce-verte',
    name: 'Sauce verte',
    line: 'Le piment vert haché, frais et croquant.',
    outline: [[985,330],[1030,290],[1090,285],[1170,310],[1235,350],[1255,410],[1245,480],[1220,520],[1150,530],[1080,525],[1010,495],[980,430],[975,380]],
    anchor: [1115, 410],
    desk: { side: 'r', y: 470 },
    chip: [1150, 300],
  },
  {
    id: 'mayonnaise',
    name: 'Mayonnaise',
    line: 'Une touche posée entre l’alloco et l’attiéké.',
    outline: [[600,560],[620,530],[670,505],[730,510],[748,545],[735,590],[700,620],[670,660],[645,680],[615,665],[598,620]],
    anchor: [672, 585],
    desk: { side: 'l', y: 760 },
    chip: [560, 760],
  },
];

/** Contour fermé lissé (Catmull-Rom → courbes de Bézier cubiques). */
export function smoothPath(points: readonly Point[]): string {
  const n = points.length;
  const p = (i: number) => points[(i + n) % n]!;
  const r = (v: number) => Math.round(v * 10) / 10;
  let d = `M${p(0)[0]},${p(0)[1]}`;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = p(i - 1);
    const [x1, y1] = p(i);
    const [x2, y2] = p(i + 1);
    const [x3, y3] = p(i + 2);
    d += `C${r(x1 + (x2 - x0) / 6)},${r(y1 + (y2 - y0) / 6)} ${r(x2 - (x3 - x1) / 6)},${r(y2 - (y3 - y1) / 6)} ${x2},${y2}`;
  }
  return `${d}Z`;
}

/** Écart entre le bord de la photo et le libellé, en unités image (bureau). */
export const DESK_GUTTER = 70;

/** Trait bureau : de la zone jusqu'au bord, à la hauteur du libellé. */
export function deskLeader(z: Zone): string {
  const y = z.desk.y;
  const left = TRAY_VIEW.x;
  const right = TRAY_VIEW.x + TRAY_VIEW.width;
  const edge = z.desk.side === 'l' ? left - DESK_GUTTER : right + DESK_GUTTER;
  const elbow = z.desk.side === 'l' ? left - DESK_GUTTER / 3 : right + DESK_GUTTER / 3;
  return `M${z.anchor[0]},${z.anchor[1]}L${elbow},${y}L${edge},${y}`;
}

/** Trait mobile : de la zone jusqu'à son étiquette posée sur la photo. */
export function chipLeader(z: Zone): string {
  return `M${z.anchor[0]},${z.anchor[1]}L${z.chip[0]},${z.chip[1]}`;
}

/** Position d'un point de la photo en % du cadre détouré. */
export const pctX = (x: number) => `${(((x - TRAY_VIEW.x) / TRAY_VIEW.width) * 100).toFixed(3)}%`;
export const pctY = (y: number) => `${(((y - TRAY_VIEW.y) / TRAY_VIEW.height) * 100).toFixed(3)}%`;

export const viewBox = `${TRAY_VIEW.x} ${TRAY_VIEW.y} ${TRAY_VIEW.width} ${TRAY_VIEW.height}`;

/** Polygone aux coins arrondis (rayon r), pour le voile posé sur le plateau détouré. */
export function roundedPolygon(points: readonly Point[], r: number): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n]!;
  const toward = (a: Point, b: Point, d: number): Point => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
  };
  let d = '';
  for (let i = 0; i < n; i++) {
    const p = at(i);
    const a = toward(p, at(i - 1), r);
    const b = toward(p, at(i + 1), r);
    d += `${i === 0 ? 'M' : 'L'}${a[0].toFixed(1)},${a[1].toFixed(1)}Q${p[0]},${p[1]} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
  }
  return `${d}Z`;
}
