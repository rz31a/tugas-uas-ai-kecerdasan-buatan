// ============================================
// FULL TEXT-TO-SPEECH MODULE (PERBAIKAN)
// ============================================

class TextToSpeech {
    constructor() {
        this.synth = window.speechSynthesis;
        this.isSpeaking = false;
        this.currentUtterance = null;
        this.voices = [];
        this.loadVoices();
        
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = () => this.loadVoices();
        }
    }

    /**
     * FUNGSI KRUSIAL: Membersihkan teks agar ramah TTS Indonesia
     * Menangani kata ulang (konsep-konsep) dan simbol matematika
     */
    sanitizeText(text) {
        if (!text) return "";
        
        let cleaned = text.toString();

        // 1. Perbaikan Kata Ulang: Mengubah "konsep-konsep" menjadi "konsep konsep"
        // Regex ini mencari tanda hubung yang diapit oleh huruf (bukan angka)
        cleaned = cleaned.replace(/([a-zA-Z])(-)([a-zA-Z])/g, "$1 $3");

        // 2. Perbaikan Simbol Matematika
        cleaned = cleaned.replace(/\+/g, " tambah ")
                         .replace(/\*/g, " kali ")
                         .replace(/x/g, " kali ")
                         .replace(/\//g, " bagi ")
                         .replace(/:/g, " bagi ")
                         .replace(/=/g, " sama dengan ")
                         .replace(/\^/g, " pangkat ");

        // 3. Menangani tanda minus (-) hanya jika itu operasi matematika
        // Jika diapit angka (5-3) atau didahului spasi ( - )
        cleaned = cleaned.replace(/(\d)-(\d)/g, "$1 kurang $2");
        cleaned = cleaned.replace(/\s-\s/g, " kurang ");

        // 4. Menghapus tag HTML jika ada
        cleaned = cleaned.replace(/<[^>]*>/g, ' ');

        // 5. Normalisasi spasi
        return cleaned.replace(/\s+/g, ' ').trim();
    }

    loadVoices() {
        this.voices = this.synth.getVoices();
        this.indonesianVoice = this.voices.find(voice => 
            voice.lang === 'id-ID' || voice.lang.startsWith('id')
        );
        
        if (!this.indonesianVoice) {
            this.indonesianVoice = this.voices.find(voice => 
                voice.lang === 'en-US' || voice.lang.startsWith('en')
            );
        }
    }

    speak(text, options = {}) {
        this.stop();
        
        if (!text || !this.synth) return;

        // Proses pembersihan sebelum dibaca
        const cleanText = this.sanitizeText(text);
        console.log("TTS Reading:", cleanText); // Untuk debug di console
        
        this.currentUtterance = new SpeechSynthesisUtterance(cleanText);
        
        if (this.indonesianVoice) {
            this.currentUtterance.voice = this.indonesianVoice;
        }

        this.currentUtterance.rate = options.rate || 0.85; 
        this.currentUtterance.pitch = options.pitch || 1.0;
        this.currentUtterance.lang = options.lang || 'id-ID';

        this.currentUtterance.onstart = () => {
            this.isSpeaking = true;
            if (options.onStart) options.onStart();
        };

        this.currentUtterance.onend = () => {
            this.isSpeaking = false;
            if (options.onEnd) options.onEnd();
        };

        this.synth.speak(this.currentUtterance);
    }

    stop() {
        if (this.synth.speaking || this.synth.pending) {
            this.synth.cancel();
            this.isSpeaking = false;
        }
    }

    toggle(text, button) {
        if (this.isSpeaking) {
            this.stop();
            if (button) {
                button.innerHTML = '🔊 Dengarkan';
                button.classList.remove('speaking');
            }
        } else {
            this.speak(text, {
                onStart: () => {
                    if (button) {
                        button.innerHTML = '⏸️ Berhenti';
                        button.classList.add('speaking');
                    }
                },
                onEnd: () => {
                    if (button) {
                        button.innerHTML = '🔊 Dengarkan';
                        button.classList.remove('speaking');
                    }
                }
            });
        }
    }
}

const tts = new TextToSpeech();
window.tts = tts; // Global access