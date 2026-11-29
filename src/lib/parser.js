import { dateKey } from './calc.js';

const translations = {
  'తీసుకోలేదు': 'did not take', 'తీసుకున్నాను': 'took', 'పని చేసిన': 'worked', 'పనిచేసిన': 'worked', 'రోజులకు': 'days', 'రెండువందల': 'two hundred', 'రెండు వందల': 'two hundred', 'రెండొందల': 'two hundred', 'నాలుగో': 'four', 'నాలుగవ': 'four', 'నూట': 'hundred', 'ఐదువందల': 'five hundred', 'ఐదు వందల': 'five hundred',
  'సెలవులు': 'leave', 'రోజులు': 'days', 'రోజుల': 'days', 'రోజు': 'day',
  'పని చేశాను': 'worked', 'పనిచేశాను': 'worked', 'పని చేసాను': 'worked',
  'పని చేశా': 'worked', 'జీతం': 'salary', 'వచ్చింది': 'received', 'అందింది': 'received',
  'జమ అయింది': 'credited', 'జమైంది': 'credited', 'నంబర్': 'number', 'నెంబర్': 'number',
  'సెలవు తీసుకోలేదు': 'no leave', 'సెలవు తీసుకోవడం లేదు': 'no leave',
  'సెలవు తీసుకోలేదు నేను': 'no leave', 'ఒక్క': 'one',

  'ఫ్లాట్': 'flat', 'ఫ్లాట్‌': 'flat', 'రెడ్డి': 'reddy', 'శర్మ': 'sharma',
  'గారు': 'garu', 'ఇల్లు': 'illu', 'ఇంట్లో': 'house', 'ఇంటికి': 'house',
  'సెలవు': 'selavu', 'వెళ్ళలేదు': 'vellaledu', 'వెళ్లలేదు': 'vellaledu',
  'అడ్వాన్స్': 'advance', 'అడ్వాన్సు': 'advance', 'ఇచ్చారు': 'gave',
  'నిన్న': 'ninna', 'ఈరోజు': 'today', 'ఈ రోజు': 'today',
  'ఎంత': 'entha', 'రావాలి': 'raavali', 'బాకీ': 'baaki',
  'మరియు': 'mariyu', 'ఇంకా': 'inka',
  'సున్నా': 'zero', 'ఒకటి': 'one', 'రెండు': 'two', 'మూడు': 'three',
  'నాలుగు': 'four', 'ఐదు': 'five', 'ఆరు': 'six', 'ఏడు': 'seven',
  'ఎనిమిది': 'eight', 'తొమ్మిది': 'nine', 'పది': 'ten',
  'వంద': 'hundred', 'వందలు': 'hundred', 'వెయ్యి': 'thousand', 'వేలు': 'thousand',
  'రూపాయలు': 'rupees', 'అవును': 'yes', 'కాదు': 'no', 'లేదు': 'ledu',
  'फ्लैट': 'flat', 'रेड्डी': 'reddy', 'शर्मा': 'sharma', 'जी': 'ji', 'घर': 'ghar',
  'छुट्टी': 'chutti', 'छुट्टियां': 'chutti', 'नहीं गई': 'nahi gayi',
  'अग्रिम': 'advance', 'एडवांस': 'advance', 'दिया': 'diya', 'दिए': 'diya',
  'कल': 'kal', 'आज': 'today', 'कितना': 'kitna', 'कितने': 'kitna', 'बाकी': 'baaki',
  'और': 'aur', 'शून्य': 'zero', 'एक': 'one', 'दो': 'two', 'तीन': 'three',
  'चार': 'four', 'पांच': 'five', 'पाँच': 'five', 'छह': 'six', 'सात': 'seven',
  'आठ': 'eight', 'नौ': 'nine', 'दस': 'ten', 'सौ': 'hundred',
  'हज़ार': 'thousand', 'हजार': 'thousand', 'हज़ारों': 'thousand',
  'रुपये': 'rupees', 'हाँ': 'yes', 'हां': 'yes', 'नहीं': 'no',
};

export function normalize(text) {
  let value = String(text).normalize('NFKC').toLowerCase();
  value = value.replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 0x0966));
  value = value.replace(/[౦-౯]/g, digit => String(digit.charCodeAt(0) - 0x0c66));
  Object.entries(translations).sort((a, b) => b[0].length - a[0].length).forEach(([from, to]) => {
    value = value.replaceAll(from, ` ${to} `);
  });
  return value.replace(/\b(flat|house)\s+(?:no\.?|number|num|#)\s*/g, '$1 ').replace(/\s+/g, ' ').trim();
}

const numbers = {
  zero: 0, oh: 0, sunna: 0, one: 1, okati: 1, oka: 1, ek: 1,
  two: 2, rendu: 2, do: 2, three: 3, moodu: 3, teen: 3,
  four: 4, naalugu: 4, nalugu: 4, chaar: 4, char: 4,
  five: 5, aidu: 5, paanch: 5, panch: 5,
  six: 6, aaru: 6, chhe: 6, seven: 7, edu: 7, saat: 7,
  eight: 8, enimidi: 8, aath: 8, nine: 9, tommidi: 9, nau: 9,
  ten: 10, padi: 10, das: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
  eighty: 80, ninety: 90, iravai: 20, yaabhai: 50,
};
const multipliers = {
  hundred: 100, sau: 100, vanda: 100, vandalu: 100,
  thousand: 1000, hazaar: 1000, hajar: 1000, hazar: 1000, veyyi: 1000, velu: 1000,
};

function numericToken(token) {
  return /^\d+$/.test(token) || token in numbers || token in multipliers;
}

function numberValue(words) {
  if (words.length > 1 && words.every(word => (numbers[word] ?? Number(word)) < 10)) {
    return Number(words.map(word => numbers[word] ?? Number(word)).join(''));
  }
  let sum = 0;
  let part = 0;
  words.forEach(word => {
    const multiplier = multipliers[word];
    if (multiplier === 1000) {
      sum += (part || 1) * 1000;
      part = 0;
    } else if (multiplier) {
      part = (part || 1) * multiplier;
    } else {
      part += numbers[word] ?? Number(word);
    }
  });
  return sum + part;
}

export function numberSpans(text) {
  const tokens = [...text.matchAll(/[\p{L}\p{M}\d]+/gu)];
  const spans = [];
  for (let index = 0; index < tokens.length; index += 1) {
    if (!numericToken(tokens[index][0])) continue;
    const start = index;
    const words = [tokens[index][0]];
    while (index + 1 < tokens.length && numericToken(tokens[index + 1][0])) {
      // Two explicit digit groups represent separate values (204 3000).
      if (/^\d+$/.test(tokens[index][0]) && /^\d+$/.test(tokens[index + 1][0])) break;
      if (/^\d{2,}$/.test(tokens[index][0]) && !multipliers[tokens[index + 1][0]]) break;
      index += 1;
      words.push(tokens[index][0]);
    }
    spans.push({
      value: numberValue(words), start: tokens[start].index,
      end: tokens[index].index + tokens[index][0].length,
    });
  }
  return spans;
}

export function levenshtein(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(row[j - 1] + 1, previous[j] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = row;
  }
  return previous[b.length];
}

function houseWords(text) {
  return normalize(text).replace(/\b(garu|ji|illu|ghar|house|flat)\b/g, ' ')
    .replace(/[^\p{L}\p{M}\d\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
}

export function matchHouse(text, houses) {
  const normalized = normalize(text);
  const spans = numberSpans(normalized);
  const words = houseWords(normalized);
  const candidates = houses.map(house => {
    const target = houseWords(house.name);
    const targetNumbers = numberSpans(normalize(house.flat_number || house.name)).map(span => span.value);
    const ownerMatch = house.owner_name && normalized.includes(normalize(house.owner_name));
    let matchedNumber = spans.find(span => targetNumbers.includes(span.value));
    if (!matchedNumber && targetNumbers.length) {
      // Recover a spoken digit sequence even when an amount immediately follows it.
      const tokens = [...normalized.matchAll(/[\p{L}\p{M}\d]+/gu)];
      for (let start = 0; start < tokens.length && !matchedNumber; start += 1) {
        const words = [];
        for (let end = start; end < Math.min(tokens.length, start + 6); end += 1) {
          if (!numericToken(tokens[end][0])) break;
          words.push(tokens[end][0]);
          if (targetNumbers.includes(numberValue(words))) {
            matchedNumber = { value: numberValue(words), start: tokens[start].index, end: tokens[end].index + tokens[end][0].length };
            break;
          }
        }
      }
    }
    // Never fuzzy-match a different flat number.
    if (targetNumbers.length) {
      return { house, score: matchedNumber || ownerMatch ? 1 : 0, numberSpan: matchedNumber };
    }
    const phrase = target.join(' ');
    let score = 0;
    for (let index = 0; index < words.length; index += 1) {
      const window = words.slice(index, index + target.length).join(' ');
      if (!phrase || !window) continue;
      score = Math.max(score, 1 - levenshtein(phrase, window) / Math.max(phrase.length, window.length));
    }
    return { house, score, numberSpan: null };
  }).sort((a, b) => b.score - a.score);
  const best = candidates[0];
  if (!best || best.score < 0.72 || (candidates[1] && best.score - candidates[1].score < 0.12)) return null;
  return best;
}

const leavePattern = /\b(leaves|leave|chutti|chhutti|selavu|sela|nahi gayi|vellaledu|holiday|off)\b/;
const cancelLeavePattern = /\b(?:(?:not|didn't|did not)\s+(?:taking\s+|on\s+|take\s+|took\s+)?leave|no\s+leave|cancel(?:led)?\s+(?:my\s+)?leave|leave\s+cancel(?:led)?|chutti\s+(?:nahi|no)|selavu\s+(?:ledu|kaadu|kadu|no))\b/;
const advancePattern = /\b(advance|adhaar|mundu|pehle diya|ichharu|icharu|diya|gave)\b/g;
const questionPattern = /\b(owe|owes|entha|kitna|how much|raavali|ravali|baaki|baki)\b/;

export function confirmation(text) {
  const value = normalize(text).replace(/[.!?,]/g, '').trim();
  if (/^(yes|avunu|haan|han|ha|correct|yes save|save|sahi|సరే)$/.test(value)) return 'yes';
  if (/^(no|kaadu|kadu|nahi|nahin|nope|say again)$/.test(value)) return 'no';
  return null;
}

export function parseQuestion(text, houses) {
  if (!questionPattern.test(normalize(text))) return null;
  return { house_id: matchHouse(text, houses)?.house.id || null };
}

export function parseTranscript(transcript, houses, now = new Date()) {
  let text = normalize(transcript).replace(/(\d),(?=\d{3}\b)/g, '$1');
  const yesterday = /\b(yesterday|kal|ninna)\b/.test(text);
  const date = new Date(now);
  if (yesterday) date.setDate(date.getDate() - 1);
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const explicit = text.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\s+(\d{1,2})(?:st|nd|rd|th)?\b/);
  if (explicit) {
    const month = months.indexOf(explicit[1].slice(0, 3));
    const day = Number(explicit[2]);
    const candidate = new Date(now.getFullYear(), month, day);
    if (candidate.getMonth() !== month || candidate.getDate() !== day) return { entries: [], unclear: [{ text: transcript, reason: 'notUnderstood' }] };
    date.setTime(candidate.getTime());
    text = text.replace(explicit[0], ' ');
  }
  const entryDate = dateKey(date);
  const chunks = text.split(/[,.;।]|\b(?:and|aur|inka|mariyu)\b/).map(s => s.trim()).filter(Boolean);
  const entries = [];
  const unclear = [];
  let lastEntry = null;
  chunks.forEach(chunk => {
    if (/^(?:today|yesterday|kal|ninna)?\s*\d+\s+houses?$/.test(chunk)) return;
    const match = matchHouse(chunk, houses);
    const cancelsLeave = cancelLeavePattern.test(chunk);
    const payment = /\b(salary|payment|credited|received|paid|jitam|jeetham|तनख्वाह|జీతం)\b/.test(chunk) && !/\badvance\b/.test(chunk);
    let quantity = chunk.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:days?|leaves?)(?:\s+(?:leave|leaves|worked|work))?\b/);
    if (quantity && match?.numberSpan && quantity.index === match.numberSpan.start) quantity = null;
    const dayCount = quantity ? numberValue([quantity[1]]) : null;
    const status = !cancelsLeave && leavePattern.test(chunk) ? 'leave' : payment && !/\b(worked|work)\b/.test(chunk) ? 'payment' : 'worked';
    if (dayCount !== null && (dayCount < 1 || dayCount > 31)) { unclear.push({ text: chunk, reason: 'invalidDays' }); return; }
    const extra = { ...(dayCount !== null ? { days: dayCount, additive_days: true } : {}), salary_received: 0 };
    const advanceWords = [...chunk.matchAll(advancePattern)];
    const amountText = match?.numberSpan
      ? chunk.slice(0, match.numberSpan.start) + ' '.repeat(match.numberSpan.end - match.numberSpan.start) + chunk.slice(match.numberSpan.end)
      : chunk;
    const spans = numberSpans(amountText);
    let amount = 0;
    if (payment) {
      const candidates = spans.filter(span => !quantity || span.start < quantity.index || span.start >= quantity.index + quantity[0].length);
      if (candidates.length !== 1 || candidates[0].value <= 0 || candidates[0].value > 10000000) { unclear.push({ text: chunk, reason: 'missingAmount' }); return; }
      extra.salary_received = candidates[0].value;
    }
    if (advanceWords.length) {
      const sorted = spans.map(span => ({
        ...span,
        distance: Math.min(...advanceWords.map(word => Math.min(Math.abs(span.start - (word.index + word[0].length)), Math.abs(word.index - span.end)))),
      })).sort((a, b) => a.distance - b.distance);
      if (!sorted.length || /-\s*\d/.test(amountText) || sorted[0].value < 0 || sorted[0].value > 10000000) {
        unclear.push({ text: chunk, reason: 'missingAmount', house_id: match?.house.id });
        return;
      }
      amount = sorted[0].value;
    }
    // A continuation such as “and 500 advance” belongs to the preceding house.
    if (!match && lastEntry && advanceWords.length && /^(?:\d|advance|gave|\b(?:five|paanch|aidu|hundred|vanda|sau)\b)/.test(chunk)) {
      lastEntry.advance_amount += amount;
      return;
    }
    if (!match) {
      unclear.push({ text: chunk, reason: 'unclear', status, ...extra, cancels_leave: cancelsLeave, advance_amount: amount, date: entryDate, confidence: 0 });
      return;
    }
    const existing = entries.find(entry => entry.house_id === match.house.id);
    if (existing) {
      if (existing.status !== status && leavePattern.test(chunk)) {
        unclear.push({ text: chunk, reason: 'conflict', house_id: match.house.id });
      } else {
        existing.advance_amount += amount;
        existing.salary_received = (existing.salary_received || 0) + extra.salary_received;
        if (extra.additive_days) { existing.days = (existing.days || 1) + extra.days; existing.additive_days = true; }
      }
      lastEntry = existing;
      return;
    }
    lastEntry = {
      house_id: match.house.id, status, ...extra, advance_amount: amount,
      confidence: match.score, date: entryDate, cancels_leave: cancelsLeave,
    };
    entries.push(lastEntry);
  });
  return { entries, unclear };
}

export function parseHouseSetup(transcript) {
  const text = normalize(transcript);
  const amounts = numberSpans(text);
  const salary = amounts.at(-1);
  if (!salary || salary.value <= 0) return null;
  const name = text.slice(0, salary.start).replace(/[,.:₹]/g, ' ')
    .replace(/\b(salary|monthly|rupees|pay|jitam|jeetham)\b/g, '').trim();
  if (!name || /^(flat|house|ghar|illu)$/i.test(name)) return null;
  return { name: name.replace(/\b\w/g, letter => letter.toUpperCase()), monthly_salary: salary.value };
}
