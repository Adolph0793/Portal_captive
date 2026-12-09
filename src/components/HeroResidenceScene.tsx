import {useEffect, useRef} from 'react';
import {motion, useReducedMotion, useScroll, useTransform} from 'motion/react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
}

export function HeroResidenceScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();
  const {scrollY} = useScroll();
  const buildingY = useTransform(scrollY, [0, 700], [0, 70]);
  const horizonY = useTransform(scrollY, [0, 700], [0, 35]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = 0;
    let height = 0;
    const isLowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4;

    const particleCount = isLowPower ? 18 : 38;
    const particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < particleCount; i++) {
      const isGold = i % 3 !== 0;
      particles.push({
        x: Math.random() * (width || 1200),
        y: Math.random() * (height || 800),
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.12 - Math.random() * 0.22,
        radius: 1 + Math.random() * 2.2,
        alpha: 0.22 + Math.random() * 0.48,
        color: isGold ? '255, 215, 106' : '22, 119, 255',
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
      }
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#020817]"
      aria-hidden="true"
    >
      {/* Deep nocturnal sky & radial architectural atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 52% 28%, rgba(22, 119, 255, 0.22) 0%, rgba(7, 29, 73, 0.65) 45%, #020817 100%)',
        }}
      />

      {/* Subtle warm champagne-gold horizon ambient light */}
      <div
        className="absolute -bottom-24 left-1/2 h-[420px] w-[1100px] -translate-x-1/2 rounded-full opacity-30 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214, 173, 85, 0.55) 0%, rgba(22, 119, 255, 0.2) 55%, transparent 80%)',
        }}
      />

      {/* Distant skyline layer (parallax) */}
      <motion.div
        style={prefersReduced ? undefined : {y: horizonY}}
        className="absolute inset-x-0 bottom-0 h-[72%] opacity-45"
      >
        <svg
          viewBox="0 0 1440 600"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="farTower" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D2558" />
              <stop offset="100%" stopColor="#020817" />
            </linearGradient>
          </defs>
          <rect x="60" y="210" width="120" height="390" fill="url(#farTower)" rx="4" />
          <rect x="210" y="260" width="140" height="340" fill="url(#farTower)" rx="4" />
          <rect x="1080" y="220" width="135" height="380" fill="url(#farTower)" rx="4" />
          <rect x="1245" y="180" width="125" height="420" fill="url(#farTower)" rx="4" />
        </svg>
      </motion.div>

      {/* Main University Residence Architectural Complex (3D depth parallax) */}
      <motion.div
        style={prefersReduced ? undefined : {y: buildingY}}
        animate={
          prefersReduced
            ? undefined
            : {scale: [1, 1.015, 1], transition: {duration: 18, repeat: Infinity, ease: 'easeInOut'}}
        }
        className="absolute inset-x-0 bottom-0 h-[86%]"
      >
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="towerMain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F2D6B" />
              <stop offset="55%" stopColor="#07193D" />
              <stop offset="100%" stopColor="#020817" />
            </linearGradient>
            <linearGradient id="towerSide" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#091D47" />
              <stop offset="100%" stopColor="#030A1D" />
            </linearGradient>
            <linearGradient id="goldWindow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE699" />
              <stop offset="100%" stopColor="#D6AD55" />
            </linearGradient>
            <linearGradient id="blueUplight" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#1677FF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1677FF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="plazaFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#071636" />
              <stop offset="100%" stopColor="#020817" />
            </linearGradient>
          </defs>

          {/* Left Residence Wing */}
          <g opacity="0.92">
            <rect x="290" y="235" width="210" height="390" fill="url(#towerSide)" rx="3" />
            <rect x="290" y="235" width="210" height="4" fill="#1677FF" opacity="0.65" />
            {[0, 1, 2, 3, 4, 5].map((row) =>
              [0, 1, 2, 3].map((col) => {
                const lit = (row + col) % 3 !== 0;
                return (
                  <rect
                    key={`lw-${row}-${col}`}
                    x={314 + col * 44}
                    y={262 + row * 48}
                    width="24"
                    height="28"
                    rx="2"
                    fill={lit ? 'url(#goldWindow)' : '#0B2354'}
                    opacity={lit ? 0.72 : 0.6}
                  />
                );
              }),
            )}
          </g>

          {/* Right Residence Wing */}
          <g opacity="0.92">
            <rect x="780" y="210" width="235" height="415" fill="url(#towerSide)" rx="3" />
            <rect x="780" y="210" width="235" height="4" fill="#D6AD55" opacity="0.7" />
            {[0, 1, 2, 3, 4, 5, 6].map((row) =>
              [0, 1, 2, 3, 4].map((col) => {
                const lit = (row * 2 + col) % 3 !== 1;
                return (
                  <rect
                    key={`rw-${row}-${col}`}
                    x={802 + col * 41}
                    y={238 + row * 46}
                    width="22"
                    height="26"
                    rx="2"
                    fill={lit ? 'url(#goldWindow)' : '#0B2354'}
                    opacity={lit ? 0.75 : 0.55}
                  />
                );
              }),
            )}
          </g>

          {/* Central Architectural Residence Tower */}
          <g>
            <rect x="485" y="135" width="315" height="495" fill="url(#towerMain)" rx="4" />
            {/* Architectural blue vertical uplights */}
            <rect x="492" y="150" width="12" height="475" fill="url(#blueUplight)" />
            <rect x="781" y="150" width="12" height="475" fill="url(#blueUplight)" />
            {/* Roofline golden illumination */}
            <rect x="485" y="133" width="315" height="4" fill="#FFD76A" opacity="0.85" />
            <rect x="575" y="110" width="135" height="24" fill="#0B2252" rx="2" />
            <rect x="575" y="109" width="135" height="2.5" fill="#1677FF" opacity="0.9" />

            {/* Illuminated balcony & window grid */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((row) =>
              [0, 1, 2, 3, 4].map((col) => {
                const lit = (row + col * 2) % 4 !== 0;
                return (
                  <g key={`cw-${row}-${col}`}>
                    <rect
                      x={518 + col * 52}
                      y={164 + row * 48}
                      width="34"
                      height="30"
                      rx="2"
                      fill={lit ? 'url(#goldWindow)' : '#091E4A'}
                      opacity={lit ? 0.85 : 0.65}
                    />
                    <rect
                      x={514 + col * 52}
                      y={195 + row * 48}
                      width="42"
                      height="2.5"
                      fill="#1677FF"
                      opacity="0.32"
                    />
                  </g>
                );
              }),
            )}

            {/* Grand illuminated residence entrance & stone sign plinth */}
            <rect x="545" y="555" width="195" height="75" fill="#05112C" rx="3" />
            <rect x="556" y="566" width="173" height="64" fill="#FFE699" opacity="0.16" rx="2" />
            <rect x="505" y="608" width="275" height="26" fill="#081A42" rx="3" />
            <rect x="505" y="608" width="275" height="2" fill="#D6AD55" opacity="0.85" />
          </g>

          {/* Courtyard Garden Trees & Warm Bollard Lights */}
          <g>
            <path d="M0 625 H1440 V720 H0 Z" fill="url(#plazaFloor)" />
            <line x1="0" y1="625" x2="1440" y2="625" stroke="#1677FF" strokeOpacity="0.28" />
            {[170, 245, 440, 840, 1055, 1185].map((cx, idx) => (
              <g key={`tree-${idx}`}>
                <ellipse
                  cx={cx}
                  cy="624"
                  rx="32"
                  ry="7"
                  fill="#D6AD55"
                  opacity="0.18"
                />
                <circle cx={cx} cy="592" r="24" fill="#061A3A" />
                <circle cx={cx - 12} cy="600" r="17" fill="#08234D" />
                <circle cx={cx + 14} cy="602" r="16" fill="#051633" />
                <rect x={cx - 2} y="606" width="4" height="20" fill="#030B1D" />
              </g>
            ))}

            {/* Warm golden pathway bollards */}
            {[360, 470, 815, 930].map((bx, i) => (
              <g key={`bollard-${i}`}>
                <rect x={bx} y="612" width="4" height="16" fill="#0F2A5E" rx="1" />
                <circle cx={bx + 2} cy="611" r="3.5" fill="#FFD76A" opacity="0.9" />
                <ellipse cx={bx + 2} cy="634" rx="22" ry="6" fill="#FFD76A" opacity="0.15" />
              </g>
            ))}
          </g>
        </svg>
      </motion.div>

      {/* Luminous bokeh particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-80"
      />

      {/* Measured contrast scrim for high WCAG legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(2, 8, 23, 0.88) 0%, rgba(2, 8, 23, 0.56) 48%, rgba(2, 8, 23, 0.78) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{
          background: 'linear-gradient(to top, #020817 12%, transparent 100%)',
        }}
      />
    </div>
  );
}
