import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';

interface CelebrationEffectsProps {
  active: boolean;
}

interface Balloon {
  id: number;
  x: number;
  color: string;
  delay: number;
  duration: number;
  scale: number;
  drift: number;
  rotate: number;
}

const BALLOON_COLORS = [
  '#a855f7', // purple
  '#3b82f6', // blue
  '#ec4899', // pink
  '#f97316', // orange
  '#eab308', // gold
  '#ef4444', // red
];

export const CelebrationEffects: React.FC<CelebrationEffectsProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [balloons, setBalloons] = useState<Balloon[]>([]);

  useEffect(() => {
    if (!active) {
      setBalloons([]);
      return;
    }

    // Trigger initial confetti explosion
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#a855f7', '#3b82f6', '#ec4899', '#f97316', '#eab308']
    });

    // Trigger side confetti showers
    const end = Date.now() + 3.5 * 1000;

    const confettiShower = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.75 },
        colors: ['#a855f7', '#3b82f6', '#ec4899']
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.75 },
        colors: ['#f97316', '#eab308', '#ef4444']
      });

      if (Date.now() < end) {
        requestAnimationFrame(confettiShower);
      }
    };
    confettiShower();

    // Generate balloons
    const newBalloons: Balloon[] = Array.from({ length: 22 }).map((_, i) => ({
      id: i,
      x: Math.random() * 90 + 5, // 5% to 95%
      color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
      delay: Math.random() * 4, // 0 to 4 seconds delay
      duration: 6 + Math.random() * 4, // 6 to 10 seconds duration
      scale: 0.6 + Math.random() * 0.7, // 0.6 to 1.3 scale
      drift: Math.random() * 80 - 40, // -40px to 40px drift
      rotate: Math.random() * 30 - 15, // -15deg to 15deg
    }));
    setBalloons(newBalloons);

    // Canvas Fireworks Loop
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
      gravity: number;
      fade: number;
    }

    interface Firework {
      x: number;
      y: number;
      particles: Particle[];
    }

    interface Rocket {
      x: number;
      y: number;
      targetY: number;
      vx: number;
      vy: number;
      color: string;
      trail: { x: number; y: number; alpha: number }[];
    }

    const fireworks: Firework[] = [];
    const rockets: Rocket[] = [];

    const createExplosion = (x: number, y: number, color: string) => {
      const particles: Particle[] = [];
      const particleCount = 55 + Math.floor(Math.random() * 35);
      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4.5 + 1.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          alpha: 1,
          color,
          size: Math.random() * 2.2 + 1.2,
          gravity: 0.05,
          fade: 0.012 + Math.random() * 0.008,
        });
      }
      fireworks.push({ x, y, particles });
    };

    const spawnRocket = () => {
      const startX = Math.random() * (width * 0.8) + width * 0.1;
      const targetY = Math.random() * (height * 0.35) + height * 0.15; // upper area
      const angle = -Math.PI / 2 + (Math.random() * 0.2 - 0.1); // slight angle offset from straight up
      const speed = 13 + Math.random() * 4;

      rockets.push({
        x: startX,
        y: height + 10,
        targetY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        trail: [],
      });
    };

    // Auto-launch rockets
    let lastLaunch = 0;
    const launchInterval = 900; // ms

    const render = (timestamp: number) => {
      ctx.clearRect(0, 0, width, height);

      // Launch a new rocket randomly
      if (timestamp - lastLaunch > launchInterval) {
        spawnRocket();
        lastLaunch = timestamp;
      }

      // Update and draw rockets
      for (let r = rockets.length - 1; r >= 0; r--) {
        const rocket = rockets[r];
        rocket.x += rocket.vx;
        rocket.y += rocket.vy;
        rocket.vy += 0.08; // gravity deceleration

        // Add current point to trail
        rocket.trail.push({ x: rocket.x, y: rocket.y, alpha: 1 });
        if (rocket.trail.length > 8) {
          rocket.trail.shift();
        }

        // Decay trail alphas
        rocket.trail.forEach((t) => (t.alpha -= 0.12));

        // Check if rocket reached apex/target
        if (rocket.y <= rocket.targetY || rocket.vy >= 0) {
          createExplosion(rocket.x, rocket.y, rocket.color);
          rockets.splice(r, 1);
          continue;
        }

        // Draw trail
        for (let i = 0; i < rocket.trail.length; i++) {
          const tPoint = rocket.trail[i];
          ctx.save();
          ctx.globalAlpha = Math.max(0, tPoint.alpha * 0.45);
          ctx.beginPath();
          ctx.arc(tPoint.x, tPoint.y, 1.5 + (i / rocket.trail.length) * 2, 0, Math.PI * 2);
          ctx.fillStyle = rocket.color;
          ctx.shadowBlur = 4;
          ctx.shadowColor = rocket.color;
          ctx.fill();
          ctx.restore();
        }

        // Draw rocket body tip (white hot spark)
        ctx.save();
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 12;
        ctx.shadowColor = rocket.color;
        ctx.fill();
        ctx.restore();
      }

      // Update and draw fireworks particles
      for (let f = fireworks.length - 1; f >= 0; f--) {
        const fw = fireworks[f];
        for (let p = fw.particles.length - 1; p >= 0; p--) {
          const part = fw.particles[p];
          part.x += part.vx;
          part.y += part.vy;
          part.vy += part.gravity;
          part.alpha -= part.fade;

          if (part.alpha <= 0) {
            fw.particles.splice(p, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = part.alpha;
          ctx.beginPath();
          ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
          ctx.fillStyle = part.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = part.color;
          ctx.fill();
          ctx.restore();
        }

        if (fw.particles.length === 0) {
          fireworks.splice(f, 1);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {/* Canvas for Fireworks */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Floating Balloons overlay */}
      {balloons.map((balloon) => (
        <div
          key={balloon.id}
          className="balloon-fly absolute select-none pointer-events-none"
          style={{
            left: `${balloon.x}%`,
            '--balloon-duration': `${balloon.duration}s`,
            '--balloon-drift': `${balloon.drift}px`,
            '--balloon-rotate': `${balloon.rotate}deg`,
            animationDelay: `${balloon.delay}s`,
            transform: `scale(${balloon.scale})`,
          } as React.CSSProperties}
        >
          <svg viewBox="0 0 30 90" className="w-12 h-36 drop-shadow-xl">
            <defs>
              <radialGradient id={`balloon-grad-${balloon.id}`} cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={0.6} />
                <stop offset="40%" stopColor={balloon.color} />
                <stop offset="100%" stopColor="#000000" stopOpacity={0.3} />
              </radialGradient>
            </defs>
            {/* Balloon body */}
            <ellipse
              cx="15"
              cy="22"
              rx="12"
              ry="16"
              fill={`url(#balloon-grad-${balloon.id})`}
            />
            {/* Balloon knot */}
            <polygon points="15,38 12,42 18,42" fill={balloon.color} />
            {/* String */}
            <path
              d="M15,42 Q13,60 17,72 T15,90"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="1.2"
              fill="none"
            />
          </svg>
        </div>
      ))}
    </div>
  );
};
