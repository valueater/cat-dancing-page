import { COLORS } from '../config.js';

export default class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }

    preload() {
        this.load.image('nakyung', 'assets/nakyung.png');
        this.load.image('title_bg', 'assets/title.jpg');
        this.load.image('map_bg', 'assets/map.jpg');
    }

    create() {
        // 컨페티/파티클용 사각 점
        const dot = this.make.graphics({ add: false });
        dot.fillStyle(0xffffff, 1);
        dot.fillRect(0, 0, 14, 14);
        dot.generateTexture('dot', 14, 14);
        dot.destroy();

        // 반짝임
        const spark = this.make.graphics({ add: false });
        spark.fillStyle(0xffffff, 1);
        spark.fillCircle(8, 8, 8);
        spark.generateTexture('spark', 16, 16);
        spark.destroy();

        // 색깔 사탕 텍스처 (색상 인덱스별)
        COLORS.forEach((c, i) => {
            const g = this.make.graphics({ add: false });
            g.fillStyle(c.color, 1);
            g.fillTriangle(4, 26, 30, 46, 4, 66);      // 왼쪽 포장
            g.fillTriangle(116, 26, 90, 46, 116, 66);  // 오른쪽 포장
            g.fillCircle(60, 46, 36);
            g.lineStyle(5, 0xffffff, 0.9);
            g.strokeCircle(60, 46, 36);
            g.fillStyle(0xffffff, 0.45);
            g.fillCircle(48, 34, 11);                  // 하이라이트
            g.generateTexture(`candy_${i}`, 120, 92);
            g.destroy();
        });

        // 캐릭터 원형 뱃지 (일러스트에서 얼굴·상체 원형 크롭)
        const src = this.textures.get('nakyung').getSourceImage();
        const S = 320;
        const cnv = this.textures.createCanvas('nakyung_badge', S, S);
        const ctx = cnv.getContext();
        ctx.beginPath();
        ctx.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2);
        ctx.clip();
        const cx = 170, cy = 220, r = 150; // 원본(341x512) 기준 크롭 중심·반경
        ctx.drawImage(src, cx - r, cy - r, r * 2, r * 2, 0, 0, S, S);
        cnv.refresh();

        this.scene.start('Title');
    }
}
