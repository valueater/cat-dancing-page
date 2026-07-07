// 공용 UI 헬퍼: 큰 버튼, 배너, 컨페티 — 아이 손가락 기준 넉넉한 터치 영역
import { FONT, GAME_W, GAME_H } from '../config.js';
import { audio } from './audio.js';

export function roundRect(scene, w, h, color, alpha = 1, radius = 24, stroke = null) {
    const g = scene.add.graphics();
    if (stroke) g.lineStyle(stroke.width, stroke.color, 1);
    g.fillStyle(color, alpha);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    if (stroke) g.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
    return g;
}

export function makeButton(scene, x, y, w, h, color, label, fontSize, onTap) {
    const c = scene.add.container(x, y);
    const shadow = roundRect(scene, w, h, 0x000000, 0.18, 26);
    shadow.y = 7;
    const bg = roundRect(scene, w, h, color, 1, 26, { width: 5, color: 0xffffff });
    const txt = scene.add.text(0, 0, label, {
        fontFamily: FONT, fontSize: `${fontSize}px`, color: '#ffffff'
    }).setOrigin(0.5).setShadow(0, 3, 'rgba(0,0,0,0.25)', 4);
    c.add([shadow, bg, txt]);
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
        audio.play('tap');
        scene.tweens.add({ targets: c, scale: 0.92, duration: 70, yoyo: true, onComplete: onTap });
    });
    return c;
}

export function banner(scene, text, color = '#FF7043', duration = 1400) {
    const t = scene.add.text(GAME_W / 2, GAME_H / 2 - 160, text, {
        fontFamily: FONT, fontSize: '76px', color: '#ffffff',
        stroke: color, strokeThickness: 14
    }).setOrigin(0.5).setDepth(50).setScale(0);
    scene.tweens.add({
        targets: t, scale: 1, duration: 300, ease: 'Back.Out',
        onComplete: () => scene.tweens.add({
            targets: t, alpha: 0, y: t.y - 60, delay: duration, duration: 350,
            onComplete: () => t.destroy()
        })
    });
    return t;
}

export function confetti(scene, x = GAME_W / 2, y = GAME_H / 2, count = 60) {
    const colors = [0xE53935, 0x1E88E5, 0xFDD835, 0x43A047, 0xFF7043, 0x8E24AA];
    const em = scene.add.particles(x, y, 'dot', {
        speed: { min: 250, max: 620 },
        angle: { min: 220, max: 320 },
        gravityY: 900,
        scale: { start: 1.4, end: 0.4 },
        lifespan: 1500,
        rotate: { min: 0, max: 360 },
        tint: colors,
        emitting: false
    }).setDepth(60);
    em.explode(count);
    scene.time.delayedCall(2000, () => em.destroy());
    return em;
}

export function iconToggle(scene, x, y, getIcon, onTap) {
    const c = scene.add.container(x, y).setDepth(40);
    const bg = scene.add.circle(0, 0, 42, 0xffffff, 0.85).setStrokeStyle(4, 0xDDCCAA);
    const txt = scene.add.text(0, 0, getIcon(), { fontSize: '38px' }).setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(96, 96).setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
        onTap();
        txt.setText(getIcon());
        scene.tweens.add({ targets: c, scale: 0.88, duration: 70, yoyo: true });
    });
    return c;
}
