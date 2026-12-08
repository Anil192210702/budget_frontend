export default function InteractiveAuthCharacter({
  focusedField = 'none',
  inputLength = 0,
  isPasswordVisible = false,
}) {
  const isPasswordMode =
    focusedField === 'password' || focusedField === 'confirmPassword';
  const isLookingAtForm =
    focusedField === 'fullName' ||
    focusedField === 'email' ||
    focusedField === 'phone';

  const typingOffset = isLookingAtForm ? Math.min(inputLength, 24) * 0.1 : 0;
  const pupilX = isLookingAtForm ? 4 + typingOffset : 0;
  const pupilY =
    focusedField === 'fullName'
      ? -1.2
      : focusedField === 'phone'
      ? 1.2
      : 0;

  const headTransform = isPasswordMode
    ? 'translate(0px, 2px) rotate(0deg)'
    : isLookingAtForm
    ? 'translate(3px, 0px) rotate(3.5deg)'
    : 'translate(0px, 0px) rotate(0deg)';

  const handsCovered = isPasswordMode && !isPasswordVisible;
  const handsPeeking = isPasswordMode && isPasswordVisible;

  // Anatomically connected arms pivoting from the shoulders:
  // Resting: arms relaxed along sides; Privacy: arms raise from shoulders so hands cover eyes naturally.
  const leftArmTransform = handsCovered
    ? 'rotate(-138deg)'
    : handsPeeking
    ? 'rotate(-108deg)'
    : 'rotate(0deg)';

  const rightArmTransform = handsCovered
    ? 'rotate(138deg)'
    : handsPeeking
    ? 'rotate(108deg)'
    : 'rotate(0deg)';

  return (
    <div className="auth-character-stage" aria-hidden="true">
      <svg
        viewBox="0 0 260 225"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="auth-character-svg"
      >
        <defs>
          <radialGradient id="charSkin" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFE5CE" />
            <stop offset="68%" stopColor="#F5C49E" />
            <stop offset="100%" stopColor="#E1A276" />
          </radialGradient>

          <linearGradient id="charJacket" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="60%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>

          <linearGradient id="charShirt" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>

          <linearGradient id="charHair" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          <radialGradient id="charShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft Ground Shadow */}
        <ellipse cx="130" cy="214" rx="70" ry="8" fill="url(#charShadow)" />

        {/* Subtle Soft Halo */}
        <circle cx="130" cy="112" r="88" fill="#FFFFFF" fillOpacity="0.07" />

        {/* ======================================================
            TORSO & PROFESSIONAL BLUE/WHITE OUTFIT
           ====================================================== */}
        <g className="char-torso-breathe">
          {/* Neck */}
          <rect x="117" y="122" width="26" height="22" rx="11" fill="#E6B087" />
          <path d="M117 132 Q130 139 143 132" fill="#D4956A" opacity="0.45" />

          {/* Crisp White Inner Shirt */}
          <path
            d="M98 144 C110 136 150 136 162 144 L168 206 H92 Z"
            fill="url(#charShirt)"
          />

          {/* Blue Blazer Torso */}
          <path
            d="M72 206 C74 166 86 142 110 140 L124 176 L130 158 L136 176 L150 140 C174 142 186 166 188 206 Z"
            fill="url(#charJacket)"
          />

          {/* Lapels */}
          <path d="M110 140 L124 176 L108 180 L100 152 Z" fill="#1E40AF" />
          <path d="M150 140 L136 176 L152 180 L160 152 Z" fill="#1E40AF" />
        </g>

        {/* ======================================================
            HEAD, EARS, HAIR, EXPRESSIVE EYES & MOUTH
           ====================================================== */}
        <g
          style={{
            transform: headTransform,
            transformOrigin: '130px 100px',
            transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Ears */}
          <circle cx="84" cy="86" r="9.5" fill="#EBB48C" />
          <circle cx="84" cy="86" r="5" fill="#D99B72" opacity="0.55" />
          <circle cx="176" cy="86" r="9.5" fill="#EBB48C" />
          <circle cx="176" cy="86" r="5" fill="#D99B72" opacity="0.55" />

          {/* Rounded Head */}
          <rect x="88" y="38" width="84" height="90" rx="41" fill="url(#charSkin)" />

          {/* Soft Cheek Blush */}
          <ellipse cx="104" cy="96" rx="7.5" ry="4" fill="#F87171" opacity="0.2" />
          <ellipse cx="156" cy="96" rx="7.5" ry="4" fill="#F87171" opacity="0.2" />

          {/* Hair */}
          <path
            d="M85 74 C83 42 102 24 132 24 C161 24 178 42 175 74 C169 58 155 51 135 51 C116 51 103 53 93 64 C90 67 87 70 85 74 Z"
            fill="url(#charHair)"
          />
          <path
            d="M106 33 C121 28 142 29 154 37"
            stroke="#64748B"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Eyebrows */}
          <path
            d={
              handsPeeking
                ? 'M102 65 Q111 60 119 64'
                : 'M102 68 Q111 65 119 68'
            }
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d={
              handsPeeking
                ? 'M141 64 Q149 60 158 65'
                : 'M141 68 Q149 65 158 68'
            }
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Eyes */}
          <g className={!handsCovered ? 'auth-char-blink' : ''}>
            {handsCovered ? (
              <>
                <path
                  d="M102 82 Q111 87 119 82"
                  stroke="#0F172A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M141 82 Q149 87 158 82"
                  stroke="#0F172A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <ellipse cx="111" cy="82" rx="8.5" ry="9.5" fill="#FFFFFF" />
                <ellipse cx="149" cy="82" rx="8.5" ry="9.5" fill="#FFFFFF" />

                <g
                  style={{
                    transform: `translate(${pupilX}px, ${pupilY}px)`,
                    transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <circle cx="111" cy="82" r="4.8" fill="#1E293B" />
                  <circle cx="149" cy="82" r="4.8" fill="#1E293B" />
                  <circle cx="112.8" cy="80" r="1.7" fill="#FFFFFF" />
                  <circle cx="150.8" cy="80" r="1.7" fill="#FFFFFF" />
                </g>
              </>
            )}
          </g>

          {/* Nose */}
          <path
            d="M129 89 Q132 94 128 97"
            stroke="#D4956A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Smile */}
          {handsCovered ? (
            <path
              d="M122 107 Q130 111 138 107"
              stroke="#7C2D12"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ) : handsPeeking ? (
            <ellipse cx="130" cy="108" rx="4.5" ry="3.5" fill="#991B1B" />
          ) : (
            <path
              d="M118 105 Q130 115 142 105"
              stroke="#7C2D12"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* ======================================================
            CONNECTED ARMS & PROPORTIONAL HANDS
            Anchored at shoulders (80,152) and (180,152)
           ====================================================== */}
        {/* Left Arm + Hand */}
        <g
          style={{
            transform: leftArmTransform,
            transformOrigin: '80px 152px',
            transition: 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Sleeve / Arm */}
          <path
            d="M80 152 C70 172 72 192 80 206"
            stroke="#1D4ED8"
            strokeWidth="17"
            strokeLinecap="round"
          />
          {/* White Cuff */}
          <rect x="72" y="200" width="16" height="5" rx="2.5" fill="#FFFFFF" />
          {/* Proportional Hand */}
          <rect
            x="71"
            y="204"
            width="18"
            height="19"
            rx="8"
            fill="url(#charSkin)"
            stroke="#D99B72"
            strokeWidth="1"
          />
        </g>

        {/* Right Arm + Hand */}
        <g
          style={{
            transform: rightArmTransform,
            transformOrigin: '180px 152px',
            transition: 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Sleeve / Arm */}
          <path
            d="M180 152 C190 172 188 192 180 206"
            stroke="#1D4ED8"
            strokeWidth="17"
            strokeLinecap="round"
          />
          {/* White Cuff */}
          <rect x="172" y="200" width="16" height="5" rx="2.5" fill="#FFFFFF" />
          {/* Proportional Hand */}
          <rect
            x="171"
            y="204"
            width="18"
            height="19"
            rx="8"
            fill="url(#charSkin)"
            stroke="#D99B72"
            strokeWidth="1"
          />
        </g>
      </svg>
    </div>
  );
}
