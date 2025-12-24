/**
 * NLLB language codes mapping
 * NLLB uses specific language codes like 'eng_Latn' instead of 'en'
 * This maps common ISO 639-1 codes to NLLB format
 */

export const LANGUAGE_CODE_MAP: Record<string, string> = {
  // Common languages
  en: 'eng_Latn',
  es: 'spa_Latn',
  fr: 'fra_Latn',
  de: 'deu_Latn',
  it: 'ita_Latn',
  pt: 'por_Latn',
  nl: 'nld_Latn',
  pl: 'pol_Latn',
  ru: 'rus_Cyrl',
  uk: 'ukr_Cyrl',

  // Asian languages
  zh: 'zho_Hans',
  'zh-CN': 'zho_Hans',
  'zh-TW': 'zho_Hant',
  ja: 'jpn_Jpan',
  ko: 'kor_Hang',
  vi: 'vie_Latn',
  th: 'tha_Thai',
  id: 'ind_Latn',
  ms: 'zsm_Latn',

  // South Asian languages
  hi: 'hin_Deva',
  bn: 'ben_Beng',
  ta: 'tam_Taml',
  te: 'tel_Telu',
  mr: 'mar_Deva',
  gu: 'guj_Gujr',
  kn: 'kan_Knda',
  ml: 'mal_Mlym',
  pa: 'pan_Guru',
  ur: 'urd_Arab',

  // Middle Eastern languages
  ar: 'arb_Arab',
  he: 'heb_Hebr',
  fa: 'pes_Arab',
  tr: 'tur_Latn',

  // Nordic languages
  sv: 'swe_Latn',
  no: 'nob_Latn',
  da: 'dan_Latn',
  fi: 'fin_Latn',

  // Other European languages
  cs: 'ces_Latn',
  sk: 'slk_Latn',
  hu: 'hun_Latn',
  ro: 'ron_Latn',
  bg: 'bul_Cyrl',
  hr: 'hrv_Latn',
  sr: 'srp_Cyrl',
  sl: 'slv_Latn',
  el: 'ell_Grek',

  // African languages
  sw: 'swh_Latn',    // Swahili
  am: 'amh_Ethi',    // Amharic
  ha: 'hau_Latn',    // Hausa
  yo: 'yor_Latn',    // Yoruba
  om: 'orm_Latn',    // Oromo
  ig: 'ibo_Latn',    // Igbo
  af: 'afr_Latn',    // Afrikaans
  zu: 'zul_Latn',    // Zulu

  // Others
  tl: 'tgl_Latn',
  ca: 'cat_Latn',
  eu: 'eus_Latn',
  gl: 'glg_Latn',
};

/**
 * Convert a common language code (e.g., 'en', 'es') to NLLB format (e.g., 'eng_Latn')
 */
export function toNLLBCode(languageCode: string): string {
  // If already in NLLB format (contains underscore), return as-is
  if (languageCode.includes('_')) {
    return languageCode;
  }

  const nllbCode = LANGUAGE_CODE_MAP[languageCode];
  if (!nllbCode) {
    console.warn(
      `Unknown language code: ${languageCode}. ` +
      `Please use NLLB format (e.g., 'eng_Latn') or add mapping to LANGUAGE_CODE_MAP.`
    );
    return languageCode;
  }

  return nllbCode;
}

/**
 * Get display name for a language code
 */
export function getLanguageDisplayName(code: string, locale = 'en'): string {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: 'language' });
    // Extract base language code for Intl API
    const baseCode = code.split('_')[0].substring(0, 3);
    const iso2 = Object.entries(LANGUAGE_CODE_MAP).find(([, v]) => v === code)?.[0];
    return displayNames.of(iso2 || baseCode) || code;
  } catch {
    return code;
  }
}
