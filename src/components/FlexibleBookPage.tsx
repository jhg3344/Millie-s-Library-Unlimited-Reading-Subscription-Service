import React, { useImperativeHandle, useRef } from 'react';

export interface FlexiblePageFrame {
  /** 0 = lying on right stack, 1 = flipped to left stack */
  turnProgress: number;
  /** 0 = book closed, 1 = book open */
  bookOpenAmount: number;
  /** Signed velocity for aerodynamic bow & flutter */
  velocity: number;
  /** 0..1 corner peek curl when hovering over right edge */
  cornerPeek: number;
  /** Elapsed time in seconds for organic air flutter */
  time: number;
  /** Progress of the page directly above this one (0..1) for soft crease ambient occlusion */
  aboveTurnProgress?: number;
}

export interface FlexibleBookPageHandle {
  updateFrame: (frame: FlexiblePageFrame) => void;
}

interface FlexibleBookPageProps {
  frontContent: React.ReactNode;
  backContent: React.ReactNode;
  /** Z position when resting on right stack */
  zRight: number;
  /** Z position when resting on left stack */
  zLeft: number;
  /** Final open angle on the left stack (e.g. -175, -173) */
  openAngle?: number;
  className?: string;
}

// 10 segments divide all responsive book widths (290, 350, 390, 410) into exact integers
const STRIP_COUNT = 10;

// Smooth spine gutter arch deltas (sum = 0 so outer page lies cleanly flat & readable)
const GUTTER_RIGHT = [-4.2, 1.8, 1.5, 0.9, 0, 0, 0, 0, 0, 0];
const GUTTER_LEFT = [4.2, -1.8, -1.5, -0.9, 0, 0, 0, 0, 0, 0];

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * 10-segment co-axial articulated flexible book page.
 * Pure Y-axis hinges + zero Z-offset + integer strip widths + overlap bleed prevent any
 * inter-strip gaps or sub-pixel cracks. Shading is continuous across strips (no vertical banding).
 */
export const FlexibleBookPage = React.forwardRef<FlexibleBookPageHandle, FlexibleBookPageProps>(
  ({ frontContent, backContent, zRight, zLeft, openAngle = -175, className = '' }, ref) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const hingeRefs = useRef<(HTMLDivElement | null)[]>([]);
    const frontShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
    const backShadeRefs = useRef<(HTMLDivElement | null)[]>([]);

    useImperativeHandle(ref, () => ({
      updateFrame: ({
        turnProgress,
        bookOpenAmount,
        velocity,
        cornerPeek,
        time,
        aboveTurnProgress = 1,
      }) => {
        const t = clamp(turnProgress, 0, 1);
        const eased = easeInOutCubic(t);
        const turnEnv = Math.sin(Math.PI * t); // 0 -> 1 -> 0
        const peelWave = -Math.sin(2 * Math.PI * t);
        const currentZ = lerp(zRight, zLeft, eased) + turnEnv * 2.5;

        const peekFactor = cornerPeek * (1 - clamp(t * 4, 0, 1));
        const rootRotateY = openAngle * eased - peekFactor * 1.4;
        // Subtle whole-page tilt around X on root only (never between nested strips!)
        const rootRotateX = turnEnv * 1.2 + peekFactor * 0.9;

        if (rootRef.current) {
          rootRef.current.style.transform = `translateZ(${currentZ.toFixed(2)}px) rotateY(${rootRotateY.toFixed(2)}deg) rotateX(${rootRotateX.toFixed(2)}deg)`;
        }

        const gutterWRight = (1 - t) * (1 - t) * clamp(bookOpenAmount, 0, 1);
        const gutterWLeft = t * t * clamp(bookOpenAmount, 0, 1);

        const velClamped = clamp(velocity, -0.06, 0.06);
        const speedAbs = Math.abs(velClamped);
        const flutterAmp =
          (turnEnv * 0.42 + clamp(speedAbs * 14, 0, 0.9)) * (1 - Math.abs(t - 0.5) * 0.4);

        // Soft spine-side occlusion cast by the page directly above when it is closed/lifting
        const aboveClosedWeight = clamp(1 - aboveTurnProgress * 1.35, 0, 1);

        let cumulativeDeg = rootRotateY;

        for (let i = 0; i < STRIP_COUNT; i++) {
          const hinge = hingeRefs.current[i];
          if (!hinge) continue;

          const u = i / (STRIP_COUNT - 1); // 0 at spine -> 1 at outer fore-edge
          const outerWeight = 0.16 + 0.84 * Math.pow(u, 0.9);

          // 1. Open-book spine gutter arch
          const gutterBend = GUTTER_RIGHT[i] * gutterWRight + GUTTER_LEFT[i] * gutterWLeft;

          // 2. Smooth peel-and-settle paper arc (co-axial Y-only, crisp & gap-free)
          const peelCurl = peelWave * (1.2 + 2.45 * outerWeight);

          // 3. Mid-turn gentle S-curve & scroll-velocity bow
          const midBow =
            turnEnv *
            (Math.sin(u * Math.PI * 1.1 - 0.3) * 1.85 + velClamped * 42 * (0.35 + 0.65 * u));

          // 4. Organic flutter ripple along outer half of page
          const edgeFlutter =
            flutterAmp *
            Math.sin(time * 7.2 - i * 0.62) *
            (i >= 4 ? (i - 3) * 0.24 : 0.05);

          // 5. Hover corner peek on outer edge
          const hoverCurl = i >= 4 ? -peekFactor * (0.9 + (i - 4) * 0.65) : 0;

          const rotY = gutterBend + peelCurl + midBow + edgeFlutter + hoverCurl;
          cumulativeDeg += rotY;

          // Pure Y rotation keeps every adjacent strip edge 100% flush with zero gaps
          hinge.style.transform = `rotateY(${rotY.toFixed(2)}deg)`;

          // Continuous physical shading (NO repeating dark-light-dark stripes per strip)
          const normalRad = (cumulativeDeg * Math.PI) / 180;
          // Key light comes from top-front-right
          const tiltLight = Math.sin(normalRad);

          const frontShade = frontShadeRefs.current[i];
          if (frontShade) {
            if (i === 0) {
              const spineBase = 0.14 * clamp(bookOpenAmount, 0, 1) + aboveClosedWeight * 0.14;
              const edgeFade = 0.04 * clamp(bookOpenAmount, 0, 1) + aboveClosedWeight * 0.06;
              frontShade.style.background = `linear-gradient(90deg, rgba(15,23,42,${spineBase.toFixed(3)}) 0%, rgba(15,23,42,${edgeFade.toFixed(3)}) 100%)`;
            } else if (i === 1) {
              const leftFade = 0.04 * clamp(bookOpenAmount, 0, 1) + aboveClosedWeight * 0.06;
              const rightFade = aboveClosedWeight * 0.015;
              frontShade.style.background = `linear-gradient(90deg, rgba(15,23,42,${leftFade.toFixed(3)}) 0%, rgba(15,23,42,${rightFade.toFixed(3)}) 100%)`;
            } else {
              // Subtle uniform directional sheen across curved mid-turn paper
              const shadowAlpha = clamp(tiltLight * 0.075, 0, 0.085) * turnEnv;
              const highlightAlpha = clamp(-tiltLight * 0.065, 0, 0.075) * turnEnv;
              if (shadowAlpha > 0.005) {
                frontShade.style.background = `rgba(15,23,42,${shadowAlpha.toFixed(3)})`;
              } else if (highlightAlpha > 0.005) {
                frontShade.style.background = `rgba(255,253,245,${highlightAlpha.toFixed(3)})`;
              } else {
                frontShade.style.background = 'transparent';
              }
            }
          }

          const backShade = backShadeRefs.current[i];
          if (backShade) {
            if (i === 0) {
              const spineBase = 0.13 * clamp(bookOpenAmount, 0, 1);
              const edgeFade = 0.035 * clamp(bookOpenAmount, 0, 1);
              backShade.style.background = `linear-gradient(270deg, rgba(15,23,42,${spineBase.toFixed(3)}) 0%, rgba(15,23,42,${edgeFade.toFixed(3)}) 100%)`;
            } else if (i === 1) {
              const rightFade = 0.035 * clamp(bookOpenAmount, 0, 1);
              backShade.style.background = `linear-gradient(270deg, rgba(15,23,42,${rightFade.toFixed(3)}) 0%, rgba(15,23,42,0) 100%)`;
            } else {
              const shadowAlpha = clamp(-tiltLight * 0.07, 0, 0.08) * turnEnv;
              const highlightAlpha = clamp(tiltLight * 0.055, 0, 0.065) * turnEnv;
              if (shadowAlpha > 0.005) {
                backShade.style.background = `rgba(15,23,42,${shadowAlpha.toFixed(3)})`;
              } else if (highlightAlpha > 0.005) {
                backShade.style.background = `rgba(255,253,245,${highlightAlpha.toFixed(3)})`;
              } else {
                backShade.style.background = 'transparent';
              }
            }
          }
        }
      },
    }));

    const renderStrip = (i: number): React.ReactNode => {
      const isRoot = i === 0;
      const isOuter = i === STRIP_COUNT - 1;
      const frontOffsetPct = -(i * (100 / STRIP_COUNT));
      const backOffsetPct = -((STRIP_COUNT - 1 - i) * (100 / STRIP_COUNT));

      // Generous sub-pixel bleed seals Blink/WebKit seams cleanly; any rotateY(180deg) slice MUST use 'center center'
      const frontBleedOrigin = isRoot ? 'left center' : isOuter ? 'right center' : 'center center';
      const frontBleedScale = isRoot || isOuter ? 'scaleX(1.015)' : 'scaleX(1.028)';

      return (
        <div
          key={i}
          ref={(el) => {
            hingeRefs.current[i] = el;
          }}
          className="absolute top-0 bottom-0 transform-style-3d will-change-transform"
          style={{
            left: isRoot ? '0%' : '100%',
            width: isRoot ? `${100 / STRIP_COUNT}%` : '100%',
            transformOrigin: 'left center',
          }}
        >
          {/* Front Face Slice */}
          <div
            aria-hidden={i > 0}
            className="absolute inset-0 overflow-hidden backface-hidden"
            style={{
              transform: frontBleedScale,
              transformOrigin: frontBleedOrigin,
            }}
          >
            <div
              className="absolute top-0 bottom-0 left-0"
              style={{
                width: `${STRIP_COUNT * 100}%`,
                transform: `translateX(${frontOffsetPct}%)`,
              }}
            >
              {frontContent}
            </div>

            <div
              ref={(el) => {
                frontShadeRefs.current[i] = el;
              }}
              className="absolute inset-0 pointer-events-none"
            />
          </div>

          {/* Back Face Slice (must rotate around center center so strip stays in-place) */}
          <div
            aria-hidden={i > 0}
            className="absolute inset-0 overflow-hidden backface-hidden"
            style={{
              transform: 'rotateY(180deg) scaleX(1.024)',
              transformOrigin: 'center center',
            }}
          >
            <div
              className="absolute top-0 bottom-0 left-0"
              style={{
                width: `${STRIP_COUNT * 100}%`,
                transform: `translateX(${backOffsetPct}%)`,
              }}
            >
              {backContent}
            </div>

            <div
              ref={(el) => {
                backShadeRefs.current[i] = el;
              }}
              className="absolute inset-0 pointer-events-none"
            />
          </div>

          {i < STRIP_COUNT - 1 ? renderStrip(i + 1) : null}
        </div>
      );
    };

    return (
      <div
        ref={rootRef}
        className={`absolute inset-0 transform-style-3d will-change-transform ${className}`}
        style={{
          transformOrigin: 'left center',
          transform: `translateZ(${zRight}px)`,
        }}
      >
        {renderStrip(0)}
      </div>
    );
  }
);

FlexibleBookPage.displayName = 'FlexibleBookPage';

export interface FlexibleHardcoverHandle {
  updateFrame: (coverProgress: number, velocity: number, cornerPeek: number) => void;
}

interface FlexibleHardcoverProps {
  frontContent: React.ReactNode;
  backContent: React.ReactNode;
  zRight: number;
  zLeft: number;
  openAngle?: number;
}

/**
 * Two-segment articulated hardcover:
 * Segment 0 (8.5% width near spine) acts as a supple French groove hinge.
 * Segment 1 (91.5% width) acts as the rigid hardcover board with subtle inertia lag.
 */
export const FlexibleHardcover = React.forwardRef<FlexibleHardcoverHandle, FlexibleHardcoverProps>(
  ({ frontContent, backContent, zRight, zLeft, openAngle = -177 }, ref) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const boardRef = useRef<HTMLDivElement>(null);
    const insideCreaseRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      updateFrame: (coverProgress, velocity, cornerPeek) => {
        const t = clamp(coverProgress, 0, 1);
        const eased = easeInOutCubic(t);
        const turnEnv = Math.sin(Math.PI * t);
        const currentZ = lerp(zRight, zLeft, eased) + turnEnv * 1.5;
        const peek = cornerPeek * (1 - clamp(t * 5, 0, 1));

        const rootRotY = openAngle * eased - peek * 1.2;
        const boardLag =
          -Math.sin(2 * Math.PI * t) * 2.6 +
          clamp(velocity * 32, -2.5, 2.5) * turnEnv -
          peek * 1.8;

        if (rootRef.current) {
          rootRef.current.style.transform = `translateZ(${currentZ.toFixed(2)}px) rotateY(${rootRotY.toFixed(2)}deg)`;
        }
        if (boardRef.current) {
          boardRef.current.style.transform = `rotateY(${boardLag.toFixed(2)}deg)`;
        }
        if (insideCreaseRef.current) {
          insideCreaseRef.current.style.opacity = (0.15 + 0.35 * clamp(t, 0, 1)).toFixed(2);
        }
      },
    }));

    const HINGE_PCT = 8.5;
    const BOARD_PCT = 100 - HINGE_PCT;
    const BOARD_SCALE_INVERSE = (100 / BOARD_PCT) * 100;
    const HINGE_SCALE_INVERSE = (100 / HINGE_PCT) * 100;

    return (
      <div
        ref={rootRef}
        className="absolute inset-0 transform-style-3d will-change-transform"
        style={{
          transformOrigin: 'left center',
          transform: `translateZ(${zRight}px)`,
        }}
      >
        {/* Flexible Spine Hinge Strip (0% -> 8.5%) */}
        <div
          className="absolute top-0 bottom-0 left-0 transform-style-3d"
          style={{ width: `${HINGE_PCT}%`, transformOrigin: 'left center' }}
        >
          {/* Hinge Front */}
          <div
            className="absolute inset-0 overflow-hidden backface-hidden"
            style={{ transform: 'scaleX(1.02)', transformOrigin: 'left center' }}
          >
            <div className="absolute top-0 bottom-0 left-0" style={{ width: `${HINGE_SCALE_INVERSE}%` }}>
              {frontContent}
            </div>
            {/* Subtle French-groove crease highlight */}
            <div
              className="absolute top-0 bottom-0 right-0.5 w-1 pointer-events-none"
              style={{
                background: 'linear-gradient(90deg, rgba(0,0,0,0.22), rgba(255,255,255,0.06), rgba(0,0,0,0))',
              }}
            />
          </div>

          {/* Hinge Back (must use center center with rotateY(180deg)) */}
          <div
            className="absolute inset-0 overflow-hidden backface-hidden"
            style={{
              transform: 'rotateY(180deg) scaleX(1.02)',
              transformOrigin: 'center center',
            }}
          >
            <div
              className="absolute top-0 bottom-0 left-0"
              style={{
                width: `${HINGE_SCALE_INVERSE}%`,
                transform: `translateX(-${BOARD_PCT}%)`,
              }}
            >
              {backContent}
            </div>
            <div
              ref={insideCreaseRef}
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(270deg, rgba(15,23,42,0.14) 0%, rgba(15,23,42,0) 100%)',
              }}
            />
          </div>

          {/* Rigid Main Board (8.5% -> 100%) hinged to the flexible groove */}
          <div
            ref={boardRef}
            className="absolute top-0 bottom-0 transform-style-3d will-change-transform"
            style={{
              left: '100%',
              width: `${(BOARD_PCT / HINGE_PCT) * 100}%`,
              transformOrigin: 'left center',
            }}
          >
            {/* Board Front */}
            <div
              className="absolute inset-0 overflow-hidden backface-hidden"
              style={{ transform: 'scaleX(1.004)', transformOrigin: 'left center' }}
            >
              <div
                className="absolute top-0 bottom-0 left-0"
                style={{
                  width: `${BOARD_SCALE_INVERSE}%`,
                  transform: `translateX(-${HINGE_PCT}%)`,
                }}
              >
                {frontContent}
              </div>
            </div>

            {/* Board Back (must use center center with rotateY(180deg)) */}
            <div
              className="absolute inset-0 overflow-hidden backface-hidden"
              style={{ transform: 'rotateY(180deg) scaleX(1.004)', transformOrigin: 'center center' }}
            >
              <div
                className="absolute top-0 bottom-0 left-0"
                style={{
                  width: `${BOARD_SCALE_INVERSE}%`,
                  transform: 'translateX(0%)',
                }}
              >
                {backContent}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

FlexibleHardcover.displayName = 'FlexibleHardcover';
