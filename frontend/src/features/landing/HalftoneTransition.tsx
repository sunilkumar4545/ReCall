import React, { useEffect, useRef } from 'react';

interface HalftoneTransitionProps {
  className?: string;
  isDark?: boolean;
}

/**
 * Animated Koval SEO Halftone Transition
 * Uses crisp square dot-matrix raster with live sine-wave undulation
 * and interactive cursor proximity distortion.
 */
export const HalftoneTransition: React.FC<HalftoneTransitionProps> = ({
  className = '',
  isDark: propIsDark,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    // Wave parameters matching Koval SEO lattice crawl
    const dotSpacing = 16;
    const rows = 7;
    const baseSizes = [2, 3.5, 5.5, 8.5, 12, 16, 21];

    let startTime = performance.now();

    const render = (now: number) => {
      const elapsed = (now - startTime) * 0.0018;

      ctx.clearRect(0, 0, width, height);

      const isDarkMode =
        propIsDark !== undefined
          ? propIsDark
          : document.documentElement.classList.contains('dark');

      const cols = Math.ceil(width / dotSpacing) + 2;

      // Draw bottom background blending into footer
      // For row 6-7, bottom solid blend
      const footerColor = '#09090b'; // Always deep obsidian black footer

      for (let r = 0; r < rows; r++) {
        const y = Math.round((r / (rows - 0.5)) * (height - 18)) + 8;
        const baseSize = baseSizes[r];
        const stagger = r % 2 === 1 ? dotSpacing / 2 : 0;

        for (let c = 0; c < cols; c++) {
          const x = c * dotSpacing + stagger;

          // Animated undulating sine wave
          const wave = Math.sin(c * 0.28 - elapsed * 2.2 + r * 0.65) * 1.8;

          // Interactive mouse proximity distortion (loupe effect)
          let mouseBonus = 0;
          if (mouseRef.current.active) {
            const dist = Math.hypot(x - mouseRef.current.x, y - mouseRef.current.y);
            if (dist < 140) {
              mouseBonus = (1 - dist / 140) * 4.5;
            }
          }

          const currentSize = Math.max(1, Math.min(dotSpacing * 1.3, baseSize + wave + mouseBonus));

          // In light mode: Transition from white ground into black footer
          // Top dots are black, growing larger until they fill into solid black.
          // In dark mode: Transition from dark ground with glowing dots into solid black.
          if (!isDarkMode) {
            // Light mode: Black dots on light ground
            ctx.fillStyle = '#09090b';
            ctx.globalAlpha = Math.min(1.0, 0.25 + (r / rows) * 0.75);
          } else {
            // Dark mode: High-contrast crisp white/silver dots
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = Math.min(1.0, 0.18 + (r / rows) * 0.82);
          }

          // Draw crisp sharp square dot (Koval SEO style)
          ctx.fillRect(
            Math.round(x - currentSize / 2),
            Math.round(y - currentSize / 2),
            Math.round(currentSize),
            Math.round(currentSize)
          );
        }
      }

      ctx.globalAlpha = 1.0;

      // Solid bottom strip connecting to the footer body
      ctx.fillStyle = footerColor;
      ctx.fillRect(0, height - 2, width, 4);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      ro.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [propIsDark]);

  return (
    <div className={`w-full overflow-hidden leading-none select-none relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-16 sm:h-24 block pointer-events-none"
        style={{ width: '100%', height: '80px' }}
      />
    </div>
  );
};
