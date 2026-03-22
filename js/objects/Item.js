class Item extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config) {
        super(scene, x, y, 'item');
        
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.config = config;
        this.body.setAllowGravity(false);

        // Visual placeholder
        const emoji = {
            'candy': '🍬',
            'cookie': '🍪',
            'icecream': '🍦'
        }[config.type] || '⭐';

        this.bubble = scene.add.circle(0, 0, 30, config.color || 0xFFF9C4);
        this.bubble.setStrokeStyle(2, 0xFFFFFF);
        this.label = scene.add.text(0, 0, emoji, { fontSize: '30px' }).setOrigin(0.5);
        
        this.container = scene.add.container(x, y, [this.bubble, this.label]);
        this.setVisible(false);
        
        this.body.setCircle(30);

        // Floating animation
        scene.tweens.add({
            targets: this.container,
            y: y - 10,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    update(speed) {
        this.x -= speed * (this.scene.gameSpeed || 1);
        this.container.x = this.x;
        
        if (this.x < -100) {
            this.container.destroy();
            this.destroy();
        }
    }

    collect() {
        this.scene.tweens.add({
            targets: this.container,
            y: this.container.y - 100,
            scale: 1.5,
            alpha: 0,
            duration: 500,
            onComplete: () => {
                this.destroy();
                this.container.destroy();
            }
        });
    }
}
