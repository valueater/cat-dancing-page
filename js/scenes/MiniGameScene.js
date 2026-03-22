class MiniGameScene extends Phaser.Scene {
    constructor() {
        super('MiniGameScene');
    }

    init(data) {
        this.stageId = data.stage;
        this.score = data.score;
        this.config = STAGE_CONFIG[this.stageId].miniGame;
        this.selectedCount = 0;
        this.selectedIndices = [];
        this.soundManager = window.soundManager;
    }

    create() {
        const { width, height } = this.scale;
        this.add.rectangle(width/2, height/2, width, height, 0xEDE7F6); // Light purple

        this.add.text(width/2, 80, this.config.task, {
            fontSize: '36px',
            color: '#333333',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        if (this.config.type === 'match_color') {
            this.createColorMatchGame();
        } else if (this.config.type === 'count_items') {
            this.createCountItemsGame();
        }
    }


    createColorMatchGame() {
        const { width, height } = this.scale;
        
        // Puzzle logic: 3 items, 2 same colors, 1 different
        const colors = [0xFF9800, 0xFF9800, 0x4CAF50]; // 2 Orange, 1 Green
        Phaser.Utils.Array.Shuffle(colors);

        this.items = [];
        const gap = 200;
        const startX = width/2 - gap;

        colors.forEach((color, index) => {
            const container = this.add.container(startX + (index * gap), height/2 + 50);
            
            const circle = this.add.circle(0, 0, 80, color).setInteractive({ useHandCursor: true });
            circle.setStrokeStyle(4, 0xffffff);
            
            const emoji = this.add.text(0, 0, '🍬', { fontSize: '60px' }).setOrigin(0.5);
            container.add([circle, emoji]);
            
            this.items.push({ container, circle, color, index });

            circle.on('pointerdown', () => this.selectItem(index));
        });
    }

    selectItem(index) {
        const item = this.items[index];
        if (this.selectedIndices.includes(index)) return;

        this.selectedIndices.push(index);
        item.circle.setStrokeStyle(8, 0xFFEB3B); // Highlight yellow
        item.container.setScale(1.1);

        if (this.selectedIndices.length === 2) {
            this.checkResult();
        }
    }

    checkResult() {
        const idx1 = this.selectedIndices[0];
        const idx2 = this.selectedIndices[1];
        
        if (this.items[idx1].color === this.items[idx2].color) {
            // Correct!
            this.soundManager.play('correct');
            this.add.text(this.scale.width/2, this.scale.height - 100, '우와! 정말 잘했어!', {
                fontSize: '48px',
                color: '#4CAF50',
                fontStyle: 'bold'
            }).setOrigin(0.5);

            this.time.delayedCall(1500, () => {
                this.scene.start('ResultScene', { score: this.score + 100 });
            });
        } else {
            // Wrong!
            this.soundManager.play('wrong');
            this.cameras.main.shake(300, 0.01);
            
            this.time.delayedCall(500, () => {
                // Reset
                this.selectedIndices = [];
                this.items.forEach(item => {
                    item.circle.setStrokeStyle(4, 0xffffff);
                    item.container.setScale(1);
                });
            });
        }
    }

    createCountItemsGame() {

        const { width, height } = this.scale;
        
        // Random count between 2 and 5
        this.targetCount = Phaser.Math.Between(2, 5);
        this.items = [];
        
        // Display target count of items
        for (let i = 0; i < this.targetCount; i++) {
            const x = width/2 - 150 + (i % 3) * 100;
            const y = height/2 - 50 + Math.floor(i / 3) * 100;
            this.add.text(x, y, '🍦', { fontSize: '60px' }).setOrigin(0.5);
        }

        // Three options (one correct)
        const options = [this.targetCount, this.targetCount + 1, this.targetCount - 1];
        if (this.targetCount === 2) options[2] = 4; // Avoid 1 if it's too easy? or just different
        Phaser.Utils.Array.Shuffle(options);

        const startX = width/2 - 200;
        options.forEach((opt, index) => {
            const btn = this.add.container(startX + index * 200, height - 150);
            const circle = this.add.circle(0, 0, 50, 0xFFAB91).setInteractive({ useHandCursor: true });
            circle.setStrokeStyle(4, 0xffffff);
            const txt = this.add.text(0, 0, opt.toString(), { fontSize: '40px', color: '#fff', fontStyle: 'bold' }).setOrigin(0.5);
            btn.add([circle, txt]);

            circle.on('pointerdown', () => {
                if (opt === this.targetCount) {
                    this.onSuccess();
                } else {
                    this.onFailure(circle);
                }
            });
        });
    }

    onSuccess() {
        this.soundManager.play('correct');
        this.add.text(this.scale.width/2, this.scale.height - 50, '정답이야! 참 잘했어!', {
            fontSize: '40px',
            color: '#4CAF50',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.time.delayedCall(1500, () => {
            this.scene.start('ResultScene', { score: this.score + 100 });
        });
    }

    onFailure(circle) {
        this.soundManager.play('wrong');
        this.cameras.main.shake(300, 0.01);
        circle.setFillStyle(0xE57373);
        this.time.delayedCall(500, () => {
            circle.setFillStyle(0xFFAB91);
        });
    }
}

