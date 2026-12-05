'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, Edges, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';

interface ProductNodeProps {
  position?: [number, number, number];
  color?: string;
}

export default function ProductNode({ position = [0, 0, 0], color = "#3b82f6" }: ProductNodeProps) {
  const layer1GroupRef = useRef<THREE.Group>(null);
  const layer3GroupRef = useRef<THREE.Group>(null);

  const mesh1Ref = useRef<THREE.Mesh>(null);
  const mesh2Ref = useRef<THREE.Mesh>(null);
  const mesh3Ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    // 1. فقط شیشه‌ها می‌چرخند (متن‌ها ثابت می‌مانند تا مخفی نشوند)
    if (mesh1Ref.current) mesh1Ref.current.rotation.y += delta * 0.08;
    if (mesh2Ref.current) mesh2Ref.current.rotation.y -= delta * 0.05;
    if (mesh3Ref.current) mesh3Ref.current.rotation.y += delta * 0.08;

    // 2. انیمیشن تنفس (بالا و پایین رفتن لایه‌ها به همراه متن‌هایشان)
    const t = state.clock.elapsedTime;
    if (layer1GroupRef.current && layer3GroupRef.current) {
      layer1GroupRef.current.position.y = 1.5 + Math.sin(t * 1.5) * 0.1;
      layer3GroupRef.current.position.y = -1.5 - Math.sin(t * 1.5) * 0.1;
    }
  });

  const glassMaterial = (
    <MeshTransmissionMaterial
      backside samples={4} thickness={0.3} color="#0a0a0a" clearcoat={1} roughness={0.1}
    />
  );

  return (
    <group position={position}>
      <Billboard position={[0, 3.2, 0]}>
        <Text position={[0, 0, 0]} fontSize={0.5} color="#ffffff" outlineWidth={0.01} outlineColor={color} material-depthTest={false}>
          TIMEAM
        </Text>
        <Text position={[0, -0.4, 0]} fontSize={0.15} color={color} letterSpacing={0.1} material-depthTest={false}>
          END-TO-END PRODUCT ARCHITECTURE
        </Text>
      </Billboard>

      {/* لایه اول */}
      <group ref={layer1GroupRef} position={[0, 1.5, 0]}>
        <mesh ref={mesh1Ref}>
          <cylinderGeometry args={[1.5, 1.5, 0.4, 6]} />
          {glassMaterial}
          <Edges linewidth={1} threshold={15} color={color} />
        </mesh>
        {/* متن ثابت در کنار لایه */}
        <Billboard position={[2.5, 0, 0]}>
          <Text fontSize={0.15} color="#ffffff" material-depthTest={false}>
            Vazirmatn & UI System
          </Text>
        </Billboard>
      </group>

      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* لایه دوم */}
      <group position={[0, 0, 0]}>
        <mesh ref={mesh2Ref}>
          <cylinderGeometry args={[1.8, 1.8, 0.5, 6]} />
          {glassMaterial}
          <Edges linewidth={1} threshold={15} color={color} />
        </mesh>
        <Billboard position={[-2.8, 0, 0]}>
          <Text fontSize={0.15} color="#ffffff" material-depthTest={false}>
            Next.js App Router
          </Text>
        </Billboard>
      </group>

      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* لایه سوم */}
      <group ref={layer3GroupRef} position={[0, -1.5, 0]}>
        <mesh ref={mesh3Ref}>
          <cylinderGeometry args={[2, 2, 0.6, 6]} />
          {glassMaterial}
          <Edges linewidth={1} threshold={15} color={color} />
        </mesh>
        <Billboard position={[2.8, 0, 0]}>
          <Text fontSize={0.15} color="#ffffff" material-depthTest={false}>
            GTM & Sales Scripts
          </Text>
        </Billboard>
      </group>
    </group>
  );
}