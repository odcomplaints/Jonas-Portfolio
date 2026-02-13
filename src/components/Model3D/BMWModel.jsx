import React, { Suspense, useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import * as THREE from 'three';

function Model({ isVisible }) {
  const { scene } = useGLTF('/src/assets/3D/2021_bmw_m4_competition.glb');
  const [modelReady, setModelReady] = useState(false);
  const transformProgress = useRef(0);
  
  // Create clipping planes
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  const inverseClipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  
  // Clone scenes for wireframe and solid versions
  const solidScene = useMemo(() => scene.clone(), [scene]);
  const wireScene = useMemo(() => scene.clone(), [scene]);

  const [doorParts, setDoorParts] = useState({ 
    solidLeft: null, solidRight: null,
    wireLeft: null, wireRight: null 
  });
  const openDoorProgress = useRef(0);

  useEffect(() => {
    // Setup Solid Scene
    solidScene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        // Clone material to avoid shared state issues and add clipping
        if (child.material) {
           // Handle multi-materials or single material
           const materials = Array.isArray(child.material) ? child.material : [child.material];
           materials.forEach(mat => {
             mat.clippingPlanes = [clipPlane];
             mat.clipShadows = true;
           });
        }
      }
    });

    // Setup Wireframe Scene
    const wireMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xffffff, // White
      wireframe: true,
      transparent: true,
      opacity: 0.15, // Slightly more transparent for white to look elegant
      clippingPlanes: [inverseClipPlane]
    });

    wireScene.traverse((child) => {
      if (child.isMesh) {
        child.material = wireMaterial;
      }
    });
    
    // Find unique door objects in both scenes
    const getDoors = (s) => ({
        left: s.getObjectByName('door_front_left_0') || s.getObjectByName('Door_FL') || s.getObjectByName('door_left'),
        right: s.getObjectByName('door_front_right_0') || s.getObjectByName('Door_FR') || s.getObjectByName('door_right')
    });

    setDoorParts({
        ...getDoors(solidScene),
        solidLeft: getDoors(solidScene).left, solidRight: getDoors(solidScene).right,
        wireLeft: getDoors(wireScene).left, wireRight: getDoors(wireScene).right,
    });
    
    setModelReady(true);
  }, [solidScene, wireScene, clipPlane, inverseClipPlane]);


  useFrame((state, delta) => {
    if (!modelReady) return;

    // Reset if not visible
    if (!isVisible) {
      transformProgress.current = 0;
      openDoorProgress.current = 0;
      
      const startScanHeight = 0.5;
      clipPlane.constant = startScanHeight;
      inverseClipPlane.constant = -startScanHeight;
      
      const resetDoor = (d) => { if (d) d.rotation.y = 0; };
      [doorParts.solidLeft, doorParts.wireLeft].forEach(resetDoor);
      [doorParts.solidRight, doorParts.wireRight].forEach(resetDoor);
      return;
    }

    // 1. Transformation Animation (Wireframe -> Solid)
    if (transformProgress.current < 1) {
      transformProgress.current += delta / 2.5; // 2.5 seconds duration
      if (transformProgress.current > 1) transformProgress.current = 1;
    }

    // Map progress (0-1) to height (Y axis)
    // Adjusted for Scale 0.8 and Position Y=0.8
    // Increased range to ensure roof is fully covered
    const startHeight = 0.5;
    const endHeight = 3.5;
    const scanHeight = startHeight + (transformProgress.current * (endHeight - startHeight));
    
    // Solid (clipPlane 0,-1,0): Visible where y < constant => y < scanHeight
    // Wireframe (inverseClipPlane 0,1,0): Visible where y > -constant => y > scanHeight
    clipPlane.constant = scanHeight;
    inverseClipPlane.constant = -scanHeight;


    // 2. Door Animation
    if (isVisible && openDoorProgress.current < 1) {
       openDoorProgress.current = Math.min(openDoorProgress.current + delta * 0.5, 1);
       
       const maxRotation = Math.PI * 0.35;
       const currentRotation = maxRotation * openDoorProgress.current;

       [doorParts.solidLeft, doorParts.wireLeft].forEach(door => {
           if(door) door.rotation.y = currentRotation;
       });
       [doorParts.solidRight, doorParts.wireRight].forEach(door => {
           if(door) door.rotation.y = -currentRotation;
       });
    }
  });

  return (
    <group position={[0, 0.8, 0]} rotation={[0, Math.PI * 0.15, 0]} scale={0.8}>
       <primitive object={wireScene} />
       <primitive object={solidScene} />
    </group>
  );
}

export default function BMWModel({ height = '500px' }) {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '0px' } // Trigger immediately when even 1 pixel is visible
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', height, borderRadius: '1rem', overflow: 'hidden' }}>
      <Canvas
        shadows
        gl={{ antialias: true, alpha: true, localClippingEnabled: true }}
        style={{ background: 'transparent' }}
      >
        <PerspectiveCamera makeDefault position={[6, 2, 6]} fov={45} />
        
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <spotLight 
          position={[8, 8, 8]} 
          angle={0.2} 
          penumbra={1} 
          intensity={1.2} 
          castShadow 
        />
        <pointLight position={[-8, 3, -5]} intensity={0.6} />
        <pointLight position={[0, 5, 0]} intensity={0.4} />
        
        {/* Environment for reflections */}
        <Environment preset="sunset" />
        
        {/* 3D Model */}
        <Suspense fallback={null}>
          <Model isVisible={isVisible} />
        </Suspense>
        
        {/* Controls */}
        <OrbitControls 
          enableZoom={false}
          enablePan={false}
          minDistance={3}
          maxDistance={10}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}
