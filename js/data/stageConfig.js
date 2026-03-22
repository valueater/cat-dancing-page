const STAGE_CONFIG = {
    1: {
        id: 1,
        title: "놀이터",
        description: "미끄럼틀과 그네가 있는 놀이터",
        speed: 300,
        goalDistance: 3000,
        bgColors: [0xFFCC80, 0xFFE0B2], // Autumn colors
        parallaxLayers: [
            { key: 'bg_autumn', scrollFactor: 1.0, color: 0xffffff }
        ],
        obstacles: [
            { type: 'puddle', action: 'slide', width: 100, height: 20 },
            { type: 'toy', action: 'jump', width: 40, height: 40 },
            { type: 'ball', action: 'jump', width: 50, height: 50 }
        ],
        items: [
            { type: 'candy', score: 10, color: 0xFFB74D },
            { type: 'cookie', score: 20, color: 0x8D6E63 },
            { type: 'icecream', score: 50, color: 0xF06292 }
        ],
        miniGame: {
            type: 'match_color',
            task: '같은 색깔의 사탕을 골라보세요!'
        }
    },

    2: {
        id: 2,
        title: "공원",
        description: "푸른 나무와 벤치가 있는 여름 공원",
        speed: 350,
        goalDistance: 4000,
        bgColors: [0x4FC3F7, 0x81D4FA], // Summer sky
        parallaxLayers: [
            { key: 'bg_summer', scrollFactor: 1.0, color: 0xffffff }
        ],
        obstacles: [
            { type: 'bench', action: 'jump', width: 80, height: 40 },
            { type: 'pigeon', action: 'slide', width: 40, height: 30 }
        ],
        items: [
            { type: 'candy', score: 10, color: 0xFFB74D },
            { type: 'cookie', score: 20, color: 0x8D6E63 },
            { type: 'icecream', score: 50, color: 0xF06292 }
        ],
        miniGame: {
            type: 'count_items',
            task: '지금까지 아이스크림을 몇 개 모았을까?'
        }
    }
};
