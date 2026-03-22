class SoundManager {
    constructor(scene) {
        this.scene = scene;
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.isEnabled = true;
    }

    async resume() {
        if (this.audioCtx.state === 'suspended') {
            await this.audioCtx.resume();
        }
    }


    // Simple beep sound using oscillator (Placeholder)
    playBeep(frequency = 440, duration = 0.1, type = 'sine') {
        if (!this.isEnabled) return;
        
        const oscillator = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);
        
        gainNode.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);

        oscillator.start();
        oscillator.stop(this.audioCtx.currentTime + duration);
    }

    play(key) {
        switch(key) {
            case 'jump': this.playBeep(600, 0.1, 'square'); break;
            case 'collect': this.playBeep(800, 0.05, 'sine'); break;
            case 'hit': this.playBeep(200, 0.3, 'sawtooth'); break;
            case 'correct': this.playBeep(1000, 0.2, 'sine'); break;
            case 'wrong': this.playBeep(150, 0.4, 'triangle'); break;
            default: break;
        }
    }

    toggle() {
        this.isEnabled = !this.isEnabled;
    }
}
