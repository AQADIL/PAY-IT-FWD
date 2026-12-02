import { useEffect, useRef, useState } from "react";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const profile = [
  0.085, 0.13, 0.25, 0.44, 0.67, 0.88, 1.05, 1.15, 1.18, 1.14, 1.02,
];
const radiusAt = (y: number) => {
  const position = Math.min(10, Math.abs(y) * 5);
  const index = Math.min(9, Math.floor(position));
  return (
    profile[index] + (profile[index + 1] - profile[index]) * (position - index)
  );
};
const slices = 64;
const rings = 64;
const upperVolume = (height: number) => {
  let volume = 0;
  for (let index = 0; index < slices; index++) {
    const r = Math.max(0, radiusAt(((index + 0.5) / slices) * height) - 0.04);
    volume += (Math.PI * r * r * height) / slices;
  }
  return volume;
};
const totalVolume = upperVolume(1.64);
const bottomRadius = (y: number, peak: number) =>
  Math.max(0, Math.min(radiusAt(y) - 0.045, (peak - y) / 0.72));
const lowerVolume = (peak: number) => {
  const height = peak + 1.96;
  let volume = 0;
  for (let index = 0; index < slices; index++) {
    const y = -1.96 + ((index + 0.5) * height) / slices;
    volume += (Math.PI * bottomRadius(y, peak) ** 2 * height) / slices;
  }
  return volume;
};
function findLevel(
  volume: number,
  low: number,
  high: number,
  measure: (height: number) => number,
) {
  for (let iteration = 0; iteration < 22; iteration++) {
    const middle = (low + high) / 2;
    if (measure(middle) < volume) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

export default function Hourglass({
  progress,
  reduced,
}: {
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      setUnavailable(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    setUnavailable(false);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 30);
    camera.position.set(0, 0.45, 10.9);
    camera.lookAt(0, 0, 0);
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    room.dispose();
    pmrem.dispose();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x5e4434, 2.1));
    const key = new THREE.DirectionalLight(0xffe9d6, 4);
    key.position.set(-3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 2.5);
    rim.position.set(4, 1, -2);
    scene.add(rim);
    const hourglass = new THREE.Group();
    scene.add(hourglass);
    const frame = new THREE.MeshStandardMaterial({
      color: 0x252525,
      metalness: 0.72,
      roughness: 0.3,
    });
    const copper = new THREE.MeshStandardMaterial({
      color: 0xf97937,
      metalness: 0.55,
      roughness: 0.3,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.96,
      thickness: 0.09,
      ior: 1.45,
      roughness: 0.08,
      metalness: 0,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.2,
    });
    const shellPoints = Array.from({ length: 81 }, (_, index) => {
      const y = -2 + index / 20;
      return new THREE.Vector2(radiusAt(y), y);
    });
    const shell = new THREE.Mesh(
      new THREE.LatheGeometry(shellPoints, 80),
      glass,
    );
    shell.renderOrder = 3;
    hourglass.add(shell);
    for (const sign of [-1, 1]) {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.4, 0.19, 80),
        frame,
      );
      cap.position.y = sign * 2.13;
      hourglass.add(cap);
      const lip = new THREE.Mesh(
        new THREE.TorusGeometry(1.27, 0.034, 12, 80),
        copper,
      );
      lip.rotation.x = Math.PI / 2;
      lip.position.y = sign * 2.23;
      hourglass.add(lip);
      const inset = new THREE.Mesh(
        new THREE.CylinderGeometry(1.14, 1.14, 0.09, 64),
        frame,
      );
      inset.position.y = sign * 2.01;
      hourglass.add(inset);
    }
    for (let index = 0; index < 3; index++) {
      const angle = (index / 3) * Math.PI * 2 + Math.PI / 6;
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.043, 0.043, 4.12, 12),
        frame,
      );
      rod.position.set(Math.cos(angle) * 1.28, 0, Math.sin(angle) * 1.28);
      hourglass.add(rod);
      for (const sign of [-1, 1]) {
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.077, 0.077, 0.14, 12),
          copper,
        );
        collar.position.set(rod.position.x, sign * 1.91, rod.position.z);
        hourglass.add(collar);
      }
    }
    const noise = new Uint8Array(64 * 64 * 4);
    for (let index = 0; index < 64 * 64; index++) {
      const value = 170 + ((index * 73 + index * index * 19) % 85);
      noise.set([value, value, value, 255], index * 4);
    }
    const grainTexture = new THREE.DataTexture(noise, 64, 64);
    grainTexture.wrapS = grainTexture.wrapT = THREE.RepeatWrapping;
    grainTexture.repeat.set(5, 5);
    grainTexture.needsUpdate = true;
    const sand = new THREE.MeshStandardMaterial({
      color: 0xff8b38,
      roughness: 0.96,
      map: grainTexture,
      bumpMap: grainTexture,
      bumpScale: 0.022,
    });
    const upper = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.1, 0.1),
          new THREE.Vector2(0, 0.1),
        ],
        rings,
      ),
      sand,
    );
    const lower = new THREE.Mesh(upper.geometry.clone(), sand);
    hourglass.add(upper, lower);
    const grainCount = 110;
    const grainPositions = new Float32Array(grainCount * 3);
    const grainGeometry = new THREE.BufferGeometry();
    grainGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(grainPositions, 3),
    );
    const grainMaterial = new THREE.PointsMaterial({
      color: 0xffa34e,
      size: 0.018,
      sizeAttenuation: true,
    });
    const falling = new THREE.Points(grainGeometry, grainMaterial);
    hourglass.add(falling);
    let peak = -1.96;
    let lastFill = -1;
    let lastProgress = -1;
    let frameId = 0;
    let visible = true;
    let alive = true;
    let lastTime = 0;
    let needsDraw = true;
    const updateSand = (value: number) => {
      const quantized = Math.round(value * 350) / 350;
      if (quantized === lastFill) return;
      lastFill = quantized;
      const upperHeight = findLevel(
        totalVolume * (1 - value),
        0,
        1.64,
        upperVolume,
      );
      peak = findLevel(totalVolume * value, -1.96, -0.03, lowerVolume);
      const upperPoints = [new THREE.Vector2(0, 0.015)];
      for (let index = 0; index <= slices; index++) {
        const y = Math.max(0.015, (index / slices) * upperHeight);
        upperPoints.push(
          new THREE.Vector2(Math.max(0.01, radiusAt(y) - 0.04), y),
        );
      }
      upperPoints.push(
        new THREE.Vector2(
          0,
          Math.max(0.015, upperHeight - Math.min(0.13, upperHeight * 0.3)),
        ),
      );
      const lowerPoints = [new THREE.Vector2(0, -1.96)];
      for (let index = 0; index <= slices; index++) {
        const y = -1.96 + (index / slices) * (peak + 1.96);
        lowerPoints.push(new THREE.Vector2(bottomRadius(y, peak), y));
      }
      lowerPoints.push(new THREE.Vector2(0, peak));
      upper.geometry.dispose();
      lower.geometry.dispose();
      upper.geometry = new THREE.LatheGeometry(upperPoints, rings);
      lower.geometry = new THREE.LatheGeometry(lowerPoints, rings);
      upper.visible = value < 0.998;
      lower.visible = value > 0.002;
      container.dataset.fill = value.toFixed(3);
    };
    const render = (time: number) => {
      if (!alive || !visible) {
        frameId = 0;
        return;
      }
      frameId = requestAnimationFrame(render);
      if (time - lastTime < 30) return;
      lastTime = time;
      const value = reduced
        ? 0.54
        : THREE.MathUtils.clamp(progress.get(), 0, 1);
      if (
        Math.abs(value - lastProgress) < 0.000001 &&
        !needsDraw &&
        !falling.visible
      )
        return;
      updateSand(value);
      const moving = !reduced && Math.abs(value - lastProgress) > 0.000015;
      falling.visible = moving && value > 0.005 && value < 0.995;
      if (falling.visible) {
        for (let index = 0; index < grainCount; index++) {
          const phase = (index / grainCount + value * 38) % 1;
          const spread = 0.012 + phase * 0.025;
          grainPositions[index * 3] = Math.sin(index * 17.3) * spread;
          grainPositions[index * 3 + 1] = -0.04 + phase * (peak + 0.04);
          grainPositions[index * 3 + 2] = Math.cos(index * 11.7) * spread;
        }
        grainGeometry.attributes.position.needsUpdate = true;
      }
      lastProgress = value;
      hourglass.rotation.y = -0.4 + value * 0.75;
      hourglass.rotation.z = -0.075 + value * 0.12;
      renderer.render(scene, camera);
      needsDraw = false;
    };
    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width / height < 0.65 ? 12.6 : 10.9;
      camera.updateProjectionMatrix();
      needsDraw = true;
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frameId) frameId = requestAnimationFrame(render);
      },
      { rootMargin: "100px" },
    );
    observer.observe(container);
    resize();
    frameId = requestAnimationFrame(render);
    const onLost = (event: Event) => {
      event.preventDefault();
      alive = false;
      cancelAnimationFrame(frameId);
      renderer.domElement.style.display = "none";
      setUnavailable(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);
    return () => {
      alive = false;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      frame.dispose();
      copper.dispose();
      glass.dispose();
      sand.dispose();
      grainGeometry.dispose();
      grainMaterial.dispose();
      grainTexture.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [progress, reduced]);
  return (
    <div
      className="hourglass-canvas"
      ref={host}
      aria-hidden="true"
      data-renderer={unavailable ? "fallback" : "webgl"}
    >
      {unavailable && (
        <div className="hourglass-fallback">
          <div />
          <div />
        </div>
      )}
    </div>
  );
}
