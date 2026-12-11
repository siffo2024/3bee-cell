/**
 * Exclusive Custom VIP Digital ID Card matcher for the 3BEE CELL Tech Founders.
 * Strictly isolated from standard member cards.
 */

function normalizeName(input = '') {
  return input
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

function hasAllTokens(normalized, tokens) {
  return tokens.every((tok) => normalized.includes(tok));
}

export function getVipTechProfile(fullName, lang = 'fr') {
  const norm = normalizeName(fullName);
  if (!norm) return null;

  // 1. Brahmi Soufiane / براهمي سفيان
  const isSoufiane =
    hasAllTokens(norm, ['brahmi', 'soufiane']) ||
    hasAllTokens(norm, ['براهمي', 'سفيان']);

  if (isSoufiane) {
    return {
      key: 'brahmi-soufiane',
      icon: 'Terminal',
      tag:
        lang === 'ar'
          ? 'مطور المنصة • Tech Lead'
          : 'Platform Architect • Tech Lead',
      editionLabel: 'VERIFIED TECH EDITION',
    };
  }

  // 2. Benchekor Fadi / بن شقور فادي
  const isFadi =
    hasAllTokens(norm, ['benchekor', 'fadi']) ||
    hasAllTokens(norm, ['ben chekor', 'fadi']) ||
    hasAllTokens(norm, ['بن شقور', 'فادي']) ||
    hasAllTokens(norm, ['بنشقور', 'فادي']);

  if (isFadi) {
    return {
      key: 'benchekor-fadi',
      icon: 'Code2',
      tag:
        lang === 'ar'
          ? 'الفريق التقني • Tech Co-Lead'
          : 'Tech Core • Co-Lead',
      editionLabel: 'VERIFIED TECH EDITION',
    };
  }

  return null;
}
