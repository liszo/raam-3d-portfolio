'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, Edges, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';

interface InfraNodeProps {
  position?: [number, number, number];
  color?: string;
}

export default function InfraNode({ position = [0, 0, 0], color = "#f97316" }: InfraNodeProps) {
  const coreGroupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    // 1. فقط مدل هندسی می‌چرخد
    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y -= delta * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.5;
      ringRef.current.rotation.y += delta * 0.2;
    }
    // 2. کل گروه با هم بالا و پایین می‌روند
    const t = state.clock.elapsedTime;
    if (coreGroupRef.current) {
        coreGroupRef.current.position.y = Math.sin(t * 2) * 0.15;
    }
  });

  const glassMaterial = (
    <MeshTransmissionMaterial backside samples={4} thickness={0.4} color="#050505" clearcoat={1} roughness={0.15} />
  );

  return (
    <group position={position}>
      <Billboard position={[0, 3.2, 0]}>
        <Text position={[0, 0, 0]} fontSize={0.5} color="#ffffff" outlineWidth={0.01} outlineColor={color} material-depthTest={false}>
          YEKJAPACK / BODYLAB
        </Text>
        <Text position={[0, -0.4, 0]} fontSize={0.15} color={color} letterSpacing={0.1} material-depthTest={false}>
          PERFORMANCE & DATA INFRA
        </Text>
      </Billboard>

      <group ref={coreGroupRef}>
        {/* شیشه در حال چرخش */}
        <mesh ref={coreMeshRef}>
          <cylinderGeometry args={[0.8, 1.8, 2.5, 4]} />
          {glassMaterial}
          <Edges linewidth={1} threshold={15} color={color} />
        </mesh>

        <mesh ref={ringRef}>
          <torusGeometry args={[2.2, 0.05, 8, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.6} />
        </mesh>

        {/* متن‌ها ثابت و خارج از چرخش */}
        <Billboard position={[2.5, 0.5, 0]}>
          <Text fontSize={0.15} color="#ffffff" material-depthTest={false}>
            €15.8M Leak Detection
          </Text>
        </Billboard>

        <Billboard position={[-2.5, -0.5, 0]}>
          <Text fontSize={0.15} color="#ffffff" material-depthTest={false}>
            B2B Checkout & Payments
          </Text>
        </Billboard>
      </group>
    </group>
  );
}