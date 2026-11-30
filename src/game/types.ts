export type GamePhase = 'AIMING' | 'POWERING' | 'FLYING' | 'RESULT';

export type PastaId = 'spaghetti' | 'penne' | 'farfalle' | 'conchiglie' | 'ravioli';

export interface PastaTier {
  id: PastaId;
  nameKo: string;
  nameIt: string;
  drag: number;
  restitution: number;
  lift: number;
  color: string;
  accent: string;
  desc: string;
}

export const PASTA_TIERS: PastaTier[] = [
  {
    id: 'spaghetti',
    nameKo: '스파게티 뭉치',
    nameIt: 'Spaghetti',
    drag: 0.085,
    restitution: 0.42,
    lift: 0,
    color: '#F4C44E',
    accent: '#D94336',
    desc: '포크에 돌돌 만 클래식 파스타',
  },
  {
    id: 'penne',
    nameKo: '펜네 리가테',
    nameIt: 'Penne Rigate',
    drag: 0.058,
    restitution: 0.52,
    lift: 0.02,
    color: '#F6CE62',
    accent: '#E09F3E',
    desc: '공기를 가르는 튜브형 유선형 파스타',
  },
  {
    id: 'farfalle',
    nameKo: '파르팔레 나비',
    nameIt: 'Farfalle',
    drag: 0.038,
    restitution: 0.62,
    lift: 0.065,
    color: '#F9D670',
    accent: '#2D8A4E',
    desc: '나비 날개로 양력을 얻는 활공 파스타',
  },
  {
    id: 'conchiglie',
    nameKo: '콘킬리에 소라',
    nameIt: 'Conchiglie',
    drag: 0.024,
    restitution: 0.70,
    lift: 0.09,
    color: '#FCE181',
    accent: '#C97B2B',
    desc: '회전할수록 탄성이 살아나는 소라 파스타',
  },
  {
    id: 'ravioli',
    nameKo: '황금 라비올리',
    nameIt: 'Ravioli d’Oro',
    drag: 0.012,
    restitution: 0.78,
    lift: 0.125,
    color: '#FFD700',
    accent: '#FFF3B0',
    desc: '황금빛 반짝임과 최고 탄성의 전설 파스타',
  },
];

export interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export interface PopText {
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
}

export const PIXELS_PER_METER = 18;
export const GRAVITY = 560;
export const ROMA_DISTANCE_METERS = 2500;
