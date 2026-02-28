const buttonStyle = {
  padding: '10px 24px',
  borderRadius: '25px',
  fontSize: '1rem',
  fontWeight: '600',
  color: '#fff',
  transition: 'all 0.2s ease',
};

export default function AnimationControls({
  isPlaying,
  speed,
  danceMode,
  danceModes,
  onToggle,
  onSpeedChange,
  onDanceModeChange,
}) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '16px',
      padding: '24px',
      background: 'rgba(255,255,255,0.15)',
      backdropFilter: 'blur(10px)',
      borderRadius: '20px',
      width: '100%',
      maxWidth: '360px',
    }}>
      {/* Play/Pause */}
      <button
        onClick={onToggle}
        aria-label={isPlaying ? '애니메이션 정지' : '애니메이션 시작'}
        style={{
          ...buttonStyle,
          background: isPlaying ? '#e74c3c' : '#2ecc71',
          width: '100%',
        }}
      >
        {isPlaying ? 'Stop' : 'Play'}
      </button>

      {/* Dance mode */}
      <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
        {danceModes.map((mode) => (
          <button
            key={mode}
            onClick={() => onDanceModeChange(mode)}
            aria-pressed={danceMode === mode}
            style={{
              ...buttonStyle,
              flex: 1,
              padding: '8px 12px',
              fontSize: '0.85rem',
              background: danceMode === mode ? '#3498db' : 'rgba(255,255,255,0.2)',
            }}
          >
            {mode === 'dance' ? 'Dance' : mode === 'bounce' ? 'Bounce' : 'Spin'}
          </button>
        ))}
      </div>

      {/* Speed */}
      <div style={{ width: '100%', textAlign: 'center' }}>
        <label
          htmlFor="speed-range"
          style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '6px', display: 'block' }}
        >
          Speed: {speed.toFixed(1)}x
        </label>
        <input
          id="speed-range"
          type="range"
          min="0.3"
          max="3"
          step="0.1"
          value={speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#3498db' }}
          aria-label="애니메이션 속도 조절"
        />
      </div>

      <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem', margin: 0 }}>
        Space to play/pause
      </p>
    </div>
  );
}
