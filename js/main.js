const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 1024,
    height: 600,
    backgroundColor: '#ffffff',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1024,
        height: 600
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1200 },
            debug: false
        }
    },
    scene: [
        BootScene,
        TitleScene,
        StageSelectScene,
        GameScene,
        MiniGameScene,
        ResultScene
    ]
};

console.log('Phaser Game Initializing...');
const game = new Phaser.Game(config);

window.soundManager = null; // Global instance placeholder

