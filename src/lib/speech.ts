// Expand window type for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export class SpeechService {
  private recognition: any = null;
  private onResult: (text: string) => void;
  private onEnd: () => void;

  constructor(onResult: (text: string) => void, onEnd: () => void) {
    this.onResult = onResult;
    this.onEnd = onEnd;

    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';

        this.recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          this.onResult(transcript);
        };

        this.recognition.onend = () => {
          this.onEnd();
        };

        this.recognition.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          this.onEnd();
        };
      } else {
        console.warn('Speech Recognition API is not supported in this browser.');
      }
    }
  }

  start() {
    if (this.recognition) {
      try {
        this.recognition.start();
      } catch (e) {
        console.error('Could not start recognition:', e);
        this.onEnd();
      }
    } else {
      this.onEnd();
    }
  }

  stop() {
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  static speak(text: string) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Stop any current speech
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Voices sometimes load asynchronously
    const voices = window.speechSynthesis.getVoices();
    // Try to find a good authoritative voice, e.g. UK English male often sounds "Jarvis-like"
    const jarvisVoice = voices.find(v => v.name.includes('Google UK English Male') || v.name.includes('Daniel') || v.lang === 'en-GB');
    
    if (jarvisVoice) {
      utterance.voice = jarvisVoice;
    }

    // Slightly adjust pitch and rate for a robotic/calm persona
    utterance.pitch = 0.9;
    utterance.rate = 1.05;

    window.speechSynthesis.speak(utterance);
  }
}
