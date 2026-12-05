'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, Edges, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';

interface AINodeProps {
  position?: [number, number, number];
  color?: string;
}

export default function AINode({ position = [0, 0, 0], color = "#10b981" }: AINodeProps) {
  const floatGroupRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    // فقط کره‌ها می‌چرخند
    if (outerRef.current && innerRef.current) {
      outerRef.current.rotation.y += delta * 0.15;
      outerRef.current.rotation.x += delta * 0.2;

      innerRef.current.rotation.y -= delta * 0.3;
      innerRef.current.rotation.x -= delta * 0.1;
    }

    if (floatGroupRef.current) {
      floatGroupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.1;
    }
  });

  return (
    <group position={position}>
      <Billboard position={[0, 3.2, 0]}>
        <Text position={[0, 0, 0]} fontSize={0.5} color="#ffffff" outlineWidth={0.01} outlineColor={color} material-depthTest={false}>
          ASANYAR & ÖSD COACH
        </Text>
        <Text position={[0, -0.4, 0]} fontSize={0.15} color={color} letterSpacing={0.1} material-depthTest={false}>
          AI LABS & AUTOMATION
        </Text>
      </Billboard>

      <group ref={floatGroupRef}>
        <mesh ref={innerRef}>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshBasicMaterial color={color} wireframe />
        </mesh>

        <mesh ref={outerRef}>
          <icosahedronGeometry args={[1.5, 1]} />
          <MeshTransmissionMaterial
            backside samples={4} thickness={0.5} color="#050505" clearcoat={1} roughness={0.2}
          />
          <Edges linewidth={1} threshold={15} color={color} />
        </mesh>

        <Billboard position={[2.5, 0, 0]}>
          <Text fontSize={0.15} color="#ffffff" material-depthTest={false}>
            LLM Integration (Gemini)
          </Text>
        </Billboard>

        <Billboard position={[-2.5, -0.8, 0]}>
          <Text fontSize={0.15} color="#ffffff" material-depthTest={false}>
            n8n Automation Workflows
          </Text>
        </Billboard>
      </group>
    </group>
  );
}