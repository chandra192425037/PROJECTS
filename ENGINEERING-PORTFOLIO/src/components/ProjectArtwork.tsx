import { EngineeringProject } from '../data/projects';

/**
 * Deterministic bespoke vector visual signature per project (architecture topology,
 * sequence attention curves, LiDAR depth scanlines, calibration plots) so each
 * exhibition plate has distinct visual character rather than empty text cards.
 */
export function ProjectArtwork({
  project,
  index,
  compact = false,
}: {
  project: EngineeringProject;
  index: number;
  compact?: boolean;
}) {
  const mode = index % 4;
  const uid = `art-${project.id.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div className="relative w-full h-full bg-[#131317] overflow-hidden select-none">
      {/* Subtle dual-tone gradient atmospheric wash behind crisp geometric plot */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at ${22 + (index % 3) * 28}% ${28 + (index % 2) * 38}%, ${project.accentFrom}44, transparent 62%), radial-gradient(circle at 82% 80%, ${project.accentTo}26, transparent 58%)`,
        }}
      />

      <svg viewBox="0 0 480 300" className="relative w-full h-full">
        <defs>
          <linearGradient id={uid} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={project.accentFrom} />
            <stop offset="100%" stopColor={project.accentTo} />
          </linearGradient>
        </defs>

        {/* Precision hairline technical grid */}
        {[60, 120, 180, 240].map((y) => (
          <line key={`hy-${y}`} x1="0" y1={y} x2="480" y2={y} stroke="rgba(242,239,233,0.05)" strokeWidth="1" />
        ))}
        {[80, 160, 240, 320, 400].map((x) => (
          <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="300" stroke="rgba(242,239,233,0.05)" strokeWidth="1" />
        ))}

        {/* Variant 0: Neural Attention / Spectral Curves */}
        {mode === 0 && (
          <g>
            {[0, 1, 2, 3, 4].map((layer) => {
              const offset = layer * 14 - 28;
              const amp = 34 + (layer % 3) * 14;
              return (
                <path
                  key={layer}
                  d={`M 20 ${155 + offset} C 120 ${155 - amp + offset}, 190 ${155 + amp + offset}, 260 ${150 + offset} S 380 ${155 - amp * 0.7 + offset}, 460 ${150 + offset}`}
                  fill="none"
                  stroke={`url(#${uid})`}
                  strokeWidth={layer === 2 ? 2.2 : 1.1}
                  strokeOpacity={layer === 2 ? 0.95 : 0.35 + layer * 0.1}
                />
              );
            })}
            {[95, 210, 315, 405].map((cx, i) => (
              <g key={cx}>
                <line x1={cx} y1="36" x2={cx} y2="264" stroke="rgba(242,239,233,0.12)" strokeDasharray="3 4" />
                <rect x={cx - 3} y={132 + (i % 2 === 0 ? -18 : 16)} width="6" height="6" fill={project.accentFrom} />
              </g>
            ))}
          </g>
        )}

        {/* Variant 1: Trajectory Perspective Planes / Spatial Ray-Scan */}
        {mode === 1 && (
          <g>
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const insetX = 48 + k * 24;
              const insetY = 38 + k * 16;
              return (
                <rect
                  key={k}
                  x={insetX}
                  y={insetY}
                  width={480 - insetX * 2}
                  height={300 - insetY * 2}
                  fill="none"
                  stroke={k === 0 ? `url(#${uid})` : 'rgba(242,239,233,0.14)'}
                  strokeWidth={k === 0 ? 1.6 : 1}
                />
              );
            })}
            <line x1="48" y1="38" x2="432" y2="262" stroke={`url(#${uid})`} strokeWidth="1" strokeOpacity="0.45" />
            <line x1="432" y1="38" x2="48" y2="262" stroke={`url(#${uid})`} strokeWidth="1" strokeOpacity="0.45" />
            <rect x="210" y="136" width="60" height="28" fill="#131317" stroke={project.accentFrom} strokeWidth="1.5" />
          </g>
        )}

        {/* Variant 2: Multi-Node Directed System Graph */}
        {mode === 2 && (
          <g>
            {[
              [80, 95, 190, 150],
              [80, 210, 190, 150],
              [190, 150, 305, 85],
              [190, 150, 305, 215],
              [305, 85, 405, 150],
              [305, 215, 405, 150],
            ].map(([x1, y1, x2, y2], idx) => (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={idx % 2 === 0 ? `url(#${uid})` : 'rgba(242,239,233,0.22)'}
                strokeWidth="1.4"
              />
            ))}
            {[
              [80, 95],
              [80, 210],
              [190, 150],
              [305, 85],
              [305, 215],
              [405, 150],
            ].map(([nx, ny], idx) => (
              <g key={idx}>
                <rect x={nx - 14} y={ny - 14} width="28" height="28" fill="#16161b" stroke="rgba(242,239,233,0.26)" />
                <rect x={nx - 3} y={ny - 3} width="6" height="6" fill={idx === 2 || idx === 5 ? project.accentFrom : '#f2efe9'} />
              </g>
            ))}
          </g>
        )}

        {/* Variant 3: Step-Function Telemetry & Feature Importance Bars */}
        {mode === 3 && (
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((b) => {
              const barH = 38 + ((b * 37 + index * 29) % 135);
              const bx = 54 + b * 44;
              return (
                <g key={b}>
                  <rect
                    x={bx}
                    y={240 - barH}
                    width="20"
                    height={barH}
                    fill={b === 5 || b === 6 ? `url(#${uid})` : 'rgba(242,239,233,0.09)'}
                    stroke={b === 5 || b === 6 ? project.accentFrom : 'rgba(242,239,233,0.14)'}
                    strokeWidth="1"
                  />
                  <line x1={bx} y1="252" x2={bx + 20} y2="252" stroke="rgba(242,239,233,0.2)" strokeWidth="1" />
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/* Subtle architectural label stamp in corner */}
      {!compact && (
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.18em] text-[#f2efe9]/70">
          <span>NO. {String(index + 1).padStart(2, '0')}</span>
          <span className="px-2 py-0.5 bg-[#0b0b0d]/80 border border-white/10 text-[#f2efe9]">
            {project.metricBadge}
          </span>
        </div>
      )}
    </div>
  );
}
