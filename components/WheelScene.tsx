"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RIDES } from "@/lib/data";

const N = RIDES.length;
const STEP = (Math.PI * 2) / N;
const R = 4.3; // wheel radius
const HALF = 1.62; // half the distance between the two rims
const W = 2.64; // gondola photo size
const H = 1.76;
const YAW = -0.3;

/** Places a unit cylinder between two points. */
function strut(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const dir = b.clone().sub(a);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(r, dir.length(), r));
}

/** Rims, spokes and lattice. Every strut shares one instanced draw call. */
function Steel({ material }: { material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const struts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const on = (x: number, r: number, a: number) => new THREE.Vector3(x, Math.sin(a) * r, Math.cos(a) * r);
    const seg = N * 2;
    const half = Math.PI / seg;
    for (const x of [-HALF, HALF]) {
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        out.push(strut(on(x * 0.55, 0.34, a), on(x, R - 0.34, a), 0.022));
        out.push(strut(on(x, R - 0.34, a), on(x, R, a + half), 0.015));
        out.push(strut(on(x, R, a + half), on(x, R - 0.34, a + half * 2), 0.015));
      }
    }
    for (let i = 0; i < N; i++) {
      const a = i * STEP + STEP / 2;
      out.push(strut(on(-HALF, R - 0.34, a), on(HALF, R - 0.34, a), 0.024));
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    struts.forEach((m, i) => ref.current!.setMatrixAt(i, m));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [struts]);
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, struts.length]} material={material} frustumCulled={false}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
      </instancedMesh>
      {[-HALF, HALF].map((x) => (
        <group key={x} position-x={x} rotation-y={Math.PI / 2}>
          <mesh material={material}><torusGeometry args={[R, 0.05, 12, 128]} /></mesh>
          <mesh material={material}><torusGeometry args={[R - 0.34, 0.034, 10, 128]} /></mesh>
        </group>
      ))}
      <mesh material={material} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.3, 0.3, HALF * 1.25, 32]} /></mesh>
    </>
  );
}

type Link = { progress: RefObject<number>; kick: RefObject<() => void> };

function Wheel({ progress, kick, onWarm }: Link & { onWarm: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const frameloop = useThree((s) => s.frameloop);
  const size = useThree((s) => s.size);
  const wheel = useRef<THREE.Group>(null);
  const cabins = useRef<(THREE.Group | null)[]>([]);
  const spin = useRef(progress.current);
  const tilt = useRef<THREE.Group>(null);
  const look = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => { tilt.current!.rotation.y = YAW; }, []);

  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e9ece4", metalness: 0.05, roughness: 0.36 }), []);
  // A shallow pressed-metal roof, curved like the ones on the park's own gondolas.
  const canopy = useMemo(() => new THREE.CylinderGeometry(0.56, 0.56, W + 0.2, 48, 1, true, Math.PI / 2 - 0.85, 1.7), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#20261b", metalness: 0.1, roughness: 0.5 }), []);

  useEffect(() => {
    kick.current = () => invalidate();
    return () => { kick.current = () => {}; };
  }, [invalidate, kick]);

  // The whole wheel leans a little toward the pointer.
  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const el = gl.domElement.closest<HTMLElement>(".rides-stage") ?? gl.domElement;
    const move = (e: PointerEvent) => {
      look.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
      invalidate();
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, [gl, invalidate]);

  const photos = useMemo(() => RIDES.map(() => {
    const t = new THREE.Texture();
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.flipY = false;
    return t;
  }), []);

  // Photos decode off the main thread and upload one per frame; shaders compile in the background.
  // The first draw waits for both, so scrolling never stalls.
  useEffect(() => {
    let live = true;
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const load = async (i: number) => {
      const blob = await (await fetch(`/img/${RIDES[i].img}.webp`)).blob();
      const image = await createImageBitmap(blob, { imageOrientation: "flipY" });
      return () => {
        photos[i].image = image;
        photos[i].needsUpdate = true;
        gl.initTexture(photos[i]);
      };
    };
    (async () => {
      const jobs = RIDES.map((_, i) => load(i));
      await gl.compileAsync(scene, camera);
      for (const job of jobs) {
        const upload = await job.catch(() => null);
        await frame();
        if (!live) return;
        upload?.();
      }
      await frame();
      if (live) onWarm();
    })();
    return () => { live = false; };
  }, [gl, scene, camera, photos, onWarm]);

  useEffect(() => { if (frameloop === "demand") invalidate(); }, [frameloop, invalidate]);

  useFrame((_, dt) => {
    const goal = progress.current;
    const before = spin.current;
    spin.current = THREE.MathUtils.damp(before, goal, 7, Math.min(dt, 0.05));
    const v = spin.current - before;
    const angle = spin.current * STEP;
    if (wheel.current) wheel.current.rotation.x = -angle;
    cabins.current.forEach((g, i) => {
      if (!g) return;
      const a = -i * STEP + angle;
      g.position.set(0, Math.sin(a) * R, Math.cos(a) * R);
      // Gondolas hang level and swing a little with the speed of the wheel.
      g.rotation.x = THREE.MathUtils.clamp(v * 2.2, -0.2, 0.2);
    });
    let leaning = false;
    if (tilt.current) {
      const t = tilt.current.rotation, ty = YAW + look.current.x * 0.3, tx = look.current.y * 0.14;
      t.y = THREE.MathUtils.damp(t.y, ty, 4, Math.min(dt, 0.05));
      t.x = THREE.MathUtils.damp(t.x, tx, 4, Math.min(dt, 0.05));
      leaning = Math.abs(t.y - ty) + Math.abs(t.x - tx) > 0.0006;
    }
    if (leaning || Math.abs(goal - spin.current) > 0.0004) invalidate();
  });

  // Fit the front gondola to whatever shape the canvas is.
  const scale = Math.min(1, Math.max(0.6, size.width / size.height / 1.12));

  return (
    <group position={[0, 1.02 * scale, 0]} scale={scale}>
      {/* Pivot about the front gondola so it always sits at the centre. */}
      <group ref={tilt}>
        <group position-z={-R}>
          <group ref={wheel}><Steel material={steel} /></group>
          {RIDES.map((r, i) => (
            <group key={r.name} ref={(g) => { cabins.current[i] = g; }}>
              <mesh material={steel} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.028, 0.028, HALF * 2 + 0.12, 14]} /></mesh>
              <mesh position-y={-0.66} rotation={[0, 0, Math.PI / 2]} geometry={canopy}>
                <meshStandardMaterial color={r.roof} metalness={0.05} roughness={0.46} side={THREE.DoubleSide} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} material={dark} position={[s * (W / 2 + 0.03), -0.16 - H / 2, 0]}><boxGeometry args={[0.05, H + 0.2, 0.09]} /></mesh>
              ))}
              <mesh material={dark} position={[0, -0.24 - H, 0]}><boxGeometry args={[W + 0.11, 0.07, 0.34]} /></mesh>
              <mesh position={[0, -0.2 - H / 2, 0.02]}>
                <planeGeometry args={[W, H]} />
                <meshBasicMaterial map={photos[i]} toneMapped={false} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

export default function WheelScene({ progress, kick, onReady }: Link & { onReady: () => void }) {
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => { setWarm(true); onReady(); }, [onReady]);
  return (
    <Canvas
      frameloop={warm ? "demand" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 30, position: [0, 0.1, 7.5], near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#1a2312", 8, 18.5]} />
      <hemisphereLight args={["#e6eef0", "#4a5230", 1.25]} />
      <directionalLight position={[-5, 7, 8]} intensity={2.3} color="#ffe9c9" />
      <directionalLight position={[6, -2, 4]} intensity={0.5} color="#bcd4df" />
      <Wheel progress={progress} kick={kick} onWarm={onWarm} />
    </Canvas>
  );
}
