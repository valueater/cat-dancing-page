// 진행 저장 (스테이지별 별, 잠금 해제)
const KEY = 'nakyung-run-save';

export function loadSave() {
    try {
        return Object.assign({ stars: {}, unlocked: 1 }, JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch (e) {
        return { stars: {}, unlocked: 1 };
    }
}

export function recordResult(stageId, stars, maxStage) {
    const s = loadSave();
    s.stars[stageId] = Math.max(s.stars[stageId] || 0, stars);
    s.unlocked = Math.min(Math.max(s.unlocked, stageId + 1), maxStage);
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
}
