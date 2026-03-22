class TouchInput {
    constructor(scene) {
        this.scene = scene;
        this.startX = 0;
        this.startY = 0;
        this.threshold = 50; // Minimum distance to be considered a swipe
        
        this.scene.input.on('pointerdown', (pointer) => {
            this.startX = pointer.x;
            this.startY = pointer.y;
        });

        this.scene.input.on('pointerup', (pointer) => {
            const deltaX = pointer.x - this.startX;
            const deltaY = pointer.y - this.startY;

            if (Math.abs(deltaY) > Math.abs(deltaX)) {
                if (Math.abs(deltaY) > this.threshold) {
                    if (deltaY < 0) {
                        this.scene.events.emit('swipe_up');
                    } else {
                        this.scene.events.emit('swipe_down');
                    }
                }
            }
        });
        
        // Add keyboard fallbacks
        this.cursors = this.scene.input.keyboard.createCursorKeys();
        this.spaceBar = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.spaceBar)) {
            this.scene.events.emit('swipe_up');
        }
        if (Phaser.Input.Keyboard.JustDown(this.cursors.down)) {
            this.scene.events.emit('swipe_down');
        }
    }
}
