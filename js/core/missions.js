// 학습 미션 시스템 — 스테이지별 학습 규칙(색깔/숫자/한글)이 게임 진행을 결정한다.
// 각 미션은 gateItems()로 레인 아이템을 내고, handle()로 정답/오답과 음성 피드백을 돌려준다.
import { COLORS, WORDS } from '../config.js';

const rnd = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

const KO_COUNT = ['하나', '둘', '셋', '넷', '다섯', '여섯'];

class ColorMission {
    constructor() {
        this.completed = 0;
        this.lastIdx = -1;
        this.newTarget();
    }

    newTarget() {
        let i;
        do { i = Math.floor(Math.random() * COLORS.length); } while (i === this.lastIdx);
        this.lastIdx = i;
        this.target = i;
        this.need = 3;
        this.got = 0;
    }

    announceLine() { return `${COLORS[this.target].name} 사탕을 모아 보자!`; }

    hud() {
        return {
            swatchColor: COLORS[this.target].color,
            label: `${COLORS[this.target].name} ${this.got}/${this.need}`
        };
    }

    gateItems() {
        const others = shuffle(COLORS.map((_, i) => i).filter(i => i !== this.target)).slice(0, 2);
        return shuffle([this.target, ...others]).map(i => ({
            kind: 'candy', value: i, correct: i === this.target
        }));
    }

    handle(v) {
        if (v === this.target) {
            this.got++;
            const done = this.got >= this.need;
            if (done) this.completed++;
            return { correct: true, targetDone: done, voiceLine: done ? `${COLORS[v].name} 완성! 참 잘했어!` : COLORS[v].name + '!' };
        }
        return { correct: false, voiceLine: `음, 그건 ${COLORS[v].name}이야` };
    }
}

class NumberMission {
    constructor() {
        this.completed = 0;
        this.newTarget();
    }

    newTarget() {
        this.mode = this.completed % 2 === 0 ? 'count' : 'numeral';
        if (this.mode === 'count') {
            this.n = 2 + Math.floor(Math.random() * 3); // 2~4개 모으기
            this.got = 0;
        } else {
            this.n = 1 + Math.floor(Math.random() * 9); // 숫자 1~9 찾기
        }
    }

    announceLine() {
        return this.mode === 'count'
            ? `아이스크림을 ${this.n}개 모아 보자!`
            : `숫자 ${this.n}을 찾아라!`;
    }

    hud() {
        return this.mode === 'count'
            ? { icon: '🍦', label: `${this.got}/${this.n}` }
            : { label: `숫자 ${this.n} 찾기` };
    }

    gateItems() {
        if (this.mode === 'count') {
            // 아이스크림 1개 + 심심풀이 간식 1개 (오답 처벌 없음)
            return [
                { kind: 'emoji', emoji: '🍦', value: 'ice', correct: true },
                { kind: 'bonus', emoji: rnd(['🍬', '🍪']) }
            ];
        }
        const opts = new Set([this.n]);
        while (opts.size < 3) opts.add(1 + Math.floor(Math.random() * 9));
        return shuffle([...opts]).map(v => ({
            kind: 'bubble', label: String(v), value: v, correct: v === this.n
        }));
    }

    handle(v) {
        if (this.mode === 'count') {
            if (v !== 'ice') return { correct: false, neutral: true };
            this.got++;
            const done = this.got >= this.n;
            if (done) this.completed++;
            return {
                correct: true, targetDone: done,
                voiceLine: done ? `${KO_COUNT[this.got - 1]}! ${this.n}개 다 모았어!` : KO_COUNT[this.got - 1] + '!'
            };
        }
        if (v === this.n) {
            this.completed++;
            return { correct: true, targetDone: true, voiceLine: `숫자 ${this.n}! 딩동댕!` };
        }
        return { correct: false, voiceLine: `그건 숫자 ${v}야` };
    }
}

class HangulMission {
    constructor() {
        this.completed = 0;
        this.pool = shuffle(WORDS.slice());
        this.newTarget();
    }

    newTarget() {
        this.entry = this.pool[this.completed % this.pool.length];
        this.syllables = [...this.entry.word];
        this.idx = 0;
    }

    announceLine() { return `${this.entry.word}! 글자를 순서대로 모아 보자!`; }

    hud() {
        return {
            icon: this.entry.emoji,
            syllables: this.syllables.map((ch, i) => ({
                ch, state: i < this.idx ? 'done' : (i === this.idx ? 'next' : 'todo')
            }))
        };
    }

    gateItems() {
        const need = this.syllables[this.idx];
        const distract = new Set();
        while (distract.size < 2) {
            const ch = rnd([...rnd(WORDS).word]);
            if (ch !== need && !this.syllables.includes(ch)) distract.add(ch);
        }
        return shuffle([need, ...distract]).map(ch => ({
            kind: 'bubble', label: ch, value: ch, correct: ch === need
        }));
    }

    handle(v) {
        if (v === this.syllables[this.idx]) {
            this.idx++;
            const done = this.idx >= this.syllables.length;
            if (done) this.completed++;
            return {
                correct: true, targetDone: done,
                voiceLine: done ? `${this.entry.word} 완성! 정말 멋져!` : `${v}! 잘 찾았어!`
            };
        }
        return { correct: false, voiceLine: `그건 '${v}'야` };
    }
}

export function makeMission(kind) {
    return new { color: ColorMission, number: NumberMission, hangul: HangulMission }[kind]();
}
