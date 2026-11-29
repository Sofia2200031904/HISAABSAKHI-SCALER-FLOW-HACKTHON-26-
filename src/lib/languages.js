// 22 scheduled languages, English, and explicit mixed-language preferences.
export const languages = [
  { code: 'te', name: 'తెలుగు', subtitle: 'Telugu' },
  { code: 'hi', name: 'हिंदी', subtitle: 'Hindi' },
  { code: 'en', name: 'English', subtitle: 'English' },
  { code: 'as', name: 'অসমীয়া', subtitle: 'Assamese' },
  { code: 'bn', name: 'বাংলা', subtitle: 'Bengali' },
  { code: 'brx', name: 'बड़ो', subtitle: 'Bodo' },
  { code: 'doi', name: 'डोगरी', subtitle: 'Dogri' },
  { code: 'gu', name: 'ગુજરાતી', subtitle: 'Gujarati' },
  { code: 'kn', name: 'ಕನ್ನಡ', subtitle: 'Kannada' },
  { code: 'ks', name: 'کٲشُر', subtitle: 'Kashmiri' },
  { code: 'kok', name: 'कोंकणी', subtitle: 'Konkani' },
  { code: 'mai', name: 'मैथिली', subtitle: 'Maithili' },
  { code: 'ml', name: 'മലയാളം', subtitle: 'Malayalam' },
  { code: 'mni', name: 'ꯃꯤꯇꯩꯂꯣꯟ', subtitle: 'Manipuri (Meitei)' },
  { code: 'mr', name: 'मराठी', subtitle: 'Marathi' },
  { code: 'ne', name: 'नेपाली', subtitle: 'Nepali' },
  { code: 'or', name: 'ଓଡ଼ିଆ', subtitle: 'Odia' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', subtitle: 'Punjabi' },
  { code: 'sa', name: 'संस्कृतम्', subtitle: 'Sanskrit' },
  { code: 'sat', name: 'ᱥᱟᱱᱛᱟᱲᱤ', subtitle: 'Santali' },
  { code: 'sd', name: 'سنڌي', subtitle: 'Sindhi' },
  { code: 'ta', name: 'தமிழ்', subtitle: 'Tamil' },
  { code: 'ur', name: 'اردو', subtitle: 'Urdu' },
  { code: 'te-en', name: 'తెలుగు + English', subtitle: 'Telugu–English', primary: 'te', secondary: 'en' },
  { code: 'en-te', name: 'English + తెలుగు', subtitle: 'English–Telugu', primary: 'en', secondary: 'te' },
  { code: 'hi-en', name: 'हिंदी + English', subtitle: 'Hindi–English', primary: 'hi', secondary: 'en' },
  { code: 'en-hi', name: 'English + हिंदी', subtitle: 'English–Hindi', primary: 'en', secondary: 'hi' },
].map(item => ({ ...item, locale: `${item.primary || item.code}-IN` }));

export function languageInfo(code) {
  return languages.find(item => item.code === code) || languages.find(item => item.code === 'en');
}

export function uiLanguage(code) {
  const primary = languageInfo(code).primary || code;
  return ['te', 'hi', 'en'].includes(primary) ? primary : 'en';
}

export function speechLocale(code) {
  return languageInfo(code).locale;
}
