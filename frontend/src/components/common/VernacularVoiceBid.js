import React, { useState, useEffect, useRef } from 'react';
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

export default function VernacularVoiceBid({ onParsedBid, onVoiceNote, onBusy, defaultTargetPrice = 30 }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [selectedLang, setSelectedLang] = useState('kn-IN'); // 'kn-IN', 'hi-IN', 'en-IN'
  const [detectedSummary, setDetectedSummary] = useState(null);
  const [audio, setAudio] = useState('');
  const [preparing, setPreparing] = useState(false);
  const session = useRef(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const current = session.current;
      if (current) {
        clearTimeout(current.timeout);
        current.speech?.abort();
        if (current.recorder?.state === 'recording') current.recorder.stop();
        current.stream?.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Sample quick vernacular voice samples for 1-click test simulation
  const sampleVoicePhrases = {
    'kn-IN': [
      { text: "ನಾನು 1500 ಕೆಜಿ ಈರುಳ್ಳಿ ಪ್ರತಿ ಕೆಜಿಗೆ 28 ರೂಪಾಯಿಗೆ ಕೊಡುತ್ತೇನೆ ಉತ್ತಮ ಕ್ವಾಲಿಟಿ", label: "ಕನ್ನಡ: 1500 ಕೆಜಿ @ ₹28/ಕೆಜಿ" },
      { text: "ಕುಂದಾಪುರದಿಂದ 2000 ಕೆಜಿ ಟೊಮೆಟೊ 29 ರೂಪಾಯಿ ಗ್ರೇಡ್ ಎ ಕೊಡುತ್ತೇನೆ", label: "ಕನ್ನಡ: 2000 ಕೆಜಿ @ ₹29/ಕೆಜಿ" }
    ],
    'hi-IN': [
      { text: "मैं 1200 किलो प्याज 28 रुपये प्रति किलो ग्रेड ए दे सकता हूँ", label: "हिंदी: 1200 किलो @ ₹28/किलो" },
      { text: "हमारे खेत से 1500 किलो ताजा माल भाव 27 रुपये में तैयार है", label: "हिंदी: 1500 किलो @ ₹27/किलो" }
    ],
    'en-IN': [
      { text: "I can supply 1500 kg fresh onion at 28 rupees per kg Grade A", label: "English: 1500 kg @ ₹28/kg" }
    ]
  };

  const toggleRecording = async () => {
    if (session.current?.recorder?.state === 'recording') {
      session.current.recorder.stop();
      return;
    }
    if (session.current) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      toast.error('Recording needs microphone access in a supported browser on HTTPS or localhost.');
      return;
    }
    const current = {};
    session.current = current;
    setPreparing(true);
    onBusy(true);
    const finish = () => {
      clearTimeout(current.timeout);
      current.stream?.getTracks().forEach(track => track.stop());
      session.current = null;
      if (mounted.current) { setPreparing(false); setIsRecording(false); onBusy(false); }
    };
    try {
      current.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { finish(); return; }
      const mimeType = ['audio/webm', 'audio/mp4', 'audio/ogg'].find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(current.stream, { ...(mimeType && { mimeType }), audioBitsPerSecond: 48000 });
      current.recorder = recorder;
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        current.speech?.stop();
        current.stream.getTracks().forEach(track => track.stop());
        if (!mounted.current) { finish(); return; }
        setIsRecording(false);
        setPreparing(true);
        const blob = new Blob(chunks, { type: recorder.mimeType.split(';')[0] });
        if (!blob.size || blob.size > 1000000) { toast.error('Please record a shorter voice note.'); finish(); return; }
        const reader = new FileReader();
        reader.onload = () => {
          if (mounted.current) { setAudio(reader.result); onVoiceNote(reader.result); }
          finish();
        };
        reader.onerror = () => { toast.error('Could not save this recording.'); finish(); };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      setPreparing(false);
      setIsRecording(true);
      setTranscript('');
      setDetectedSummary(null);
      current.timeout = setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 45000);
      const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (Speech) {
        try {
          const speech = new Speech();
          current.speech = speech;
          speech.lang = selectedLang;
          speech.onresult = e => {
            if (!mounted.current) return;
            const spoken = e.results[0][0].transcript;
            setTranscript(spoken);
            parseVoiceContent(spoken);
          };
          speech.onerror = () => {};
          speech.start();
        } catch { /* The audio note remains available without transcription. */ }
      }
    } catch (error) {
      finish();
      toast.error(error.name === 'NotAllowedError' ? 'Allow microphone access in your browser and try again.' : 'Could not open the microphone. Check your input device and try again.');
    }
  };

  const parseVoiceContent = (text) => {
    const lower = text.toLowerCase();
    let qty = null;
    let price = defaultTargetPrice;
    let grade = 'Grade A';

    // Regex number parsing for kg
    const qtyMatch = lower.match(/(\d+[\.,]?\d*)\s*(?:kg|kgs|kilo|kilos|ಕೆಜಿ|किलो)/i);
    if (qtyMatch) {
      qty = parseFloat(qtyMatch[1].replace(',', ''));
    } else {
      const numbers = lower.match(/\b\d{2,5}\b/);
      if (numbers) qty = parseFloat(numbers[0]);
    }

    // Regex number parsing for price / rate / rs / ರೂಪಾಯಿ / रुपये
    const priceMatch = lower.match(/(?:rs|₹|ರೂ|ರೂಪಾಯಿ|रुपये|rate|ભાવ)\.?\s*(\d+[\.,]?\d*)/i) ||
                       lower.match(/(\d+[\.,]?\d*)\s*(?:rs|rupees|per kg|\/kg|ರೂಪಾಯಿ|रुपये)/i);
    if (priceMatch) {
      price = parseFloat(priceMatch[1].replace(',', ''));
    } else {
      const allNums = lower.match(/\b\d+(?:\.\d+)?\b/g);
      if (allNums && allNums.length >= 2 && parseFloat(allNums[1]) < 200) {
        price = parseFloat(allNums[1]);
      }
    }

    if (lower.includes('grade a+') || lower.includes('a+') || lower.includes('premium') || lower.includes('ಉತ್ತಮ') || lower.includes('ए प्लस')) {
      grade = 'Grade A+';
    } else if (lower.includes('grade b') || lower.includes('medium') || lower.includes('ಎರಡನೇ') || lower.includes('बी ग्रेड')) {
      grade = 'Grade B';
    }

    if (!qty) { toast.info('Review your quantity and price before submitting.'); return; }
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

  return (
    <div className="p-3.5 bg-gradient-to-r from-emerald-900/90 via-emerald-800/90 to-amber-900/90 rounded-2xl border border-emerald-600/50 text-white space-y-3 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold flex items-center gap-1.5 text-white">
              <span>Vernacular Voice Bid Assistant</span>
              <span className="text-[9px] bg-amber-400 text-slate-950 font-mono px-1 rounded uppercase font-bold">AI Voice</span>
            </h4>
            <p className="text-[10px] text-emerald-200">Speak in Kannada, Hindi, or English without typing</p>
          </div>
        </div>

        {/* Language selector */}
        <select
          value={selectedLang}
          onChange={(e) => setSelectedLang(e.target.value)}
          className="bg-emerald-950 text-emerald-100 text-[10px] font-bold px-2 py-1 rounded-lg border border-emerald-700 focus:outline-none"
        >
          <option value="kn-IN">ಕನ್ನಡ (Kannada)</option>
          <option value="hi-IN">हिंदी (Hindi)</option>
          <option value="en-IN">English (India)</option>
        </select>
      </div>

      {/* Record Trigger Button & Status */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid="toggle-voice-record-btn"
          disabled={preparing}
          onClick={toggleRecording}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow ${
            isRecording 
              ? 'bg-red-600 text-white animate-pulse' 
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
          }`}
        >
          {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          <span>{isRecording ? 'Listening... Tap to Stop' : 'Tap to Record Voice Bid'}</span>
        </button>
      </div>

      {audio && <audio aria-label="Recorded voice bid preview" controls src={audio} />}
      {/* Spoken Transcript Preview */}
      {transcript && (
        <div className="p-2 bg-emerald-950/80 rounded-xl border border-emerald-700/60 text-[11px] space-y-1">
          <div className="text-[9px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Spoken Voice Note:</span>
          </div>
          <p className="text-emerald-100 italic">"{transcript}"</p>
        </div>
      )}

      {/* 1-Click Tap Sample Vernacular Notes for Instant Demo */}
      <div className="space-y-1 pt-1">
        <span className="text-[9px] uppercase font-bold text-amber-300 block">
          ⚡ 1-Click Vernacular Voice Samples:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(sampleVoicePhrases[selectedLang] || sampleVoicePhrases['kn-IN']).map((phrase, idx) => (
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
