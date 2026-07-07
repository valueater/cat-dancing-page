// 게임 전역 상수 — 크기·판정은 전부 여기 상수로 통제 (스케일에 얽힌 값 금지)
export const GAME_W = 720;
export const GAME_H = 1280;
export const LANES = [150, 360, 570];      // 3레인 중심 x
export const PLAYER_Y = 1020;              // 플레이어 고정 y
export const HIT_BAND = 62;                // 아이템-플레이어 충돌 y 허용폭
export const FONT = '"Jua", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

export const COLORS = [
    { name: '빨간색', color: 0xE53935 },
    { name: '파란색', color: 0x1E88E5 },
    { name: '노란색', color: 0xFDD835 },
    { name: '초록색', color: 0x43A047 },
    { name: '보라색', color: 0x8E24AA }
];

export const WORDS = [
    { word: '사과', emoji: '🍎' },
    { word: '포도', emoji: '🍇' },
    { word: '우유', emoji: '🥛' },
    { word: '딸기', emoji: '🍓' },
    { word: '과자', emoji: '🍪' },
    { word: '수박', emoji: '🍉' },
    { word: '치즈', emoji: '🧀' },
    { word: '바나나', emoji: '🍌' }
];

export const STAGES = {
    1: {
        id: 1, title: '놀이터', icon: '🛝', mission: 'color', miniGame: 'color',
        speed: 320, rowGap: 360, targetCount: 4,
        obstacles: ['⚽', '🧸', '🪣'],
        props: ['🛝', '🎠', '🌼', '🌷', '⚽'],
        theme: { side: 0x93CD7E, sideDark: 0x7CB868, path: 0xF6E7C1, edge: 0xE0C98F, dot: 0xEAD7A8 },
        bgm: [523, 587, 659, 784, 880]
    },
    2: {
        id: 2, title: '공원', icon: '🌳', mission: 'number', miniGame: 'count',
        speed: 355, rowGap: 350, targetCount: 5,
        obstacles: ['🐦', '🐕', '🍂'],
        props: ['🌳', '⛲', '🍁', '🐿️', '🌰'],
        theme: { side: 0x7CB868, sideDark: 0x63A050, path: 0xD9CBA8, edge: 0xBFA97E, dot: 0xCBB98F },
        bgm: [440, 494, 554, 659, 740]
    },
    3: {
        id: 3, title: '마트', icon: '🛒', mission: 'hangul', miniGame: 'hangul',
        speed: 385, rowGap: 340, targetCount: 3,
        obstacles: ['🛒', '📦', '🍌'],
        props: ['🧃', '🍞', '🥫', '🧺', '🍩'],
        theme: { side: 0xFFD9A0, sideDark: 0xF2C486, path: 0xEDEDF5, edge: 0xD5D5E5, dot: 0xDFDFEC },
        bgm: [587, 659, 740, 880, 988]
    }
};
