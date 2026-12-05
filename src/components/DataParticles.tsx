'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function DataParticles({ count = 500 }) {
  const pointsRef = useRef<THREE.Points>(null);

  // استفاده از مقداردهی اولیه تنبل (Lazy Initializer) در useState
  // این روش هم ارور Math.random رو برطرف می‌کنه هم نیازی به dependency array نداره
  const [particlesPosition] = useState(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;     // x
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40; // y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40; // z
    }
    return positions;
  });

  useFrame((state, delta) => {
    if (pointsRef.current) {
      // چرخش بسیار آرام کل ذرات
      pointsRef.current.rotation.y += delta * 0.02;
      pointsRef.current.rotation.x += delta * 0.01;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        {/* پاس دادن درست آرایه‌ها به بافر */}
        <bufferAttribute
          attach="attributes-position"
          args={[particlesPosition, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#88ccff"
        transparent
        opacity={0.6}
        sizeAttenuation={true}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}