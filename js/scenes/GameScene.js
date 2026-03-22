class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    init(data) {
        this.stageId = data.stage || 1;
        this.config = STAGE_CONFIG[this.stageId];
        this.score = 0;
        this.distance = 0;
        this.isGameOver = false;
        this.gameSpeed = 1;
        this.soundManager = window.soundManager;
    }

    create() {
        const { width, height } = this.scale;

        // SoundManager context fix
        if (this.soundManager) this.soundManager.scene = this;

        // Backgrounds (Parallax)
        this.backgrounds = [];
        this.config.parallaxLayers.forEach(layer => {
            let key = layer.key;
            // Fallback if PNG asset failed to load (CORS issue)
            if (!this.textures.exists(key)) {
                key = (this.scene.key === 'GameScene' && this.config.id === 1) ? 'bg_sky' : 'bg_summer_sky';
                if (!this.textures.exists(key)) key = 'bg_sky'; // Default fallback
            }
            
            const tile = this.add.tileSprite(0, 0, width, height, key).setOrigin(0, 0);
            tile.setScrollFactor(0);
            
            const scale = height / tile.height;
            tile.setScale(scale);
            
            this.backgrounds.push({ tile, factor: layer.scrollFactor });
        });


        // Ground (Invisible physics body)
        this.ground = this.add.rectangle(width/2, height - 20, width, 40, 0x000000, 0);
        this.physics.add.existing(this.ground, true);

        // Player
        this.player = new Player(this, 150, height - 100);
        this.physics.add.collider(this.player, this.ground);

        // Groups
        this.obstacles = this.add.group({ runChildUpdate: false });
        this.items = this.add.group({ runChildUpdate: false });

        // HUD
        this.createHUD();

        // Tutorial Text
        this.tutorialTxt = this.add.text(width/2, height/2 - 100, '스와이프로 장애물을 피해요!', {
            fontSize: '32px',
            color: '#333333',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.time.delayedCall(3000, () => {
            this.tweens.add({ targets: this.tutorialTxt, alpha: 0, duration: 1000 });
        });


        // Input
        this.touchInput = new TouchInput(this);
        this.events.on('swipe_up', () => this.player.jump());
        this.events.on('swipe_down', () => this.player.slide());

        // Event Listeners
        this.events.on('player_hit', () => {
            this.gameSpeed = 0;
            this.tweens.pauseAll();
        });
        this.events.on('player_recovered', () => {
            this.gameSpeed = 1;
            this.tweens.resumeAll();
        });

        // Collisions
        this.physics.add.overlap(this.player, this.obstacles, (p, o) => {
            if (!this.player.isHit) {
                // Check if slide was successful for slide-action obstacles (e.g., puddle, pigeon)
                if (o.config.action === 'slide' && this.player.isSliding) {
                    // Passed successfully
                } else {
                    o.body.enable = false; // Prevent multiple hits
                    this.player.hit();
                }
            }
        });

        this.physics.add.overlap(this.player, this.items, (p, i) => {
            if (!i.active) return;
            i.setActive(false);
            i.body.enable = false;
            this.score += i.config.score;
            this.updateHUD();
            i.collect();
            this.player.collect();
        });

        // Spawn Timers
        this.spawnTimer = this.time.addEvent({
            delay: 1500,
            callback: this.spawnObstacle,
            callbackScope: this,
            loop: true
        });

        this.itemTimer = this.time.addEvent({
            delay: 1000,
            callback: this.spawnItem,
            callbackScope: this,
            loop: true
        });
    }

    createHUD() {
        const { width } = this.scale;
        this.scoreText = this.add.text(40, 40, `점수: ${this.score}`, {
            fontSize: '32px',
            color: '#333333',
            fontStyle: 'bold'
        });

        // Progress Bar
        this.add.text(width - 250, 40, '도착지점', { fontSize: '20px', color: '#666' });
        this.progressBarBg = this.add.rectangle(width - 250, 70, 200, 20, 0xeeeeee).setOrigin(0, 0.5);
        this.progressBar = this.add.rectangle(width - 250, 70, 0, 20, 0xFFAB91).setOrigin(0, 0.5);
    }

    updateHUD() {
        this.scoreText.setText(`점수: ${this.score}`);
        const progress = Math.min(this.distance / this.config.goalDistance, 1);
        this.progressBar.width = progress * 200;
    }

    spawnObstacle() {
        if (this.gameSpeed === 0) return;
        const config = Phaser.Math.RND.pick(this.config.obstacles);
        const y = config.action === 'jump' ? this.scale.height - 60 : this.scale.height - 30;
        const obstacle = new Obstacle(this, this.scale.width + 100, y, config);
        this.obstacles.add(obstacle);
    }

    spawnItem() {
        if (this.gameSpeed === 0) return;
        const config = Phaser.Math.RND.pick(this.config.items);
        const y = this.scale.height - 100 - Math.random() * 150;
        const item = new Item(this, this.scale.width + 100, y, config);
        this.items.add(item);
    }

    update(time, delta) {
        if (this.isGameOver) return;

        this.player.update();
        this.touchInput.update();

        if (this.gameSpeed > 0) {
            const dt = Math.min(delta, 100) / 1000;
            this.distance += this.config.speed * dt;
            this.updateHUD();

            // Parallax
            this.backgrounds.forEach(bg => {
                bg.tile.tilePositionX += this.config.speed * bg.factor * dt;
            });

            // Update children manually if they aren't updated by groups
            this.obstacles.children.iterate(child => {
                if (child) child.update(this.config.speed * dt);
            });
            this.items.children.iterate(child => {
                if (child) child.update(this.config.speed * dt);
            });
        }

        // Progress check
        if (this.distance >= this.config.goalDistance) {
            this.finishStage();
        }
    }

    finishStage() {
        this.isGameOver = true;
        this.gameSpeed = 0;
        this.cameras.main.fadeOut(1000, 255, 255, 255);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('MiniGameScene', { 
                stage: this.stageId,
                score: this.score 
            });
        });
    }
}
