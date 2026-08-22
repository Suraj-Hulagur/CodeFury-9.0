/**
 * Speech Service
 * Modular Web Speech API wrapper with strict regional voice checking
 * (Kannada, Hindi, English), reliable voice loading, safe sequential chunking
 * for long OCR documents, and pause/resume/stop queue management.
 */

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', matchPrefix: 'en', defaultTag: 'en-US', requiresStrictVoice: false },
  { code: 'hi', label: 'Hindi (हिंदी)', matchPrefix: 'hi', defaultTag: 'hi-IN', requiresStrictVoice: true },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)', matchPrefix: 'kn', defaultTag: 'kn-IN', requiresStrictVoice: true }
];

class SpeechService {
  constructor() {
    this.currentUtterance = null;
    this.isPausedState = false;
    this.isSpeakingState = false;
    this.queue = [];
    this.currentChunkIndex = 0;
    this.activeOptions = null;
  }

  /**
   * Check if browser supports Web Speech API SpeechSynthesis
   */
  isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  /**
   * Get list of currently available voices from the browser
   */
  getVoices() {
    if (!this.isSupported()) return [];
    return window.speechSynthesis.getVoices() || [];
  }

  /**
   * Subscribes to voiceschanged event and returns an unsubscribe function
   */
  onVoicesChanged(callback) {
    if (!this.isSupported()) return () => {};

    const handler = () => {
      const voices = this.getVoices();
      callback(voices);
    };

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.addEventListener('voiceschanged', handler);
    }

    // Call once immediately in case voices are already loaded
    const initialVoices = this.getVoices();
    if (initialVoices.length > 0) {
      callback(initialVoices);
    }

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handler);
    };
  }

  /**
   * Filter voices matching a specific language code (case-insensitive)
   */
  getVoicesForLanguage(voices, langCode) {
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
    const prefix = langObj ? langObj.matchPrefix.toLowerCase() : (langCode || 'en').toLowerCase();

    return (voices || []).filter((voice) => {
      const vLang = (voice.lang || '').toLowerCase().replace(/_/g, '-');
      const vName = (voice.name || '').toLowerCase();
      return (
        vLang === prefix ||
        vLang.startsWith(prefix + '-') ||
        vLang.startsWith(prefix + '_') ||
        (langCode === 'kn' && (vLang.includes('kn-in') || vLang.includes('kn') || vLang.includes('kan') || vName.includes('kannada'))) ||
        (langCode === 'hi' && (vLang.includes('hi-in') || vLang.includes('hi') || vLang.includes('hin') || vName.includes('hindi'))) ||
        (langCode === 'en' && (vLang.startsWith('en') || vLang.includes('en-')))
      );
    });
  }

  /**
   * Checks if an installed browser voice exists for a specific language
   */
  hasVoiceForLanguage(voices, langCode) {
    const matching = this.getVoicesForLanguage(voices, langCode);
    return matching.length > 0;
  }

  /**
   * Select best voice for the chosen language.
   * For English, prefers: en-IN -> en-US -> en-GB -> any en-* voice.
   * If requiresStrictVoice is true and no native voice is installed, returns null.
   */
  getBestVoice(voices, langCode) {
    const available = voices && voices.length > 0 ? voices : this.getVoices();
    if (!available || available.length === 0) return null;

    if (langCode === 'en' || !langCode) {
      const enIn = available.find((v) => (v.lang || '').toLowerCase().replace(/_/g, '-').startsWith('en-in'));
      if (enIn) return enIn;
      const enUs = available.find((v) => (v.lang || '').toLowerCase().replace(/_/g, '-').startsWith('en-us'));
      if (enUs) return enUs;
      const enGb = available.find((v) => (v.lang || '').toLowerCase().replace(/_/g, '-').startsWith('en-gb'));
      if (enGb) return enGb;
      const anyEn = available.find((v) => (v.lang || '').toLowerCase().startsWith('en'));
      if (anyEn) return anyEn;
      const defaultVoice = available.find((v) => v.default);
      if (defaultVoice) return defaultVoice;
      return available[0];
    }

    const matchingVoices = this.getVoicesForLanguage(available, langCode);
    if (matchingVoices.length > 0) {
      return matchingVoices.find((v) => v.default) || matchingVoices[0];
    }

    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
    if (langObj && langObj.requiresStrictVoice) {
      // Do not return an English voice pretending to be Kannada or Hindi!
      return null;
    }

    const defaultVoice = available.find((v) => v.default);
    if (defaultVoice) return defaultVoice;

    return available[0];
  }

  /**
   * Splits text into manageable chunks (~150-200 words) at sentence/paragraph boundaries.
   * Prevents cutting words in half and avoids Chrome long-text SpeechSynthesis freezing.
   */
  splitIntoChunks(text, targetWords = 200) {
    if (!text || typeof text !== 'string') return [];
    const trimmed = text.trim();
    if (!trimmed) return [];

    const totalWords = trimmed.split(/\s+/).filter(Boolean).length;
    if (totalWords <= targetWords) {
      return [trimmed];
    }

    const paragraphs = trimmed.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    const chunks = [];
    let currentChunkWords = [];

    for (const paragraph of paragraphs) {
      const sentences = paragraph.match(/[^.!?।]+(?:[.!?।]+|$)/g) || [paragraph];

      for (let sentence of sentences) {
        sentence = sentence.trim();
        if (!sentence) continue;

        const sentenceWords = sentence.split(/\s+/).filter(Boolean);

        if (sentenceWords.length > targetWords) {
          if (currentChunkWords.length > 0) {
            chunks.push(currentChunkWords.join(' '));
            currentChunkWords = [];
          }
          for (let i = 0; i < sentenceWords.length; i += targetWords) {
            const wordGroup = sentenceWords.slice(i, i + targetWords);
            chunks.push(wordGroup.join(' '));
          }
          continue;
        }

        if (currentChunkWords.length + sentenceWords.length > targetWords) {
          if (currentChunkWords.length > 0) {
            chunks.push(currentChunkWords.join(' '));
            currentChunkWords = [];
          }
        }

        currentChunkWords.push(...sentenceWords);
      }
    }

    if (currentChunkWords.length > 0) {
      chunks.push(currentChunkWords.join(' '));
    }

    return chunks.length > 0 ? chunks : [trimmed];
  }

  /**
   * Speaks the provided text with given configurations, using sequential chunking for long text.
   */
  speak(text, options = {}) {
    if (!this.isSupported()) {
      if (options.onError) {
        options.onError(new Error('Web Speech API is not supported in this browser.'));
      }
      return;
    }

    if (typeof text !== 'string' || !text.trim()) {
      if (options.onError) {
        options.onError(new Error('Please enter or extract some text to read aloud.'));
      }
      return;
    }

    const trimmedText = text.trim();
    const langCode = options.lang || 'en';
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);

    // Strict validation for Kannada and Hindi:
    // Do NOT silently read Kannada / Hindi text using an English voice!
    if (langObj && langObj.requiresStrictVoice) {
      const availableVoices = this.getVoices();
      const hasVoice = this.hasVoiceForLanguage(availableVoices, langCode);
      if (!hasVoice && !options.voice) {
        const errorMsg = `No ${langObj.label.split(' ')[0]} text-to-speech voice is installed in this browser.`;
        if (options.onError) {
          options.onError(new Error(errorMsg));
        }
        return;
      }
    }

    // Stop any ongoing speech and prepare sequential chunk queue
    this.stop();

    const chunks = this.splitIntoChunks(trimmedText, 200);
    this.queue = chunks;
    this.currentChunkIndex = 0;
    this.activeOptions = options;
    this.isSpeakingState = true;
    this.isPausedState = false;

    // Small delay if speech was previously active to allow browser to clear queue
    setTimeout(() => {
      if (this.isSpeakingState) {
        this.speakChunk(0);
      }
    }, 20);
  }

  /**
   * Speaks a specific chunk by index and advances sequentially on completion.
   */
  speakChunk(index) {
    if (!this.isSpeakingState || index >= this.queue.length) {
      this.isSpeakingState = false;
      this.isPausedState = false;
      this.currentUtterance = null;
      this.queue = [];
      this.currentChunkIndex = 0;
      if (this.activeOptions?.onEnd) {
        this.activeOptions.onEnd();
      }
      return;
    }

    this.currentChunkIndex = index;
    const chunkText = this.queue[index];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    this.currentUtterance = utterance; // Retain reference to prevent garbage collection drop

    const langCode = this.activeOptions?.lang || 'en';
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);

    // Resolve active voice from live browser voices
    const liveVoices = this.getVoices();
    let assignedVoice = null;
    if (this.activeOptions?.voice && this.activeOptions.voice.voiceURI) {
      assignedVoice = liveVoices.find((v) => v.voiceURI === this.activeOptions.voice.voiceURI) || this.activeOptions.voice;
    } else if (langCode) {
      assignedVoice = this.getBestVoice(liveVoices, langCode);
    }

    if (assignedVoice) {
      utterance.voice = assignedVoice;
      utterance.lang = assignedVoice.lang || langObj?.defaultTag || 'en-US';
    } else {
      utterance.lang = langObj?.defaultTag || (langCode === 'hi' ? 'hi-IN' : langCode === 'kn' ? 'kn-IN' : 'en-US');
    }

    utterance.rate = Math.max(0.5, Math.min(2.0, Number(this.activeOptions?.rate) || 1.0));
    utterance.pitch = Math.max(0.5, Math.min(1.5, Number(this.activeOptions?.pitch) || 1.0));
    utterance.volume = Math.max(0.0, Math.min(1.0, Number(this.activeOptions?.volume) || 1.0));

    utterance.onstart = () => {
      this.isPausedState = false;
      if (index === 0 && this.activeOptions?.onStart) {
        this.activeOptions.onStart();
      }
    };

    utterance.onend = () => {
      if (!this.isSpeakingState) return;
      // Advance to next chunk sequentially
      this.speakChunk(index + 1);
    };

    utterance.onpause = () => {
      this.isPausedState = true;
      if (this.activeOptions?.onPause) this.activeOptions.onPause();
    };

    utterance.onresume = () => {
      this.isPausedState = false;
      if (this.activeOptions?.onResume) this.activeOptions.onResume();
    };

    utterance.onerror = (event) => {
      console.error('TTS error:', event.error);
      if (event.error === 'canceled' || event.error === 'interrupted') {
        return;
      }
      this.isSpeakingState = false;
      this.isPausedState = false;
      this.currentUtterance = null;
      this.queue = [];
      if (this.activeOptions?.onError) {
        this.activeOptions.onError(new Error(event.error || 'An error occurred during speech playback.'));
      }
    };

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('SpeechSynthesis.speak exception:', err);
      if (this.activeOptions?.onError) {
        this.activeOptions.onError(err);
      }
    }
  }

  /**
   * Pause current speech
   */
  pause(onPauseCallback) {
    if (!this.isSupported()) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      this.isPausedState = true;
      if (onPauseCallback) onPauseCallback();
    }
  }

  /**
   * Resume paused speech
   */
  resume(onResumeCallback) {
    if (!this.isSupported()) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      this.isPausedState = false;
      if (onResumeCallback) onResumeCallback();
    }
  }

  /**
   * Stop/cancel current speech and clear remaining chunks from queue
   */
  stop(onStopCallback) {
    if (!this.isSupported()) return;
    this.isSpeakingState = false;
    this.isPausedState = false;
    this.queue = [];
    this.currentChunkIndex = 0;
    this.currentUtterance = null;
    window.speechSynthesis.cancel();
    if (onStopCallback) onStopCallback();
  }

  /**
   * Check if speech is currently active
   */
  isSpeaking() {
    if (!this.isSupported()) return false;
    return this.isSpeakingState || window.speechSynthesis.speaking;
  }

  /**
   * Check if speech is paused
   */
  isPaused() {
    if (!this.isSupported()) return false;
    return window.speechSynthesis.paused || this.isPausedState;
  }
}

export const speechService = new SpeechService();
export default speechService;
