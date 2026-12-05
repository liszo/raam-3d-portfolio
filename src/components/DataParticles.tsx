'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';

export default function DataParticles({ count = 1000 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { isDarkMode } = useTheme();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      // غیرفعال کردن رول دقیقِ خلوص توابع در ریکت کامپایلر
      // eslint-disable-next-line react-hooks/purity
      const seed1 = Math.random();
      // eslint-disable-next-line react-hooks/purity
      const seed2 = Math.random();
      // eslint-disable-next-line react-hooks/purity
      const seed3 = Math.random();
      // eslint-disable-next-line react-hooks/purity
      const seed4 = Math.random();
      // eslint-disable-next-line react-hooks/purity
      const seed5 = Math.random();
      // eslint-disable-next-line react-hooks/purity
      const seed6 = Math.random();

      temp.push({
        t: seed1 * 100,
        factor: 20 + seed2 * 100,
        speed: 0.01 + seed3 / 200,
        xFactor: -50 + seed4 * 100,
        yFactor: -50 + seed5 * 100,
        zFactor: -50 + seed6 * 100,
        mx: 0,
        my: 0
      });
    }
    return temp;
  }, [count]);

  useFrame(() => {
    particles.forEach((particle, i) => {
      const { factor, speed, xFactor, yFactor, zFactor } = particle;
      particle.t += speed / 2;
      const t = particle.t;
      
      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);
      
      dummy.position.set(
        (particle.mx / 10) * a + xFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 1) * factor) / 10,
        (particle.my / 10) * b + yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 10,
        (particle.my / 10) * b + zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 10
      );
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      
      if (mesh.current) {
         mesh.current.setMatrixAt(i, dummy.matrix);
      }
    });
    
    if (mesh.current) {
        mesh.current.instanceMatrix.needsUpdate = true;
    }
  });

  const particleColor = isDarkMode ? "#a5b4fc" : "#64748b"; 

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshBasicMaterial color={particleColor} transparent opacity={isDarkMode ? 0.6 : 0.4} />
    </instancedMesh>
  );
}