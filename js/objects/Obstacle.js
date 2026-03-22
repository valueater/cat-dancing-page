class Obstacle extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, config) {
        super(scene, x, y, 'obstacle');
        
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.config = config;
        this.body.setAllowGravity(false);
        this.body.setImmovable(true);

        // Visual representation
        const textureKey = `bg_${config.type}`;
        const hasTexture = scene.textures.exists(textureKey);

        if (hasTexture) {
            this.setTexture(textureKey);
            this.setDisplaySize(config.width, config.height);
            this.setVisible(true);
        } else {
            // Visual placeholder fallback
            const color = config.action === 'jump' ? 0xff5252 : 0x4fc3f7;
            this.rect = scene.add.rectangle(0, 0, config.width, config.height, color);
            this.rect.setAlpha(0.6);
            this.rect.setStrokeStyle(2, 0xffffff);

            const emojis = {
                'puddle': '💧',
                'toy': '🧸',
                'ball': '⚽',
                'bench': '🪑',
                'pigeon': '🐦'
            };
            const emoji = emojis[config.type] || '📦';
            this.label = scene.add.text(0, 0, emoji, { fontSize: '24px' }).setOrigin(0.5);
            
            this.container = scene.add.container(x, y, [this.rect, this.label]);
            this.setVisible(false);
        }
        
        this.body.setSize(config.width, config.height);
        this.body.setOffset(0, 0);
    }

    update(speed) {
        this.x -= speed * (this.scene.gameSpeed || 1);
        if (this.container) {
            this.container.x = this.x;
            this.container.y = this.y;
        }
        
        if (this.x < -100) {
            if (this.container) this.container.destroy();
            this.destroy();
        }
    }
}
