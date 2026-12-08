export default function ThreeCharactersIllustration() {
  return (
    <div
      className="landing-illustration-wrap"
      aria-label="Three friendly characters tracking expenses, budgeting with a calculator, and saving money"
    >
      <svg
        viewBox="0 0 660 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="landing-illustration-svg"
        role="img"
      >
        {/* Ground Shadows */}
        <ellipse cx="145" cy="238" rx="64" ry="9" fill="#18181B" />
        <ellipse cx="325" cy="240" rx="66" ry="9" fill="#18181B" />
        <ellipse cx="505" cy="238" rx="68" ry="9" fill="#18181B" />

        {/* ============================================================
            FLOATING FINANCIAL ELEMENTS (around characters only)
           ============================================================ */}
        <g className="money-elements-layer" aria-hidden="true">
          {/* Top-left: Golden Coin */}
          <g className="money-float money-coin-1">
            <circle cx="52" cy="84" r="12" fill="#FDE68A" stroke="#18181B" strokeWidth="2.1" />
            <circle cx="52" cy="84" r="7.5" fill="#FBBF24" stroke="#18181B" strokeWidth="1.2" />
            <text x="52" y="88" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#78350F" fontFamily="Inter, sans-serif">
              ₹
            </text>
          </g>

          {/* Left-mid: Floating Rupee Symbol */}
          <g className="money-float money-rupee-1">
            <text x="38" y="164" fontSize="18" fontWeight="800" fill="#2563EB" opacity="0.85" fontFamily="Inter, sans-serif">
              ₹
            </text>
          </g>

          {/* Between Char 1 & 2: Rotating Currency Note */}
          <g className="money-float money-note-1">
            <g transform="translate(216, 46) rotate(-12)">
              <rect x="0" y="0" width="32" height="18" rx="3.5" fill="#DCFCE7" stroke="#18181B" strokeWidth="2" />
              <circle cx="16" cy="9" r="4.5" fill="#BBF7D0" stroke="#18181B" strokeWidth="1.2" />
              <text x="16" y="12" textAnchor="middle" fontSize="8" fontWeight="700" fill="#166534" fontFamily="Inter, sans-serif">
                ₹
              </text>
            </g>
          </g>

          {/* Between Char 2 & 3: Small Golden Coin */}
          <g className="money-float money-coin-2">
            <circle cx="412" cy="54" r="10.5" fill="#FDE68A" stroke="#18181B" strokeWidth="2" />
            <text x="412" y="58" textAnchor="middle" fontSize="9" fontWeight="800" fill="#78350F" fontFamily="Inter, sans-serif">
              ₹
            </text>
          </g>

          {/* Top-right: Rotating Currency Note */}
          <g className="money-float money-note-2">
            <g transform="translate(576, 68) rotate(14)">
              <rect x="0" y="0" width="32" height="18" rx="3.5" fill="#DBEAFE" stroke="#18181B" strokeWidth="2" />
              <circle cx="16" cy="9" r="4.5" fill="#BFDBFE" stroke="#18181B" strokeWidth="1.2" />
              <text x="16" y="12" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1E40AF" fontFamily="Inter, sans-serif">
                ₹
              </text>
            </g>
          </g>

          {/* Right-mid: Tiny Money-Saving Piggy / Wallet Badge */}
          <g className="money-float money-saving-icon">
            <circle cx="604" cy="148" r="13" fill="#EFF6FF" stroke="#18181B" strokeWidth="2" />
            <rect x="596" y="143" width="16" height="11" rx="2.5" fill="#93C5FD" stroke="#18181B" strokeWidth="1.5" />
            <circle cx="607" cy="148.5" r="1.4" fill="#18181B" />
          </g>

          {/* Bottom-right: Slow Floating Rupee Symbol */}
          <g className="money-float money-rupee-2">
            <text x="588" y="206" fontSize="16" fontWeight="800" fill="#F59E0B" opacity="0.9" fontFamily="Inter, sans-serif">
              ₹
            </text>
          </g>
        </g>

        {/* ============================================================
            CHARACTER 1: Expense Tracking (Laptop + Blink + Body Float)
           ============================================================ */}
        <g className="char-enter char-enter-1">
          <g className="char-body-1">
            {/* Legs & Sneakers */}
            <path d="M126 182 L113 220 L127 223 L139 185 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M158 182 L172 220 L186 218 L171 180 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M100 220 C98 211 112 208 126 213 L132 222 C132 229 102 230 100 220 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M100 223 L131 225" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M168 220 C168 211 185 210 197 217 L200 225 C200 231 168 230 168 220 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M169 224 L199 226" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />

            {/* Pointing Arm */}
            <path d="M172 104 C187 90 192 73 192 62 C192 55 201 55 201 63 C201 76 196 97 179 115" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Body */}
            <path
              d="M128 60 C152 56 174 70 177 94 C179 110 173 124 178 142 C183 162 172 186 146 187 C119 188 104 170 108 146 C111 128 104 110 107 90 C109 72 117 62 128 60 Z"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M115 156 L123 164 M116 165 L126 174 M122 174 L130 180" stroke="#D4D4D8" strokeWidth="2" strokeLinecap="round" />

            {/* Headphones */}
            <path d="M107 86 C105 56 163 52 169 81" fill="none" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="106" cy="91" rx="9" ry="13" fill="#93C5FD" stroke="#18181B" strokeWidth="2.4" />
            <ellipse cx="169" cy="85" rx="7" ry="11" fill="#93C5FD" stroke="#18181B" strokeWidth="2.4" />

            {/* Eyes (with natural blink) */}
            <g className="char-eyes char-eyes-1">
              <ellipse cx="137" cy="93" rx="4.2" ry="5.5" fill="#18181B" />
              <ellipse cx="153" cy="91" rx="4.2" ry="5.5" fill="#18181B" />
              <circle cx="138.5" cy="91" r="1.4" fill="#FFFFFF" />
              <circle cx="154.5" cy="89" r="1.4" fill="#FFFFFF" />
            </g>
            <path d="M140 104 C143 111 152 110 154 102 Z" fill="#60A5FA" stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />

            {/* Laptop (subtly tilts) */}
            <g className="char-laptop">
              <g transform="translate(142, 110)">
                <path d="M24 6 L64 0 L72 34 L32 42 Z" fill="#DBEAFE" stroke="#18181B" strokeWidth="2.4" strokeLinejoin="round" />
                <rect x="37" y="21" width="5" height="12" rx="1" transform="rotate(-10 37 21)" fill="#60A5FA" />
                <rect x="46" y="15" width="5" height="17" rx="1" transform="rotate(-10 46 15)" fill="#2563EB" />
                <rect x="55" y="10" width="5" height="20" rx="1" transform="rotate(-10 55 10)" fill="#60A5FA" />
                <path d="M0 32 L32 42 L72 34 L38 24 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.4" strokeLinejoin="round" />
                <path d="M16 32 L38 28 M22 36 L46 31" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            </g>
            <path d="M118 126 C128 138 145 144 159 143" fill="none" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>

        {/* ============================================================
            CHARACTER 2: Budget Management (Calculator + Hand Move)
           ============================================================ */}
        <g className="char-enter char-enter-2">
          <g className="char-body-2">
            {/* Legs & Sneakers */}
            <path d="M306 184 L294 222 L308 225 L319 186 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M336 184 L348 222 L361 220 L348 183 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M282 222 C281 213 296 211 309 216 L314 224 C314 231 282 231 282 222 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M283 225 L313 227" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M345 222 C345 213 362 212 374 218 L377 226 C377 232 345 231 345 222 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M346 226 L376 227" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />

            {/* Clover/Cloud Body */}
            <path
              d="M293 110 C278 100 282 76 302 78 C312 79 318 86 322 92 C326 80 342 73 356 82 C369 91 365 112 352 120 C368 127 374 147 361 162 C350 174 335 170 328 164 C324 177 307 187 291 179 C274 170 274 147 289 138 C279 130 281 116 293 110 Z"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M288 160 L296 168 M292 168 L301 175" stroke="#D4D4D8" strokeWidth="2" strokeLinecap="round" />

            {/* Eyes & Happy Expression */}
            <g className="char-eyes char-eyes-2">
              <ellipse cx="317" cy="111" rx="4.2" ry="5.5" fill="#18181B" />
              <ellipse cx="333" cy="111" rx="4.2" ry="5.5" fill="#18181B" />
              <circle cx="318.5" cy="109" r="1.4" fill="#FFFFFF" />
              <circle cx="334.5" cy="109" r="1.4" fill="#FFFFFF" />
            </g>
            <path d="M319 122 C322 129 330 129 332 122 Z" fill="#60A5FA" stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />

            {/* Calculator + Hands (subtly animated) */}
            <g className="char-calculator">
              <g transform="translate(294, 134) rotate(-14)">
                <rect x="0" y="0" width="48" height="58" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" />
                <rect x="6" y="7" width="36" height="15" rx="3" fill="#BFDBFE" stroke="#18181B" strokeWidth="2" />
                <text x="24" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A8A" fontFamily="Inter, sans-serif">
                  ₹250
                </text>
                <circle cx="12" cy="31" r="3" fill="#60A5FA" />
                <circle cx="24" cy="31" r="3" fill="#E4E4E7" stroke="#18181B" strokeWidth="1.2" />
                <circle cx="36" cy="31" r="3" fill="#E4E4E7" stroke="#18181B" strokeWidth="1.2" />
                <circle cx="12" cy="41" r="3" fill="#E4E4E7" stroke="#18181B" strokeWidth="1.2" />
                <circle cx="24" cy="41" r="3" fill="#E4E4E7" stroke="#18181B" strokeWidth="1.2" />
                <circle cx="36" cy="41" r="3" fill="#60A5FA" />
                <rect x="9" y="48" width="18" height="5" rx="2.5" fill="#E4E4E7" stroke="#18181B" strokeWidth="1.2" />
                <circle cx="36" cy="50" r="3" fill="#60A5FA" />
              </g>
              <path d="M286 140 C284 150 291 157 300 156" fill="none" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M356 144 C352 154 342 158 335 155" fill="none" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
            </g>

            {/* Coin Accent */}
            <circle cx="371" cy="136" r="10" fill="#FDE68A" stroke="#18181B" strokeWidth="2.2" />
            <text x="371" y="140" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350F" fontFamily="Inter, sans-serif">
              ₹
            </text>
          </g>
        </g>

        {/* ============================================================
            CHARACTER 3: Saving Money (Wallet + Celebratory Wave + Bounce)
           ============================================================ */}
        <g className="char-enter char-enter-3">
          <g className="char-body-3">
            {/* Legs & Sneakers */}
            <path d="M474 184 L460 220 L474 223 L486 185 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M504 184 L516 220 L530 218 L516 182 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M447 220 C446 211 462 209 475 214 L479 222 C479 229 447 229 447 220 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M448 223 L478 225" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M513 220 C513 211 530 210 542 217 L545 225 C545 231 513 230 513 220 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M514 224 L544 226" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />

            {/* Celebratory Waving Arm */}
            <path
              className="char-wave-arm"
              d="M523 111 C540 104 550 86 549 71 C549 64 558 64 558 72 C559 89 549 111 528 123"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Heart-Shaped Body */}
            <path
              d="M495 92 C490 72 461 64 446 82 C432 99 442 134 466 162 C478 176 490 186 495 188 C500 186 512 176 524 162 C548 134 558 99 544 82 C529 64 500 72 495 92 Z"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M452 103 L458 111 M450 113 L458 123 M453 125 L461 134" stroke="#D4D4D8" strokeWidth="2" strokeLinecap="round" />

            {/* Eyes & Happy Smile */}
            <g className="char-eyes char-eyes-3">
              <ellipse cx="485" cy="113" rx="4.2" ry="5.5" fill="#18181B" />
              <ellipse cx="504" cy="113" rx="4.2" ry="5.5" fill="#18181B" />
              <circle cx="486.5" cy="111" r="1.4" fill="#FFFFFF" />
              <circle cx="505.5" cy="111" r="1.4" fill="#FFFFFF" />
            </g>
            <path d="M488 125 C491 130 499 130 502 125" fill="none" stroke="#18181B" strokeWidth="2.3" strokeLinecap="round" />

            {/* Wallet (gentle celebratory movement) */}
            <g className="char-wallet">
              <g transform="translate(471, 136)">
                <path d="M12 2 L24 -8 L38 -2 L28 8 Z" fill="#DCFCE7" stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />
                <rect x="0" y="4" width="48" height="32" rx="7" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" />
                <path d="M30 14 H48 V26 H30 C26 26 26 14 30 14 Z" fill="#93C5FD" stroke="#18181B" strokeWidth="2.2" />
                <circle cx="34" cy="20" r="2.2" fill="#18181B" />
                <text x="14" y="25" fontSize="13" fontWeight="700" fill="#2563EB" fontFamily="Inter, sans-serif">
                  ₹
                </text>
              </g>
            </g>
            <path d="M453 136 C456 149 465 156 475 154" fill="none" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}
