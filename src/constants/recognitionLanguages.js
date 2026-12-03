export const recognitionLanguages = [
  {"code": "ru-RU", "name": "Russian", "nativeName": "Русский"},
  {"code": "en-US", "name": "English", "nativeName": "English"},
  {"code": "uk-UA", "name": "Ukrainian", "nativeName": "Українська"},
  {"code": "es-MX", "name": "Spanish", "nativeName": "Español"},
  {"code": "fr-FR", "name": "French", "nativeName": "Français"},
  {"code": "de-DE", "name": "German", "nativeName": "Deutsch"},
  {"code": "it-IT", "name": "Italian", "nativeName": "Italiano"},
  {"code": "pt-BR", "name": "Portuguese", "nativeName": "Português"},
  {"code": "zh-CN", "name": "Chinese", "nativeName": "中文"},
  {"code": "yue-HK", "name": "Cantonese", "nativeName": "粵語"},
  {"code": "ja-JP", "name": "Japanese", "nativeName": "日本語"},
  {"code": "ko-KR", "name": "Korean", "nativeName": "한국어"},
  {"code": "ar-SA", "name": "Arabic", "nativeName": "العربية"},
  {"code": "af-ZA", "name": "Afrikaans", "nativeName": "Afrikaans"},
  {"code": "am-ET", "name": "Amharic", "nativeName": "አማርኛ"},
  {"code": "az-AZ", "name": "Azerbaijani", "nativeName": "Azərbaycanca"},
  {"code": "bn-BD", "name": "Bengali", "nativeName": "বাংলা"},
  {"code": "bg-BG", "name": "Bulgarian", "nativeName": "Български"},
  {"code": "ca-ES", "name": "Catalan", "nativeName": "Català"},
  {"code": "cs-CZ", "name": "Czech", "nativeName": "Čeština"},
  {"code": "da-DK", "name": "Danish", "nativeName": "Dansk"},
  {"code": "el-GR", "name": "Greek", "nativeName": "Ελληνικά"},
  {"code": "eu-ES", "name": "Basque", "nativeName": "Euskara"},
  {"code": "fil-PH", "name": "Filipino", "nativeName": "Filipino"},
  {"code": "fi-FI", "name": "Finnish", "nativeName": "Suomi"},
  {"code": "gl-ES", "name": "Galician", "nativeName": "Galego"},
  {"code": "gu-IN", "name": "Gujarati", "nativeName": "ગુજરાતી"},
  {"code": "he-IL", "name": "Hebrew", "nativeName": "עברית"},
  {"code": "hi-IN", "name": "Hindi", "nativeName": "हिन्दी"},
  {"code": "hr-HR", "name": "Croatian", "nativeName": "Hrvatski"},
  {"code": "hu-HU", "name": "Hungarian", "nativeName": "Magyar"},
  {"code": "hy-AM", "name": "Armenian", "nativeName": "Հայերեն"},
  {"code": "id-ID", "name": "Indonesian", "nativeName": "Bahasa Indonesia"},
  {"code": "is-IS", "name": "Icelandic", "nativeName": "Íslenska"},
  {"code": "jv-ID", "name": "Javanese", "nativeName": "Basa Jawa"},
  {"code": "ka-GE", "name": "Georgian", "nativeName": "ქართული"},
  {"code": "km-KH", "name": "Khmer", "nativeName": "ភាសាខ្មែរ"},
  {"code": "kn-IN", "name": "Kannada", "nativeName": "ಕನ್ನಡ"},
  {"code": "lo-LA", "name": "Lao", "nativeName": "ລາວ"},
  {"code": "lt-LT", "name": "Lithuanian", "nativeName": "Lietuvių"},
  {"code": "lv-LV", "name": "Latvian", "nativeName": "Latviešu"},
  {"code": "ml-IN", "name": "Malayalam", "nativeName": "മലയാളം"},
  {"code": "mr-IN", "name": "Marathi", "nativeName": "मराठी"},
  {"code": "ms-MY", "name": "Malay", "nativeName": "Bahasa Melayu"},
  {"code": "nb-NO", "name": "Norwegian", "nativeName": "Norsk"},
  {"code": "ne-NP", "name": "Nepali", "nativeName": "नेपाली भाषा"},
  {"code": "nl-NL", "name": "Dutch", "nativeName": "Nederlands"},
  {"code": "pl-PL", "name": "Polish", "nativeName": "Polski"},
  {"code": "ro-RO", "name": "Romanian", "nativeName": "Română"},
  {"code": "si-LK", "name": "Sinhala", "nativeName": "සිංහල"},
  {"code": "sk-SK", "name": "Slovak", "nativeName": "Slovenčina"},
  {"code": "sl-SI", "name": "Slovenian", "nativeName": "Slovenščina"},
  {"code": "sr-RS", "name": "Serbian", "nativeName": "Српски"},
  {"code": "su-ID", "name": "Sundanese", "nativeName": "Basa Sunda"},
  {"code": "sv-SE", "name": "Swedish", "nativeName": "Svenska"},
  {"code": "sw-TZ", "name": "Swahili", "nativeName": "Kiswahili"},
  {"code": "ta-IN", "name": "Tamil", "nativeName": "தமிழ்"},
  {"code": "te-IN", "name": "Telugu", "nativeName": "తెలుగు"},
  {"code": "th-TH", "name": "Thai", "nativeName": "ไทย"},
  {"code": "tr-TR", "name": "Turkish", "nativeName": "Türkçe"},
  {"code": "ur-PK", "name": "Urdu", "nativeName": "اُردُو"},
  {"code": "vi-VN", "name": "Vietnamese", "nativeName": "Tiếng Việt"},
  {"code": "zu-ZA", "name": "Zulu", "nativeName": "IsiZulu"},
  {"code": "la", "name": "Latin", "nativeName": "Latina"}
];

export const getLocalizedKey = (entries, language) => {
  if (!language || !entries) {
    return language;
  }

  if (entries[language]) {
    return language;
  }

  const normalizedLanguage = language.toLowerCase();
  const exactKey = Object.keys(entries).find(
    (key) => key.toLowerCase() === normalizedLanguage
  );

  if (exactKey) {
    return exactKey;
  }

  const baseLanguage = normalizedLanguage.split("-")[0];
  const baseKey = Object.keys(entries).find((key) => {
    const normalizedKey = key.toLowerCase();
    return (
      normalizedKey === baseLanguage ||
      normalizedKey.split("-")[0] === baseLanguage
    );
  });

  return baseKey || language;
};

export const getLocalizedEntry = (entries, language) => {
  if (!language || !entries) {
    return undefined;
  }

  return entries[getLocalizedKey(entries, language)];
};
