// WebAudio 효과음 + 간단 BGM. 외부 파일 없이 동작.
class AudioBus {
    constructor() {
        this.ctx = null;
        this.enabled = localStorage.getItem('nakyung-mute') !== '1';
        this.bgmTimer = null;
        this.bgmStep = 0;
    }

    ensure() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return false;
            this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return true;
    }

    tone(freq, delay, dur, type = 'sine', vol = 0.14, slideTo = null) {
        if (!this.enabled || !this.ensure()) return;
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.05);
    }

    play(name, opt = {}) {
        switch (name) {
            case 'tap': this.tone(660, 0, 0.07, 'sine', 0.08); break;
            case 'collect': {
                // 연속 성공(streak)일수록 음이 올라감
                const scale = [523, 587, 659, 784, 880, 1047];
                const f = scale[Math.min(opt.streak || 0, scale.length - 1)];
                this.tone(f, 0, 0.09, 'sine', 0.14);
                this.tone(f * 1.5, 0.06, 0.12, 'sine', 0.1);
                break;
            }
            case 'wrong':
                this.tone(392, 0, 0.12, 'sine', 0.09);
                this.tone(330, 0.1, 0.18, 'sine', 0.08);
                break;
            case 'hit': this.tone(220, 0, 0.28, 'triangle', 0.14, 110); break;
            case 'target':
                this.tone(659, 0, 0.1, 'sine', 0.12);
                this.tone(784, 0.09, 0.1, 'sine', 0.12);
                this.tone(1047, 0.18, 0.22, 'sine', 0.13);
                break;
            case 'fanfare':
                [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, 0.22, 'sine', 0.14));
                this.tone(1319, 0.5, 0.4, 'sine', 0.12);
                break;
            case 'star': this.tone(1047, 0, 0.25, 'sine', 0.14, 1568); break;
        }
    }

    startBgm(notes) {
        this.stopBgm();
        if (!this.enabled) return;
        this.bgmStep = 0;
        this.bgmTimer = setInterval(() => {
            if (!this.enabled) return;
            const i = this.bgmStep++;
            if (i % 4 === 3) return; // 쉼표
            const f = notes[(i * 3 + (i % 2)) % notes.length];
            this.tone(f / 2, 0, 0.22, 'triangle', 0.035);
        }, 280);
    }

    stopBgm() {
        if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    }

    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem('nakyung-mute', this.enabled ? '0' : '1');
        if (!this.enabled) this.stopBgm();
        return this.enabled;
    }
}

export const audio = new AudioBus();
