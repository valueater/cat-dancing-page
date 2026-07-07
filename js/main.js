import { GAME_W, GAME_H } from './config.js';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import MapScene from './scenes/MapScene.js';
import RunScene from './scenes/RunScene.js';
import MiniGameScene from './scenes/MiniGameScene.js';
import ResultScene from './scenes/ResultScene.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_W,
    height: GAME_H,
    backgroundColor: '#BEE7F5',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [BootScene, TitleScene, MapScene, RunScene, MiniGameScene, ResultScene]
};

// Jua 폰트 로드 후 시작 (캔버스 텍스트 폰트 깨짐 방지)
const boot = () => { window.game = new Phaser.Game(config); };
if (document.fonts && document.fonts.load) {
    Promise.race([
        Promise.all([document.fonts.load('64px "Jua"'), document.fonts.ready]),
        new Promise(r => setTimeout(r, 2500))
    ]).then(boot);
} else {
    boot();
}
