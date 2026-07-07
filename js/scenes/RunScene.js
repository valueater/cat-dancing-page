import { GAME_W, GAME_H, LANES, PLAYER_Y, HIT_BAND, FONT, STAGES, COLORS } from '../config.js';
import { makeButton, roundRect, banner, confetti, iconToggle } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { voice } from '../core/voice.js';
import { makeMission } from '../core/missions.js';

const HUD_ZONE = 250; // 이 위쪽 탭은 레인 이동으로 처리하지 않음

export default class RunScene extends Phaser.Scene {
    constructor() { super('Run'); }

    init(data) {
        this.cfg = STAGES[data.stage] || STAGES[1];
        this.speed = this.cfg.speed;
        this.score = 0;
        this.streak = 0;
        this.stats = { correct: 0, wrong: 0, hits: 0, bestStreak: 0 };
        this.items = [];
        this.props = [];
        this.laneIdx = 1;
        this.running = false;
        this.finished = false;
        this.invuln = false;
        this.travel = 0;
        this.nextRowAt = 500;
        this.nextPropAt = 250;
        this.lastRowType = '';
    }

    create() {
        this.buildBackground();
        this.buildPlayer();
        this.mission = makeMission(this.cfg.mission);
        this.buildHUD();
        this.setupInput();
        this.cameras.main.fadeIn(300, 255, 255, 255);

        // 준비 → 출발
        banner(this, '준비~', '#1E88E5', 500);
        this.time.delayedCall(1100, () => {
            banner(this, '출발!', '#FF7043', 700);
            voice.say(this.mission.announceLine());
            this.running = true;
            audio.startBgm(this.cfg.bgm);
            this.showFingerHint();
        });

        this.events.once('shutdown', () => audio.stopBgm());
    }

    // ---------- 배경 ----------
    buildBackground() {
        const key = `stagebg_${this.cfg.id}`;
        if (!this.textures.exists(key)) {
            const t = this.cfg.theme;
            const g = this.make.graphics({ add: false });
            g.fillStyle(t.path, 1);
            g.fillRect(0, 0, GAME_W, GAME_H);
            g.fillStyle(t.side, 1);
            g.fillRect(0, 0, 92, GAME_H);
            g.fillRect(GAME_W - 92, 0, 92, GAME_H);
            // 사이드 질감
            g.fillStyle(t.sideDark, 1);
            for (let i = 0; i < 26; i++) {
                const y = 20 + Math.random() * (GAME_H - 40);
                const x = Math.random() < 0.5 ? Math.random() * 70 : GAME_W - 92 + Math.random() * 70;
                g.fillCircle(x + 11, y, 8 + Math.random() * 14);
            }
            // 길 가장자리
            g.fillStyle(t.edge, 1);
            g.fillRect(92, 0, 10, GAME_H);
            g.fillRect(GAME_W - 102, 0, 10, GAME_H);
            // 레인 구분 점선
            g.fillStyle(t.edge, 0.55);
            for (let y = 20; y < GAME_H - 10; y += 90) {
                g.fillCircle(255, y, 6);
                g.fillCircle(465, y, 6);
            }
            // 자갈
            g.fillStyle(t.dot, 1);
            for (let i = 0; i < 30; i++) {
                g.fillCircle(120 + Math.random() * (GAME_W - 240), 15 + Math.random() * (GAME_H - 30), 3 + Math.random() * 5);
            }
            g.generateTexture(key, GAME_W, GAME_H);
            g.destroy();
        }
        this.bgTile = this.add.tileSprite(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, key);
    }

    spawnProp() {
        const left = Math.random() < 0.5;
        const p = this.add.text(left ? 46 : GAME_W - 46, -60,
            this.cfg.props[Math.floor(Math.random() * this.cfg.props.length)],
            { fontSize: '56px' }).setOrigin(0.5).setDepth(1);
        this.props.push(p);
    }

    // ---------- 플레이어 ----------
    buildPlayer() {
        this.player = this.add.container(LANES[1], PLAYER_Y).setDepth(10);
        this.shadow = this.add.ellipse(0, 96, 120, 26, 0x000000, 0.2);
        // 달리는 발
        this.feetL = this.add.circle(-24, 82, 15, 0xE8A87C);
        this.feetR = this.add.circle(24, 82, 15, 0xE8A87C);
        // 캐릭터 뱃지 (원형 스티커)
        this.charBody = this.add.container(0, 0, [
            this.add.circle(0, 0, 78, 0xffffff, 1).setStrokeStyle(7, 0xFFCC80),
            this.add.image(0, 0, 'nakyung_badge').setDisplaySize(148, 148)
        ]);
        this.faceBubble = this.add.container(64, -98, [
            this.add.circle(0, 0, 38, 0xffffff, 0.95).setStrokeStyle(4, 0xFFCC80),
            this.faceTxt = this.add.text(0, 0, '', { fontSize: '40px' }).setOrigin(0.5)
        ]).setAlpha(0);
        this.player.add([this.shadow, this.feetL, this.feetR, this.charBody, this.faceBubble]);

        // 달리기 통통 + 발 구르기
        this.tweens.add({
            targets: this.charBody, y: -9, duration: 240,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
        this.tweens.add({ targets: this.feetL, y: 66, duration: 190, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: this.feetR, y: 66, duration: 190, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 190 });
    }

    showFace(emoji, hold = 900) {
        this.faceTxt.setText(emoji);
        this.faceBubble.setAlpha(1).setScale(0.5);
        this.tweens.add({ targets: this.faceBubble, scale: 1, duration: 150, ease: 'Back.Out' });
        if (this.faceTimer) this.faceTimer.remove();
        this.faceTimer = this.time.delayedCall(hold, () => {
            this.tweens.add({ targets: this.faceBubble, alpha: 0, duration: 200 });
        });
    }

    setLane(idx) {
        idx = Phaser.Math.Clamp(idx, 0, 2);
        if (idx === this.laneIdx || !this.running) return;
        const dir = idx > this.laneIdx ? 1 : -1;
        this.laneIdx = idx;
        this.tweens.killTweensOf(this.player);
        this.tweens.add({ targets: this.player, x: LANES[idx], duration: 160, ease: 'Quad.Out' });
        this.charBody.angle = dir * 10;
        this.tweens.add({ targets: this.charBody, angle: 0, duration: 220, ease: 'Sine.Out' });
    }

    // ---------- 입력: 탭 한 번 = 그 레인으로 ----------
    setupInput() {
        this.input.on('pointerdown', p => {
            this.tapRipple(p.worldX, p.worldY);
            if (p.worldY > HUD_ZONE) this.setLane(Math.floor(p.worldX / (GAME_W / 3)));
        });
        this.input.on('pointermove', p => {
            if (p.isDown && p.worldY > HUD_ZONE) this.setLane(Math.floor(p.worldX / (GAME_W / 3)));
        });
        this.cursors = this.input.keyboard.createCursorKeys();
    }

    tapRipple(x, y) {
        const r = this.add.circle(x, y, 14, 0xffffff, 0).setStrokeStyle(6, 0xffffff, 0.9).setDepth(30);
        this.tweens.add({
            targets: r, radius: 64, alpha: 0, duration: 320, ease: 'Quad.Out',
            onUpdate: () => r.setStrokeStyle(6, 0xffffff, r.alpha * 0.9),
            onComplete: () => r.destroy()
        });
    }

    showFingerHint() {
        const hint = this.add.text(LANES[0], 860, '👆', { fontSize: '84px' }).setOrigin(0.5).setDepth(30).setAlpha(0.95);
        const label = this.add.text(GAME_W / 2, 780, '가고 싶은 길을 콕! 눌러 봐', {
            fontFamily: FONT, fontSize: '40px', color: '#ffffff',
            stroke: '#5D4037', strokeThickness: 8
        }).setOrigin(0.5).setDepth(30);
        this.tweens.add({ targets: hint, x: LANES[2], duration: 1100, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
        this.time.delayedCall(4200, () => {
            this.tweens.add({ targets: [hint, label], alpha: 0, duration: 400, onComplete: () => { hint.destroy(); label.destroy(); } });
        });
    }

    // ---------- HUD ----------
    buildHUD() {
        const panel = this.add.container(GAME_W / 2, 96).setDepth(40);
        panel.add(roundRect(this, 640, 150, 0xffffff, 0.88, 30, { width: 5, color: 0xFFCC80 }));
        this.missionContent = this.add.container(0, -14);
        panel.add(this.missionContent);
        this.progressBg = roundRect(this, 520, 22, 0xEEE5D5, 1, 11);
        this.progressBg.y = 50;
        panel.add(this.progressBg);
        this.progressFill = this.add.graphics();
        panel.add(this.progressFill);
        this.progressStar = this.add.text(276, 50, '⭐', { fontSize: '34px' }).setOrigin(0.5);
        panel.add(this.progressStar);
        this.hudPanel = panel;

        this.scoreTxt = this.add.text(24, 190, '점수 0', {
            fontFamily: FONT, fontSize: '38px', color: '#5D4037',
            stroke: '#ffffff', strokeThickness: 8
        }).setDepth(40);

        // 일시정지 / 음소거
        iconToggle(this, 80, 84, () => '⏸️', () => this.openPause()).setDepth(41);
        iconToggle(this, GAME_W - 80, 84, () => audio.enabled ? '🔊' : '🔇', () => {
            const on = audio.toggle();
            if (on && this.running) audio.startBgm(this.cfg.bgm);
        }).setDepth(41);

        this.refreshMissionCard();
        this.refreshProgress();
    }

    refreshMissionCard() {
        this.missionContent.removeAll(true);
        const hud = this.mission.hud();
        const parts = [];
        let x = 0;
        if (hud.syllables) {
            // 한글: 음절 상자들
            const total = hud.syllables.length;
            const bw = 66, gap = 10;
            let sx = -(total * (bw + gap) - gap) / 2 + bw / 2;
            if (hud.icon) {
                parts.push(this.add.text(sx - bw - 14, 0, hud.icon, { fontSize: '54px' }).setOrigin(0.5));
            }
            hud.syllables.forEach((s, i) => {
                const color = s.state === 'done' ? 0x66BB6A : (s.state === 'next' ? 0xFFD54F : 0xE0E0E0);
                const box = roundRect(this, bw, bw, color, 1, 14, { width: 4, color: 0xffffff });
                const cont = this.add.container(sx + i * (bw + gap), 0, [
                    box,
                    this.add.text(0, 0, s.ch, {
                        fontFamily: FONT, fontSize: '44px',
                        color: s.state === 'todo' ? '#9E9E9E' : '#ffffff'
                    }).setOrigin(0.5)
                ]);
                if (s.state === 'next') {
                    this.tweens.add({ targets: cont, scale: { from: 1, to: 1.12 }, duration: 400, yoyo: true, repeat: -1 });
                }
                parts.push(cont);
            });
        } else {
            if (hud.swatchColor !== undefined) {
                parts.push(this.add.circle(x - 130, 0, 30, hud.swatchColor).setStrokeStyle(5, 0xffffff));
                x += 40;
            }
            if (hud.icon) {
                parts.push(this.add.text(x - 130, 0, hud.icon, { fontSize: '52px' }).setOrigin(0.5));
                x += 40;
            }
            parts.push(this.add.text(x, 0, hud.label, {
                fontFamily: FONT, fontSize: '52px', color: '#5D4037'
            }).setOrigin(0.5));
        }
        this.missionContent.add(parts);
        this.missionContent.setScale(0.85);
        this.tweens.add({ targets: this.missionContent, scale: 1, duration: 200, ease: 'Back.Out' });
    }

    refreshProgress() {
        const ratio = Math.min(this.mission.completed / this.cfg.targetCount, 1);
        this.progressFill.clear();
        if (ratio > 0) {
            this.progressFill.fillStyle(0xFF9E5E, 1);
            this.progressFill.fillRoundedRect(-260, 50 - 11, 520 * ratio, 22, 11);
        }
        this.scoreTxt && this.scoreTxt.setText(`점수 ${this.score}`);
    }

    // ---------- 스폰 ----------
    spawnRow() {
        let type;
        const r = Math.random();
        if (this.lastRowType === 'obstacle') type = r < 0.8 ? 'learning' : 'bonus';
        else type = r < 0.6 ? 'learning' : (r < 0.85 ? 'obstacle' : 'bonus');
        this.lastRowType = type;

        const lanes = Phaser.Utils.Array.Shuffle([0, 1, 2]);

        if (type === 'learning') {
            const defs = this.mission.gateItems();
            defs.forEach((def, i) => this.spawnItem(lanes[i], def));
        } else if (type === 'obstacle') {
            const n = Math.random() < 0.6 ? 1 : 2;
            for (let i = 0; i < n; i++) {
                this.spawnItem(lanes[i], {
                    kind: 'obstacle',
                    emoji: this.cfg.obstacles[Math.floor(Math.random() * this.cfg.obstacles.length)]
                });
            }
        } else {
            this.spawnItem(lanes[0], { kind: 'bonus', emoji: Math.random() < 0.5 ? '🍬' : '🍪' });
        }
    }

    spawnItem(lane, def) {
        let visual;
        if (def.kind === 'candy') {
            visual = [this.add.image(0, 0, `candy_${def.value}`).setDisplaySize(126, 97)];
        } else if (def.kind === 'bubble') {
            visual = [
                this.add.circle(0, 0, 56, 0xffffff, 0.96).setStrokeStyle(6, 0xFF9E5E),
                this.add.text(0, 0, def.label, { fontFamily: FONT, fontSize: '52px', color: '#5D4037' }).setOrigin(0.5)
            ];
        } else if (def.kind === 'obstacle') {
            visual = [this.add.text(0, 0, def.emoji, { fontSize: '78px' }).setOrigin(0.5)];
        } else { // emoji / bonus
            visual = [this.add.text(0, 0, def.emoji, { fontSize: '64px' }).setOrigin(0.5)];
        }
        const cont = this.add.container(LANES[lane], -90, visual).setDepth(5).setScale(0.5);
        this.tweens.add({ targets: cont, scale: 1, duration: 220, ease: 'Back.Out' });
        if (def.kind === 'obstacle') {
            this.tweens.add({ targets: cont, angle: { from: -7, to: 7 }, duration: 420, yoyo: true, repeat: -1 });
        }
        this.items.push({ lane, cont, done: false, remove: false, ...def });
    }

    // ---------- 충돌 처리 ----------
    resolve(it) {
        it.done = true;

        if (it.kind === 'obstacle') {
            if (this.invuln) return;
            this.stats.hits++;
            this.streak = 0;
            audio.play('hit');
            this.showFace('😵');
            this.cameras.main.shake(140, 0.006);
            this.tweens.add({ targets: it.cont, angle: 30, duration: 200 });
            // 짧은 시간 감속 + 무적 (게임오버 없음)
            this.invuln = true;
            const base = this.cfg.speed;
            this.speed = base * 0.5;
            this.tweens.add({ targets: this.charBody, alpha: 0.4, duration: 130, yoyo: true, repeat: 4 });
            this.time.delayedCall(900, () => { this.speed = base; });
            this.time.delayedCall(1300, () => { this.invuln = false; this.charBody.setAlpha(1); });
            return;
        }

        if (it.kind === 'bonus') {
            this.score += 5;
            audio.play('collect', { streak: 0 });
            this.popItem(it, '+5');
            this.refreshProgress();
            return;
        }

        // 학습 아이템
        const res = this.mission.handle(it.value);
        if (res.neutral) {
            this.score += 5;
            audio.play('collect', { streak: 0 });
            this.popItem(it, '+5');
            this.refreshProgress();
            return;
        }
        if (res.correct) {
            this.stats.correct++;
            this.streak++;
            this.stats.bestStreak = Math.max(this.stats.bestStreak, this.streak);
            const pts = 10 * Math.min(this.streak, 5);
            this.score += pts;
            audio.play('collect', { streak: this.streak });
            voice.say(res.voiceLine);
            this.showFace('😊', 700);
            this.popItem(it, `+${pts}`);
            this.refreshMissionCard();
            this.refreshProgress();
            if (res.targetDone) this.onTargetDone();
        } else {
            this.stats.wrong++;
            this.streak = 0;
            audio.play('wrong');
            voice.say(res.voiceLine);   // 교정 피드백: "그건 파란색이야"
            this.showFace('🤔', 700);
            this.tweens.add({ targets: it.cont, alpha: 0.35, scale: 0.85, duration: 250 });
            this.refreshMissionCard();
        }
    }

    popItem(it, label) {
        it.remove = true;
        const c = it.cont;
        this.tweens.add({
            targets: c, y: c.y - 60, scale: 1.4, alpha: 0, duration: 320,
            onComplete: () => c.destroy()
        });
        const em = this.add.particles(c.x, c.y, 'spark', {
            speed: { min: 120, max: 260 }, scale: { start: 0.9, end: 0 },
            lifespan: 450, tint: 0xFFD54F, emitting: false
        }).setDepth(20);
        em.explode(10);
        this.time.delayedCall(600, () => em.destroy());
        if (label) {
            const t = this.add.text(c.x, c.y - 70, label, {
                fontFamily: FONT, fontSize: '42px', color: '#FF7043',
                stroke: '#ffffff', strokeThickness: 8
            }).setOrigin(0.5).setDepth(20);
            this.tweens.add({ targets: t, y: t.y - 70, alpha: 0, duration: 650, onComplete: () => t.destroy() });
        }
    }

    onTargetDone() {
        if (this.mission.completed >= this.cfg.targetCount) {
            this.finish();
            return;
        }
        audio.play('target');
        this.time.delayedCall(900, () => {
            if (this.finished) return;
            this.mission.newTarget();
            voice.say(this.mission.announceLine());
            banner(this, '다음 미션!', '#43A047', 700);
            this.refreshMissionCard();
            this.refreshProgress();
        });
    }

    finish() {
        if (this.finished) return;
        this.finished = true;
        this.running = false;
        audio.stopBgm();
        audio.play('fanfare');
        voice.praise();
        banner(this, '도착~! 🎉', '#FF7043', 1500);
        confetti(this);
        this.tweens.add({ targets: this.player, y: GAME_H / 2 + 100, scale: 1.15, duration: 900, ease: 'Sine.InOut' });
        this.tweens.add({ targets: this.charBody, angle: { from: -8, to: 8 }, duration: 250, yoyo: true, repeat: 6 });
        this.time.delayedCall(2200, () => {
            this.scene.start('Mini', { stage: this.cfg.id, score: this.score, stats: this.stats });
        });
    }

    // ---------- 일시정지 ----------
    openPause() {
        if (this.finished || this.pauseLayer) return;
        this.running = false;
        audio.stopBgm();
        const layer = this.add.container(0, 0).setDepth(100);
        layer.add(this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.45)
            .setInteractive()); // 아래 게임으로 탭 전달 차단
        layer.add(this.add.text(GAME_W / 2, GAME_H / 2 - 200, '잠깐 쉬는 중', {
            fontFamily: FONT, fontSize: '64px', color: '#ffffff'
        }).setOrigin(0.5));
        layer.add(makeButton(this, GAME_W / 2, GAME_H / 2 - 40, 340, 110, 0x66BB6A, '계속 하기', 48, () => {
            layer.destroy();
            this.pauseLayer = null;
            this.running = true;
            audio.startBgm(this.cfg.bgm);
        }));
        layer.add(makeButton(this, GAME_W / 2, GAME_H / 2 + 110, 340, 110, 0xFF9E5E, '지도로 가기', 48, () => {
            this.scene.start('Map');
        }));
        this.pauseLayer = layer;
    }

    // ---------- 메인 루프 ----------
    update(time, delta) {
        if (this.cursors) {
            if (Phaser.Input.Keyboard.JustDown(this.cursors.left)) this.setLane(this.laneIdx - 1);
            if (Phaser.Input.Keyboard.JustDown(this.cursors.right)) this.setLane(this.laneIdx + 1);
        }
        if (!this.running) return;

        const dt = Math.min(delta, 50) / 1000;
        const dy = this.speed * dt;

        this.bgTile.tilePositionY -= dy;

        // 소품
        this.travel += dy;
        if (this.travel >= this.nextPropAt) {
            this.spawnProp();
            this.nextPropAt = this.travel + 320 + Math.random() * 300;
        }
        this.props = this.props.filter(p => {
            p.y += dy;
            if (p.y > GAME_H + 70) { p.destroy(); return false; }
            return true;
        });

        // 아이템 행
        if (this.travel >= this.nextRowAt) {
            this.spawnRow();
            this.nextRowAt = this.travel + this.cfg.rowGap;
        }

        this.items = this.items.filter(it => {
            if (it.remove) return true; // 수집 연출 중 (트윈이 정리)
            it.cont.y += dy;
            if (!it.done && it.lane === this.laneIdx && Math.abs(it.cont.y - PLAYER_Y) < HIT_BAND) {
                this.resolve(it);
            } else if (!it.done && it.cont.y > PLAYER_Y + HIT_BAND + 30) {
                it.done = true; // 지나침 (벌점 없음)
            }
            if (it.cont.y > GAME_H + 110) {
                it.cont.destroy();
                return false;
            }
            return true;
        }).filter(it => !it.remove || it.cont.active);
    }
}
