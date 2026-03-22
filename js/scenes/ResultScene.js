class ResultScene extends Phaser.Scene {
    constructor() {
        super('ResultScene');
    }

    init(data) {
        this.score = data.score;
        this.soundManager = window.soundManager;
    }

    create() {
        const { width, height } = this.scale;
        
        this.add.rectangle(width/2, height/2, width, height, 0xE1F5FE); // Light blue

        this.add.text(width/2, height/2 - 100, '참 잘했어요!', {
            fontSize: '64px',
            color: '#1976D2',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width/2, height/2, `최종 점수: ${this.score}`, {
            fontSize: '48px',
            color: '#333333'
        }).setOrigin(0.5);

        // Buttons
        const homeBtn = this.add.container(width/2 - 120, height/2 + 120);
        const homeBg = this.add.rectangle(0, 0, 200, 80, 0x81C784).setInteractive({ useHandCursor: true });
        homeBg.setStrokeStyle(4, 0xffffff);
        homeBtn.add([homeBg, this.add.text(0, 0, '처음으로', { fontSize: '32px', color: '#fff' }).setOrigin(0.5)]);

        const retryBtn = this.add.container(width/2 + 120, height/2 + 120);
        const retryBg = this.add.rectangle(0, 0, 200, 80, 0xFFAB91).setInteractive({ useHandCursor: true });
        retryBg.setStrokeStyle(4, 0xffffff);
        retryBtn.add([retryBg, this.add.text(0, 0, '한 번 더!', { fontSize: '32px', color: '#fff' }).setOrigin(0.5)]);

        homeBg.on('pointerdown', () => this.scene.start('TitleScene'));
        retryBg.on('pointerdown', () => this.scene.start('GameScene', { stage: 1 }));

        // Animating character placeholder
        const char = this.add.text(width/2, height - 100, '👧✨', { fontSize: '100px' }).setOrigin(0.5);
        this.tweens.add({
            targets: char,
            scale: 1.2,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }
}
