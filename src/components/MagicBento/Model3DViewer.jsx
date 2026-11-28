import { Canvas, useLoader, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Suspense, useState, useEffect, useRef } from 'react';
import keyboardUrl from '../../assets/3D/logitech_mechanical_gaming_keyboard.glb?url';
import pullupUrl from '../../assets/3D/outdoor_gymnastics_pullup_bar.glb?url';
import cameraUrl from '../../assets/3D/polaroid_camera.glb?url';
import tattooUrl from '../../assets/3D/tattoo_machine.glb?url';

export const models = [
  { name: 'Keyboard', url: keyboardUrl },
  { name: 'Pullup Bar', url: pullupUrl },
  { name: 'Camera', url: cameraUrl },
  { name: 'Tattoo Machine', url: tattooUrl }
];

export const defaultSettings = [
  { position: [0.0, 0.0, 0.0], scale: 0.005, rotation: [1.17, 0, 0] },
  { position: [-0.5, -0.7, 0.0], scale: 0.6, rotation: [0, 0, 0] },
  { position: [0.0, -0.5, 0.0], scale: 0.3, rotation: [0, 0, 0] },
  { position: [0.5, 0.3, 0.0], scale: 0.2, rotation: [0, 0, 0] }
];

function Model({ url, settings, mousePosition }) {
  const gltf = useLoader(GLTFLoader, url, (loader) => loader.setMeshoptDecoder(MeshoptDecoder));
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current && mousePosition) {
      // Base rotation from settings + subtle rotation based on mouse position
      const targetRotationY = settings.rotation[1] + mousePosition.x * 0.3;
      const targetRotationX = settings.rotation[0] - mousePosition.y * 0.2;
      
      // Smooth interpolation
      groupRef.current.rotation.y += (targetRotationY - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (targetRotationX - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.z = settings.rotation[2];
    }
  });

  return (
    <group ref={groupRef}>
      <primitive 
        object={gltf.scene} 
        scale={settings.scale} 
        position={settings.position}
      />
    </group>
  );
}

function Scene({ modelIndex, settings, mousePosition }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />
      <Suspense fallback={null}>
        <Model url={models[modelIndex].url} settings={settings[modelIndex]} mousePosition={mousePosition} />
        <Environment preset="sunset" />
      </Suspense>
      <OrbitControls 
        enableZoom={false} 
        autoRotate={false}
        autoRotateSpeed={2}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2}
      />
    </>
  );
}

export default function Model3DViewer({ modelSettings, currentModelIndex, mousePosition }) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <Scene modelIndex={currentModelIndex} settings={modelSettings} mousePosition={mousePosition} />
      </Canvas>
      
      {/* Pagination Dots */}
      <div style={{
        position: 'absolute',
        bottom: '1rem',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '0.5rem',
        zIndex: 10
      }}>
        {models.map((_, index) => (
          <div
            key={index}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: index === currentModelIndex ? '#fff' : 'rgba(255, 255, 255, 0.3)',
              transition: 'all 0.3s ease'
            }}
          />
        ))}
      </div>
    </div>
  );
}
