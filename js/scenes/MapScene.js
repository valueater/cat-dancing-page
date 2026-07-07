import { GAME_W, GAME_H, FONT, STAGES } from '../config.js';
import { iconToggle } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { voice } from '../core/voice.js';
import { loadSave } from '../core/save.js';

export default class MapScene extends Phaser.Scene {
    constructor() { super('Map'); }

    create() {
        const save = loadSave();

        const bg = this.add.image(GAME_W / 2, GAME_H / 2, 'map_bg');
        bg.setScale(Math.max(GAME_W / bg.width, GAME_H / bg.height));
        this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xFFF8E7, 0.55);

        this.add.text(GAME_W / 2, 130, '어디로 달려 볼까?', {
            fontFamily: FONT, fontSize: '64px', color: '#5D4037',
            stroke: '#ffffff', strokeThickness: 10
        }).setOrigin(0.5);

        // 지도 경로 (점선)
        const path = this.add.graphics();
        path.lineStyle(10, 0xffffff, 0.8);
        const nodes = [
            { x: GAME_W / 2 - 160, y: 980 },
            { x: GAME_W / 2 + 170, y: 660 },
            { x: GAME_W / 2 - 140, y: 360 }
        ];
        for (let i = 0; i < nodes.length - 1; i++) {
            const a = nodes[i], b = nodes[i + 1];
            for (let t = 0.12; t < 0.95; t += 0.12) {
                path.fillStyle(0xffffff, 0.85);
                path.fillCircle(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 9);
            }
        }

        Object.values(STAGES).forEach((cfg, i) => {
            this.addNode(nodes[i].x, nodes[i].y, cfg, save);
        });

        iconToggle(this, GAME_W - 80, 84, () => audio.enabled ? '🔊' : '🔇', () => audio.toggle());

        // 처음으로
        const back = this.add.text(80, 84, '↩', { fontSize: '52px' }).setOrigin(0.5)
            .setInteractive({ useHandCursor: true });
        back.on('pointerdown', () => { audio.play('tap'); this.scene.start('Title'); });
    }

    addNode(x, y, cfg, save) {
        const locked = cfg.id > save.unlocked;
        const stars = save.stars[cfg.id] || 0;
        const c = this.add.container(x, y);

        const circle = this.add.circle(0, 0, 108, locked ? 0xBDBDBD : 0xffffff, 0.95)
            .setStrokeStyle(8, locked ? 0x9E9E9E : 0xFF7043);
        const icon = this.add.text(0, -18, locked ? '🔒' : cfg.icon, { fontSize: '84px' }).setOrigin(0.5);
        const name = this.add.text(0, 62, cfg.title, {
            fontFamily: FONT, fontSize: '40px', color: locked ? '#757575' : '#5D4037'
        }).setOrigin(0.5);
        const starTxt = this.add.text(0, 140, locked ? '' : '★★★'.slice(0, stars).padEnd(3, '☆'), {
            fontFamily: FONT, fontSize: '44px', color: '#FFB300',
            stroke: '#ffffff', strokeThickness: 6
        }).setOrigin(0.5);

        c.add([circle, icon, name, starTxt]);
        c.setSize(230, 230).setInteractive({ useHandCursor: true });

        if (!locked) {
            this.tweens.add({ targets: c, scale: { from: 1, to: 1.05 }, duration: 700 + cfg.id * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }

        c.on('pointerdown', () => {
            if (locked) {
                audio.play('wrong');
                voice.say('먼저 앞의 스테이지를 깨야 해!');
                this.tweens.add({ targets: c, x: x + 12, duration: 60, yoyo: true, repeat: 3 });
                return;
            }
            audio.play('tap');
            voice.say(`${cfg.title}로 출발!`);
            this.cameras.main.fadeOut(350, 255, 255, 255);
            this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Run', { stage: cfg.id }));
        });
    }
}
