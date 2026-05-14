import * as THREE from 'three';

const vertexShader = `
uniform float time;
varying vec2 vUv;
varying vec3 vNormal;

float quad(in vec2 p, in vec2 he) {
  vec2 d = abs(p) - he;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

void main() {
  vec3 pos = position;
  vec2 fragCoord = pos.xy;
  float quadShape = quad(fragCoord, vec2(0.48, 0.48));
  float smoothQuad = 1.0 - smoothstep(0.0, 0.02, quadShape);
  pos.z += smoothQuad * 0.05;
  vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vUv = uv;
  vNormal = normalize((instanceMatrix * vec4(normal, 0.0)).xyz);
}
`;

const fragmentShader = `
uniform float time;
uniform vec3 color1;
uniform vec3 color2;
uniform vec3 color3;
uniform vec3 lightPosition1;
uniform vec3 lightPosition2;
varying vec2 vUv;
varying vec3 vNormal;

vec3 hueShift(vec3 color, float shift) {
  vec3 k = vec3(0.57735);
  float cosAngle = cos(shift);
  return color * cosAngle + cross(k, color) * sin(shift) + k * dot(k, color) * (1.0 - cosAngle);
}

void main() {
  float hue = fract(vUv.x + time * 0.1);
  vec3 baseColor = mix(color1, color2, sin(time + vUv.y * 6.28) * 0.5 + 0.5);
  vec3 finalColor = mix(baseColor, color3, hue);
  finalColor = hueShift(finalColor, time * 0.2);
  vec3 worldPos = (modelMatrix * vec4(vUv - 0.5, 0.0, 1.0)).xyz;
  vec3 lightDir1 = normalize(lightPosition1 - worldPos);
  vec3 lightDir2 = normalize(lightPosition2 - worldPos);
  float lightIntensity1 = max(dot(vNormal, lightDir1), 0.0);
  float lightIntensity2 = max(dot(vNormal, lightDir2), 0.0);
  float totalLightIntensity = lightIntensity1 * 0.6 + lightIntensity2 * 0.4;
  vec3 ambientLight = vec3(0.2);
  vec3 litColor = finalColor * (ambientLight + vec3(totalLightIntensity));
  float alpha = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x) * smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
  gl_FragColor = vec4(litColor, alpha * 0.9);
}
`;

interface Particle {
  x: number;
  y: number;
  z: number;
  speedX: number;
  speedY: number;
  speedZ: number;
  scale: number;
  rotationSpeedX: number;
  rotationSpeedY: number;
  phase: number;
}

export class MosaicField {
  container: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  clock: THREE.Clock;
  particles: Particle[];
  mouse: THREE.Vector2;
  raycaster: THREE.Raycaster;
  group: THREE.Group;
  instancedMesh!: THREE.InstancedMesh;
  mouseX: number;
  mouseY: number;
  targetMouseX: number;
  targetMouseY: number;
  animFrameId: number;
  isVisible: boolean;
  dummy: THREE.Object3D;
  colorVec: THREE.Color;
  observer: IntersectionObserver | null;
  handleMouseMove: (e: MouseEvent) => void;
  handleResize: () => void;
  animate: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x055152);
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.z = 8;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);
    this.clock = new THREE.Clock();
    this.particles = [];
    this.mouse = new THREE.Vector2(-1000, -1000);
    this.raycaster = new THREE.Raycaster();
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseY = 0;
    this.animFrameId = 0;
    this.isVisible = true;
    this.dummy = new THREE.Object3D();
    this.colorVec = new THREE.Color();
    this.observer = null;

    this.initObserver();

    this.handleMouseMove = (e: MouseEvent) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.targetMouseX = this.mouse.x * 5;
      this.targetMouseY = this.mouse.y * 5;
    };

    this.handleResize = () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    };

    this.animate = () => {
      this.animFrameId = requestAnimationFrame(this.animate);
      if (!this.isVisible) return;

      const time = this.clock.getElapsedTime();
      this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
      this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

      const instancedMesh = this.instancedMesh;
      const dummy = this.dummy;
      const colorVec = this.colorVec;

      for (let i = 0; i < this.particles.length; i++) {
        const particle = this.particles[i];
        particle.x += particle.speedX + Math.sin(time + particle.phase) * 0.002;
        particle.y += particle.speedY + Math.cos(time + particle.phase) * 0.002;
        particle.z += particle.speedZ;

        const dx = particle.x - this.mouseX;
        const dy = particle.y - this.mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
        const force = Math.max(0, 1 - dist / 3) * 0.15;
        particle.x += (dx / dist) * force;
        particle.y += (dy / dist) * force;

        const rotationForce = Math.max(0, 1 - dist / 5) * 0.5;
        dummy.rotation.x = Math.sin(time * 0.5 + particle.phase) * 0.2 + (dy / dist) * rotationForce;
        dummy.rotation.y = Math.cos(time * 0.5 + particle.phase) * 0.2 + (dx / dist) * rotationForce;

        const cursorScale = 1 + Math.max(0, 1 - dist / 4) * 0.4;
        dummy.scale.set(particle.scale * cursorScale, particle.scale * cursorScale, particle.scale);

        if (particle.x > 12) particle.x = -12;
        if (particle.x < -12) particle.x = 12;
        if (particle.y > 10) particle.y = -10;
        if (particle.y < -10) particle.y = 10;
        if (particle.z > 3) particle.z = -3;
        if (particle.z < -3) particle.z = 3;

        dummy.position.set(particle.x, particle.y, particle.z);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);

        const hue = (Math.sin(time * 0.2 + particle.phase) * 0.5 + 0.5);
        colorVec.setHSL(hue, 0.8, 0.6);
        instancedMesh.setColorAt(i, colorVec);
      }

      instancedMesh.instanceMatrix.needsUpdate = true;
      if (instancedMesh.instanceColor) {
        instancedMesh.instanceColor.needsUpdate = true;
      }

      const material = instancedMesh.material as THREE.ShaderMaterial;
      material.uniforms.time.value = time;
      material.uniforms.lightPosition1.value.x = Math.sin(time * 0.5) * 5;
      material.uniforms.lightPosition1.value.y = Math.cos(time * 0.3) * 5;
      material.uniforms.lightPosition1.value.z = 5;
      material.uniforms.lightPosition2.value.x = Math.cos(time * 0.4) * 5;
      material.uniforms.lightPosition2.value.y = Math.sin(time * 0.6) * 5;
      material.uniforms.lightPosition2.value.z = 5;

      this.renderer.render(this.scene, this.camera);
    };

    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('resize', this.handleResize);
    this.createParticles();
    this.animate();
  }

  initObserver() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0.1 }
    );
    this.observer.observe(this.container);
  }

  createParticles() {
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 200 : 400;
    const geometry = new THREE.BoxGeometry(1, 1, 0.1);
    const material = new THREE.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0xE7D6C3) },
        color2: { value: new THREE.Color(0xEFAF85) },
        color3: { value: new THREE.Color(0x628560) },
        lightPosition1: { value: new THREE.Vector3(5, 5, 5) },
        lightPosition2: { value: new THREE.Vector3(-5, -5, 5) },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.instancedMesh = new THREE.InstancedMesh(geometry, material, count);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const particle: Particle = {
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        z: (Math.random() - 0.5) * 5,
        speedX: (Math.random() - 0.5) * 0.01,
        speedY: (Math.random() - 0.5) * 0.01,
        speedZ: (Math.random() - 0.5) * 0.005,
        scale: Math.random() * 0.3 + 0.1,
        rotationSpeedX: (Math.random() - 0.5) * 0.02,
        rotationSpeedY: (Math.random() - 0.5) * 0.02,
        phase: Math.random() * Math.PI * 2,
      };
      this.particles.push(particle);
      dummy.position.set(particle.x, particle.y, particle.z);
      dummy.scale.set(particle.scale, particle.scale, particle.scale);
      dummy.updateMatrix();
      this.instancedMesh.setMatrixAt(i, dummy.matrix);
    }
    this.group.add(this.instancedMesh);
  }

  dispose() {
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('resize', this.handleResize);
    if (this.observer) {
      this.observer.disconnect();
    }
    cancelAnimationFrame(this.animFrameId);
    this.renderer.dispose();
    this.scene.traverse((object) => {
      if ((object as THREE.Mesh).geometry) {
        (object as THREE.Mesh).geometry.dispose();
      }
      if ((object as THREE.Mesh).material) {
        const mat = (object as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else {
          mat.dispose();
        }
      }
    });
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
