export type AchievementCategory = 'Competitions & fests' | 'Music' | 'Tests';

export interface AchievementTurntable {
  path: string;
  frames: number;
  width: number;
  height: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  organiser: string;
  date: string;
  resultBadge: string;
  category: AchievementCategory;
  alt: string;
  description: string;
  /** Base filename inside /assets/achievements/ without -thumb/-view/-hd.webp */
  fileBase: string;
  thumbWidth: number;
  thumbHeight: number;
  viewWidth: number;
  viewHeight: number;
  /** Whether this item represents a physical trophy/medal or certificate */
  kind: 'certificate' | 'trophy' | 'medal';
  /** Optional 360-degree black-background WebP turntable sequence */
  turntable?: AchievementTurntable;
}

export const ACHIEVEMENT_CATEGORIES: readonly ('All' | AchievementCategory)[] = [
  'All',
  'Music',
  'Competitions & fests',
  'Tests',
] as const;

export function achievementThumbSrc(item: AchievementItem): string {
  return `/assets/achievements/${item.fileBase}-thumb.webp`;
}

export function achievementViewSrc(item: AchievementItem): string {
  return `/assets/achievements/${item.fileBase}-view.webp`;
}

export function achievementHdSrc(item: AchievementItem): string {
  return `/assets/achievements/${item.fileBase}-hd.webp`;
}

export function turntableFrameSrc(turntable: AchievementTurntable, frameIndex: number): string {
  const padded = String(frameIndex).padStart(3, '0');
  return `${turntable.path}/frame-${padded}.webp`;
}

/**
 * Single source of truth for both "My Achievements" (inside Academic Journey)
 * and the "Gallery" section (#gallery). Ordered by importance: prizes first,
 * then exam distinction, then participation certificates.
 *
 * Held back pending real photos/scans of the original paper certificates:
 * - uso-gk-2022 (72nd National General Knowledge Test, 2022)
 * - rotary-quiz-2026 (7th Rita Narayan Memorial Inter-School Quiz, 2026)
 */
export const ACHIEVEMENTS: readonly AchievementItem[] = [
  {
    id: 'link-up-nebula-nexus-third',
    title: 'Third Position, Nebula Nexus (3D Animation and Modelling)',
    organiser: 'Link-Up Carnival 2026, Sacred Heart Convent School, Jamshedpur',
    date: '1 August 2026',
    resultBadge: 'Third prize',
    category: 'Competitions & fests',
    alt: 'Certificate of Achievement for third position in Nebula Nexus at Link-Up Carnival 2026',
    description:
      'Link-Up Carnival 2026, hosted by Sacred Heart Convent School in Jamshedpur, had a 3D animation and modelling event called Nebula Nexus, and I signed up for it. My entry was a 3D model of a Tarazu, the traditional weighing balance. A Tarazu exists to weigh things fairly, so it felt right that mine was judged on its own merit. It came home with third position, a Certificate of Achievement and a gold trophy that now has a place of honour on my shelf.',
    fileBase: 'link-up-nebula-nexus-third',
    thumbWidth: 600,
    thumbHeight: 450,
    viewWidth: 2000,
    viewHeight: 1501,
    kind: 'certificate',
  },
  {
    id: 'science-safari-biospectrum-third',
    title: 'Third Position, Biospectrum',
    organiser: 'Science Safari 2026, Jamshedpur Public School',
    date: '2026',
    resultBadge: 'Third prize',
    category: 'Competitions & fests',
    alt: 'Certificate of Merit for third position in Biospectrum at Science Safari 2026',
    description:
      'Third position and Certificate of Merit in Biospectrum at Science Safari 2026, hosted by Jamshedpur Public School.',
    fileBase: 'science-safari-biospectrum-third',
    thumbWidth: 600,
    thumbHeight: 420,
    viewWidth: 2000,
    viewHeight: 1401,
    kind: 'certificate',
  },
  {
    id: 'nebula-nexus-trophy',
    title: 'Nebula Nexus Trophy — 3rd Prize',
    organiser: 'Link-Up Carnival 2026, Sacred Heart Convent School, Jamshedpur',
    date: '1 August 2026',
    resultBadge: 'Third prize',
    category: 'Competitions & fests',
    alt: 'Gold trophy awarded for third prize in Nebula Nexus at Sacred Heart Convent School, Jamshedpur',
    description:
      'The gold trophy presented for third prize in Nebula Nexus at Link-Up Carnival 2026, hosted by Sacred Heart Convent School in Jamshedpur.',
    fileBase: 'nebula-nexus-trophy',
    thumbWidth: 600,
    thumbHeight: 1215,
    viewWidth: 988,
    viewHeight: 2000,
    kind: 'trophy',
    turntable: {
      path: '/assets/achievements/360/nebula-nexus-trophy',
      frames: 72,
      width: 445,
      height: 900,
    },
  },
  {
    id: 'science-safari-medal',
    title: 'Science Safari 2026 Medal',
    organiser: 'Science Safari 2026, Jamshedpur Public School',
    date: '2026',
    resultBadge: 'Third prize',
    category: 'Competitions & fests',
    alt: 'Bronze-coloured Science Safari 2026 medal on a white ribbon from Jamshedpur Public School',
    description:
      'The medal from Science Safari 2026, hosted by Jamshedpur Public School.',
    fileBase: 'science-safari-medal',
    thumbWidth: 600,
    thumbHeight: 969,
    viewWidth: 1239,
    viewHeight: 2000,
    kind: 'medal',
    turntable: {
      path: '/assets/achievements/360/science-safari-medal',
      frames: 72,
      width: 558,
      height: 900,
    },
  },
  {
    id: 'tabla-prarambhik-part-1',
    title: 'Prarambhik Part-1 (PP I) in Tabla',
    organiser: 'Pracheen Kala Kendra, Chandigarh',
    date: '30 November 2021',
    resultBadge: 'First division · Distinction',
    category: 'Music',
    alt: 'Pracheen Kala Kendra Prarambhik Part-1 certificate in Tabla showing first division and distinction in practical, with personal IDs blurred',
    description:
      'In the 2020–21 annual examination conducted by Pracheen Kala Kendra, Chandigarh, I passed Prarambhik Part-1 (PP I) in Tabla. I was placed in the First division and earned a distinction in the practical examination.',
    fileBase: 'tabla-prarambhik-part-1',
    thumbWidth: 600,
    thumbHeight: 391,
    viewWidth: 2000,
    viewHeight: 1302,
    kind: 'certificate',
  },
  {
    id: 'link-up-nebula-nexus-participation',
    title: 'Participation, Nebula Nexus',
    organiser: 'Link-Up Carnival 2026, Sacred Heart Convent School, Jamshedpur',
    date: '1 August 2026',
    resultBadge: 'Participant',
    category: 'Competitions & fests',
    alt: 'Certificate of Participation for Nebula Nexus at Link-Up Carnival 2026',
    description:
      'Along with my third-position certificate, I received a Certificate of Participation for taking part in Nebula Nexus at Link-Up Carnival 2026, hosted by Sacred Heart Convent School in Jamshedpur.',
    fileBase: 'link-up-nebula-nexus-participation',
    thumbWidth: 600,
    thumbHeight: 454,
    viewWidth: 2000,
    viewHeight: 1513,
    kind: 'certificate',
  },
  {
    id: 'exotica-pantheon',
    title: 'Participation, Pantheon',
    organiser: 'Exotica, Jamshedpur Public School',
    date: '26 October 2026',
    resultBadge: 'Participant',
    category: 'Competitions & fests',
    alt: 'Certificate of Participation for Pantheon at Exotica hosted by Jamshedpur Public School',
    description:
      'I took part in Pantheon at Exotica, hosted by Jamshedpur Public School on 26 October 2026, and received this Certificate of Participation.',
    fileBase: 'exotica-pantheon',
    thumbWidth: 600,
    thumbHeight: 448,
    viewWidth: 2000,
    viewHeight: 1492,
    kind: 'certificate',
  },
  {
    id: 'uso-it-ai-2025',
    title: '9th National I.T & A.I Test',
    organiser: 'United Schools Organisation of India (USO)',
    date: '22 August 2025',
    resultBadge: '56% · Senior',
    category: 'Tests',
    alt: 'United Schools Organisation of India certificate for the 9th National I.T and A.I Test 2025, with registration ID blurred',
    description:
      'I appeared for the 9th National I.T & A.I Test conducted nationally by the United Schools Organisation of India on 22 August 2025 (certificate dated 24 October 2025), securing 56% marks in the Senior category.',
    fileBase: 'uso-it-ai-2025',
    thumbWidth: 600,
    thumbHeight: 403,
    viewWidth: 2000,
    viewHeight: 1344,
    kind: 'certificate',
  },
];
