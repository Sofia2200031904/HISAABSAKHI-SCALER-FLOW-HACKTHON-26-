import { languageInfo } from './languages.js';
import { calculate } from './calc.js';
import { speak } from './speech.js';

// Templates keep read-back in the selected language rather than reading English
// words through a different language's voice. Missing translations are explicit.
const salaryLabels = { en: 'Salary received', te: 'అందుకున్న జీతం', hi: 'मिला हुआ वेतन' };
const templates = {
  en: ['Monthly salary', 'Days worked', 'Leaves', 'Advances', 'Leave deduction', 'Estimated amount due'],
  te: ['నెల జీతం', 'పని రోజులు', 'సెలవులు', 'అడ్వాన్స్ మొత్తం', 'సెలవు కోత', 'అంచనా రావాల్సిన మొత్తం'],
  hi: ['महीने की तनख्वाह', 'काम के दिन', 'छुट्टियाँ', 'अग्रिम रकम', 'छुट्टी की कटौती', 'अनुमानित बाकी रकम'],
  ml: ['മാസ ശമ്പളം', 'ജോലി ചെയ്ത ദിവസങ്ങൾ', 'അവധികൾ', 'മുൻകൂർ തുക', 'അവധി കുറവ്', 'ലഭിക്കാനുള്ള ഏകദേശ തുക'],
  ta: ['மாத சம்பளம்', 'வேலை செய்த நாட்கள்', 'விடுமுறைகள்', 'முன்பணம்', 'விடுமுறை பிடித்தம்', 'மதிப்பிடப்பட்ட நிலுவைத் தொகை'],
  kn: ['ತಿಂಗಳ ಸಂಬಳ', 'ಕೆಲಸ ಮಾಡಿದ ದಿನಗಳು', 'ರಜೆಗಳು', 'ಮುಂಗಡ ಹಣ', 'ರಜೆ ಕಡಿತ', 'ಅಂದಾಜು ಬಾಕಿ ಮೊತ್ತ'],
  mr: ['मासिक पगार', 'कामाचे दिवस', 'सुट्ट्या', 'आगाऊ रक्कम', 'सुट्टीची कपात', 'अंदाजे बाकी रक्कम'],
  gu: ['માસિક પગાર', 'કામના દિવસો', 'રજાઓ', 'અગાઉથી મળેલી રકમ', 'રજાની કપાત', 'અંદાજિત બાકી રકમ'],
  bn: ['মাসিক বেতন', 'কাজের দিন', 'ছুটি', 'অগ্রিম টাকা', 'ছুটির জন্য কাটা টাকা', 'আনুমানিক বাকি টাকা'],
  pa: ['ਮਹੀਨੇ ਦੀ ਤਨਖਾਹ', 'ਕੰਮ ਦੇ ਦਿਨ', 'ਛੁੱਟੀਆਂ', 'ਪੇਸ਼ਗੀ ਰਕਮ', 'ਛੁੱਟੀ ਦੀ ਕਟੌਤੀ', 'ਅੰਦਾਜ਼ਨ ਬਕਾਇਆ ਰਕਮ'],
  ur: ['ماہانہ تنخواہ', 'کام کے دن', 'چھٹیاں', 'پیشگی رقم', 'چھٹی کی کٹوتی', 'اندازاً باقی رقم'],
  ne: ['मासिक तलब', 'काम गरेका दिन', 'बिदाहरू', 'पेश्की रकम', 'बिदाको कटौती', 'अनुमानित बाँकी रकम'],
  or: ['ମାସିକ ଦରମା', 'କାମ କରିଥିବା ଦିନ', 'ଛୁଟି', 'ଅଗ୍ରିମ ରାଶି', 'ଛୁଟି କଟା', 'ଆନୁମାନିକ ବାକି ରାଶି'],
  as: ['মাহিলি দৰমহা', 'কাম কৰা দিন', 'ছুটী', 'আগধন', 'ছুটীৰ কৰ্তন', 'আনুমানিক পাবলগীয়া ধন'],
};

export function houseReadback(house, entries, language) {
  const primary = languageInfo(language).primary || language;
  const words = templates[primary];
  if (!words) return null;
  const result = calculate(house, entries);
  const values = [house.monthly_salary, result.worked, result.leaves, result.advances, Math.round(result.deduction), result.due];
  return `${house.name}. ${words.map((word, index) => `${word}: ${values[index]}`).join('. ')}.${salaryLabels[primary] ? ' ' + salaryLabels[primary] + ': ' + result.salaryReceived : ''}`;
}

export function speakHouse(house, entries, language) {
  const text = houseReadback(house, entries, language);
  if (!text) { window.dispatchEvent(new CustomEvent('hisaab-voice-unavailable', { detail: language })); return false; }
  return speak(text, language);
}

export function speakEntries(entries, houses, language) {
  const primary = languageInfo(language).primary || language;
  const words = templates[primary];
  if (!words) { window.dispatchEvent(new CustomEvent('hisaab-voice-unavailable', { detail: language })); return false; }
  if (entries.some(entry => entry.salary_received) && !salaryLabels[primary]) { window.dispatchEvent(new CustomEvent('hisaab-voice-unavailable', { detail: language })); return false; }
  const text = entries.map(entry => `${houses.find(h => h.id === entry.house_id)?.name}. ${words[1]}: ${entry.status === 'worked' ? (entry.days || 1) : 0}. ${words[2]}: ${entry.status === 'leave' ? (entry.days || 1) : 0}. ${words[3]}: ${entry.advance_amount}. ${entry.salary_received ? salaryLabels[primary] + ': ' + entry.salary_received : ''}`).join(' ');
  return speak(text, language);
}
