import { useEffect, useRef } from 'react';

interface SceneBackgroundProps {
  bgKey?: string;
  bgmKey?: string;
}

const DUMP_LINES = [
  'ST22 SHORT DUMP // SYSTEM_CORE_DUMPED',
  'DBIF_RSQL_SQL_ERROR  CX_SY_OPEN_SQL_DB',
  'TRANSPORT_REQUEST: DEVK904821 [LOCKED]',
  'PROGRAM: Z_MIDNIGHT_DISPATCHER  LINE: 404',
  'TIME_OUT: MAX_WP_RUN_TIME EXCEEDED',
  'MEMORY_NO_MORE_PAGING  0x004F9A1C',
  'SAPSQL_ARRAY_INSERT_DUPREC  MANDT=100',
  'RFC_COMMUNICATION_FAILURE // PRD_NODE_01',
];

export function SceneBackground({ bgKey = 'office_dark', bgmKey = 'ambient_hum' }: SceneBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const mode =
      bgmKey === 'glitch'
        ? 'glitch'
        : bgmKey === 'tension' || bgKey.includes('server')
          ? 'server'
          : 'rain';

    // 1. 빗방울 데이터
    const drops = Array.from({ length: 90 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 12 + Math.random() * 18,
      speed: 4 + Math.random() * 5,
      alpha: 0.12 + Math.random() * 0.2,
    }));

    // 2. 서버 LED 데이터
    const leds = Array.from({ length: 70 }, () => ({
      x: Math.floor(Math.random() * 16) * (canvas.width / 16) + 24,
      y: Math.floor(Math.random() * 12) * (canvas.height / 12) + 24,
      color: Math.random() > 0.8 ? '#ef4444' : Math.random() > 0.4 ? '#22c55e' : '#eab308',
      phase: Math.random() * Math.PI * 2,
      speed: 0.03 + Math.random() * 0.08,
    }));

    // 3. 글리치 로그 스크롤 오프셋
    let scrollY = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (mode === 'rain') {
        ctx.lineWidth = 1;
        for (const d of drops) {
          ctx.strokeStyle = `rgba(148, 163, 184, ${d.alpha})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 2, d.y + d.len);
          ctx.stroke();

          d.y += d.speed;
          d.x -= 0.7;
          if (d.y > canvas.height) {
            d.y = -d.len;
            d.x = Math.random() * canvas.width;
          }
        }
      } else if (mode === 'server') {
        for (const led of leds) {
          led.phase += led.speed;
          const on = Math.sin(led.phase) > 0.2;
          ctx.fillStyle = on ? led.color : 'rgba(51, 65, 85, 0.25)';
          ctx.globalAlpha = on ? 0.65 : 0.3;
          ctx.fillRect(led.x, led.y, 6, 3);
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'glitch') {
        ctx.font = '13px monospace';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        scrollY = (scrollY + 1.5) % 28;
        const rows = Math.ceil(canvas.height / 28) + 1;
        for (let i = 0; i < rows; i++) {
          const text = DUMP_LINES[i % DUMP_LINES.length];
          const xOffset = (i % 3) * 60 + 24;
          ctx.fillText(text, xOffset, i * 28 - scrollY);
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [bgKey, bgmKey]);

  return <canvas ref={canvasRef} className="scene-canvas" />;
}
