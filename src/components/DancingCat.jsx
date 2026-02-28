import '../styles/animations.css';

export default function DancingCat({ isPlaying, danceMode, speedDuration }) {
  const pausedClass = isPlaying ? '' : 'paused';

  return (
    <div
      className={`${danceMode === 'dance' ? 'dancing' : danceMode === 'bounce' ? 'bouncing' : 'spinning'} ${pausedClass}`}
      style={{ '--speed': speedDuration }}
    >
      <svg
        viewBox="0 0 200 220"
        width="200"
        height="220"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Dancing cat"
        style={{ overflow: 'visible' }}
      >
        {/* Left ear */}
        <polygon points="55,70 70,30 85,70" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />
        <polygon points="62,65 70,40 78,65" fill="#ffcccc" />

        {/* Right ear */}
        <polygon points="115,70 130,30 145,70" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />
        <polygon points="122,65 130,40 138,65" fill="#ffcccc" />

        {/* Head */}
        <ellipse cx="100" cy="90" rx="50" ry="40" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />

        {/* Eyes */}
        <g className={`eye-blinking ${pausedClass}`}>
          <ellipse cx="82" cy="85" rx="8" ry="9" fill="white" />
          <ellipse cx="82" cy="86" rx="5" ry="6" fill="#333" />
          <circle cx="80" cy="84" r="2" fill="white" />
        </g>
        <g className={`eye-blinking ${pausedClass}`} style={{ animationDelay: '0.1s' }}>
          <ellipse cx="118" cy="85" rx="8" ry="9" fill="white" />
          <ellipse cx="118" cy="86" rx="5" ry="6" fill="#333" />
          <circle cx="116" cy="84" r="2" fill="white" />
        </g>

        {/* Nose */}
        <polygon points="100,95 96,100 104,100" fill="#ff6699" />

        {/* Mouth */}
        <path d="M96,100 Q100,108 104,100" fill="none" stroke="#e68a2e" strokeWidth="1.5" />
        <path d="M92,103 Q96,106 100,103" fill="none" stroke="#e68a2e" strokeWidth="1" />
        <path d="M100,103 Q104,106 108,103" fill="none" stroke="#e68a2e" strokeWidth="1" />

        {/* Whiskers */}
        <line x1="55" y1="92" x2="78" y2="95" stroke="#e68a2e" strokeWidth="1.5" />
        <line x1="55" y1="100" x2="78" y2="100" stroke="#e68a2e" strokeWidth="1.5" />
        <line x1="55" y1="108" x2="78" y2="105" stroke="#e68a2e" strokeWidth="1.5" />
        <line x1="145" y1="92" x2="122" y2="95" stroke="#e68a2e" strokeWidth="1.5" />
        <line x1="145" y1="100" x2="122" y2="100" stroke="#e68a2e" strokeWidth="1.5" />
        <line x1="145" y1="108" x2="122" y2="105" stroke="#e68a2e" strokeWidth="1.5" />

        {/* Body */}
        <ellipse cx="100" cy="155" rx="40" ry="45" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />

        {/* Belly */}
        <ellipse cx="100" cy="160" rx="25" ry="30" fill="#ffcc80" />

        {/* Left paw */}
        <g className={`paw-waving ${pausedClass}`}>
          <rect x="58" y="148" width="16" height="35" rx="8" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />
          <ellipse cx="66" cy="185" rx="10" ry="6" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />
        </g>

        {/* Right paw */}
        <g className={`paw-waving ${pausedClass}`} style={{ animationDelay: '0.25s' }}>
          <rect x="126" y="148" width="16" height="35" rx="8" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />
          <ellipse cx="134" cy="185" rx="10" ry="6" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />
        </g>

        {/* Feet */}
        <ellipse cx="82" cy="200" rx="14" ry="8" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />
        <ellipse cx="118" cy="200" rx="14" ry="8" fill="#ff9933" stroke="#e68a2e" strokeWidth="2" />

        {/* Tail */}
        <g className={`tail-wagging ${pausedClass}`} style={{ transformOrigin: '140px 170px' }}>
          <path
            d="M140,170 Q165,140 155,110 Q150,95 160,85"
            fill="none"
            stroke="#ff9933"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="160" cy="85" r="5" fill="#ff9933" />
        </g>

        {/* Cheeks */}
        <circle cx="70" cy="100" r="8" fill="#ffcccc" opacity="0.6" />
        <circle cx="130" cy="100" r="8" fill="#ffcccc" opacity="0.6" />
      </svg>
    </div>
  );
}
