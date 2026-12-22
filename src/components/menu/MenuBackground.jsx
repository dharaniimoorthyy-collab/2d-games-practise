import { useEffect, useRef } from 'react';
import './MenuBackground.css';

export function MenuBackground({ showParticles = true, showScanlines = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!showParticles) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let rafId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(75, Math.floor((width * height) / 18000));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -Math.random() * 0.25 - 0.05,
      alpha: Math.random() * 0.55 + 0.15,
      pulse: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.015;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const a = p.alpha * (0.65 + 0.35 * Math.sin(p.pulse));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${a.toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [showParticles]);

  return (
    <div className="oz-bg" aria-hidden="true">
      {/* Deep facility ambient glow */}
      <div className="oz-bg__radial" />

      {/* Subtle architectural perspective grid & abandoned bulkhead silhouette */}
      <svg
        className="oz-bg__facility"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="beamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.14)" />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
          </linearGradient>
          <linearGradient id="floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(6, 182, 212, 0.08)" />
            <stop offset="100%" stopColor="rgba(7, 11, 18, 0.9)" />
          </linearGradient>
        </defs>

        {/* Corridor perspective lines */}
        <g stroke="rgba(56, 189, 248, 0.12)" strokeWidth="1.2" fill="none">
          <polygon points="0,0 1440,0 1060,260 380,260" fill="rgba(4, 9, 18, 0.65)" />
          <polygon points="0,900 1440,900 1060,620 380,620" fill="url(#floorGrad)" />
          <line x1="0" y1="0" x2="380" y2="260" />
          <line x1="1440" y1="0" x2="1060" y2="260" />
          <line x1="0" y1="900" x2="380" y2="620" />
          <line x1="1440" y1="900" x2="1060" y2="620" />
          {/* Bulkhead ribs */}
          <rect x="220" y="150" width="1000" height="580" strokeOpacity="0.1" />
          <rect x="380" y="260" width="680" height="360" strokeOpacity="0.18" />
          <rect x="520" y="340" width="400" height="200" strokeOpacity="0.24" />
        </g>

        {/* Abandoned airlock door frame */}
        <g opacity="0.55">
          <rect x="610" y="355" width="220" height="175" fill="#050911" stroke="rgba(56, 189, 248, 0.25)" strokeWidth="2" />
          <line x1="720" y1="355" x2="720" y2="530" stroke="rgba(56, 189, 248, 0.18)" strokeWidth="2" />
          <circle cx="720" cy="442" r="26" fill="none" stroke="rgba(56, 189, 248, 0.2)" strokeWidth="1.5" strokeDasharray="6 4" />
        </g>

        {/* Overhead emergency light beams */}
        <polygon points="480,0 560,0 640,900 320,900" fill="url(#beamGrad)" className="oz-bg__beam oz-bg__beam--left" />
        <polygon points="880,0 960,0 1120,900 800,900" fill="url(#beamGrad)" className="oz-bg__beam oz-bg__beam--right" />

        {/* Subtle warning indicator beacons */}
        <circle cx="380" cy="260" r="3.5" fill="#38bdf8" className="oz-bg__beacon" />
        <circle cx="1060" cy="260" r="3.5" fill="#38bdf8" className="oz-bg__beacon oz-bg__beacon--delay" />
        <circle cx="520" cy="340" r="2.5" fill="#06b6d4" className="oz-bg__beacon oz-bg__beacon--delay" />
        <circle cx="920" cy="340" r="2.5" fill="#06b6d4" className="oz-bg__beacon" />
      </svg>

      {/* Atmospheric fog drift */}
      <div className="oz-bg__fog oz-bg__fog--one" />
      <div className="oz-bg__fog oz-bg__fog--two" />

      {/* Drifting particles canvas */}
      {showParticles && <canvas ref={canvasRef} className="oz-bg__particles" />}

      {/* Optional CRT scanlines */}
      {showScanlines && <div className="oz-bg__scanlines" />}

      {/* Vignette */}
      <div className="oz-bg__vignette" />
    </div>
  );
}
