/**
 * Contenu officiel trilingue de 3BEE CELL :
 * - Présentation (About Us)
 * - Leadership (القيادة)
 * - Conseil exécutif (المجلس التنفيذي)
 * - Les 6 Cellules officielles (الخلايا الست)
 */

export const ABOUT_TEXT = {
  ar: 'مرحباً بك في نادينا، ويسعدنا اهتمامك واستفسارك عنا. يهدف نادينا في المقام الأول إلى تطوير أعضائه وبناء خبراتهم وكفاءاتهم، ليكونوا أكثر استعداداً وجاهزية للتعامل مع مختلف المجالات، وذلك من خلال تنظيم الدورات والتكوينات والأنشطة الميدانية المتنوعة. يُعدّ أعضاؤنا الركيزة الأساسية التي يقوم عليها النادي، فكل عضو يمتلك قيمة حقيقية ودوراً محورياً لا غنى عنه في مسيرتنا. لذلك، نحرص على أن يجد كل فرد موقعه المناسب وفق مهاراته وميوله والطموح الذي يسعى للوصول إليه. كما نولي التنظيم أولوية قصوى، إذ يعتمد النادي على هيكلة واضحة وممنهجة قوامها خلايا متخصصة، تتولى كل خلية مهاماً محددة، ويقودها مسؤول ونائب ومنسق، لتعمل جميع الخلايا في تكامل وتناغم مستمر لتحقيق أهدافنا المشتركة.',
  fr: "Bienvenue dans notre club ! Nous sommes ravis de votre intérêt et de votre curiosité à notre égard. Notre club vise avant tout à développer ses membres et à construire leurs expériences et compétences afin qu'ils soient mieux préparés à exceller dans divers domaines, à travers l'organisation de formations, d'ateliers et d'activités de terrain variées. Nos membres constituent le pilier fondamental du club : chaque membre possède une réelle valeur et joue un rôle central indispensable dans notre parcours. C'est pourquoi nous veillons à ce que chacun trouve sa juste place selon ses compétences, ses affinités et ses ambitions. Nous accordons également une priorité absolue à l'organisation : le club repose sur une structure claire et méthodique composée de cellules spécialisées, chacune assumant des missions précises sous la conduite d'un responsable, d'un adjoint et d'un coordinateur, travaillant en harmonie et complémentarité continues pour réaliser nos objectifs communs.",
  en: 'Welcome to our club — we are delighted by your interest and curiosity about who we are. Our club’s foremost goal is to develop its members and build their expertise and capabilities so they are ready and well-equipped across diverse fields, through training programs, workshops, and varied field activities. Our members are the core foundation of the club: every member holds genuine value and plays an indispensable role in our journey. That is why we make sure each person finds the right place aligned with their skills, passions, and ambitions. We also give top priority to organization, relying on a clear, methodical structure of specialized cells—each entrusted with dedicated missions and led by a head, deputy, and coordinator—working in continuous synergy and harmony to achieve our shared goals.',
};

export const ACADEMIC_SUPERVISOR = {
  id: 'academic-supervisor',
  icon: 'GraduationCap',
  badge: {
    ar: 'الإشراف الأكاديمي',
    fr: 'Encadrement Académique',
    en: 'Academic Supervision',
  },
  role: {
    ar: 'الأستاذ المشرف',
    fr: 'Enseignant Encadrant',
    en: 'Academic Supervisor',
  },
  name: {
    ar: 'أ. بن العربي العربي',
    fr: 'Pr. Benlarbi Larbi',
    en: 'Prof. Benlarbi Larbi',
  },
  fullLabel: {
    ar: 'الأستاذ المشرف: أ. بن العربي العربي',
    fr: 'Enseignant Encadrant : Pr. Benlarbi Larbi',
    en: 'Academic Supervisor: Prof. Benlarbi Larbi',
  },
  arabicName: 'أ. بن العربي العربي',
  missions: {
    ar: 'التوجيه العلمي والأكاديمي، مرافقة النادي في مبادراته البحثية والتربوية، والربط مع الهيئات الجامعية.',
    fr: 'Orientation scientifique et académique, accompagnement des projets de recherche et de formation du club, et appui auprès des instances universitaires.',
    en: 'Scientific and academic guidance, mentoring the club’s research and educational initiatives, and liaising with university authorities.',
  },
};

export const LEADERSHIP_TEAM = [
  {
    id: 'president',
    icon: 'Crown',
    role: {
      ar: 'رئيس النادي',
      fr: 'Présidente du Club',
      en: 'Club President',
    },
    name: {
      ar: 'بلمعطي صفاء',
      fr: 'Belmaati Safaa',
      en: 'Belmaati Safaa',
    },
    arabicName: 'بلمعطي صفاء',
    missions: {
      ar: 'القيادة العامة، اتخاذ القرارات، تمثيل النادي والإشراف على جميع نشاطاته.',
      fr: "Direction générale, prise de décision, représentation officielle du club et supervision de l'ensemble de ses activités.",
      en: 'Overall leadership, strategic decision-making, representing the club, and overseeing all club activities.',
    },
  },
  {
    id: 'vice-president',
    icon: 'Award',
    role: {
      ar: 'نائب الرئيس',
      fr: 'Vice-Présidente',
      en: 'Vice President',
    },
    name: {
      ar: 'دلال كوثر',
      fr: 'Dellal Kaouther',
      en: 'Dellal Kaouther',
    },
    arabicName: 'دلال كوثر',
    missions: {
      ar: 'مساعدة الرئيس، متابعة تنفيذ الخطط، والإشراف على سير العمل.',
      fr: 'Appui à la Présidente, suivi de la mise en œuvre des plans et supervision du bon déroulement des travaux.',
      en: 'Assisting the President, tracking plan execution, and supervising day-to-day workflow across the club.',
    },
  },
];

export const EXECUTIVE_COUNCIL = [
  {
    id: 'secretary-general',
    icon: 'FileText',
    role: {
      ar: 'الأمين العام',
      fr: 'Secrétaire général',
      en: 'Secretary General',
    },
    name: {
      ar: 'مخلوفي صفوان',
      fr: 'Makhloufi Safouane',
      en: 'Makhloufi Safouane',
    },
    arabicName: 'مخلوفي صفوان',
    missions: {
      ar: 'المراسلات، المحاضر، القرارات، الوثائق والأرشيف.',
      fr: 'Correspondances officielles, procès-verbaux, décisions, documents et archives.',
      en: 'Official correspondence, meeting minutes, decisions, documentation, and archives.',
    },
  },
  {
    id: 'management',
    icon: 'Briefcase',
    role: {
      ar: 'مسؤول التسيير والإدارة',
      fr: 'Gestion & Administration',
      en: 'Management & Administration',
    },
    name: {
      ar: 'بوطريق فرح',
      fr: 'Boutrik Farah',
      en: 'Boutrik Farah',
    },
    arabicName: 'بوطريق فرح',
    missions: {
      ar: 'تنظيم العمل، التخطيط، توزيع المهام ومتابعة التنفيذ.',
      fr: 'Organisation du travail, planification, répartition des tâches et suivi de leur exécution.',
      en: 'Work organization, planning, task allocation, and tracking execution.',
    },
  },
  {
    id: 'internal-coordination',
    icon: 'Network',
    role: {
      ar: 'مسؤول التنسيق الداخلي',
      fr: 'Coordination interne',
      en: 'Internal Coordination',
    },
    name: {
      ar: 'قدوري ياسمين',
      fr: 'Keddouri Yasmine',
      en: 'Keddouri Yasmine',
    },
    arabicName: 'قدوري ياسمين',
    missions: {
      ar: 'الربط بين المسؤولين والخلايا وضمان انسجام العمل.',
      fr: 'Assurer la liaison entre les responsables et les cellules et garantir la cohésion du travail.',
      en: 'Bridging leaders and cells while ensuring seamless collaboration across teams.',
    },
  },
  {
    id: 'external-relations',
    icon: 'Handshake',
    role: {
      ar: 'مسؤول العلاقات الخارجية',
      fr: 'Relations extérieures',
      en: 'External Relations',
    },
    name: {
      ar: 'بومدين مرتضى',
      fr: 'Boumediene Mortada',
      en: 'Boumediene Mortada',
    },
    arabicName: 'بومدين مرتضى',
    missions: {
      ar: 'التواصل مع الجامعة، المؤسسات، الأساتذة، الشركاء والنوادي.',
      fr: "Relations avec l'université, les institutions, les enseignants, les partenaires et les autres clubs.",
      en: 'Outreach with the university, institutions, professors, partners, and fellow clubs.',
    },
  },
  {
    id: 'hr',
    icon: 'Users',
    role: {
      ar: 'مسؤول الموارد البشرية',
      fr: 'Ressources humaines',
      en: 'Human Resources',
    },
    name: {
      ar: 'بن عراج آمال',
      fr: 'Benaradj Amel',
      en: 'Benaradj Amel',
    },
    arabicName: 'بن عراج آمال',
    missions: {
      ar: 'استقبال الأعضاء، توزيعهم، متابعة كفاءاتهم، وتطوير الفريق.',
      fr: 'Accueil des nouveaux membres, orientation dans les cellules, suivi des compétences et développement de l’équipe.',
      en: 'Onboarding members, placing them in suitable cells, tracking skills, and growing the team.',
    },
  },
  {
    id: 'treasury',
    icon: 'Wallet',
    role: {
      ar: 'مسؤول المالية',
      fr: 'Trésorerie',
      en: 'Treasury & Finance',
    },
    name: {
      ar: 'زيان رانيا',
      fr: 'Ziane Rania',
      en: 'Ziane Rania',
    },
    arabicName: 'زيان رانيا',
    missions: {
      ar: 'متابعة الميزانية، المصاريف والموارد المالية.',
      fr: 'Suivi du budget, gestion des dépenses et des ressources financières du club.',
      en: 'Budget tracking, expense management, and overseeing the club’s financial resources.',
    },
  },
  {
    id: 'logistics',
    icon: 'Package',
    role: {
      ar: 'مسؤول اللوجستيك',
      fr: 'Logistique',
      en: 'Logistics',
    },
    name: {
      ar: 'دريسي سلمى',
      fr: 'Drissi Salma',
      en: 'Drissi Salma',
    },
    arabicName: 'دريسي سلمى',
    missions: {
      ar: 'المعدات، الوسائل، التجهيزات والمتطلبات المادية للنشاطات.',
      fr: 'Gestion du matériel, des équipements, des moyens techniques et des besoins matériels des activités.',
      en: 'Equipment, supplies, technical setups, and material requirements for all activities.',
    },
  },
];

export const OFFICIAL_CELLS = [
  {
    id: 'cell-scientifique-recherche',
    slug: 'scientifique-recherche',
    emoji: '🧬',
    icon: 'Dna',
    accent_color: 'emerald',
    display_order: 1,
    name: {
      ar: 'الخلية العلمية والبحث',
      fr: 'Cellule scientifique et recherche',
      en: 'Scientific & Research Cell',
    },
    short_description: {
      ar: 'البحث العلمي، إعداد المحتوى، المحاضرات والأيام الدراسية.',
      fr: 'Recherche scientifique, élaboration de contenu, conférences et journées d’étude.',
      en: 'Scientific research, content creation, lectures, and academic study days.',
    },
    mission: {
      ar: 'القيام بالبحث العلمي، إعداد المحتوى العلمي الموثوق، وتنظيم المحاضرات والأيام الدراسية.',
      fr: 'Mener des travaux de recherche scientifique, rédiger des contenus rigoureux et organiser conférences et journées d’étude.',
      en: 'Conducting scientific research, developing educational content, and organizing lectures and study days.',
    },
    officers: [
      {
        title: { ar: 'الرئيسة', fr: 'Responsable', en: 'Head' },
        name: { ar: 'بلمعطي صفاء', fr: 'Belmaati Safaa', en: 'Belmaati Safaa' },
      },
      {
        title: { ar: 'المنسقة', fr: 'Coordinatrice', en: 'Coordinator' },
        name: { ar: 'دخيسي فاطنة', fr: 'Dekhissi Fatna', en: 'Dekhissi Fatna' },
      },
    ],
  },
  {
    id: 'cell-formation',
    slug: 'formation',
    emoji: '🎓',
    icon: 'GraduationCap',
    accent_color: 'amber',
    display_order: 2,
    name: {
      ar: 'خلية التكوين',
      fr: 'Cellule formation',
      en: 'Training & Formation Cell',
    },
    short_description: {
      ar: 'الورشات، الدورات، وتطوير مهارات الطلبة.',
      fr: 'Ateliers pratiques, formations et développement des compétences étudiantes.',
      en: 'Workshops, training courses, and student skill development.',
    },
    mission: {
      ar: 'تصميم وتأطير الورشات العملية والدورات التكوينية لتطوير مهارات وكفاءات الطلبة.',
      fr: 'Concevoir et animer des ateliers pratiques et cycles de formation pour renforcer les compétences des étudiants.',
      en: 'Designing and running practical workshops and training courses to elevate student competencies.',
    },
    officers: [
      {
        title: { ar: 'الرئيسة', fr: 'Responsable', en: 'Head' },
        name: { ar: 'كيريتي أنفال', fr: 'Kiriti Anfal', en: 'Kiriti Anfal' },
      },
      {
        title: { ar: 'النائبة والمنسقة', fr: 'Adjointe & Coordinatrice', en: 'Deputy & Coordinator' },
        name: { ar: 'دخيسي فاطنة', fr: 'Dekhissi Fatna', en: 'Dekhissi Fatna' },
      },
    ],
  },
  {
    id: 'cell-communication-media',
    slug: 'communication-media',
    emoji: '📱',
    icon: 'Smartphone',
    accent_color: 'teal',
    display_order: 3,
    name: {
      ar: 'خلية الإعلام والاتصال',
      fr: 'Cellule communication et média',
      en: 'Communication & Media Cell',
    },
    short_description: {
      ar: 'التصميم، النشر، التصوير، التغطية والتواصل.',
      fr: 'Design, publication, photographie, couverture médiatique et communication.',
      en: 'Design, publishing, photography, event coverage, and communications.',
    },
    mission: {
      ar: 'الإبداع البصري، التصميم، النشر، التصوير الفوتوغرافي والفيديو، التغطية الإعلامية والتواصل الرقمي.',
      fr: 'Assurer le design, les publications, la photographie, la couverture médiatique des activités et la communication digitale.',
      en: 'Leading graphic design, publishing, photography, event media coverage, and digital outreach.',
    },
    officers: [
      {
        title: { ar: 'الرئيس', fr: 'Responsable', en: 'Head' },
        name: { ar: 'بن كالو إسماعيل', fr: 'Benkalou Ismail', en: 'Benkalou Ismail' },
      },
      {
        title: { ar: 'النائبة', fr: 'Adjointe', en: 'Deputy' },
        name: { ar: 'فتحي خولة', fr: 'Fethi Khawla', en: 'Fethi Khawla' },
      },
      {
        title: { ar: 'المنسقة', fr: 'Coordinatrice', en: 'Coordinator' },
        name: { ar: 'ملاك ملوك', fr: 'Malak Mellouk', en: 'Malak Mellouk' },
      },
    ],
  },
  {
    id: 'cell-evenementielle',
    slug: 'evenementielle',
    emoji: '🎤',
    icon: 'Mic',
    accent_color: 'cyan',
    display_order: 4,
    name: {
      ar: 'خلية النشاطات والفعاليات',
      fr: 'Cellule événementielle',
      en: 'Events & Activities Cell',
    },
    short_description: {
      ar: 'تنظيم المؤتمرات، المعارض، الزيارات والمبادرات.',
      fr: 'Organisation de conférences, expositions, visites et initiatives.',
      en: 'Organizing conferences, exhibitions, visits, and student initiatives.',
    },
    mission: {
      ar: 'تخطيط وتنظيم المؤتمرات، المعارض العلمية، الزيارات الميدانية والمبادرات الطلابية.',
      fr: 'Concevoir et coordonner les conférences, expositions scientifiques, visites académiques et initiatives du club.',
      en: 'Planning and delivering conferences, exhibitions, academic visits, and impactful initiatives.',
    },
    officers: [
      {
        title: { ar: 'الرئيسة', fr: 'Responsable', en: 'Head' },
        name: { ar: 'ملاوي سلمة', fr: 'Mellaoui Salma', en: 'Mellaoui Salma' },
      },
      {
        title: { ar: 'النائبة والمنسقة', fr: 'Adjointe & Coordinatrice', en: 'Deputy & Coordinator' },
        name: { ar: 'سيرات ابتهال', fr: 'Sirat Ibtihal', en: 'Sirat Ibtihal' },
      },
    ],
  },
  {
    id: 'cell-environnement-terrain',
    slug: 'environnement-terrain',
    emoji: '🌿',
    icon: 'Leaf',
    accent_color: 'lime',
    display_order: 5,
    name: {
      ar: 'خلية البيئة والميدان',
      fr: 'Cellule environnement et terrain',
      en: 'Environment & Fieldwork Cell',
    },
    short_description: {
      ar: 'الخرجات العلمية، الدراسات الميدانية والمبادرات البيئية.',
      fr: 'Sorties scientifiques, études de terrain et initiatives écologiques.',
      en: 'Scientific field trips, field studies, and environmental initiatives.',
    },
    mission: {
      ar: 'قيادة الخرجات العلمية، إنجاز الدراسات الميدانية الإيكولوجية وإطلاق المبادرات البيئية المستدامة.',
      fr: 'Organiser les sorties scientifiques, mener des études écologiques de terrain et porter des initiatives environnementales.',
      en: 'Leading scientific field trips, ecological field studies, and sustainability initiatives.',
    },
    officers: [
      {
        title: { ar: 'الرئيسة', fr: 'Responsable', en: 'Head' },
        name: { ar: 'صالحي دعاء', fr: 'Salhi Douaa', en: 'Salhi Douaa' },
      },
      {
        title: { ar: 'النائب والمنسق', fr: 'Adjoint & Coordinateur', en: 'Deputy & Coordinator' },
        name: { ar: 'زين العابدين', fr: 'Zine El Abidine', en: 'Zine El Abidine' },
      },
    ],
  },
  {
    id: 'cell-organisation',
    slug: 'organisation',
    emoji: '📋',
    icon: 'ClipboardList',
    accent_color: 'emerald',
    display_order: 6,
    name: {
      ar: 'خلية التنظيم',
      fr: 'Cellule organisation',
      en: 'Organization Cell',
    },
    short_description: {
      ar: 'تنظيم وتنسيق الفعاليات والانضباط الميداني.',
      fr: 'Organisation, coordination des événements et discipline sur le terrain.',
      en: 'Event coordination, logistics flow, and on-site discipline.',
    },
    mission: {
      ar: 'ضمان التنظيم المحكم وتنسيق الفعاليات والانضباط الميداني خلال جميع أنشطة النادي.',
      fr: 'Assurer la coordination opérationnelle des événements, la fluidité des équipes et la discipline sur le terrain.',
      en: 'Ensuring smooth event coordination, team flow, and on-site discipline across every activity.',
    },
    officers: [
      {
        title: { ar: 'الرئيس', fr: 'Responsable', en: 'Head' },
        name: { ar: 'بوخلخال معمر معاذ', fr: 'Boukhalkhal Maamar Mouad', en: 'Boukhalkhal Maamar Mouad' },
      },
      {
        title: { ar: 'النائبة والمنسقة', fr: 'Adjointe & Coordinatrice', en: 'Deputy & Coordinator' },
        name: { ar: 'دلال كوثر', fr: 'Dellal Kaouther', en: 'Dellal Kaouther' },
      },
    ],
  },
];

/**
 * فضاءات النادي (Club Spaces) — مساحات مفتوحة مستقلة عن الخلايا الست الأساسية
 * قابلة للتوسع مستقبلاً (مثل مجتمع اللغات وغيرها).
 */
export const CLUB_SPACES = [
  {
    id: 'mishkat',
    slug: 'mishkat',
    theme: 'zellige-mishkat',
    name: {
      ar: 'فضاء مِشكاة',
      fr: 'Espace Mishkat',
      en: 'Mishkat Space',
    },
    arabicTitle: 'فضاء مِشكاة',
    categoryBadge: {
      ar: 'فضاء قرآني وتعليمي',
      fr: 'Espace Coranique & Éducatif',
      en: 'Quranic & Educational Space',
    },
    slogan: {
      ar: 'بالقرآن نرتقي',
      fr: 'Par le Coran, nous nous élevons',
      en: 'Through the Quran, we rise',
    },
    description: {
      ar: 'مساحة قرآنية وتعليمية داخل النادي لتعزيز الارتباط بكتاب الله عبر مجالس التلاوة، التجويد، والمسابقات الهادفة.',
      fr: 'Un espace coranique et éducatif au sein du club dédié à la récitation, au Tajwid et aux rencontres enrichissantes.',
      en: 'A Quranic and educational space within the club fostering connection with the Quran through recitation, Tajwid, and meaningful gatherings.',
    },
    head: {
      name: {
        ar: 'دخيسي فاطنة',
        fr: 'Dekhissi Fatna',
        en: 'Dekhissi Fatna',
      },
      arabicName: 'دخيسي فاطنة',
      role: {
        ar: 'مسؤولة فضاء مِشكاة',
        fr: "Responsable de l'Espace Mishkat",
        en: 'Head of Mishkat Space',
      },
    },
  },
];

const OFFICIAL_CELL_BY_SLUG = Object.fromEntries(
  OFFICIAL_CELLS.map((cell) => [cell.slug, cell])
);

// Legacy slug mapping so older Supabase rows still display clean localized info
const LEGACY_SLUG_ALIAS = {
  scientifique: 'scientifique-recherche',
  'media-design': 'communication-media',
  'relations-exterieures': 'evenementielle',
};

/**
 * Enrichit et traduit une cellule issue de Supabase selon la langue active (ar/fr/en).
 */
export function localizeCell(dbCell, lang = 'fr') {
  if (!dbCell) return null;
  const canonicalSlug = LEGACY_SLUG_ALIAS[dbCell.slug] || dbCell.slug;
  const meta = OFFICIAL_CELL_BY_SLUG[canonicalSlug];

  if (!meta) {
    return {
      ...dbCell,
      localizedName: dbCell.name,
      localizedShort: dbCell.short_description,
      localizedMission: dbCell.mission,
      emoji: '🧬',
      officers: dbCell.lead_name
        ? [
            {
              title: lang === 'ar' ? 'المسؤول' : lang === 'en' ? 'Lead' : 'Responsable',
              name: dbCell.lead_name,
            },
          ]
        : [],
    };
  }

  return {
    ...dbCell,
    emoji: meta.emoji,
    icon: dbCell.icon || meta.icon,
    accent_color: dbCell.accent_color || meta.accent_color,
    localizedName: meta.name[lang] || meta.name.fr,
    localizedShort: meta.short_description[lang] || meta.short_description.fr,
    localizedMission: meta.mission[lang] || meta.mission.fr,
    officers: meta.officers.map((o) => ({
      title: o.title[lang] || o.title.fr,
      name: o.name[lang] || o.name.fr,
    })),
  };
}

export function getLocalizedCellName(slug, fallbackName, lang = 'fr') {
  const canonicalSlug = LEGACY_SLUG_ALIAS[slug] || slug;
  const meta = OFFICIAL_CELL_BY_SLUG[canonicalSlug];
  if (meta) return meta.name[lang] || meta.name.fr;
  return fallbackName || (lang === 'ar' ? 'عضو عام' : lang === 'en' ? 'General Member' : 'Membre Général');
}

/**
 * Liste des postes officiels suggérés pour l'édition rapide par l'Admin.
 */
export const CLUB_ROLE_PRESETS = [
  {
    value: 'Présidente du Club',
    ar: 'رئيس النادي',
    fr: 'Présidente du Club',
    en: 'Club President',
  },
  {
    value: 'Vice-Présidente',
    ar: 'نائب الرئيس',
    fr: 'Vice-Présidente',
    en: 'Vice President',
  },
  {
    value: 'Enseignant Encadrant',
    ar: 'الأستاذ المشرف',
    fr: 'Enseignant Encadrant',
    en: 'Academic Supervisor',
  },
  {
    value: 'Secrétaire général',
    ar: 'الأمين العام',
    fr: 'Secrétaire général',
    en: 'Secretary General',
  },
  {
    value: 'Gestion & Administration',
    ar: 'مسؤول التسيير والإدارة',
    fr: 'Gestion & Administration',
    en: 'Management & Administration',
  },
  {
    value: 'Coordination interne',
    ar: 'مسؤول التنسيق الداخلي',
    fr: 'Coordination interne',
    en: 'Internal Coordination',
  },
  {
    value: 'Relations extérieures',
    ar: 'مسؤول العلاقات الخارجية',
    fr: 'Relations extérieures',
    en: 'External Relations',
  },
  {
    value: 'Ressources humaines',
    ar: 'مسؤول الموارد البشرية',
    fr: 'Ressources humaines',
    en: 'Human Resources',
  },
  {
    value: 'Trésorerie',
    ar: 'مسؤول المالية',
    fr: 'Trésorerie',
    en: 'Treasury & Finance',
  },
  {
    value: 'Logistique',
    ar: 'مسؤول اللوجستيك',
    fr: 'Logistique',
    en: 'Logistics',
  },
  {
    value: 'Responsable de Cellule',
    ar: 'رئيس(ة) خلية',
    fr: 'Responsable de Cellule',
    en: 'Cell Head',
  },
  {
    value: 'Adjoint(e) de Cellule',
    ar: 'نائب(ة) خلية',
    fr: 'Adjoint(e) de Cellule',
    en: 'Cell Deputy',
  },
  {
    value: 'Coordinateur / Coordinatrice',
    ar: 'منسق(ة) خلية',
    fr: 'Coordinateur / Coordinatrice',
    en: 'Cell Coordinator',
  },
];

function normalizeForMatch(value = '') {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesOfficialPerson(memberName, entryNameObj) {
  const normMember = normalizeForMatch(memberName);
  if (!normMember) return false;
  const memberTokens = normMember.split(' ').filter(Boolean);
  if (memberTokens.length === 0) return false;

  const candidates = [entryNameObj?.ar, entryNameObj?.fr, entryNameObj?.en]
    .filter(Boolean)
    .map((c) => normalizeForMatch(c).replace(/^(pr|prof|dr|أ)\s+/g, '').trim());

  for (const cand of candidates) {
    if (!cand) continue;
    if (normMember === cand) return true;

    const candTokens = cand.split(' ').filter(Boolean);
    // Match all tokens regardless of First/Last name order
    if (
      candTokens.length >= 2 &&
      candTokens.every((t) => memberTokens.includes(t))
    ) {
      return true;
    }

    // Match distinctive surname (first token in family-first entries, length >= 6)
    const familyToken = candTokens[0];
    if (
      candTokens.length >= 2 &&
      familyToken &&
      familyToken.length >= 6 &&
      memberTokens.includes(familyToken)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Résout le poste officiel affiché sur la Carte Membre et la page de vérification QR :
 * 1. Priorité au champ `profiles.club_role` défini par l'Admin (traduit si poste connu)
 * 2. Correspondance automatique intelligente avec la structure officielle (Direction, Conseil, Cellules)
 * 3. Repli propre sur Membre / عضو / Member
 */
export function resolveOfficialClubRole(profile, lang = 'fr') {
  const rawCustomRole = (profile?.club_role || '').trim();
  if (rawCustomRole) {
    const normCustom = normalizeForMatch(rawCustomRole);
    const matchedPreset = CLUB_ROLE_PRESETS.find(
      (p) =>
        normalizeForMatch(p.value) === normCustom ||
        normalizeForMatch(p.ar) === normCustom ||
        normalizeForMatch(p.fr) === normCustom ||
        normalizeForMatch(p.en) === normCustom
    );
    if (matchedPreset) {
      return {
        label: matchedPreset[lang] || matchedPreset.fr,
        isSpecific: true,
        source: 'explicit',
      };
    }
    return {
      label: rawCustomRole,
      isSpecific: true,
      source: 'explicit',
    };
  }

  const fullName = profile?.full_name || '';
  if (fullName) {
    if (matchesOfficialPerson(fullName, ACADEMIC_SUPERVISOR.name)) {
      return {
        label: ACADEMIC_SUPERVISOR.role[lang] || ACADEMIC_SUPERVISOR.role.fr,
        isSpecific: true,
        source: 'auto',
      };
    }

    for (const leader of LEADERSHIP_TEAM) {
      if (matchesOfficialPerson(fullName, leader.name)) {
        return {
          label: leader.role[lang] || leader.role.fr,
          isSpecific: true,
          source: 'auto',
        };
      }
    }

    for (const officer of EXECUTIVE_COUNCIL) {
      if (matchesOfficialPerson(fullName, officer.name)) {
        return {
          label: officer.role[lang] || officer.role.fr,
          isSpecific: true,
          source: 'auto',
        };
      }
    }

    for (const cell of OFFICIAL_CELLS) {
      for (const off of cell.officers) {
        if (matchesOfficialPerson(fullName, off.name)) {
          const roleTitle = off.title[lang] || off.title.fr;
          const cellTitle = cell.name[lang] || cell.name.fr;
          return {
            label: `${roleTitle} — ${cellTitle}`,
            isSpecific: true,
            source: 'auto',
          };
        }
      }
    }
  }

  return {
    label: lang === 'ar' ? 'عضو' : lang === 'en' ? 'Member' : 'Membre',
    isSpecific: false,
    source: 'default',
  };
}
