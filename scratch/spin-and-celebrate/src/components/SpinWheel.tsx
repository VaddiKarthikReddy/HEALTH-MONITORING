import React, { useEffect, useRef, useState } from 'react';
import { soundService } from '../utils/sound';

interface SpinWheelProps {
  participants: string[];
  isSpinning: boolean;
  setIsSpinning: (spinning: boolean) => void;
  onSpinComplete: (winnerName: string, winnerIndex: number) => void;
  soundEnabled: boolean;
  winningIndex: number | null;
}

const SEGMENT_COLORS = [
  '#a855f7', // Purple
  '#3b82f6', // Blue
  '#ec4899', // Pink
  '#f97316', // Orange
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#f43f5e', // Rose
  '#eab308', // Gold
  '#84cc16', // Lime
  '#a78bfa', // Violet
  '#60a5fa', // Sky Blue
  '#ff6b6b', // Coral
];

export const SpinWheel: React.FC<SpinWheelProps> = ({
  participants,
  isSpinning,
  setIsSpinning,
  onSpinComplete,
  soundEnabled,
  winningIndex,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [, setAngle] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 450, height: 450 });

  // Drag-to-spin gesture states
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const startMouseAngleRef = useRef(0);
  const startWheelAngleRef = useRef(0);
  const dragBufferRef = useRef<{ angle: number; time: number }[]>([]);
  const omegaRef = useRef(0); // rotational velocity

  // Relative drag tracking refs to resolve wrap-around angle jumps
  const lastMouseAngleRef = useRef(0);
  const dragStartTimeRef = useRef(0);
  const dragStartCoordsRef = useRef({ x: 0, y: 0 });

  // Refs for physics wiggles
  const angleRef = useRef(0);
  const isSpinningRef = useRef(false);
  const animationFrameRef = useRef<number | null>(null);
  const pulseFrameRef = useRef<number | null>(null);
  const needleDeflectionRef = useRef(0); // in degrees
  const needleVelocityRef = useRef(0); // velocity for spring-damped wiggles
  const lastSegmentRef = useRef(-1);

  // Sync state to refs for the animation loop
  isSpinningRef.current = isSpinning;
  isDraggingRef.current = isDragging;
  soundService.setMuted(!soundEnabled);

  // Resize handler for responsive canvas
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const size = Math.max(280, Math.min(500, rect.width));
        setDimensions({ width: size, height: size });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Redraw the wheel static state when participants or dimensions change
  useEffect(() => {
    drawWheel(angleRef.current, needleDeflectionRef.current, winningIndex);
  }, [participants, dimensions, winningIndex]);

  const drawWheel = (wheelAngle: number, needleDeflect: number, winningIdx: number | null = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    ctx.scale(dpr, dpr);

    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    const list = participants.length > 0 ? participants : ['Spin & Celebrate 🎉'];
    const numSegments = list.length;
    const arcSize = (2 * Math.PI) / numSegments;

    // 1. Draw soft outer drop shadow under the wheel
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#070514';
    ctx.fill();
    ctx.restore();

    // 2. Draw segments
    for (let i = 0; i < numSegments; i++) {
      const startAngle = wheelAngle + i * arcSize;
      const endAngle = startAngle + arcSize;
      const baseColor = SEGMENT_COLORS[i % SEGMENT_COLORS.length];

      ctx.save();

      const grad = ctx.createRadialGradient(
        centerX,
        centerY,
        radius * 0.1,
        centerX,
        centerY,
        radius
      );
      grad.addColorStop(0, baseColor);
      grad.addColorStop(0.85, adjustColorBrightness(baseColor, -30));
      grad.addColorStop(0.97, baseColor);
      grad.addColorStop(1, '#ffffff');

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Divider line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    }

    // 3. Draw text labels inside segments
    for (let i = 0; i < numSegments; i++) {
      const startAngle = wheelAngle + i * arcSize;
      const textAngle = startAngle + arcSize / 2;
      const name = list[i];

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(textAngle);

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';

      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      const maxTextLength = radius * 0.55;
      let fontSize = Math.min(18, Math.max(10, (radius * 1.8) / numSegments));
      ctx.font = `bold ${fontSize}px 'Outfit', sans-serif`;

      let displayName = name;
      let textWidth = ctx.measureText(displayName).width;
      if (textWidth > maxTextLength) {
        while (textWidth > maxTextLength - 10 && displayName.length > 3) {
          displayName = displayName.slice(0, -1);
          textWidth = ctx.measureText(displayName + '...').width;
        }
        displayName = displayName + '...';
      }

      ctx.fillText(displayName, radius * 0.82, 0);
      ctx.restore();
    }

    // 3.5. Draw neon glowing highlight on the winning segment if stopped
    if (winningIdx !== null && winningIdx < numSegments && !isSpinningRef.current && !isDraggingRef.current) {
      const pulseTimer = performance.now() / 250;
      const glowIntensity = 0.5 + 0.5 * Math.sin(pulseTimer);
      
      const startAngle = wheelAngle + winningIdx * arcSize;
      const endAngle = startAngle + arcSize;
      const baseColor = SEGMENT_COLORS[winningIdx % SEGMENT_COLORS.length];

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      ctx.fillStyle = `rgba(255, 255, 255, ${0.12 + glowIntensity * 0.15})`;
      ctx.fill();

      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 15 + glowIntensity * 20;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.restore();
    }

    // 4. Draw Outer Rim
    ctx.save();
    const borderThickness = 12;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - borderThickness / 2, 0, Math.PI * 2);
    
    const goldGrad = ctx.createLinearGradient(
      centerX - radius,
      centerY - radius,
      centerX + radius,
      centerY + radius
    );
    goldGrad.addColorStop(0, '#d97706');
    goldGrad.addColorStop(0.25, '#fef08a');
    goldGrad.addColorStop(0.5, '#b45309');
    goldGrad.addColorStop(0.75, '#fef9c3');
    goldGrad.addColorStop(1, '#a16207');

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = borderThickness;
    ctx.stroke();
    ctx.restore();

    // 5. Draw Central Needle Pointer pointing straight up (emerging from the center cap pivot)
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(-Math.PI / 2 + (needleDeflect * Math.PI) / 180);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    const needleLength = radius * 0.82;
    const needleGrad = ctx.createLinearGradient(0, -6, 0, 6);
    needleGrad.addColorStop(0, '#ca8a04');
    needleGrad.addColorStop(0.4, '#fef9d9');
    needleGrad.addColorStop(0.6, '#eab308');
    needleGrad.addColorStop(1, '#854d0e');

    ctx.beginPath();
    ctx.moveTo(needleLength, 0);
    ctx.lineTo(0, -7);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fillStyle = needleGrad;
    ctx.fill();
    ctx.restore();

    // 6. Draw Glassmorphic Center Cap (Pivot Housing)
    ctx.save();
    const capRadius = radius * 0.16;
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, capRadius, 0, Math.PI * 2);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#070514';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, capRadius, 0, Math.PI * 2);
    const capGrad = ctx.createRadialGradient(
      centerX - capRadius * 0.2,
      centerY - capRadius * 0.2,
      2,
      centerX,
      centerY,
      capRadius
    );
    capGrad.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    capGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.05)');
    capGrad.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
    ctx.fillStyle = capGrad;
    ctx.fill();
    
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Small metallic dot at absolute center
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();
    ctx.restore();
  };

  const adjustColorBrightness = (hex: string, percent: number): string => {
    let R = parseInt(hex.substring(1, 3), 16);
    let G = parseInt(hex.substring(3, 5), 16);
    let B = parseInt(hex.substring(5, 7), 16);

    R = Math.max(0, Math.min(255, R + percent));
    G = Math.max(0, Math.min(255, G + percent));
    B = Math.max(0, Math.min(255, B + percent));

    const rHex = R.toString(16).padStart(2, '0');
    const gHex = G.toString(16).padStart(2, '0');
    const bHex = B.toString(16).padStart(2, '0');

    return `#${rHex}${gHex}${bHex}`;
  };

  // --- DRAG TO SPIN GESTURE LOGIC ---

  const getMouseCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleDragStart = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (isSpinningRef.current || participants.length < 2) return;

    if (e.cancelable) {
      e.preventDefault();
    }

    const coords = getMouseCoords(e);
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;

    const angle = Math.atan2(coords.y - centerY, coords.x - centerX);
    
    setIsDragging(true);
    startMouseAngleRef.current = angle;
    lastMouseAngleRef.current = angle; // Initialize last mouse angle
    startWheelAngleRef.current = angleRef.current;
    
    dragStartTimeRef.current = performance.now();
    dragStartCoordsRef.current = coords;
    
    dragBufferRef.current = [{ angle: angleRef.current, time: performance.now() }];
  };

  const handleDragMove = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDraggingRef.current) return;

    if (e.cancelable) {
      e.preventDefault();
    }

    const coords = getMouseCoords(e);
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;

    const mouseAngle = Math.atan2(coords.y - centerY, coords.x - centerX);
    
    // Calculate relative change in mouse angle
    let deltaAngle = mouseAngle - lastMouseAngleRef.current;
    
    // Normalize to [-Math.PI, Math.PI] to handle boundary wrap-around jumps
    if (deltaAngle > Math.PI) {
      deltaAngle -= 2 * Math.PI;
    } else if (deltaAngle < -Math.PI) {
      deltaAngle += 2 * Math.PI;
    }

    // Accumulate onto wheel angle
    const newAngle = angleRef.current + deltaAngle;
    angleRef.current = newAngle;
    lastMouseAngleRef.current = mouseAngle; // update for next move event

    // Play wood tick clicking as user manually drags the segments past pointer
    const arcSize = (2 * Math.PI) / participants.length;
    const localNeedleAngle = (1.5 * Math.PI - newAngle) % (2 * Math.PI);
    const normalizedNeedle = localNeedleAngle < 0 ? localNeedleAngle + 2 * Math.PI : localNeedleAngle;
    const currentSegment = Math.floor(normalizedNeedle / arcSize);

    if (currentSegment !== lastSegmentRef.current) {
      lastSegmentRef.current = currentSegment;
      soundService.playTick(650);
      needleDeflectionRef.current = 6;
    } else {
      needleDeflectionRef.current *= 0.85;
    }

    drawWheel(newAngle, needleDeflectionRef.current, null);

    const now = performance.now();
    dragBufferRef.current.push({ angle: newAngle, time: now });
    dragBufferRef.current = dragBufferRef.current.filter((item) => now - item.time < 120);
  };

  const handleDragEnd = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDraggingRef.current) return;
    setIsDragging(false);

    const now = performance.now();
    const elapsed = now - dragStartTimeRef.current;
    
    // Extract end coordinates
    let coords = { x: 0, y: 0 };
    if ('changedTouches' in e) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect && e.changedTouches.length > 0) {
        coords.x = e.changedTouches[0].clientX - rect.left;
        coords.y = e.changedTouches[0].clientY - rect.top;
      }
    } else {
      coords = getMouseCoords(e);
    }

    const dx = coords.x - dragStartCoordsRef.current.x;
    const dy = coords.y - dragStartCoordsRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // 1. Fallback: Quick click/tap triggers a random auto-spin!
    if (elapsed < 250 && dist < 10) {
      setIsSpinning(true);
      // Random velocity: between 0.16 and 0.28 rad/ms, random direction
      const randomDirection = Math.random() > 0.5 ? 1 : -1;
      omegaRef.current = randomDirection * (0.16 + Math.random() * 0.12);
      animateInertia();
      return;
    }

    // 2. Fling calculation:
    const buffer = dragBufferRef.current.filter((item) => now - item.time < 120);
    if (buffer.length >= 2) {
      const first = buffer[0];
      const last = buffer[buffer.length - 1];
      const dt = last.time - first.time;
      const dAngle = last.angle - first.angle;

      if (dt > 15) {
        const velocity = dAngle / dt; // radians per ms
        
        // Low fling threshold (0.02) to make spinning easy and responsive
        if (Math.abs(velocity) > 0.02) {
          setIsSpinning(true);
          omegaRef.current = velocity;
          animateInertia();
        }
      }
    }
  };

  // Inertia decay loop (Simulated physical friction spin)
  const animateInertia = () => {
    let lastTime = performance.now();
    isSpinningRef.current = true;
    lastSegmentRef.current = -1;

    const loop = (now: number) => {
      if (!isSpinningRef.current) return;
      const dt = now - lastTime;
      lastTime = now;

      // Friction Coefficient (decays over ~4 to 6 seconds depending on flick force)
      const friction = 0.9994;
      omegaRef.current *= Math.pow(friction, dt);

      const nextAngle = angleRef.current + omegaRef.current * dt;
      angleRef.current = nextAngle;
      setAngle(nextAngle);

      const arcSize = (2 * Math.PI) / participants.length;
      const localNeedleAngle = (1.5 * Math.PI - nextAngle) % (2 * Math.PI);
      const normalizedNeedle = localNeedleAngle < 0 ? localNeedleAngle + 2 * Math.PI : localNeedleAngle;
      const currentSegment = Math.floor(normalizedNeedle / arcSize);

      const K = 0.22; // spring stiffness
      const D = 0.85; // spring damping

      if (currentSegment !== lastSegmentRef.current && participants.length > 0) {
        lastSegmentRef.current = currentSegment;
        
        const speed = Math.abs(omegaRef.current); // rad/ms
        const pitch = Math.min(1000, Math.max(500, 600 + speed * 1500));
        soundService.playTick(pitch);

        const dir = Math.sign(omegaRef.current);
        const impulse = dir * Math.min(13, 3.5 + speed * 160);
        needleVelocityRef.current = impulse;
      }

      // Spring oscillation update
      const force = -K * needleDeflectionRef.current;
      needleVelocityRef.current = (needleVelocityRef.current + force) * D;
      needleDeflectionRef.current += needleVelocityRef.current;

      drawWheel(nextAngle, needleDeflectionRef.current, null);

      // Stop condition threshold
      if (Math.abs(omegaRef.current) < 0.00018) {
        isSpinningRef.current = false;
        setIsSpinning(false);
        needleDeflectionRef.current = 0;

        const numSegments = participants.length;
        if (numSegments > 0) {
          const finalLocal = (1.5 * Math.PI - nextAngle) % (2 * Math.PI);
          const finalNormalized = finalLocal < 0 ? finalLocal + 2 * Math.PI : finalLocal;
          const winnerIdx = Math.floor(finalNormalized / arcSize) % numSegments;

          drawWheel(nextAngle, 0, winnerIdx);
          onSpinComplete(participants[winnerIdx], winnerIdx);
        }
      } else {
        animationFrameRef.current = requestAnimationFrame(loop);
      }
    };

    animationFrameRef.current = requestAnimationFrame(loop);
  };

  // Render loop for the pulsing winner segment glow
  useEffect(() => {
    if (isSpinning || winningIndex === null) {
      if (pulseFrameRef.current) {
        cancelAnimationFrame(pulseFrameRef.current);
        pulseFrameRef.current = null;
      }
      return;
    }

    const animatePulse = () => {
      drawWheel(angleRef.current, 0, winningIndex);
      pulseFrameRef.current = requestAnimationFrame(animatePulse);
    };

    pulseFrameRef.current = requestAnimationFrame(animatePulse);

    return () => {
      if (pulseFrameRef.current) {
        cancelAnimationFrame(pulseFrameRef.current);
        pulseFrameRef.current = null;
      }
    };
  }, [winningIndex, isSpinning]);

  // Clean up animation on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (pulseFrameRef.current) {
        cancelAnimationFrame(pulseFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto">
      {/* Canvas container */}
      <div 
        ref={containerRef} 
        className="relative w-full flex items-center justify-center p-4 rounded-3xl"
        style={{ aspectRatio: '1/1' }}
      >
        <div className={`absolute w-4/5 h-4/5 rounded-full bg-purple-500/10 blur-[80px] transition-all duration-1000 ${isSpinning ? 'scale-110 bg-pink-500/20' : ''}`} />
        
        <canvas
          ref={canvasRef}
          className={`relative max-w-full drop-shadow-[0_20px_35px_rgba(0,0,0,0.4)] select-none transition-all duration-350
            ${isSpinning ? 'cursor-default' : isDragging ? 'cursor-grabbing scale-[0.98]' : 'cursor-grab hover:scale-[1.01]'}
          `}
          style={{
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
          }}
          onMouseDown={handleDragStart}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        />
      </div>

      {/* Interactive Swipe Hint */}
      {participants.length >= 2 ? (
        <div className="mt-6 px-6 py-2.5 rounded-full glass-panel text-xs font-semibold tracking-widest text-purple-400 uppercase select-none flex items-center gap-2 border border-purple-500/10 animate-pulse-glow">
          <span>🎡 Drag & Flick the wheel to spin!</span>
        </div>
      ) : (
        <div className="mt-6 px-6 py-2.5 rounded-full bg-slate-700/20 text-xs font-semibold tracking-wider text-slate-500 uppercase select-none border border-slate-700/10">
          ⚠️ Add at least 2 participants to unlock!
        </div>
      )}
    </div>
  );
};
