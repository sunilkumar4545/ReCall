import React from 'react';

/**
 * HalftoneTransition generates the iconic Koval SEO halftone dot-matrix gradient
 * transitioning from ground into the solid brutalist footer.
 */
export const HalftoneTransition: React.FC<{ className?: string }> = ({ className = '' }) => {
  const rows = [
    { size: 2, y: 8, spacing: 24, offset: 0, opacity: 0.2 },
    { size: 3, y: 20, spacing: 24, offset: 12, opacity: 0.35 },
    { size: 5, y: 34, spacing: 24, offset: 0, opacity: 0.55 },
    { size: 8, y: 50, spacing: 24, offset: 12, opacity: 0.8 },
    { size: 12, y: 68, spacing: 24, offset: 0, opacity: 0.95 },
    { size: 18, y: 88, spacing: 24, offset: 12, opacity: 1.0 },
    { size: 24, y: 108, spacing: 24, offset: 0, opacity: 1.0 },
  ];

  return (
    <div className={`w-full overflow-hidden leading-none select-none ${className}`}>
      <svg
        className="w-full h-16 sm:h-24 text-ink block"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {rows.map((row) => {
          const rects = [];
          const count = Math.ceil(1200 / row.spacing) + 2;
          for (let i = 0; i < count; i++) {
            const x = i * row.spacing + row.offset;
            rects.push(
              <rect
                key={`${row.y}-${i}`}
                x={x}
                y={row.y}
                width={row.size}
                height={row.size}
                fill="currentColor"
                fillOpacity={row.opacity}
              />
            );
          }
          return <g key={row.y}>{rects}</g>;
        })}
      </svg>
    </div>
  );
};
