class TitleScene extends Phaser.Scene {
    constructor() {
        super('TitleScene');
    }

    preload() {
        // Error handling for local file access (CORS)
        this.load.on('loaderror', (file) => {
            console.warn('Asset load failed (possibly CORS):', file.key);
        });

        this.load.image('player_character', 'assets/character.png');
        this.load.image('bg_autumn', 'assets/bg_autumn.png');
        this.load.image('bg_summer', 'assets/bg_summer.png');
        this.load.image('bg_title', 'assets/bg_title.png');
    }

    create() {
        const { width, height } = this.scale;
        
        // Use high-quality background if loaded, else fallback to color
        if (this.textures.exists('bg_title')) {
            this.add.image(width/2, height/2, 'bg_title').setDisplaySize(width, height);
        } else {
            this.add.rectangle(width/2, height/2, width, height, 0xCCEEFF);
            this.add.text(width/2, height/2 + 180, '(웹 서버로 실행하면 고성능 그래픽이 활성화됩니다)', { fontSize: '16px', color: '#ff0000' }).setOrigin(0.5);
        }
        
        // Semi-transparent overlay for text readability
        this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.2);

        // Title
        this.add.text(width/2, height/2 - 80, '나경이의 신나는 달리기', {
            fontSize: '64px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5);

        // Start Button
        const startBtn = this.add.container(width/2, height/2 + 100);
        const btnBox = this.add.rectangle(0, 0, 240, 80, 0xFF7043, 1).setInteractive({ useHandCursor: true });
        btnBox.setStrokeStyle(4, 0xffffff);
        
        const btnText = this.add.text(0, 0, '시작하기', {
            fontSize: '32px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        startBtn.add([btnBox, btnText]);

        btnBox.on('pointerdown', () => {
            if (window.soundManager) window.soundManager.resume();
            this.cameras.main.fadeOut(500, 255, 255, 255);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('StageSelectScene');
            });
        });

        // Instructions
        this.add.text(width/2, height - 50, '위로 밀어서 점프! 아래로 밀어서 슬라이드!', {
            fontSize: '24px',
            color: '#666666'
        }).setOrigin(0.5);


        // Global Sound Init
        if (!window.soundManager) {
            window.soundManager = new SoundManager(this);
        }
    }
}
