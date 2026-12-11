/**
 * Configuration officielle du club 3BEE CELL.
 * Modifiez ce fichier pour ajuster les liens officiels et informations de contact.
 */
export const LOGO_SRC = `${import.meta.env.BASE_URL}logo.jpg`;

export const CLUB_CONFIG = {
  name: '3BEE CELL',
  subtitle: "Bechar's Builders of Bio-Ecologic Equating Cell Club",
  academicSeason: '2026 / 2027',
  foundedYear: 2021,
  email: 'contact.3beecell@gmail.com',
  instagramHandle: '@club_3bee_cell',
  generalGroupName: '3bee cell',
  slogan: {
    ar: 'كن عالي الهمة ولا ترضى بغير القمة',
    fr: 'Vise toujours plus haut, ne te contente que du sommet',
    en: 'Aim high and settle for nothing less than the summit',
  },
  university: {
    ar: 'جامعة طاهري محمد بشار — كلية علوم الطبيعة والحياة',
    fr: 'Université Tahri Mohamed de Béchar — Sciences de la Nature et de la Vie',
    en: 'Tahri Mohamed University of Bechar — Faculty of Nature & Life Sciences',
  },
  campus: {
    ar: 'القطب الجامعي بشار، الجزائر',
    fr: 'Campus Universitaire de Béchar, Algérie',
    en: 'University Campus, Bechar, Algeria',
  },
  links: {
    instagram: 'https://www.instagram.com/club_3bee_cell/',
    facebook: 'https://www.facebook.com/profile.php?id=100089261689183',
    youtube: 'https://youtube.com/@3beecell',
    email: 'mailto:contact.3beecell@gmail.com',
    // Private club Instagram general group link (gated on LinksHubPage until approved)
    generalInstagramGroup: 'https://ig.me/j/r3Q0AQ3W5-PbRX4a/',
    announcementsChannel: 'https://www.instagram.com/club_3bee_cell/',
  },

  academicYears: {
    ar: [
      'السنة الأولى ليسانس (L1) — علوم الطبيعة والحياة',
      'السنة الثانية ليسانس (L2) — علوم بيولوجية / إيكولوجيا',
      'السنة الثالثة ليسانس (L3) — ميكروبيولوجيا / بيوكيمياء / بيئة',
      'السنة الأولى ماستر (M1) — بيولوجيا وتقنيات حيوية',
      'السنة الثانية ماستر (M2) — بحث علمي بيولوجي وإيكولوجي',
      'دكتوراه — علوم الطبيعة والحياة',
      'تخصص جامعي آخر',
    ],
    fr: [
      'L1 — Sciences de la Nature et de la Vie (SNV)',
      'L2 — Sciences Biologiques / Écologie',
      'L3 — Microbiologie / Biochimie / Environnement',
      'M1 — Biotechnologies & Sciences du Vivant',
      'M2 — Recherche Biologique & Écologique',
      'Doctorat — Sciences de la Nature et de la Vie',
      'Autre filière universitaire',
    ],
    en: [
      '1st Year Licence (L1) — Nature & Life Sciences',
      '2nd Year Licence (L2) — Biological Sciences / Ecology',
      '3rd Year Licence (L3) — Microbiology / Biochemistry / Environment',
      '1st Year Master (M1) — Biotechnology & Life Sciences',
      '2nd Year Master (M2) — Biological & Ecological Research',
      'PhD — Nature & Life Sciences',
      'Other University Major',
    ],
  },
};

export const SKILL_CHIPS = [
  {
    id: 'design',
    ar: 'التصميم الغرافيكي',
    fr: 'Design graphique',
    en: 'Graphic Design',
  },
  {
    id: 'video',
    ar: 'مونتاج الفيديو',
    fr: 'Montage vidéo',
    en: 'Video Editing',
  },
  {
    id: 'scientific-writing',
    ar: 'الكتابة والبحث العلمي',
    fr: 'Rédaction scientifique',
    en: 'Scientific Writing',
  },
  {
    id: 'organization',
    ar: 'التنظيم والتنسيق',
    fr: 'Organisation',
    en: 'Event Organization',
  },
  {
    id: 'photography',
    ar: 'التصوير الفوتوغرافي',
    fr: 'Photographie',
    en: 'Photography',
  },
  {
    id: 'web-dev',
    ar: 'تطوير الويب والبرمجة',
    fr: 'Développement Web',
    en: 'Web Development',
  },
  {
    id: 'communication',
    ar: 'التواصل والإلقاء',
    fr: 'Communication & Prise de parole',
    en: 'Communication & Public Speaking',
  },
  {
    id: 'lab-field',
    ar: 'المخبر والعمل الميداني',
    fr: 'Laboratoire & Terrain',
    en: 'Lab & Fieldwork',
  },
  {
    id: 'training',
    ar: 'التأطير والتكوين',
    fr: 'Animation & Formation',
    en: 'Training & Mentoring',
  },
  {
    id: 'social-media',
    ar: 'إدارة منصات التواصل',
    fr: 'Réseaux sociaux',
    en: 'Social Media',
  },
];

/**
 * Génère l'URL complète de vérification compatible GitHub Pages (HashRouter).
 */
export function buildVerifyUrl(memberCodeOrId) {
  if (typeof window === 'undefined') {
    return `/#/verify/${memberCodeOrId}`;
  }
  const basePath = window.location.pathname || '/';
  return `${window.location.origin}${basePath}#/verify/${encodeURIComponent(memberCodeOrId)}`;
}
