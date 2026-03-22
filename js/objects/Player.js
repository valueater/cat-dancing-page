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
        // The original character.png might be tall, let's target about 120-150px height
        this.setDisplaySize(100, 150);
        this.body.setSize(60, 130);
        this.body.setOffset(20, 20);
        
        // Bobbing animation to simulate running
        this.bobbingTween = scene.tweens.add({
            targets: this,
            displayHeight: 155,
            displayWidth: 105,
            duration: 200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Face emoji - we'll keep it as an overlay but hide it by default
        // since the character already has a face.
        this.face = scene.add.text(0, -50, '', { fontSize: '32px' }).setOrigin(0.5);
        this.container = scene.add.container(x, y, [this.face]);
    }

    update() {
        if (this.isHit) return;

        this.container.x = this.x;
        this.container.y = this.y;

        // Update animation logic based on state
        if (this.body.onFloor()) {
            if (this.isJumping) {
                this.isJumping = false;
                this.canDoubleJump = false;
                this.setGravityY(1200); // 착지 시 원래 중력 복구
                this.face.setText('😊');
            }
        }
    }

    jump() {
        if (this.isSliding || this.isHit) return;

        if (this.body.onFloor()) {
            this.setVelocityY(-650);
            this.setGravityY(500); // 체공 시간 늘려서 수평 이동거리 증가
            this.isJumping = true;
            this.canDoubleJump = true;
            this.face.setText('😮');
            this.scene.soundManager.play('jump');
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
            this.bobbingTween.pause();
            this.setScale(this.scaleX * 1.2, this.scaleY * 0.5); // Squash
            this.body.setSize(120, 60);
            this.body.setOffset(-10, 90);
            this.face.setText('😆');
            this.face.y = 0;

            this.scene.time.delayedCall(800, () => {
                this.isSliding = false;
                this.setScale(this.scaleX / 1.2, this.scaleY / 0.5); // Restore
                this.setDisplaySize(100, 150); // Hard reset to be safe
                this.body.setSize(60, 130);
                this.body.setOffset(20, 20);
                this.face.setText('');
                this.face.y = -50;
                this.bobbingTween.resume();
            });
        }
    }

    hit() {
        if (this.isHit) return;

        this.isHit = true;
        this.face.setText('앗!');
        this.setAlpha(0.5); // Visual hint for hit
        this.scene.soundManager.play('hit');
        
        // Pause movement (handled by GameScene)
        this.scene.events.emit('player_hit');

        this.scene.time.delayedCall(1500, () => {
            this.isHit = false;
            this.setAlpha(1);
            this.face.setText('😊');
            this.scene.events.emit('player_recovered');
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
