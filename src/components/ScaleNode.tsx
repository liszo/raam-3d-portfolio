'use client';

import { Text, Billboard, PresentationControls } from '@react-three/drei';
import { useTheme } from '@/context/ThemeContext';

interface NodeProps { position?: [number, number, number]; color?: string; }

export default function ScaleNode({ position = [0, 0, 0], color = "#ef4444" }: NodeProps) {
  const { isDarkMode, language } = useTheme();

  const headingColor = isDarkMode ? "#ffffff" : "#0f172a";
  const subHeadingColor = isDarkMode ? color : "#334155";
  const textColor = isDarkMode ? "#cbd5e1" : "#475569";
  const wireframeColor = isDarkMode ? color : "#64748b"; 
  const coreColor = isDarkMode ? "#ffffff" : color;

  const textHeading = language === 'fa' ? "اسکیل" : "SCALE";
  const textSubHeading = language === 'fa' ? "زیرساخت آژانس" : "AGENCY INFRASTRUCTURE";
  const textFloat1 = language === 'fa' ? "هسته حیاتی گوگل" : "Core Web Vitals";
  const textFloat2 = language === 'fa' ? "سرور / کلودفلر" : "VPS / Cloudflare";
  
  const fontUrl = language === 'fa' ? "/Vazirmatn-Bold.ttf" : undefined;

  return (
    <group position={position}>
      <Billboard position={[0, 3.2, 0]}>
        <Text font={fontUrl} position={[0, 0, 0]} fontSize={0.5} color={headingColor} outlineWidth={0} material-depthTest={false}>{textHeading}</Text>
        <Text font={fontUrl} position={[0, -0.4, 0]} fontSize={0.15} color={subHeadingColor} letterSpacing={0.1} material-depthTest={false}>{textSubHeading}</Text>
      </Billboard>
      <Billboard position={[-2.2, 1, 0]}>
        <Text font={fontUrl} fontSize={0.15} color={textColor} material-depthTest={false}>{textFloat1}</Text>
      </Billboard>
      <Billboard position={[2.2, -1, 0]}>
        <Text font={fontUrl} fontSize={0.15} color={textColor} material-depthTest={false}>{textFloat2}</Text>
      </Billboard>
      <PresentationControls global={false} cursor={true} snap={true} speed={2} zoom={1} rotation={[0.2, 0.5, 0]} polar={[-Math.PI / 3, Math.PI / 3]} azimuth={[-Math.PI, Math.PI]}>
        <group>
          <mesh><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={coreColor} roughness={0.2} metalness={0.5} /></mesh>
          <mesh position={[1.2, 1.2, 1.2]}><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color={wireframeColor} wireframe={true} /></mesh>
          <mesh position={[-1.2, -1.2, -1.2]}><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color={wireframeColor} wireframe={true} /></mesh>
          <mesh position={[1.2, -1.2, -1.2]}><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color={wireframeColor} wireframe={true} /></mesh>
          <mesh position={[-1.2, 1.2, 1.2]}><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color={wireframeColor} wireframe={true} /></mesh>
        </group>
      </PresentationControls>
    </group>
  );
}