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
    let lightIds = [...AMBIENT_LIGHTS];
    async function refresh() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('candles')
        .select('id', { count: 'exact' })
        .order('id', { ascending: false })
        .limit(DISPLAY_LIMIT);
      if (active && !error) {
        lightIds = [...(data || []).map((light) => light.id), ...AMBIENT_LIGHTS];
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
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: true });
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
    function selectLight(event) {
      if (!onSelect || !tributes.length) return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const tributeLights = lights.filter((light) =>
        tributes.some((item) => String(item.candle_id) === String(light.id)),
      );
      const closest = tributeLights
        .map((light) => ({
          light,
          distance: Math.hypot(
            width / 2 + (light.x - width / 2) * zoom - x,
            height / 2 + (light.y - height / 2) * zoom - y,
          ),
        }))
        .sort((a, b) => a.distance - b.distance)[0];
      const tribute =
        closest && tributes.find((item) => String(item.candle_id) === String(closest.light.id));
      if (closest && closest.distance < 28 && tribute) onSelect(tribute);
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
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
          const selected = memoryMode && String(tribute?.id) === String(selectedId);
          const offset = index * 7;
          positions[offset] = light.x;
          positions[offset + 1] = light.y;
          positions[offset + 2] = selected ? 86 : 50;
          positions[offset + 3] = light.phase;
          positions[offset + 4] = selected ? 0.76 : 1;
          positions[offset + 5] = selected ? 0.87 : 0.76;
          positions[offset + 6] = selected ? 1 : 0.39;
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
          const activeLight = memoryMode && String(tribute?.id) === String(selectedId);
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
          context.fillStyle = activeLight
            ? '#e5f4ff'
            : `rgba(255, 244, 190, ${0.82 + pulse * 0.18})`;
          context.beginPath();
          context.arc(x, y, light.radius * pulse, 0, Math.PI * 2);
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
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('click', selectLight);
    if (reducedMotion) draw(0);
    else frame = requestAnimationFrame(draw);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('click', selectLight);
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
