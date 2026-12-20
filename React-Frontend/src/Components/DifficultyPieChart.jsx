import { useState } from 'react';

const SEGMENTS = [
  { key: 'easy', label: 'Easy', color: '#00b8a3' },
  { key: 'medium', label: 'Medium', color: '#ffc01e' },
  { key: 'hard', label: 'Hard', color: '#ef4743' },
];

export default function DifficultyPieChart({
  easyCount = 0,
  mediumCount = 0,
  hardCount = 0,
  totalCount,
}) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const easy = Math.max(0, Number(easyCount) || 0);
  const medium = Math.max(0, Number(mediumCount) || 0);
  const hard = Math.max(0, Number(hardCount) || 0);
  const sum = easy + medium + hard;
  const displayTotal = Number.isFinite(Number(totalCount)) ? Math.max(0, Number(totalCount)) : sum;

  const counts = { easy, medium, hard };
  const activeItems = SEGMENTS.map((seg) => ({
    ...seg,
    count: counts[seg.key],
    percent: sum > 0 ? (counts[seg.key] / sum) * 100 : 0,
  }));

  const nonZero = activeItems.filter((item) => item.count > 0);
  const size = 180;
  const center = size / 2;
  const radius = 70;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;

  const visualGap = 6;
  const roundGap = strokeWidth + visualGap;
  const minRawLen = nonZero.length > 0
    ? Math.min(...nonZero.map((item) => (item.count / sum) * circumference))
    : 0;
  const useRoundCaps = nonZero.length === 1 || (nonZero.length > 1 && minRawLen >= roundGap + 2);
  const effectiveGap = nonZero.length <= 1 ? 0 : (useRoundCaps ? roundGap : 2);

  const arcs = nonZero.reduce((acc, item) => {
    const rawLen = (item.count / sum) * circumference;
    const prevEnd = acc.length > 0 ? acc[acc.length - 1].endOffset : 0;
    const startOffset = prevEnd + effectiveGap / 2;
    const drawnLen = Math.max(useRoundCaps ? 1 : 2, rawLen - effectiveGap);
    return [
      ...acc,
      {
        ...item,
        startOffset,
        drawnLen,
        endOffset: prevEnd + rawLen,
      },
    ];
  }, []);

  const activeSegment = activeItems.find((item) => item.key === hoveredKey);

  return (
    <div className="difficulty-pie-layout">
      <div
        className="difficulty-pie-chart"
        role="img"
        aria-label={`Total solved ${displayTotal}: ${easy} easy, ${medium} medium, ${hard} hard`}
      >
        <svg viewBox={`0 0 ${size} ${size}`} className="difficulty-pie-svg">
          <g transform={`rotate(-90 ${center} ${center})`}>
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              className="difficulty-pie-track"
              strokeWidth={strokeWidth}
            />
            {arcs.map((arc) => {
              const isHovered = hoveredKey === arc.key;
              const isDimmed = hoveredKey !== null && !isHovered;
              return (
                <circle
                  key={arc.key}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                  strokeLinecap={useRoundCaps ? 'round' : 'butt'}
                  strokeDasharray={`${arc.drawnLen} ${circumference}`}
                  strokeDashoffset={-arc.startOffset}
                  className={`difficulty-pie-arc${isDimmed ? ' dimmed' : ''}`}
                  onMouseEnter={() => setHoveredKey(arc.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                />
              );
            })}
          </g>
        </svg>

        <div className="difficulty-pie-center" aria-live="polite">
          <span
            className="difficulty-pie-number"
            style={activeSegment ? { color: activeSegment.color } : undefined}
          >
            {activeSegment ? activeSegment.count : displayTotal}
          </span>
          <span className="difficulty-pie-caption">
            {activeSegment ? activeSegment.label : 'Solved'}
          </span>
          {activeSegment && (
            <span className="difficulty-pie-sub">
              {activeSegment.percent.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="difficulty-pie-details">
        <div className="difficulty-pie-heading">
          <span className="total-label">Total Solved</span>
          <span className="difficulty-pie-total-pill">{displayTotal}</span>
        </div>

        <ul className="difficulty-pie-legend">
          {activeItems.map((item) => {
            const isHovered = hoveredKey === item.key;
            const isDimmed = hoveredKey !== null && !isHovered;
            return (
              <li key={item.key}>
                <button
                  type="button"
                  className={`difficulty-legend-item${isHovered ? ' active' : ''}${isDimmed ? ' dimmed' : ''}`}
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(item.key)}
                  onBlur={() => setHoveredKey(null)}
                >
                  <span className="difficulty-legend-left">
                    <span
                      className="difficulty-legend-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="difficulty-legend-name">{item.label}</span>
                  </span>
                  <span className="difficulty-legend-right">
                    <span className="difficulty-legend-count">{item.count}</span>
                    <span className="difficulty-legend-pct">
                      {sum > 0 ? `${item.percent.toFixed(1)}%` : '0.0%'}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
