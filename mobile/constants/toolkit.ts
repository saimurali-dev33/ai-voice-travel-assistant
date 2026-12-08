import type { LanguageCode } from '@/types';

/** Everyday travel phrases (bundled: work offline). Basic wording; ask a local if unsure. */
export const PHRASES: { en: string; hi: string; te: string; ta: string; kn: string; ml: string }[] = [
  { en: 'Hello', hi: 'नमस्ते', te: 'నమస్కారం', ta: 'வணக்கம்', kn: 'ನಮಸ್ಕಾರ', ml: 'നമസ്കാരം' },
  { en: 'Thank you', hi: 'धन्यवाद', te: 'ధన్యవాదాలు', ta: 'நன்றி', kn: 'ಧನ್ಯವಾದಗಳು', ml: 'നന്ദി' },
  { en: 'Please', hi: 'कृपया', te: 'దయచేసి', ta: 'தயவுசெய்து', kn: 'ದಯವಿಟ್ಟು', ml: 'ദയവായി' },
  { en: 'Yes', hi: 'हाँ', te: 'అవును', ta: 'ஆம்', kn: 'ಹೌದು', ml: 'അതെ' },
  { en: 'No', hi: 'नहीं', te: 'కాదు', ta: 'இல்லை', kn: 'ಇಲ್ಲ', ml: 'അല്ല' },
  { en: 'How much is this?', hi: 'यह कितने का है?', te: 'ఇది ఎంత?', ta: 'இது எவ்வளவு?', kn: 'ಇದರ ಬೆಲೆ ಎಷ್ಟು?', ml: 'ഇതിന് എത്ര വില?' },
  { en: 'Where is the toilet?', hi: 'शौचालय कहाँ है?', te: 'టాయిలెట్ ఎక్కడ ఉంది?', ta: 'கழிப்பறை எங்கே?', kn: 'ಶೌಚಾಲಯ ಎಲ್ಲಿದೆ?', ml: 'ടോയ്‌ലറ്റ് എവിടെയാണ്?' },
  { en: 'Water, please', hi: 'कृपया पानी दीजिए', te: 'దయచేసి నీళ్లు ఇవ్వండి', ta: 'தயவுசெய்து தண்ணீர் கொடுங்கள்', kn: 'ದಯವಿಟ್ಟು ನೀರು ಕೊಡಿ', ml: 'ദയവായി വെള്ളം തരൂ' },
  { en: 'Where is this place?', hi: 'यह जगह कहाँ है?', te: 'ఈ ప్రదేశం ఎక్కడ ఉంది?', ta: 'இந்த இடம் எங்கே?', kn: 'ಈ ಸ್ಥಳ ಎಲ್ಲಿದೆ?', ml: 'ഈ സ്ഥലം എവിടെയാണ്?' },
  { en: 'Less spicy, please', hi: 'कम मिर्च, कृपया', te: 'కారం తక్కువగా, దయచేసి', ta: 'காரம் குறைவாக, தயவுசெய்து', kn: 'ಖಾರ ಕಡಿಮೆ ಮಾಡಿ, ದಯವಿಟ್ಟು', ml: 'എരിവ് കുറച്ച്, ദയവായി' },
  { en: 'Delicious!', hi: 'बहुत स्वादिष्ट!', te: 'చాలా రుచిగా ఉంది!', ta: 'மிகவும் சுவையாக இருக்கிறது!', kn: 'ತುಂಬಾ ರುಚಿಯಾಗಿದೆ!', ml: 'വളരെ രുചികരം!' },
  { en: 'I need help', hi: 'मुझे मदद चाहिए', te: 'నాకు సహాయం కావాలి', ta: 'எனக்கு உதவி வேண்டும்', kn: 'ನನಗೆ ಸಹಾಯ ಬೇಕು', ml: 'എനിക്ക് സഹായം വേണം' },
];
export const PHRASE_LANGS: Exclude<LanguageCode, 'en'>[] = ['hi', 'te', 'ta', 'kn', 'ml'];

/** India emergency and helpline numbers. */
export const EMERGENCY: { key: string; label: string; number: string; icon: 'alert-circle' | 'shield' | 'medkit' | 'flame' | 'woman' | 'information-circle' }[] = [
  { key: 'all', label: 'All emergencies', number: '112', icon: 'alert-circle' },
  { key: 'police', label: 'Police', number: '100', icon: 'shield' },
  { key: 'ambulance', label: 'Ambulance', number: '108', icon: 'medkit' },
  { key: 'fire', label: 'Fire', number: '101', icon: 'flame' },
  { key: 'women', label: 'Women helpline', number: '1091', icon: 'woman' },
  { key: 'tourist', label: 'Tourist helpline', number: '1363', icon: 'information-circle' },
];

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'JPY'] as const;

export const PACKING_DEFAULT = [
  'ID / passport copy', 'Phone charger + power bank', 'Water bottle', 'Comfortable walking shoes', 'Sunscreen and sunglasses',
  'Light rain jacket / umbrella', 'Basic medicines', 'Cash + cards', 'Offline copies of tickets', 'Scarf or shawl for temples',
];
