/**
 * Independent name-matching helper for the exclusive Mishkat Space Digital ID Card
 * honoring Dekhissi Fatna (دخيسي فاطنة), Head of Mishkat Space.
 * Completely separate from standard member cards and VIP Tech cards.
 */

function normalizeMishkatName(input = '') {
  return input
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

const MISHKAT_ACCEPTED_PATTERNS = [
  // Exact requested Arabic & Latin variants (normalized)
  'دخيسي فاطنه',
  'دخسي فاطنه',
  'فاطنه دخيسي',
  'فاطنه دخسي',
  'dekhissi fatna',
  'dakhissi fatna',
  'fatna dekhissi',
  'fatna dakhissi',
  'dekhisi fatna',
  'dakhisi fatna',
  'fatna dekhisi',
  'fatna dakhisi',
];

export function isMishkatHead(fullName) {
  const norm = normalizeMishkatName(fullName);
  if (!norm) return false;

  if (MISHKAT_ACCEPTED_PATTERNS.includes(norm)) return true;

  // Also match if the normalized name contains both family & first name tokens
  const tokens = norm.split(' ').filter(Boolean);
  const hasArabicPair =
    tokens.includes('فاطنه') &&
    (tokens.includes('دخيسي') || tokens.includes('دخسي'));
  const hasLatinPair =
    tokens.includes('fatna') &&
    (tokens.includes('dekhissi') ||
      tokens.includes('dakhissi') ||
      tokens.includes('dekhisi') ||
      tokens.includes('dakhisi'));

  return hasArabicPair || hasLatinPair;
}

export function getMishkatLeaderProfile(fullName, lang = 'fr') {
  if (!isMishkatHead(fullName)) return null;

  const titles = {
    ar: 'مسؤولة فضاء مِشكاة',
    fr: "Responsable de l'Espace Mishkat",
    en: 'Head of Mishkat Space',
  };

  const compactTitles = {
    ar: 'مسؤولة فضاء مِشكاة',
    fr: 'Responsable Espace Mishkat',
    en: 'Head of Mishkat Space',
  };

  const slogans = {
    ar: 'بالقرآن نرتقي',
    fr: 'Par le Coran, nous nous élevons',
    en: 'Through the Quran, we rise',
  };

  const spaceNames = {
    ar: 'فضاء مِشكاة',
    fr: 'Espace Mishkat',
    en: 'Mishkat Space',
  };

  return {
    id: 'mishkat-head',
    spaceName: spaceNames[lang] || spaceNames.fr,
    headerPill: 'فضاء مِشكاة • MISHKAT SPACE',
    sloganAr: 'بالقرآن نرتقي',
    slogan: slogans[lang] || slogans.ar,
    roleTitle: titles[lang] || titles.fr,
    compactRoleTitle: compactTitles[lang] || compactTitles.fr,
    honorBadge:
      lang === 'ar'
        ? '✨ مسؤولة فضاء مِشكاة'
        : lang === 'en'
        ? '✨ Head of Mishkat Space'
        : "✨ Responsable de l'Espace Mishkat",
  };
}
