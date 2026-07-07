// 스테이지 사이 학습 미니게임 — 내용은 매번 랜덤, 틀려도 계속 재도전 가능
import { GAME_W, GAME_H, FONT, STAGES, COLORS, WORDS } from '../config.js';
import { banner, confetti } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { voice } from '../core/voice.js';

const shuffle = arr => Phaser.Utils.Array.Shuffle(arr.slice());

export default class MiniGameScene extends Phaser.Scene {
    constructor() { super('Mini'); }

    init(data) {
        this.stageId = data.stage;
        this.score = data.score;
        this.stats = data.stats;
        this.cfg = STAGES[this.stageId];
        this.solved = false;
    }

    create() {
        this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xF3EAFB);
        this.add.rectangle(GAME_W / 2, 120, GAME_W, 240, 0xE5D4F5);
        this.taskTxt = this.add.text(GAME_W / 2, 120, '', {
            fontFamily: FONT, fontSize: '52px', color: '#5D4037',
            align: 'center', wordWrap: { width: 640 }
        }).setOrigin(0.5);

        const type = this.cfg.miniGame;
        if (type === 'color') this.gameColor();
        else if (type === 'count') this.gameCount();
        else this.gameHangul();

        this.cameras.main.fadeIn(300, 255, 255, 255);
    }

    setTask(text, spoken) {
        this.taskTxt.setText(text);
        voice.say(spoken || text);
    }

    succeed(spoken) {
        if (this.solved) return;
        this.solved = true;
        audio.play('fanfare');
        confetti(this);
        banner(this, '딩동댕! 🎉', '#43A047', 1200);
        voice.say(spoken || '딩동댕! 참 잘했어!');
        this.time.delayedCall(2000, () => {
            this.scene.start('Result', { stage: this.stageId, score: this.score + 100, stats: this.stats });
        });
    }

    failFeedback(spoken) {
        audio.play('wrong');
        this.cameras.main.shake(200, 0.005);
        if (spoken) voice.say(spoken);
    }

    // ----- 1. 같은 색깔 찾기 (4개 중 같은 색 2개) -----
    gameColor() {
        this.setTask('같은 색깔 사탕 두 개를 골라 봐!');
        const idxs = shuffle(COLORS.map((_, i) => i));
        const target = idxs[0];
        const cards = shuffle([target, target, idxs[1], idxs[2]]);
        this.selected = [];

        const pos = [[230, 560], [490, 560], [230, 850], [490, 850]];
        cards.forEach((colorIdx, i) => {
            const c = this.add.container(pos[i][0], pos[i][1]);
            const ring = this.add.circle(0, 0, 105, 0xffffff, 1).setStrokeStyle(7, 0xE0D5EE);
            const candy = this.add.image(0, 0, `candy_${colorIdx}`).setDisplaySize(160, 123);
            c.add([ring, candy]);
            c.setSize(210, 210).setInteractive({ useHandCursor: true });
            c.colorIdx = colorIdx;
            c.ring = ring;

            c.on('pointerdown', () => {
                if (this.solved || this.selected.includes(c)) return;
                audio.play('tap');
                ring.setStrokeStyle(9, 0xFFB300);
                this.tweens.add({ targets: c, scale: 1.1, duration: 120 });
                this.selected.push(c);
                if (this.selected.length === 2) this.checkColorPair();
            });
        });
    }

    checkColorPair() {
        const [a, b] = this.selected;
        if (a.colorIdx === b.colorIdx) {
            this.succeed(`맞았어! 둘 다 ${COLORS[a.colorIdx].name}이야!`);
        } else {
            this.failFeedback(`음~ ${COLORS[a.colorIdx].name}이랑 ${COLORS[b.colorIdx].name}은 서로 달라. 다시 골라 보자!`);
            this.time.delayedCall(700, () => {
                this.selected.forEach(c => {
                    c.ring.setStrokeStyle(7, 0xE0D5EE);
                    this.tweens.add({ targets: c, scale: 1, duration: 120 });
                });
                this.selected = [];
            });
        }
    }

    // ----- 2. 몇 개일까? -----
    gameCount() {
        const k = 2 + Math.floor(Math.random() * 5); // 2~6
        this.setTask('아이스크림이 몇 개 있을까?\n잘 세어 봐!', '아이스크림이 몇 개 있을까? 잘 세어 봐!');

        for (let i = 0; i < k; i++) {
            const x = GAME_W / 2 + ((i % 3) - 1) * 170;
            const y = 520 + Math.floor(i / 3) * 190;
            const t = this.add.text(x, y, '🍦', { fontSize: '110px' }).setOrigin(0.5).setScale(0);
            this.tweens.add({ targets: t, scale: 1, duration: 250, delay: i * 120, ease: 'Back.Out' });
        }

        const opts = new Set([k]);
        while (opts.size < 3) {
            const v = k + (Math.floor(Math.random() * 5) - 2);
            if (v >= 1 && v <= 9) opts.add(v);
        }
        shuffle([...opts]).forEach((v, i) => {
            const c = this.add.container(GAME_W / 2 + (i - 1) * 210, 1030);
            const circle = this.add.circle(0, 0, 82, 0xFF9E5E).setStrokeStyle(6, 0xffffff);
            const txt = this.add.text(0, 0, String(v), {
                fontFamily: FONT, fontSize: '72px', color: '#ffffff'
            }).setOrigin(0.5);
            c.add([circle, txt]);
            c.setSize(170, 170).setInteractive({ useHandCursor: true });
            c.on('pointerdown', () => {
                if (this.solved) return;
                audio.play('tap');
                if (v === k) this.succeed(`${k}개! 딩동댕!`);
                else {
                    this.failFeedback('다시 한 번 세어 볼까?');
                    this.tweens.add({ targets: c, x: c.x + 12, duration: 60, yoyo: true, repeat: 3 });
                }
            });
        });
    }

    // ----- 3. 글자 찾기 (빈칸 채우기) -----
    gameHangul() {
        const entry = shuffle(WORDS)[0];
        const syl = [...entry.word];
        const blank = Math.floor(Math.random() * syl.length);
        const answer = syl[blank];
        this.setTask('빈칸에 들어갈 글자를 찾아 봐!');

        this.add.text(GAME_W / 2, 460, entry.emoji, { fontSize: '150px' }).setOrigin(0.5);

        // 낱말 상자
        const bw = 120, gap = 18;
        const startX = GAME_W / 2 - ((syl.length * (bw + gap) - gap) / 2) + bw / 2;
        this.blankBox = null;
        syl.forEach((ch, i) => {
            const isBlank = i === blank;
            const g = this.add.graphics();
            g.fillStyle(isBlank ? 0xFFF3D6 : 0x8E6BBF, 1);
            g.fillRoundedRect(-bw / 2, -bw / 2, bw, bw, 20);
            if (isBlank) {
                g.lineStyle(6, 0xFFB300, 1);
                g.strokeRoundedRect(-bw / 2, -bw / 2, bw, bw, 20);
            }
            const txt = this.add.text(0, 0, isBlank ? '❓' : ch, {
                fontFamily: FONT, fontSize: '72px', color: isBlank ? '#B08A2E' : '#ffffff'
            }).setOrigin(0.5);
            const c = this.add.container(startX + i * (bw + gap), 680, [g, txt]);
            if (isBlank) {
                this.blankBox = { cont: c, txt };
                this.tweens.add({ targets: c, scale: { from: 1, to: 1.1 }, duration: 450, yoyo: true, repeat: -1 });
            }
        });

        // 보기 3개
        const distract = new Set();
        while (distract.size < 2) {
            const ch = shuffle([...shuffle(WORDS)[0].word])[0];
            if (ch !== answer && !syl.includes(ch)) distract.add(ch);
        }
        shuffle([answer, ...distract]).forEach((ch, i) => {
            const c = this.add.container(GAME_W / 2 + (i - 1) * 210, 1010);
            const circle = this.add.circle(0, 0, 82, 0x66BB6A).setStrokeStyle(6, 0xffffff);
            const txt = this.add.text(0, 0, ch, {
                fontFamily: FONT, fontSize: '66px', color: '#ffffff'
            }).setOrigin(0.5);
            c.add([circle, txt]);
            c.setSize(170, 170).setInteractive({ useHandCursor: true });
            c.on('pointerdown', () => {
                if (this.solved) return;
                audio.play('tap');
                if (ch === answer) {
                    this.tweens.killTweensOf(this.blankBox.cont);
                    this.blankBox.cont.setScale(1);
                    this.blankBox.txt.setText(ch).setColor('#B08A2E');
                    this.succeed(`${entry.word}! 완성했어!`);
                } else {
                    this.failFeedback(`그건 '${ch}'야. 다시 찾아 보자!`);
                    this.tweens.add({ targets: c, x: c.x + 12, duration: 60, yoyo: true, repeat: 3 });
                }
            });
        });
    }
}
