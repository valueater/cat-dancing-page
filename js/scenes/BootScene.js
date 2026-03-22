class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        this.load.image('player_character', 'assets/character.png');
        this.load.image('bg_autumn', 'assets/bg_autumn.png');
        this.load.image('bg_summer', 'assets/bg_summer.png');
        this.load.image('bg_title', 'assets/bg_title.png');
    }

    create() {
        console.log('BootScene: Starting placeholder generation...');
        // Create placeholder textures using Graphics
        this.createPlaceholders();
        console.log('BootScene: Finished placeholder generation.');

        // Initialize SoundManager here if not already
        if (!window.soundManager) {
            window.soundManager = new SoundManager(this);
        }
        
        console.log('BootScene: Starting TitleScene...');
        this.scene.start('TitleScene');
    }



    createPlaceholders() {
        console.log('BootScene: generate player_run...');
        // Player Run Texture
        const pRun = this.make.graphics({ x: 0, y: 0, add: false });
        pRun.fillStyle(0xFFE0B2, 1);
        pRun.fillRect(0, 0, 60, 90);
        pRun.lineStyle(2, 0x333333);
        pRun.strokeRect(0, 0, 60, 90);
        pRun.generateTexture('player_run', 60, 90);
        pRun.destroy();

        console.log('BootScene: generate puddle...');
        // Obstacle - Puddle
        const puddle = this.make.graphics({ x: 0, y: 0, add: false });
        puddle.fillStyle(0x81D4FA, 1);
        puddle.fillEllipse(50, 10, 50, 10);
        puddle.generateTexture('obstacle', 100, 20);
        puddle.destroy();

        console.log('BootScene: generate bg_ball...');
        // Obstacle - Toy/Ball
        const ball = this.make.graphics({ x: 0, y: 0, add: false });
        ball.fillStyle(0xFF5252, 1);
        ball.fillCircle(25, 25, 25);
        ball.generateTexture('bg_ball', 50, 50);
        ball.destroy();

        console.log('BootScene: generate item...');
        // Item placeholder
        const itemGfx = this.make.graphics({ x: 0, y: 0, add: false });
        itemGfx.fillStyle(0xFFF9C4, 1);
        itemGfx.fillCircle(30, 30, 30);
        itemGfx.generateTexture('item', 60, 60);
        itemGfx.destroy();

        console.log('BootScene: generate background layers...');
        // Background Layers (using simple patterns for parallax visibility)
        this.createBGLayer('bg_sky', 0xAADDEE, '☁️');
        this.createBGLayer('bg_playground_far', 0xFFE0B2, '🌳');
        this.createBGLayer('bg_playground_near', 0xFFF9C4, '🏠');

        this.createBGLayer('bg_summer_sky', 0x4FC3F7, '☀️');
        this.createBGLayer('bg_park_far', 0x66BB6A, '⛰️');
        this.createBGLayer('bg_park_near', 0x9CCC65, '🌸');

        console.log('BootScene: generate bench...');
        // Stage 2 Obstacles
        const bench = this.make.graphics({ x: 0, y: 0, add: false });
        bench.fillStyle(0x795548, 1);
        bench.fillRect(10, 20, 60, 10); // Seat
        bench.fillRect(10, 10, 5, 20);  // Back
        bench.fillRect(65, 10, 5, 20);  // Back
        bench.fillRect(15, 30, 5, 10);  // Leg
        bench.fillRect(60, 30, 5, 10);  // Leg
        bench.generateTexture('bg_bench', 80, 40);
        bench.destroy();

        console.log('BootScene: generate pigeon...');
        const pigeon = this.make.graphics({ x: 0, y: 0, add: false });
        pigeon.fillStyle(0x9E9E9E, 1);
        pigeon.fillCircle(20, 20, 10); // Body
        pigeon.fillCircle(30, 15, 6);  // Head
        pigeon.fillStyle(0xFFAB40, 1);
        pigeon.fillTriangle(35, 15, 40, 16, 35, 17); // Beak
        pigeon.generateTexture('bg_pigeon', 40, 30);
        pigeon.destroy();
    }


    createBGLayer(key, color, emoji) {
        const width = 512;
        const height = 600;
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        if (key === 'bg_sky' || key === 'bg_summer_sky') {
            // Sky base
            graphics.fillStyle(color, 1);
            graphics.fillRect(0, 0, width, height);

            if (key === 'bg_summer_sky') {
                // Sun
                graphics.fillStyle(0xFFFF00, 1);
                graphics.fillCircle(450, 60, 40);
            }

            // Clouds
            graphics.fillStyle(0xffffff, key === 'bg_summer_sky' ? 0.9 : 0.8);
            this.drawCloud(graphics, 100, 100);
            this.drawCloud(graphics, 350, 200);
        }

        if (key === 'bg_playground_far' || key === 'bg_park_far') {
            // Far hills
            graphics.fillStyle(color, 1);
            graphics.beginPath();
            graphics.moveTo(0, 600);
            graphics.lineTo(0, 450);
            if (key === 'bg_park_far') {
                graphics.lineTo(128, 300);
                graphics.lineTo(256, 400);
                graphics.lineTo(384, 250);
                graphics.lineTo(512, 450);
            } else {
                graphics.lineTo(128, 390);
                graphics.lineTo(256, 350);
                graphics.lineTo(384, 390);
                graphics.lineTo(512, 450);
            }
            graphics.lineTo(512, 600);
            graphics.closePath();
            graphics.fillPath();

            // Trees
            graphics.fillStyle(key === 'bg_park_far' ? 0x2E7D32 : 0x81C784, 1);
            graphics.fillTriangle(50, 480, 150, 480, 100, 350);
            graphics.fillTriangle(300, 500, 450, 500, 375, 380);
        }

        if (key === 'bg_playground_near' || key === 'bg_park_near') {
            // Near bushes/props
            graphics.fillStyle(color, 1);
            graphics.fillRect(0, 550, width, 50); // Small grass base

            graphics.fillStyle(key === 'bg_park_near' ? 0x1B5E20 : 0x66BB6A, 1);
            for (let i = 0; i < 3; i++) {
                graphics.fillCircle(80 + i * 180, 550, 40);
                graphics.fillCircle(110 + i * 180, 540, 45);
            }

            if (key === 'bg_park_near') {
                // Flowers
                graphics.fillStyle(0xFF5252, 1);
                graphics.fillCircle(150, 560, 5);
                graphics.fillStyle(0xFFFF00, 1);
                graphics.fillCircle(350, 570, 5);
                graphics.fillStyle(0xE040FB, 1);
                graphics.fillCircle(450, 555, 5);
            }
        }

        
        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }


    drawCloud(graphics, x, y) {
        graphics.fillCircle(x, y, 30);
        graphics.fillCircle(x + 30, y, 40);
        graphics.fillCircle(x + 60, y, 30);
    }


}
