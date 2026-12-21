import { useEffect, useRef } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';

const DISPLAY_LIMIT = 160;

function random(seed) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function buildLights(count, width, height) {
  return Array.from({ length: Math.min(count, DISPLAY_LIMIT) }, (_, index) => ({
    x: random(index + 11) * width,
    y: random(index + 47) * height,
    radius: 1.1 + random(index + 83) * 2.1,
    phase: random(index + 101) * Math.PI * 2,
  }));
}

export function CanvasLightField({
  className = '',
  tributes = [],
  onSelect,
  selectedId,
  zoom = 1,
  memoryMode = false,
}) {
  const canvasRef = useRef(null);
  const countRef = useRef(0);

  useEffect(() => {
    let active = true;
    async function refresh() {
      if (!supabase) return;
      const { count } = await supabase.from('candles').select('*', { count: 'exact', head: true });
      if (active) countRef.current = count ?? 0;
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    const handleLit = () => refresh();
    window.addEventListener('nnenna:candle-lit', handleLit);

    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return () => clearInterval(timer);
    let frame;
    let width = 0;
    let height = 0;
    let lights = [];
    function selectLight(event) {
      if (!onSelect || !tributes.length) return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const closest = lights
        .map((light, index) => ({
          index,
          distance: Math.hypot(
            width / 2 + (light.x - width / 2) * zoom - x,
            height / 2 + (light.y - height / 2) * zoom - y,
          ),
        }))
        .sort((a, b) => a.distance - b.distance)[0];
      if (closest && closest.distance < 28) onSelect(tributes[closest.index % tributes.length]);
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      lights = buildLights(memoryMode ? tributes.length : countRef.current, width, height);
    }
    function draw(time) {
      if (!active) return;
      const target = memoryMode ? tributes.length : countRef.current;
      if (lights.length !== Math.min(target, DISPLAY_LIMIT))
        lights = buildLights(target, width, height);
      context.clearRect(0, 0, width, height);
      lights.forEach((light, index) => {
        const x = width / 2 + (light.x - width / 2) * zoom;
        const y = height / 2 + (light.y - height / 2) * zoom;
        const pulse = 0.72 + Math.sin(time / 1100 + light.phase) * 0.22;
        const activeLight = memoryMode && String(tributes[index]?.id) === String(selectedId);
        const glow = context.createRadialGradient(x, y, 0, x, y, (activeLight ? 42 : 24) * pulse);
        glow.addColorStop(
          0,
          `rgba(${activeLight ? '200, 228, 255' : '255, 225, 132'}, ${0.84 * pulse})`,
        );
        glow.addColorStop(
          0.18,
          `rgba(${activeLight ? '127, 187, 241' : '244, 173, 67'}, ${0.28 * pulse})`,
        );
        glow.addColorStop(1, 'rgba(244, 173, 67, 0)');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(x, y, (activeLight ? 42 : 24) * pulse, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = activeLight ? '#e5f4ff' : `rgba(255, 244, 190, ${0.82 + pulse * 0.18})`;
        context.beginPath();
        context.arc(x, y, light.radius * pulse, 0, Math.PI * 2);
        context.fill();
        if (index % 7 === 0) {
          context.strokeStyle = 'rgba(245, 193, 94, 0.11)';
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x + 32, y - 18);
          context.stroke();
        }
      });
      frame = requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('click', selectLight);
    frame = requestAnimationFrame(draw);
    return () => {
      active = false;
      clearInterval(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('click', selectLight);
      window.removeEventListener('nnenna:candle-lit', handleLit);
    };
  }, [onSelect, tributes, selectedId, zoom, memoryMode]);

  return (
    <canvas className={`canvas-light-field ${className}`} ref={canvasRef} aria-hidden="true" />
  );
}
