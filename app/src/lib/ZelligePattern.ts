const vertexShaderSource = `#version 300 es
in vec3 position;
void main() {
  gl_Position = vec4(position, 1.0);
}
`;

const fragmentShaderSource = `#version 300 es
precision highp float;

uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;

out vec4 fragColor;

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 noised(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float val = a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
  vec2 du = 6.0 * f * (1.0 - f);
  return vec3(val, du.y * ((c - a) + (a - b - c + d) * u.x), du.x * ((b - a) + (a - b - c + d) * u.y));
}

float fbm(vec2 p, int octaves) {
  float val = 0.0;
  for (int i = 0; i < 5; i++) {
    if (i >= octaves) break;
    val += noised(p).x / pow(2.0, float(i));
    p = rot(1.2) * p * 1.1 + vec2(1.7, 9.2);
  }
  return val;
}

float zelligeDist(vec2 p, float r1, float r2) {
  vec2 q = vec2(p.x + p.y, p.x - p.y) * 0.7071;
  vec2 d1 = abs(p) - r1;
  vec2 d2 = abs(q) - r1;
  vec2 d3 = abs(p) - r2;
  vec2 d4 = abs(q) - r2;
  float dd = min(max(d1.x, d1.y), max(d2.x, d2.y));
  float e = min(max(d3.x, d3.y), max(d4.x, d4.y));
  return max(dd, -e);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y;
  float aspect = u_res.x / u_res.y;
  vec2 mouse = u_mouse * vec2(aspect, 1.0);
  float mouseInfluence = length(mouse - uv * vec2(aspect, 1.0));
  vec2 center = vec2(0.5 * aspect, 0.0) + mouse * 0.05;
  vec2 p = uv - center;
  float angle = u_time * 0.15;
  float scale = 8.0;
  vec2 q = rot(angle) * p * scale;
  float r1 = 0.4 + 0.05 * sin(u_time * 0.3);
  float r2 = r1 * 0.35;
  float d = zelligeDist(q, r1, r2);
  vec2 q2 = rot(-angle * 1.5) * p * scale * 3.0;
  float r1b = 0.3 + 0.03 * sin(u_time * 0.5);
  float r2b = r1b * 0.4;
  float d2 = zelligeDist(q2, r1b, r2b);
  float warp = fbm(p * 3.0 + u_time * 0.05, 3) * 0.15;
  d += warp;
  d2 += warp * 0.5;
  float border1 = 0.05;
  float border2 = 0.03;
  float tile1 = 1.0 - smoothstep(-border1, border1, d);
  float tile2 = 1.0 - smoothstep(-border2, border2, d2);
  vec3 bg = vec3(0.906, 0.839, 0.765);
  vec3 col = bg;
  vec3 tileCol1 = mix(vec3(0.647, 0.514, 0.0), vec3(0.345, 0.208, 0.125), sin(u_time * 0.2) * 0.5 + 0.5);
  col = mix(col, tileCol1, tile1);
  vec3 tileCol2 = mix(vec3(0.373, 0.522, 0.376), vec3(0.020, 0.318, 0.322), sin(u_time * 0.3 + 1.0) * 0.5 + 0.5);
  col = mix(col, tileCol2, tile2 * 0.5);
  float borderShade = smoothstep(-border1 * 2.0, border1 * 2.0, d) * 0.1;
  col -= borderShade;
  float depth = fbm(p * 4.0 + u_time * 0.1, 4) * 0.1;
  col += depth;
  float cursorProx = smoothstep(0.5, 0.0, mouseInfluence) * 0.1;
  col += vec3(0.937, 0.686, 0.522) * cursorProx;
  float spec = pow(max(1.0 - abs(d) * 5.0, 0.0), 8.0) * 0.3;
  col += spec;
  fragColor = vec4(col, 1.0);
}
`;

export class ZelligePattern {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  timeLoc: WebGLUniformLocation | null;
  resLoc: WebGLUniformLocation | null;
  mouseLoc: WebGLUniformLocation | null;
  mouseX: number;
  mouseY: number;
  animFrameId: number;
  handleMouseMove: (e: MouseEvent) => void;
  handleResize: () => void;
  render: () => void;
  disposed: boolean;

  constructor(container: HTMLElement) {
    this.disposed = false;
    this.canvas = document.createElement('canvas');
    this.canvas.style.position = 'absolute';
    this.canvas.style.inset = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.zIndex = '0';
    container.appendChild(this.canvas);

    this.gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false })!;
    this.program = this.createProgram();
    this.gl.useProgram(this.program);

    const buffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), this.gl.STATIC_DRAW);
    const posLoc = this.gl.getAttribLocation(this.program, 'position');
    this.gl.enableVertexAttribArray(posLoc);
    this.gl.vertexAttribPointer(posLoc, 2, this.gl.FLOAT, false, 0, 0);

    this.timeLoc = this.gl.getUniformLocation(this.program, 'u_time');
    this.resLoc = this.gl.getUniformLocation(this.program, 'u_res');
    this.mouseLoc = this.gl.getUniformLocation(this.program, 'u_mouse');
    this.mouseX = 0.5;
    this.mouseY = 0.5;
    this.animFrameId = 0;

    this.handleMouseMove = (e: MouseEvent) => {
      this.mouseX = e.clientX / window.innerWidth;
      this.mouseY = 1.0 - e.clientY / window.innerHeight;
    };

    this.handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      this.canvas.width = this.canvas.offsetWidth * dpr;
      this.canvas.height = this.canvas.offsetHeight * dpr;
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    };

    this.render = () => {
      if (this.disposed) return;
      this.animFrameId = requestAnimationFrame(this.render);
      this.gl.uniform1f(this.timeLoc, performance.now() * 0.001);
      this.gl.uniform2f(this.resLoc, this.canvas.width, this.canvas.height);
      this.gl.uniform2f(this.mouseLoc, this.mouseX - 0.5, this.mouseY - 0.5);
      this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
    };

    this.handleResize();
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('resize', this.handleResize);
    this.render();
  }

  createShader(type: number, source: string): WebGLShader {
    const shader = this.gl.createShader(type)!;
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', this.gl.getShaderInfoLog(shader));
      this.gl.deleteShader(shader);
      throw new Error('Shader compilation failed');
    }
    return shader;
  }

  createProgram(): WebGLProgram {
    const vs = this.createShader(this.gl.VERTEX_SHADER, vertexShaderSource);
    const fs = this.createShader(this.gl.FRAGMENT_SHADER, fragmentShaderSource);
    const program = this.gl.createProgram()!;
    this.gl.attachShader(program, vs);
    this.gl.attachShader(program, fs);
    this.gl.linkProgram(program);
    if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
      console.error('Program link error:', this.gl.getProgramInfoLog(program));
      throw new Error('Program linking failed');
    }
    return program;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('resize', this.handleResize);
    if (this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}
