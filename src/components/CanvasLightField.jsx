import { useEffect, useRef } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';

const DISPLAY_LIMIT = 160;
let channelSerial = 0;
const AMBIENT_LIGHTS = Array.from({ length: 24 }, (_, index) => `ambient-${index + 1}`);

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

function createProgram(gl) {
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(
    vertex,
    `attribute vec2 a_point;
    attribute float a_size;
    attribute float a_phase;
    attribute vec3 a_color;
    uniform vec2 u_resolution;
    uniform float u_time;
    uniform float u_zoom;
    uniform float u_pixel_ratio;
    varying float v_pulse;
    varying vec3 v_color;
    void main() {
      vec2 center = u_resolution * 0.5;
      vec2 point = center + (a_point - center) * u_zoom;
      vec2 clip = point / u_resolution * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      gl_PointSize = a_size * u_pixel_ratio;
      v_pulse = 0.82 + 0.18 * sin(u_time * 0.001 + a_phase);
      v_color = a_color;
    }`,
  );
  gl.compileShader(vertex);

  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(
    fragment,
    `precision mediump float;
    varying float v_pulse;
    varying vec3 v_color;
    void main() {
      float distanceFromCenter = length(gl_PointCoord - vec2(0.5)) * 2.0;
      float core = 1.0 - smoothstep(0.02, 0.2, distanceFromCenter);
      float halo = 1.0 - smoothstep(0.1, 1.0, distanceFromCenter);
      float alpha = (core * 0.9 + halo * 0.28) * v_pulse;
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(v_color, alpha);
    }`,
  );
  gl.compileShader(fragment);

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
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

  useEffect(() => {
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
        if (reducedMotion) draw(0);
        return;
      }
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
        if (reducedMotion) draw(0);
      }
    }
    refresh();
    const handleLit = () => refresh();
    window.addEventListener('nnenna:candle-lit', handleLit);
    const channel = supabase
      ?.channel(`memorial-light-field-${++channelSerial}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'candles' }, refresh)
      .subscribe();

    const canvas = canvasRef.current;
    // Safari and iOS browsers share WebKit; use its stable 2D canvas path
    // instead of relying on WebGL point rendering across GPU/low-power modes.
    const userAgent = navigator.userAgent;
    const isWebKit =
      /iPhone|iPad|iPod/i.test(userAgent) ||
      (/AppleWebKit/i.test(userAgent) && !/Chrome|Chromium|Edg|OPR/i.test(userAgent));
    const gl = isWebKit ? null : canvas?.getContext('webgl', { alpha: true, antialias: true });
    const context = gl ? null : canvas?.getContext('2d');
    const program = gl ? createProgram(gl) : null;
    const buffer = gl?.createBuffer();
    if (!canvas || (!context && (!gl || !program || !buffer)))
      return () => {
        active = false;
        window.removeEventListener('nnenna:candle-lit', handleLit);
        if (channel) supabase?.removeChannel(channel);
      };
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
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
      lights = buildLights(lightIds, width, height);
      if (reducedMotion) draw(0);
    }
    function draw(time) {
      if (!active) return;
      if (gl && program && buffer) {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const positions = new Float32Array(lights.length * 7);
        const tributeByLight = new Map(
          tributes.map((tribute) => [String(tribute.candle_id), tribute]),
        );
        lights.forEach((light, index) => {
          const tribute = tributeByLight.get(String(light.id));
          const selected =
            memoryMode &&
            selectedId != null &&
            tribute &&
            String(tribute.id) === String(selectedId);
          const hasTribute = memoryMode && Boolean(tribute);
          const offset = index * 7;
          positions[offset] = light.x;
          positions[offset + 1] = light.y;
          positions[offset + 2] = selected ? 92 : hasTribute ? 72 : 46;
          positions[offset + 3] = light.phase;
          positions[offset + 4] = selected ? 0.9 : hasTribute ? 1 : 0.72;
          positions[offset + 5] = selected ? 0.96 : hasTribute ? 0.82 : 0.52;
          positions[offset + 6] = selected ? 1 : hasTribute ? 0.4 : 0.2;
        });
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
        const stride = 7 * Float32Array.BYTES_PER_ELEMENT;
        const attributes = [
          ['a_point', 2, 0],
          ['a_size', 1, 2],
          ['a_phase', 1, 3],
          ['a_color', 3, 4],
        ];
        for (const [name, size, offset] of attributes) {
          const location = gl.getAttribLocation(program, name);
          gl.enableVertexAttribArray(location);
          gl.vertexAttribPointer(
            location,
            size,
            gl.FLOAT,
            false,
            stride,
            offset * Float32Array.BYTES_PER_ELEMENT,
          );
        }
        gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), width, height);
        gl.uniform1f(gl.getUniformLocation(program, 'u_time'), reducedMotion ? 0 : time);
        gl.uniform1f(gl.getUniformLocation(program, 'u_zoom'), zoom);
        gl.uniform1f(gl.getUniformLocation(program, 'u_pixel_ratio'), ratio);
        gl.drawArrays(gl.POINTS, 0, lights.length);
      } else if (context) {
        context.clearRect(0, 0, width, height);
        lights.forEach((light) => {
          const x = width / 2 + (light.x - width / 2) * zoom;
          const y = height / 2 + (light.y - height / 2) * zoom;
          const pulse = reducedMotion ? 1 : 0.72 + Math.sin(time / 1100 + light.phase) * 0.22;
          const tribute = tributes.find((item) => String(item.candle_id) === String(light.id));
          const activeLight =
            memoryMode &&
            selectedId != null &&
            tribute &&
            String(tribute.id) === String(selectedId);
          const hasTribute = memoryMode && Boolean(tribute);
          const glowRadius = activeLight ? 42 : hasTribute ? 33 : 20;
          const glow = context.createRadialGradient(x, y, 0, x, y, glowRadius * pulse);
          glow.addColorStop(
            0,
            `rgba(${activeLight ? '200, 228, 255' : hasTribute ? '255, 241, 174' : '255, 213, 150'}, ${
              (hasTribute || activeLight ? 0.84 : 0.5) * pulse
            })`,
          );
          glow.addColorStop(
            0.18,
            `rgba(${activeLight ? '127, 187, 241' : hasTribute ? '255, 202, 85' : '244, 173, 67'}, ${
              hasTribute ? 0.36 : 0.18 * pulse
            })`,
          );
          glow.addColorStop(1, 'rgba(244, 173, 67, 0)');
          context.fillStyle = glow;
          context.beginPath();
          context.arc(x, y, glowRadius * pulse, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = activeLight
            ? '#e5f4ff'
            : hasTribute
              ? `rgba(255, 250, 215, ${0.9 + pulse * 0.1})`
              : `rgba(255, 231, 180, ${0.56 + pulse * 0.12})`;
          context.beginPath();
          context.arc(x, y, light.radius * pulse * (hasTribute ? 1.25 : 1), 0, Math.PI * 2);
          context.fill();
        });
      }
      if (!reducedMotion && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function onVisibilityChange() {
      if (document.hidden) cancelAnimationFrame(frame);
      else if (!reducedMotion) frame = requestAnimationFrame(draw);
      else draw(0);
    }
    resize();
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
      if (buffer) gl?.deleteBuffer(buffer);
      if (program) gl?.deleteProgram(program);
    };
  }, [onSelect, tributes, selectedId, zoom, memoryMode]);

  return (
    <canvas className={`canvas-light-field ${className}`} ref={canvasRef} aria-hidden="true" />
  );
}
