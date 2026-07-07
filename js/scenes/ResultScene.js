import { GAME_W, GAME_H, FONT, STAGES } from '../config.js';
import { makeButton, confetti } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { voice } from '../core/voice.js';
import { recordResult } from '../core/save.js';

export default class ResultScene extends Phaser.Scene {
    constructor() { super('Result'); }

    init(data) {
        this.stageId = data.stage;
        this.score = data.score;
        this.stats = data.stats;
        const miss = (this.stats.wrong || 0) + (this.stats.hits || 0);
        this.stars = miss <= 1 ? 3 : (miss <= 4 ? 2 : 1);
    }

    create() {
        recordResult(this.stageId, this.stars, Object.keys(STAGES).length);

        this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xFFF3D6);
        this.add.rectangle(GAME_W / 2, 260, GAME_W, 520, 0xFFE3B8);

        this.add.text(GAME_W / 2, 190, '참 잘했어요!', {
            fontFamily: FONT, fontSize: '88px', color: '#E4572E',
            stroke: '#ffffff', strokeThickness: 12
        }).setOrigin(0.5);

        // 별 3개 연출
        for (let i = 0; i < 3; i++) {
            const filled = i < this.stars;
            const star = this.add.text(GAME_W / 2 + (i - 1) * 150, 360, filled ? '⭐' : '☆', {
                fontSize: '110px', color: '#C9B27E'
            }).setOrigin(0.5).setScale(0);
            this.tweens.add({
                targets: star, scale: 1, delay: 400 + i * 350, duration: 300, ease: 'Back.Out',
                onStart: () => { if (filled) audio.play('star'); }
            });
        }

        this.add.text(GAME_W / 2, 520, `점수 ${this.score}`, {
            fontFamily: FONT, fontSize: '60px', color: '#5D4037'
        }).setOrigin(0.5);

        const summary = `잘 모았어요 ${this.stats.correct}   최고 연속 ${this.stats.bestStreak}`;
        this.add.text(GAME_W / 2, 590, summary, {
            fontFamily: FONT, fontSize: '36px', color: '#8D6E63'
        }).setOrigin(0.5);

        // 나경이 점프 세리머니 (원형 뱃지)
        const char = this.add.container(GAME_W / 2, 830, [
            this.add.circle(0, 0, 128, 0xffffff, 1).setStrokeStyle(10, 0xFFCC80),
            this.add.image(0, 0, 'nakyung_badge').setDisplaySize(242, 242)
        ]);
        this.tweens.add({ targets: char, y: 795, duration: 420, yoyo: true, repeat: -1, ease: 'Quad.Out' });

        confetti(this, GAME_W / 2, 400, 70);
        voice.praise();

        // 버튼: 지도 / 한 번 더 / 다음
        const hasNext = STAGES[this.stageId + 1] !== undefined;
        const y = GAME_H - 150;
        makeButton(this, 140, y, 210, 110, 0x8D6E63, '지도', 44, () => this.scene.start('Map'));
        makeButton(this, 385, y, 240, 110, 0xFF9E5E, '한 번 더', 44,
            () => this.scene.start('Run', { stage: this.stageId }));
        if (hasNext) {
            const next = makeButton(this, 610, y, 190, 110, 0x66BB6A, '다음 ▶', 42,
                () => this.scene.start('Run', { stage: this.stageId + 1 }));
            this.tweens.add({ targets: next, scale: { from: 1, to: 1.06 }, duration: 500, yoyo: true, repeat: -1 });
        }
    }
}
