import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Sparkles, 
  Globe, 
  CheckCircle, 
  Volume2, 
  RefreshCw 
} from 'lucide-react';
import { toast } from 'sonner';

export default function VernacularVoiceBid({ onParsedBid, defaultTargetPrice = 30 }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [selectedLang, setSelectedLang] = useState('kn-IN');
  const [detectedSummary, setDetectedSummary] = useState(null);
  const [recognition, setRecognition] = useState(null);

  // All official & major Indian languages
  const indianLanguages = [
    { code: 'kn-IN', name: 'ಕನ್ನಡ (Kannada)' },
    { code: 'hi-IN', name: 'हिंदी (Hindi)' },
    { code: 'te-IN', name: 'తెలుగు (Telugu)' },
    { code: 'ta-IN', name: 'தமிழ் (Tamil)' },
    { code: 'ml-IN', name: 'മലയാളം (Malayalam)' },
    { code: 'mr-IN', name: 'मराठी (Marathi)' },
    { code: 'gu-IN', name: 'ગુજરાતી (Gujarati)' },
    { code: 'bn-IN', name: 'বাংলা (Bengali)' },
    { code: 'pa-IN', name: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'or-IN', name: 'ଓଡ଼ିଆ (Odia)' },
    { code: 'as-IN', name: 'অসমীয়া (Assamese)' },
    { code: 'ur-IN', name: 'اردو (Urdu)' },
    { code: 'sa-IN', name: 'संस्कृतम् (Sanskrit)' },
    { code: 'kok-IN', name: 'कोंकणी (Konkani)' },
    { code: 'mai-IN', name: 'मैथिली (Maithili)' },
    { code: 'bho-IN', name: 'भोजपुरी (Bhojpuri)' },
    { code: 'ks-IN', name: 'कॉशुर (Kashmiri)' },
    { code: 'ne-IN', name: 'नेपाली (Nepali)' },
    { code: 'sd-IN', name: 'सिंधी (Sindhi)' },
    { code: 'doi-IN', name: 'डोगरी (Dogri)' },
    { code: 'mni-IN', name: 'মৈতৈলোন্ (Manipuri)' },
    { code: 'brx-IN', name: 'बड़ो (Bodo)' },
    { code: 'sat-IN', name: 'ᱥᱟᱱᱛᱟᱲᱤ (Santali)' },
    { code: 'en-IN', name: 'English (India)' }
  ];

  // Rich vernacular voice samples for all major Indian languages for 1-click test simulation
  const sampleVoicePhrases = {
    'kn-IN': [
      { text: "ನಾನು 1500 ಕೆಜಿ ಈರುಳ್ಳಿ ಪ್ರತಿ ಕೆಜಿಗೆ 28 ರೂಪಾಯಿಗೆ ಕೊಡುತ್ತೇನೆ ಉತ್ತಮ ಕ್ವಾಲಿಟಿ", label: "ಕನ್ನಡ: 1500 ಕೆಜಿ @ ₹28/ಕೆಜಿ" },
      { text: "ಕುಂದಾಪುರದಿಂದ 2000 ಕೆಜಿ ಟೊಮೆಟೊ 29 ರೂಪಾಯಿ ಗ್ರೇಡ್ ಎ ಕೊಡುತ್ತೇನೆ", label: "ಕನ್ನಡ: 2000 ಕೆಜಿ @ ₹29/ಕೆಜಿ" }
    ],
    'hi-IN': [
      { text: "मैं 1200 किलो प्याज 28 रुपये प्रति किलो ग्रेड ए दे सकता हूँ", label: "हिंदी: 1200 किलो @ ₹28/किलो" },
      { text: "हमारे खेत से 1500 किलो ताजा माल भाव 27 रुपये में तैयार है", label: "हिंदी: 1500 किलो @ ₹27/किलो" }
    ],
    'te-IN': [
      { text: "నేను 1500 కిలోల ఉల్లిపాయలను కిలోకు 28 రూపాయల చొప్పున గ్రేడ్ ఏ సరఫరా చేయగలను", label: "తెలుగు: 1500 కిలోలు @ ₹28/కిలో" },
      { text: "మా తోట నుండి 2000 కిలోల టమోటాలు కిలో 29 రూపాయలు సిద్ధంగా ఉన్నాయి", label: "తెలుగు: 2000 కిలోలు @ ₹29/కిలో" }
    ],
    'ta-IN': [
      { text: "நான் 1500 கிலோ வெங்காயத்தை கிலோ 28 ரூபாய்க்கு தரம் ஏ வழங்க முடியும்", label: "தமிழ்: 1500 கிலோ @ ₹28/கிலோ" },
      { text: "எங்கள் பண்ணையிலிருந்து 2000 கிலோ தக்காளி கிலோ 29 ரூபாய் தயார்", label: "தமிழ்: 2000 கிலோ @ ₹29/கிலோ" }
    ],
    'ml-IN': [
      { text: "എനിക്ക് 1500 കിലോ ഉള്ളി കിലോയ്ക്ക് 28 രൂപ നിരക്കിൽ ഗ്രേഡ് എ നൽകാൻ കഴിയും", label: "മലയാളം: 1500 കിലോ @ ₹28/കിലോ" },
      { text: "ഞങ്ങളുടെ തോട്ടത്തിൽ നിന്ന് 2000 കിലോ തക്കാളി കിലോയ്ക്ക് 29 രൂപ", label: "മലയാളം: 2000 കിലോ @ ₹29/കിലോ" }
    ],
    'mr-IN': [
      { text: "मी 1500 किलो कांदा 28 रुपये प्रति किलो दराने ग्रेड ए देऊ शकतो", label: "मराठी: 1500 किलो @ ₹28/किलो" },
      { text: "आमच्या शेतातून 2000 किलो टोमॅटो भाव 29 रुपये प्रति किलो तयार आहे", label: "मराठी: 2000 किलो @ ₹29/किलो" }
    ],
    'gu-IN': [
      { text: "હું 1500 કિલો ડુંગળી 28 રૂપિયા પ્રતિ કિલો ભાવે ગ્રેડ એ આપી શકું છું", label: "ગુજરાતી: 1500 કિલો @ ₹28/કિલો" },
      { text: "અમારા ખેતરમાંથી 2000 કિલો ટામેટા 29 રૂપિયા પ્રતિ કિલો તૈયાર છે", label: "ગુજરાતી: 2000 કિલો @ ₹29/કિલો" }
    ],
    'bn-IN': [
      { text: "আমি 1500 কেজি পেঁয়াজ প্রতি কেজি 28 টাকা দরে গ্রেড এ দিতে পারি", label: "বাংলা: 1500 কেজি @ ₹28/কেজি" },
      { text: "আমাদের খামার থেকে 2000 কেজি টমেটো প্রতি কেজি 29 টাকা", label: "বাংলা: 2000 কেজি @ ₹29/কেজি" }
    ],
    'pa-IN': [
      { text: "ਮੈਂ 1500 ਕਿਲੋ ਪਿਆਜ਼ 28 ਰੁਪਏ ਪ੍ਰਤੀ ਕਿਲੋ ਦੇ ਹਿਸਾਬ ਨਾਲ ਗ੍ਰੇਡ ਏ ਦੇ ਸਕਦਾ ਹਾਂ", label: "ਪੰਜਾਬੀ: 1500 ਕਿਲੋ @ ₹28/ਕਿਲੋ" },
      { text: "ਸਾਡੇ ਖੇਤ ਤੋਂ 2000 ਕਿਲੋ ਟਮਾਟਰ 29 ਰੁਪਏ ਪ੍ਰਤੀ ਕਿਲੋ ਤਿਆਰ ਹੈ", label: "ਪੰਜਾਬੀ: 2000 ਕਿਲੋ @ ₹29/ਕਿਲੋ" }
    ],
    'or-IN': [
      { text: "ମୁଁ 1500 କିଲୋ ପିଆଜ କିଲୋ ପ୍ରତି 28 ଟଙ୍କାରେ ଗ୍ରେଡ୍ ଏ ଯୋଗାଇ ପାରିବି", label: "ଓଡ଼ିଆ: 1500 କିଲୋ @ ₹28/କିଲୋ" }
    ],
    'as-IN': [
      { text: "মই 1500 কেজি পিয়াঁজ প্ৰতি কেজি 28 টকাত গ্ৰেড এ যোগান ধৰিব পাৰোঁ", label: "অসমীয়া: 1500 কেজি @ ₹28/কেজি" }
    ],
    'ur-IN': [
      { text: "میں 1500 کلو پیاز 28 روپے فی کلو گریڈ اے فراہم کر سکتا ہوں", label: "اردو: 1500 کلو @ ₹28/کلو" }
    ],
    'sa-IN': [
      { text: "अहं 1500 किलो पलाण्डुं प्रति किलो 28 रूप्यकैः उत्तम श्रेण्या दातुं शक्नोमि", label: "संस्कृतम्: 1500 किलो @ ₹28/किलो" }
    ],
    'kok-IN': [
      { text: "हांव 1500 किलो कांदो 28 रुपया प्रति किलो दराने बरो दर्जो दिवंक शकतां", label: "कोंकणी: 1500 किलो @ ₹28/किलो" }
    ],
    'mai-IN': [
      { text: "हम 1500 किलो प्याज 28 रुपया प्रति किलो उत्तम ग्रेड द सकैत छी", label: "मैथिली: 1500 किलो @ ₹28/किलो" }
    ],
    'bho-IN': [
      { text: "हम 1500 किलो पियाज 28 रुपिया प्रति किलो बढ़िया ग्रेड दे सकत बानी", label: "भोजपुरी: 1500 किलो @ ₹28/किलो" }
    ],
    'ne-IN': [
      { text: "म 1500 केजी प्याज प्रति केजी 28 रुपैयाँमा ग्रेड ए उपलब्ध गराउन सक्छु", label: "नेपाली: 1500 केजी @ ₹28/केजी" }
    ],
    'en-IN': [
      { text: "I can supply 1500 kg fresh onion at 28 rupees per kg Grade A", label: "English: 1500 kg @ ₹28/kg" },
      { text: "Supplying 2000 kg harvest at 29 rupees per kg from Kundapura", label: "English: 2000 kg @ ₹29/kg" }
    ]
  };

  useEffect(() => {
    // Check Web Speech API browser availability
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = false;
      recog.lang = selectedLang;

      recog.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        setTranscript(spoken);
        parseVoiceContent(spoken);
        setIsRecording(false);
      };

      recog.onerror = (e) => {
        console.warn('Speech recognition notice:', e.error);
        setIsRecording(false);
        toast.info('Voice input finished or microphone not accessible; you can also tap sample voice phrases below.');
      };

      recog.onend = () => {
        setIsRecording(false);
      };

      setRecognition(recog);
    }
  }, [selectedLang]);

  const currentLangObj = indianLanguages.find(l => l.code === selectedLang) || indianLanguages[0];

  const toggleRecording = () => {
    if (isRecording) {
      if (recognition) recognition.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      setDetectedSummary(null);
      if (recognition) {
        try {
          recognition.lang = selectedLang;
          recognition.start();
          setIsRecording(true);
          toast.info(`Listening in ${currentLangObj.name}... Speak your quantity and price.`);
        } catch (err) {
          setIsRecording(false);
        }
      } else {
        toast.info('Direct browser microphone unavailable in this preview container. Click any sample vernacular phrase below to test instant AI parsing!');
      }
    }
  };

  const parseVoiceContent = (text) => {
    const lower = text.toLowerCase();
    let qty = 1500;
    let price = defaultTargetPrice;
    let grade = 'Grade A';

    // Regex number parsing for kg / quintal across Indian languages
    const qtyMatch = lower.match(/(\d+[\.,]?\d*)\s*(?:kg|kgs|kilo|kilos|quintal|quintals|ton|tons|टन|ಕೆಜಿ|ಕಿಲೋ|ಕಿಲೋಗ್ರಾಂ|ಕ್ವಿಂಟಾಲ್|किलो|किलोग्राम|क्विंटल|కిలో|కిలోలు|கிலோ|கிலோகிராம்|കിലോ|কেজি|ਕਿਲੋ|କିଲୋ|کلو)/i);
    if (qtyMatch) {
      qty = parseFloat(qtyMatch[1].replace(',', ''));
    } else {
      const numbers = lower.match(/\b\d{2,5}\b/);
      if (numbers) qty = parseFloat(numbers[0]);
    }

    // Regex number parsing for price / rate / rs / currency across Indian languages
    const priceMatch = lower.match(/(?:rs|inr|₹|ರೂ|ರೂಪಾಯಿ|रुपये|रुपया|रुपिया|રૂપિયા|ரூபாய்|രൂപ|টাকা|ਟਕੇ|ਰੁਪਏ|ଟଙ୍କା|روپیہ|روپے|rate|भाव|दर|દર|దర|விலை|निरക്ക്)\.?\s*(\d+[\.,]?\d*)/i) ||
                       lower.match(/(\d+[\.,]?\d*)\s*(?:rs|rupees|per kg|\/kg|ರೂಪಾಯಿ|रुपये|रुपया|రూపాయలు|ரூபாய்|രൂപ|টাকা|ਰੁਪਏ|ଟଙ୍କା|روپے)/i);
    if (priceMatch) {
      price = parseFloat(priceMatch[1].replace(',', ''));
    } else {
      const allNums = lower.match(/\b\d+(?:\.\d+)?\b/g);
      if (allNums && allNums.length >= 2 && parseFloat(allNums[1]) < 200) {
        price = parseFloat(allNums[1]);
      }
    }

    // Quality grade detection across Indian languages
    if (
      lower.includes('grade a+') || lower.includes('a+') || lower.includes('premium') || 
      lower.includes('ಉತ್ತಮ') || lower.includes('ಅತ್ಯುತ್ತಮ') || lower.includes('बढ़िया') || 
      lower.includes('उत्तम') || lower.includes('ए प्लस') || lower.includes('మొదటి రకం') || 
      lower.includes('முதல் தரம்') || lower.includes('ഒന്നാം തരം') || lower.includes('প্রথম') ||
      lower.includes('ਵਧੀਆ')
    ) {
      grade = 'Grade A+';
    } else if (
      lower.includes('grade b') || lower.includes('medium') || lower.includes('సాధారణ') ||
      lower.includes('ಎರಡನೇ') || lower.includes('बी ग्रेड') || lower.includes('मध्यम') ||
      lower.includes('இரண்டாம்') || lower.includes('രണ്ടാം')
    ) {
      grade = 'Grade B';
    }

    const summary = {
      quantity: qty,
      bid_price: price,
      quality_grade: grade,
      spoken_text: text
    };

    setDetectedSummary(summary);
    if (onParsedBid) {
      onParsedBid(summary);
    }
    toast.success(`AI parsed voice note: ${qty} kg @ ₹${price}/kg (${grade})! Fields auto-filled.`);
  };

  const handleSelectSample = (phrase) => {
    setTranscript(phrase.text);
    parseVoiceContent(phrase.text);
  };

  const currentPhrases = sampleVoicePhrases[selectedLang] || [
    { text: `1500 kg 28 rs per kg Grade A supply ready`, label: `${currentLangObj.name.split(' ')[0]}: 1500 kg @ ₹28/kg` }
  ];

  return (
    <div className="p-3.5 bg-gradient-to-r from-emerald-900/90 via-emerald-800/90 to-amber-900/90 rounded-2xl border border-emerald-600/50 text-white space-y-3 shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold flex items-center gap-1.5 text-white">
              <span>Vernacular Voice Bid Assistant</span>
              <span className="text-[9px] bg-amber-400 text-slate-950 font-mono px-1 rounded uppercase font-bold">AI Voice</span>
            </h4>
            <p className="text-[10px] text-emerald-200">
              Speak in any of 24 Indian languages without typing
            </p>
          </div>
        </div>

        {/* Language selector with all Indian languages */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <Globe className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
          <select
            data-testid="voice-language-select"
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="bg-emerald-950 text-emerald-100 text-[11px] font-bold px-2 py-1 rounded-lg border border-emerald-700 focus:outline-none max-w-[190px] cursor-pointer"
          >
            {indianLanguages.map(lang => (
              <option key={lang.code} value={lang.code} className="bg-slate-900 text-white py-1">
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Record Trigger Button & Status */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid="toggle-voice-record-btn"
          onClick={toggleRecording}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow ${
            isRecording 
              ? 'bg-red-600 text-white animate-pulse' 
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
          }`}
        >
          {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          <span>{isRecording ? `Listening in ${currentLangObj.name.split(' ')[0]}... Tap to Stop` : `Tap to Record Voice Bid (${currentLangObj.name.split(' ')[0]})`}</span>
        </button>
      </div>

      {/* Spoken Transcript Preview */}
      {transcript && (
        <div className="p-2 bg-emerald-950/80 rounded-xl border border-emerald-700/60 text-[11px] space-y-1">
          <div className="text-[9px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Spoken Voice Note ({currentLangObj.name.split(' ')[0]}):</span>
          </div>
          <p className="text-emerald-100 italic">"{transcript}"</p>
        </div>
      )}

      {/* 1-Click Tap Sample Vernacular Notes for Instant Demo */}
      <div className="space-y-1 pt-1">
        <span className="text-[9px] uppercase font-bold text-amber-300 block">
          ⚡ 1-Click Vernacular Voice Samples ({currentLangObj.name.split(' ')[0]}):
        </span>
        <div className="flex flex-wrap gap-1.5">
          {currentPhrases.map((phrase, idx) => (
            <button
              key={idx}
              type="button"
              data-testid={`voice-sample-btn-${idx}`}
              onClick={() => handleSelectSample(phrase)}
              className="text-[10px] font-bold bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 px-2.5 py-1 rounded-lg transition text-left flex items-center gap-1"
            >
              <Volume2 className="w-3 h-3 text-amber-400 flex-shrink-0" />
              <span>{phrase.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
