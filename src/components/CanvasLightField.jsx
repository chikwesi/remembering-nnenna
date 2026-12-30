import { useLayoutEffect, useRef } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';

const DISPLAY_LIMIT = 160;
const EMPTY_TRIBUTES = [];
let channelSerial = 0;
const AMBIENT_LIGHTS = [];

function random(seed) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function buildLights(ids, width, height) {
  return ids.slice(0, DISPLAY_LIMIT).map((id, index) => {
    let seed = 0;
    for (const character of String(id)) seed = (seed * 31 + character.charCodeAt(0)) >>> 0;
    const stableSeed = seed || index + 1;
    return {
      id,
      x: random(stableSeed + 11) * width,
      y: random(stableSeed + 47) * height,
      radius: 1.1 + random(stableSeed + 83) * 2.1,
      phase: random(stableSeed + 101) * Math.PI * 2,
    };
  });
}

export function CanvasLightField({
  className = '',
  tributes = EMPTY_TRIBUTES,
  onSelect,
  selectedId,
  zoom = 1,
  memoryMode = false,
}) {
  const canvasRef = useRef(null);

  useLayoutEffect(() => {
    let active = true;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let lights = [];
    const tributeLightIds = tributes.map((tribute) => tribute.candle_id).filter(Boolean);
    let lightIds = [...new Set([...tributeLightIds, ...AMBIENT_LIGHTS])].slice(0, DISPLAY_LIMIT);
    async function refresh() {
      if (!supabase) {
        lights = buildLights(lightIds, width, height);
        if (active) draw(0, false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('candles')
          .select('id', { count: 'exact' })
          .order('id', { ascending: false })
          .limit(DISPLAY_LIMIT);
        if (active && !error) {
          lightIds = [
            ...new Set([
              ...tributeLightIds,
              ...(data || []).map((light) => light.id),
              ...AMBIENT_LIGHTS,
            ]),
          ].slice(0, DISPLAY_LIMIT);
          lights = buildLights(lightIds, width, height);
          if (active) draw(0, false);
        }
      } catch (error) {
        console.warn('Could not refresh memorial lights; keeping the visible sky.', error);
      }
    }
    const handleLit = () => refresh();
    window.addEventListener('nnenna:candle-lit', handleLit);
    let channel;

    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return () => {
        active = false;
        window.removeEventListener('nnenna:candle-lit', handleLit);
        if (channel) supabase?.removeChannel(channel);
      };
    }
    let frame;
    function findTributeAt(event) {
      if (!onSelect || !tributes.length) return null;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      let nearest = null;
      for (const light of lights) {
        const tribute = tributes.find((item) => String(item.candle_id) === String(light.id));
        if (!tribute) continue;
        const distance = Math.hypot(
          width / 2 + (light.x - width / 2) * zoom - x,
          height / 2 + (light.y - height / 2) * zoom - y,
        );
        if (!nearest || distance < nearest.distance) nearest = { tribute, distance };
      }
      return nearest?.distance < 34 ? nearest.tribute : null;
    }
    function selectLight(event) {
      const tribute = findTributeAt(event);
      if (tribute) onSelect(tribute);
    }
    function updateCursor(event) {
      canvas.style.cursor = findTributeAt(event) ? 'pointer' : 'default';
    }
    function resetCursor() {
      canvas.style.cursor = 'default';
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      if (context) context.setTransform(ratio, 0, 0, ratio, 0, 0);

      lights = buildLights(lightIds, width, height);
      draw(0, false);
    }
    function draw(time, animate = true) {
      if (!active) return;
      try {
        context.clearRect(0, 0, width, height);
        lights.forEach((light) => {
          const x = width / 2 + (light.x - width / 2) * zoom;
          const y = height / 2 + (light.y - height / 2) * zoom;
          const pulse = reducedMotion ? 1 : 0.82 + Math.sin(time / 1000 + light.phase) * 0.18;
          const tribute = tributes.find((item) => String(item.candle_id) === String(light.id));
          const activeLight =
            memoryMode &&
            selectedId != null &&
            tribute &&
            String(tribute.id) === String(selectedId);
          const hasTribute = memoryMode && Boolean(tribute);
          const glowRadius = activeLight ? 46 : hasTribute ? 36 : 23;
          const color = activeLight
            ? '230, 245, 255'
            : hasTribute
              ? '255, 209, 102'
              : '184, 133, 51';
          const glow = context.createRadialGradient(x, y, 0, x, y, glowRadius);
          glow.addColorStop(0, `rgba(${color}, ${pulse})`);
          glow.addColorStop(0.1, `rgba(${color}, ${0.82 * pulse})`);
          glow.addColorStop(0.2, `rgba(${color}, ${0.27 * pulse})`);
          glow.addColorStop(0.55, `rgba(${color}, ${0.13 * pulse})`);
          glow.addColorStop(1, `rgba(${color}, 0)`);
          context.fillStyle = glow;
          context.beginPath();
          context.arc(x, y, glowRadius, 0, Math.PI * 2);
          context.fill();
        });
      } catch (error) {
        console.warn('Could not draw memorial lights.', error);
        return;
      }
      if (animate && !reducedMotion && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function onVisibilityChange() {
      if (document.hidden) cancelAnimationFrame(frame);
      else if (!reducedMotion) frame = requestAnimationFrame(draw);
      else draw(0);
    }
    resize();
    try {
      channel = supabase
        ?.channel(`memorial-light-field-${++channelSerial}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'candles' }, refresh)
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') refresh();
        });
    } catch (error) {
      console.warn('Live light updates unavailable; keeping the visible sky.', error);
    }
    refresh();
    window.addEventListener('resize', resize);
    const resizeObserver =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    resizeObserver?.observe(canvas);
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('click', selectLight);
    canvas.addEventListener('pointermove', updateCursor);
    canvas.addEventListener('pointerleave', resetCursor);
    if (reducedMotion) draw(0);
    else frame = requestAnimationFrame(draw);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('click', selectLight);
      canvas.removeEventListener('pointermove', updateCursor);
      canvas.removeEventListener('pointerleave', resetCursor);
      window.removeEventListener('nnenna:candle-lit', handleLit);
      if (channel) supabase?.removeChannel(channel);
    };
  }, [onSelect, tributes, selectedId, zoom, memoryMode]);

  return (
    <canvas className={`canvas-light-field ${className}`} ref={canvasRef} aria-hidden="true" />
  );
}
