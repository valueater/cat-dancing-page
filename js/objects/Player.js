class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        const texture = scene.textures.exists('player_character') ? 'player_character' : 'player_run';
        super(scene, x, y, texture);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        this.setGravityY(1200);
        this.isJumping = false;
        this.isSliding = false;
        this.isHit = false;
        this.canDoubleJump = false;

        // Scale high-res character to game size
        this.targetWidth = 100;
        this.targetHeight = 150;
        this.setDisplaySize(this.targetWidth, this.targetHeight);
        this.body.setSize(60, 130);
        this.body.setOffset(20, 20);
        
        // Shadow
        this.shadow = scene.add.graphics();
        this.shadow.setAlpha(0.3);
        
        // Particles (Use a bright color and larger scale)
        this.particles = scene.add.particles(0, 0, 'item', {
            scale: { start: 0.3, end: 0 },
            alpha: { start: 0.8, end: 0 },
            speed: { min: 80, max: 150 },
            angle: { min: 160, max: 200 },
            lifespan: 500,
            frequency: -1,
            tint: 0xFFD54F // Bright yellow/dust color
        });

        // Running animation tilt
        this.runTween = scene.tweens.add({
            targets: this,
            displayHeight: this.targetHeight + 5,
            duration: 150,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Face emoji overlay
        this.face = scene.add.text(0, -50, '', { fontSize: '32px' }).setOrigin(0.5);
        this.container = scene.add.container(x, y, [this.face]);
    }

    update() {
        if (this.isHit) {
            this.shadow.clear();
            return;
        }

        this.container.x = this.x;
        this.container.y = this.y;

        const onFloor = this.body.onFloor();

        // Update Animation State
        if (onFloor) {
            if (this.isJumping) {
                this.isJumping = false;
                this.canDoubleJump = false;
                this.setGravityY(1200);
                this.face.setText('😊');
                this.runTween.resume();
                // Landing squash
                this.scene.tweens.add({
                    targets: this,
                    displayHeight: this.targetHeight * 0.8,
                    displayWidth: this.targetWidth * 1.2,
                    duration: 100,
                    yoyo: true,
                    ease: 'Quad.easeOut'
                });
            }
            
            // Emit running particles
            if (!this.isSliding && Math.random() > 0.7) {
                this.particles.emitParticleAt(this.x - 20, this.y + 70);
            }
        } else {
            this.runTween.pause();
            // Upward/Downward tilt
            if (this.body.velocity.y < 0) {
                this.angle = -10;
            } else {
                this.angle = 10;
            }
        }

        // Draw Shadow
        this.updateShadow(onFloor);
    }

    updateShadow(onFloor) {
        this.shadow.clear();
        this.shadow.fillStyle(0x000000, 1);
        
        const groundY = this.scene.ground.y - 20;
        const distance = groundY - this.y;
        const scale = Phaser.Math.Clamp(1 - (distance / 300), 0.2, 1);
        
        this.shadow.fillEllipse(this.x, groundY, 60 * scale, 15 * scale);
    }

    jump() {
        if (this.isSliding || this.isHit) return;

        if (this.body.onFloor()) {
            this.setVelocityY(-650);
            this.setGravityY(500); 
            this.isJumping = true;
            this.canDoubleJump = true;
            this.face.setText('😮');
            this.scene.soundManager.play('jump');
            
            // Jump stretch
            this.scene.tweens.add({
                targets: this,
                displayHeight: this.targetHeight * 1.3,
                displayWidth: this.targetWidth * 0.8,
                duration: 150,
                yoyo: true,
                ease: 'Quad.easeOut'
            });
        } else if (this.canDoubleJump) {
            this.setVelocityY(-500);
            this.canDoubleJump = false;
            this.face.setText('🌟');
            this.scene.soundManager.play('jump');
        }
    }

    slide() {
        if (this.body.onFloor() && !this.isJumping && !this.isSliding && !this.isHit) {
            this.isSliding = true;
            this.runTween.pause();
            this.angle = 0;
            
            this.scene.tweens.add({
                targets: this,
                displayHeight: this.targetHeight * 0.5,
                displayWidth: this.targetWidth * 1.4,
                angle: 15,
                duration: 200,
                ease: 'Quad.easeOut'
            });
            
            this.body.setSize(120, 60);
            this.body.setOffset(-10, 90);
            this.face.setText('😆');
            this.face.y = 0;

            this.scene.time.delayedCall(800, () => {
                this.isSliding = false;
                this.setDisplaySize(this.targetWidth, this.targetHeight);
                this.angle = 0;
                this.body.setSize(60, 130);
                this.body.setOffset(20, 20);
                this.face.setText('');
                this.face.y = -50;
                this.runTween.resume();
            });
        }
    }

    hit() {
        if (this.isHit) return;

        this.isHit = true;
        this.runTween.pause();
        this.face.setText('앗!');
        this.setAlpha(0.5); 
        this.scene.soundManager.play('hit');
        
        this.scene.events.emit('player_hit');

        this.scene.time.delayedCall(1500, () => {
            this.isHit = false;
            this.setAlpha(1);
            this.face.setText('😊');
            this.scene.events.emit('player_recovered');
            this.runTween.resume();
        });
    }

    collect() {
        this.face.setText('✨');
        this.scene.soundManager.play('collect');
        this.scene.time.delayedCall(500, () => {
            if (!this.isHit && !this.isJumping && !this.isSliding) {
                this.face.setText('😊');
            }
        });
    }
}
