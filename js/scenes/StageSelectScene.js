class StageSelectScene extends Phaser.Scene {
    constructor() {
        super('StageSelectScene');
    }

    create() {
        const { width, height } = this.scale;
        
        this.add.rectangle(width/2, height/2, width, height, 0xFFF9C4); // Light yellow

        this.add.text(width/2, 50, '어디로 달려볼까?', {
            fontSize: '40px',
            color: '#333333',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Stage 1 Button
        this.addStageButton(width/2 - 150, height/2, 1, '🛝', 0x81C784);

        // Stage 2 Button
        this.addStageButton(width/2 + 150, height/2, 2, '🌳', 0x66BB6A);
    }

    addStageButton(x, y, stageId, icon, color) {
        const config = STAGE_CONFIG[stageId];
        const btn = this.add.container(x, y);
        
        const rect = this.add.rectangle(0, 0, 240, 160, color).setInteractive({ useHandCursor: true });
        rect.setStrokeStyle(4, 0xffffff);
        
        const labelText = this.add.text(0, -20, icon, { fontSize: '64px' }).setOrigin(0.5);
        const nameText = this.add.text(0, 40, config.title, { fontSize: '28px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
        
        btn.add([rect, labelText, nameText]);

        rect.on('pointerdown', () => {
            this.scene.start('GameScene', { stage: stageId });
        });

        rect.on('pointerover', () => btn.setScale(1.1));
        rect.on('pointerout', () => btn.setScale(1));
    }
}

