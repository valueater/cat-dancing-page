// 한국어 칭찬·안내 음성 (브라우저 내장 SpeechSynthesis)
import { audio } from './audio.js';

class Voice {
    constructor() {
        this.ko = null;
        this.ok = 'speechSynthesis' in window;
        if (this.ok) {
            const pick = () => {
                const vs = speechSynthesis.getVoices();
                this.ko = vs.find(v => v.lang && v.lang.startsWith('ko')) || null;
            };
            pick();
            speechSynthesis.onvoiceschanged = pick;
        }
    }

    say(text, { rate = 0.95, pitch = 1.2 } = {}) {
        if (!this.ok || !audio.enabled || !text) return;
        try {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = 'ko-KR';
            if (this.ko) u.voice = this.ko;
            u.rate = rate;
            u.pitch = pitch;
            u.volume = 0.9;
            speechSynthesis.speak(u);
        } catch (e) { /* 음성 미지원 기기 무시 */ }
    }

    praise() {
        const lines = ['참 잘했어!', '우와, 대단해!', '정말 멋져!', '최고야!', '짝짝짝, 잘했어!'];
        this.say(lines[Math.floor(Math.random() * lines.length)]);
    }
}

export const voice = new Voice();
