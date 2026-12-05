'use client';

import { Canvas } from '@react-three/fiber';
import { Environment, Float, ScrollControls, Scroll } from '@react-three/drei';
import ProductNode from '@/components/ProductNode';
import InfraNode from '@/components/InfraNode';
import AINode from '@/components/AINode';
import DataParticles from '@/components/DataParticles';
import Terminal from '@/components/Terminal';

export default function Home() {
  return (
    <main className="w-full h-screen bg-[#050505] relative overflow-hidden">
      
      {/* هدر ثابت */}
      <div className="absolute top-10 left-10 z-10 pointer-events-none">
        <h1 className="text-4xl font-bold tracking-tight text-white mb-2 font-mono drop-shadow-md">
          System Status: Open to relocation
        </h1>
        <p className="text-sm text-gray-400 font-mono flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
          Bandwidth: 15% (Accepting max 1 new project)
        </p>
      </div>

      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 15], fov: 35 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
          <Environment preset="city" />

          <DataParticles count={800} />

          <ScrollControls pages={3} damping={0.1} distance={1.2}>
            
            <Scroll>
              
              <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                <ProductNode position={[3, 0, 0]} color="#3b82f6" />
              </Float>

              <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                <InfraNode position={[-3, -10, 0]} color="#f97316" />
              </Float>

              <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.5}>
                <AINode position={[3, -20, 0]} color="#10b981" />
              </Float>

            </Scroll>

            <Scroll html style={{ width: '100%' }}>
              
              <div style={{ height: '100vh' }} className="flex flex-col justify-center pl-10 md:pl-20 pointer-events-none">
                <div className="max-w-md bg-black/40 p-6 rounded-lg border border-blue-500/20 backdrop-blur-md">
                  <h2 className="text-3xl font-mono text-white mb-2">01 // The Architect</h2>
                  <h3 className="text-blue-400 font-mono text-sm mb-4 uppercase tracking-widest">Timeam & Pinkybook</h3>
                  <p className="text-gray-300 font-mono text-sm leading-relaxed mb-4">
                    Most developers build what they&apos;re told. Product Engineers build what sells.
                    Led the end-to-end architecture of a B2B SaaS for beauty salons.
                  </p>
                  <ul className="text-gray-400 font-mono text-xs space-y-2 border-l border-blue-500/50 pl-3">
                    <li><span className="text-white">Design:</span> Custom Vazirmatn UI & 5-petal brand mark</li>
                    <li><span className="text-white">Tech:</span> Next.js 16 App Router & Tailwind</li>
                    <li><span className="text-white">GTM:</span> Standardized pitch decks & A/B tested sales scripts</li>
                  </ul>
                </div>
              </div>
              
              <div style={{ height: '100vh' }} className="flex flex-col justify-center items-end pr-10 md:pr-20 pointer-events-none text-right">
                <div className="max-w-md bg-black/40 p-6 rounded-lg border border-orange-500/20 backdrop-blur-md">
                  <h2 className="text-3xl font-mono text-white mb-2">02 // The Plumber</h2>
                  <h3 className="text-orange-400 font-mono text-sm mb-4 uppercase tracking-widest">Performance & Data Infra</h3>
                  <p className="text-gray-300 font-mono text-sm leading-relaxed mb-4 ml-auto">
                    Data leaks are revenue leaks. I find them and patch them at the source code level.
                  </p>
                  <ul className="text-gray-400 font-mono text-xs space-y-2 border-r border-orange-500/50 pr-3">
                    <li>Discovered a <span className="text-white">€15.8M revenue leak</span> in Bodylab24 via GA4/Shopify</li>
                    <li>Shipped full B2B offline payments (bank transfer/cheque) inside WooCommerce</li>
                    <li>Fixed deep RTL geometry bugs (offsetLeft vs CSS logical properties)</li>
                  </ul>
                </div>
              </div>
              
              <div style={{ height: '100vh' }} className="flex flex-col justify-center pl-10 md:pl-20 pointer-events-none">
                <div className="max-w-md bg-black/40 p-6 rounded-lg border border-emerald-500/20 backdrop-blur-md">
                  <h2 className="text-3xl font-mono text-white mb-2">03 // The Tool-Maker</h2>
                  <h3 className="text-emerald-400 font-mono text-sm mb-4 uppercase tracking-widest">AI Labs & Automation</h3>
                  <p className="text-gray-300 font-mono text-sm leading-relaxed mb-4">
                    AI isn&apos;t a feature, it&apos;s a workflow. I build agents that actually write to your database, not just talk.
                  </p>
                  <ul className="text-gray-400 font-mono text-xs space-y-2 border-l border-emerald-500/50 pl-3">
                    <li><span className="text-white">AsanYar:</span> Zero-cost Telegram bot linking Gemini directly to Notion</li>
                    <li><span className="text-white">ÖSD Coach:</span> Full-stack voice AI tutor built around Google&apos;s 10-min WebSocket limit</li>
                    <li><span className="text-white">n8n:</span> Automated lead enrichment pipelines replacing 2+ hours/week</li>
                  </ul>
                </div>
              </div>

            </Scroll>

          </ScrollControls>
        </Canvas>
      </div>
      {/* سایر کدهای قبلی (Canvas و...) */}
      
      {/* ترمینال شناور */}
      <Terminal />

    </main>
  );
}