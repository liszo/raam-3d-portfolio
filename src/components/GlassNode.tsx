'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, Edges, Html } from '@react-three/drei';
import * as THREE from 'three';

interface GlassNodeProps {
  position?: [number, number, number];
  title: string;
  subtitle: string;
  color: string;
}

export default function GlassNode({ position = [0, 0, 0], title, subtitle, color }: GlassNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // چرخش ملایم و شناور
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <boxGeometry args={[2, 3, 2]} />
        <MeshTransmissionMaterial 
          backside
          samples={4}
          thickness={0.5}
          color="#0a0a0a"
          clearcoat={1}
          roughness={0.2}
        />
        {/* خطوط مهندسی با رنگ داینامیک */}
        <Edges linewidth={1} threshold={15} color={color} />
      </mesh>
      
      {/* لیبل هولوگرامی شناور روی ساختمان */}
      <Html position={[0, 2.2, 0]} center distanceFactor={15}>
        <div className="flex flex-col items-center pointer-events-none w-56">
          <h2 
            className="text-white text-lg font-bold font-mono text-center drop-shadow-md uppercase tracking-wider" 
            style={{ textShadow: `0 0 10px ${color}, 0 0 20px ${color}` }}
          >
            {title}
          </h2>
          <p className="text-gray-300 text-[10px] font-mono text-center bg-black/60 px-2 py-1 rounded mt-1 border border-white/10 backdrop-blur-md uppercase tracking-widest">
            {subtitle}
          </p>
        </div>
      </Html>
    </group>
  );
}