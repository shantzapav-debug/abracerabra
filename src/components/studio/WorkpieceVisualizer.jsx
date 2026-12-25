/**
 * Live geometric SVG blueprint that visually transforms the ceramic workpiece
 * across all 14 operations using the operator's live entered sizes.
 */
export default function WorkpieceVisualizer({ operation, activeRow }) {
  const accent = operation.accent;
  const accentAlt = operation.accentAlt;
  const sizeText = String(activeRow?.size || '').trim();

  if (operation.geometry === 'square-to-round') {
    const sqVal = parseFloat(activeRow?.squareSize) || 56;
    const rdVal = parseFloat(activeRow?.roundSize) || 53;
    const clampedRatio = Math.max(0.38, Math.min(0.96, rdVal / Math.max(sqVal, 1)));
    const sqBox = 104;
    const circleR = (sqBox / 2) * clampedRatio;
    const diagonal = (sqVal * Math.SQRT2).toFixed(1);
    const cornerRemoval = Math.max(0, (sqVal * Math.SQRT2 - rdVal) / 2).toFixed(2);

    return (
      <div className="proc-blueprint">
        <div className="proc-blueprint-head">
          <span>LIVE CROSS-SECTION · SQUARE → ROUND</span>
          <strong>
            □ {activeRow?.squareSize || '—'} mm → Ø {activeRow?.roundSize || '—'} mm
          </strong>
        </div>
        <svg viewBox="0 0 320 156" className="proc-blueprint-svg" role="img" aria-label="Square to round live diagram">
          <defs>
            <linearGradient id="sqRoundGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
              <stop offset="100%" stopColor={accentAlt} stopOpacity="0.45" />
            </linearGradient>
          </defs>
          {/* Left: Square Blank */}
          <g transform="translate(26, 26)">
            <rect
              x="0"
              y="0"
              width={sqBox}
              height={sqBox}
              rx="4"
              fill="rgba(255,255,255,0.8)"
              stroke="#0f172a"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <circle
              cx={sqBox / 2}
              cy={sqBox / 2}
              r={circleR}
              fill="url(#sqRoundGrad)"
              stroke={accent}
              strokeWidth="2.5"
            />
            <line x1={sqBox / 2} y1="6" x2={sqBox / 2} y2={sqBox - 6} stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
            <line x1="6" y1={sqBox / 2} x2={sqBox - 6} y2={sqBox / 2} stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
            <text x={sqBox / 2} y={sqBox + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
              □ {sqVal} mm → Ø {rdVal} mm
            </text>
          </g>
          {/* Right: Live Engineering Readout */}
          <g transform="translate(154, 34)">
            <text x="0" y="14" fontSize="10" fontWeight="700" fill="#64748b" letterSpacing="0.08em">
              STOCK REMOVAL CALC
            </text>
            <text x="0" y="38" fontSize="13" fontWeight="700" fill="#0f172a">
              Diagonal: {diagonal} mm
            </text>
            <text x="0" y="60" fontSize="13" fontWeight="700" fill={accent}>
              Corner Cut: {cornerRemoval} mm / side
            </text>
            <text x="0" y="82" fontSize="12" fontWeight="600" fill="#475569">
              Target Rod Ø: {rdVal} mm
            </text>
            <text x="0" y="102" fontSize="11" fill="#64748b">
              {rdVal > sqVal ? '⚠ Round Ø exceeds Square!' : '✓ Geometry within blank'}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (operation.geometry === 'drilling' || operation.geometry === 'metrology') {
    const od = operation.geometry === 'metrology' ? activeRow?.caliperOd || '50.00' : '50.80';
    const bore = operation.geometry === 'metrology' ? activeRow?.boreId || '32.00' : sizeText || '32.00';
    const len = operation.geometry === 'metrology' ? activeRow?.lengthMm || '25.00' : activeRow?.depth || 'Through';

    return (
      <div className="proc-blueprint">
        <div className="proc-blueprint-head">
          <span>{operation.geometry === 'metrology' ? 'LIVE CALIPER & GAUGE PROFILE' : 'LIVE CONCENTRIC BORE PROFILE'}</span>
          <strong>
            OD {od} · ID {bore}
          </strong>
        </div>
        <svg viewBox="0 0 320 144" className="proc-blueprint-svg" role="img" aria-label="Drilled ceramic ring blueprint">
          <g transform="translate(76, 72)">
            <circle cx="0" cy="0" r="52" fill="rgba(255,255,255,0.9)" stroke={accent} strokeWidth="2.5" />
            <circle cx="0" cy="0" r="28" fill="#0f172a" fillOpacity="0.08" stroke="#0f172a" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="-58" y1="0" x2="58" y2="0" stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
            <line x1="0" y1="-58" x2="0" y2="58" stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
          </g>
          <g transform="translate(154, 34)">
            <text x="0" y="14" fontSize="10" fontWeight="700" fill="#64748b" letterSpacing="0.08em">
              MEASURED / TARGET
            </text>
            <text x="0" y="38" fontSize="13" fontWeight="700" fill="#0f172a">
              Outer Ø: {od} mm
            </text>
            <text x="0" y="60" fontSize="13" fontWeight="700" fill={accent}>
              Bore ID: {bore} mm
            </text>
            <text x="0" y="82" fontSize="12" fontWeight="600" fill="#475569">
              Length / Depth: {len}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  const isCylinder = ['centerless-1', 'length-cut', 'centerless-2', 'length-grind', 'washing', 'visual-qc', 'packing'].includes(
    operation.geometry,
  );

  return (
    <div className="proc-blueprint">
      <div className="proc-blueprint-head">
        <span>LIVE WORKPIECE PROFILE · {operation.code}</span>
        <strong>{sizeText || activeRow?.washMethod || activeRow?.defectCheck || activeRow?.boxCount || 'Awaiting entry'}</strong>
      </div>
      <svg viewBox="0 0 320 132" className="proc-blueprint-svg" role="img" aria-label={`${operation.title} live workpiece profile`}>
        <defs>
          <linearGradient id={`procGrad-${operation.step}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.18" />
            <stop offset="100%" stopColor={accentAlt} stopOpacity="0.42" />
          </linearGradient>
        </defs>
        {isCylinder ? (
          <g transform="translate(30, 26)">
            <ellipse cx="44" cy="40" rx="18" ry="34" fill={`url(#procGrad-${operation.step})`} stroke={accent} strokeWidth="2.2" />
            <path d="M44 6 L112 6 A18 34 0 0 1 112 74 L44 74" fill={`url(#procGrad-${operation.step})`} stroke={accent} strokeWidth="2.2" />
            <ellipse cx="112" cy="40" rx="18" ry="34" fill="#ffffff" fillOpacity="0.7" stroke={accent} strokeWidth="2.2" />
            {operation.step >= 8 && (
              <ellipse cx="112" cy="40" rx="8" ry="15" fill="#0f172a" fillOpacity="0.12" stroke="#0f172a" strokeWidth="1.6" />
            )}
          </g>
        ) : (
          <g transform="translate(34, 24)">
            <polygon points="18,16 106,16 124,2 36,2" fill="#ffffff" stroke={accent} strokeWidth="2" />
            <rect x="18" y="16" width="88" height="62" fill={`url(#procGrad-${operation.step})`} stroke={accent} strokeWidth="2.2" />
            <polygon points="106,16 124,2 124,64 106,78" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
            {operation.step === 2 && (
              <line x1="62" y1="0" x2="62" y2="82" stroke="#06b6d4" strokeWidth="2.5" strokeDasharray="4 3" />
            )}
            {operation.step === 3 && (
              <line x1="56" y1="0" x2="56" y2="82" stroke="#2563eb" strokeWidth="2.5" />
            )}
          </g>
        )}
        <g transform="translate(174, 34)">
          <text x="0" y="12" fontSize="10" fontWeight="700" fill="#64748b" letterSpacing="0.08em">
            ACTIVE STAGE SPEC
          </text>
          <text x="0" y="36" fontSize="13" fontWeight="700" fill="#0f172a">
            {operation.shortTitle}
          </text>
          <text x="0" y="58" fontSize="13" fontWeight="700" fill={accent}>
            {sizeText || activeRow?.washMethod || activeRow?.defectCheck || activeRow?.boxCount || 'Enter data below'}
          </text>
          <text x="0" y="78" fontSize="11" fill="#64748b">
            Step {String(operation.step).padStart(2, '0')} of 14 · {operation.phase.short}
          </text>
        </g>
      </svg>
    </div>
  );
}
