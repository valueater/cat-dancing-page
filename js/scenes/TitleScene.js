import { GAME_W, GAME_H, FONT } from '../config.js';
import { makeButton, iconToggle } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { voice } from '../core/voice.js';

export default class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }

    create() {
        // 배경 (cover 스케일)
        const bg = this.add.image(GAME_W / 2, GAME_H / 2, 'title_bg');
        bg.setScale(Math.max(GAME_W / bg.width, GAME_H / bg.height));
        this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xffffff, 0.12);

        // 타이틀
        const title = this.add.container(GAME_W / 2, 300);
        const t1 = this.add.text(0, -60, '나경이의', {
            fontFamily: FONT, fontSize: '72px', color: '#ffffff',
            stroke: '#E4572E', strokeThickness: 14
        }).setOrigin(0.5);
        const t2 = this.add.text(0, 40, '신나는 달리기', {
            fontFamily: FONT, fontSize: '104px', color: '#FFF3D6',
            stroke: '#3E7C2A', strokeThickness: 16
        }).setOrigin(0.5);
        title.add([t1, t2]);
        this.tweens.add({ targets: title, y: 316, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // 나경이 캐릭터 — 폴라로이드 카드 스타일, 좌우로 살랑살랑
        const frame = this.add.graphics();
        frame.fillStyle(0xffffff, 1);
        frame.fillRoundedRect(-170, -255, 340, 490, 22);
        const img = this.add.image(0, -20, 'nakyung').setDisplaySize(300, 450);
        const char = this.add.container(GAME_W / 2, GAME_H - 560, [frame, img]);
        char.angle = -2;
        this.tweens.add({ targets: char, angle: 2, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // 시작 버튼
        const btn = makeButton(this, GAME_W / 2, GAME_H - 170, 360, 130, 0xFF7043, '시작!', 64, () => {
            audio.ensure();               // 최초 사용자 제스처에서 오디오 잠금 해제
            voice.say('안녕! 나는 나경이야. 같이 달려 볼까?');
            this.cameras.main.fadeOut(350, 255, 255, 255);
            this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Map'));
        });
        this.tweens.add({ targets: btn, scale: { from: 1, to: 1.07 }, duration: 550, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // 음소거 토글
        iconToggle(this, GAME_W - 80, 84, () => audio.enabled ? '🔊' : '🔇', () => audio.toggle());
    }
}
