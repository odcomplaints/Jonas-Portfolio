import React, { Suspense, useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import { useControls, Leva } from 'leva';
import * as THREE from 'three';

function Lighting() {
  const { 
    ambientIntensity, 
    spotIntensity, 
    spotPosition, 
    point1Intensity, 
    point1Position,
    point2Intensity,
    point2Position,
    envPreset
  } = useControls('Lighting', {
    ambientIntensity: { value: 0.0, min: 0, max: 5, step: 0.1 },
    spotIntensity: { value: 0.0, min: 0, max: 10, step: 0.1 },
    spotPosition: { value: [10, 10, 10] },
    point1Intensity: { value: 1.5, min: 0, max: 5, step: 0.1 },
    point1Position: { value: [-10, 5, -10] },
    point2Intensity: { value: 1.5, min: 0, max: 5, step: 0.1 },
    point2Position: { value: [5, 5, 5] },
    envPreset: { value: 'studio', options: ['studio', 'city', 'park', 'lobby', 'apartment', 'night'] }
  });

  return (
    <>
      <ambientLight intensity={ambientIntensity} />
      <spotLight 
        position={spotPosition} 
        angle={0.3} 
        penumbra={1} 
        intensity={spotIntensity} 
        castShadow 
      />
      <pointLight position={point1Position} intensity={point1Intensity} />
      <pointLight position={point2Position} intensity={point2Intensity} />
      <Environment preset={envPreset} />
    </>
  );
}

function Model({ isVisible, initialY, initialZ, targetRotationY, onRotationChange, enableCustomColor = true }) {
  const { scene } = useGLTF('/src/assets/3D/bmw_m4_widebody__www.vecarz.com.glb');
  const [modelReady, setModelReady] = useState(false);
  const groupRef = useRef();
  
  // Rotation tracking
  const lastRotationUpdate = useRef(0);
  
  const solidScene = useMemo(() => scene.clone(), [scene]);

  const [doorParts, setDoorParts] = useState({ 
    solidLeft: null, solidRight: null,
  });
  const openDoorProgress = useRef(0);
  
  // Debug Controls for Model
  const { 
    position, 
    rotation, 
    scale, 
    doorOpenSpeed,
    wireframeMode
  } = useControls('Model Transform', {
    position: { value: [-0.2, 0.8, 0], step: 0.1 },
    rotation: { value: [0, 1.47, 0], step: 0.01 },
    scale: { value: 0.2, min: 0.1, max: 2, step: 0.05 },
    doorOpenSpeed: { value: 0.6, min: 0.1, max: 2 },
    wireframeMode: false
  });
  
  const { lackierung, envMapIntensity, globalBrightness } = useControls('Car Appearance', {
      lackierung: { value: '#000000', label: 'Lackierung' },
      envMapIntensity: { value: 3.0, min: 0, max: 20, step: 0.1, label: 'Reflexionen' },
      globalBrightness: { value: 0.1, min: 0, max: 5, step: 0.1, label: 'Helligkeit' }
  });

  // Ref to track current Y rotation for smooth animation
  const currentRotationY = useRef(rotation[1]);

  // Apply material changes efficiently with useEffect
  useEffect(() => {
    if (modelReady && solidScene) {
      solidScene.traverse((child) => {
        if (child.isMesh && child.material) {
           child.material.wireframe = wireframeMode;
           
           // Apply Environment Map Intensity
           if (child.material.isMeshStandardMaterial || child.material.isMeshPhysicalMaterial) {
             child.material.envMapIntensity = envMapIntensity;
             child.material.needsUpdate = true;
           }

           // Check for car paint material and apply color
           // Logic: Exclude common non-body parts to target body paint
           const matName = child.material.name.toLowerCase();
           const isNonBody = 
               matName.includes('glass') || 
               matName.includes('window') || 
               matName.includes('rubber') || 
               matName.includes('tire') || 
               matName.includes('wheel') || 
               matName.includes('rim') || 
               matName.includes('disc') || 
               matName.includes('caliper') || 
               matName.includes('chrome') || 
               (matName.includes('metal') && !matName.includes('paint')) || 
               matName.includes('light') || 
               matName.includes('lamp') || 
               matName.includes('emissive') || 
               matName.includes('grill') || 
               matName.includes('interior') || 
               matName.includes('seat') || 
               matName.includes('dash') || 
               matName.includes('logo') || 
               matName.includes('badge') || 
               matName.includes('plastic');

           if (!isNonBody) {
              if (child.material.userData.originalColor === undefined) {
                 child.material.userData.originalColor = child.material.color.clone();
              }
              
              if (enableCustomColor) {
                child.material.color.set(lackierung);
              } else {
                child.material.color.copy(child.material.userData.originalColor);
              }
           }
        }
      });
    }
  }, [modelReady, solidScene, lackierung, envMapIntensity, wireframeMode, enableCustomColor]);

  // Setup doors and model ready state
  useEffect(() => {
    // Find unique door objects in both scenes
    const getDoors = (s) => ({
        left: s.getObjectByName('door_front_left_0') || s.getObjectByName('Door_FL') || s.getObjectByName('door_left'),
        right: s.getObjectByName('door_front_right_0') || s.getObjectByName('Door_FR') || s.getObjectByName('door_right')
    });

    if (solidScene) {
      setDoorParts({
          ...getDoors(solidScene),
          solidLeft: getDoors(solidScene).left, solidRight: getDoors(solidScene).right,
      });
      setModelReady(true);
    }
  }, [solidScene]);


  useFrame((state, delta) => {
    // Apply Global Brightness (Exposure)
    if (state.gl) {
        state.gl.toneMappingExposure = globalBrightness;
    }

    if (!modelReady) return;
    
    // Smoothly animate rotation Y
    // If targetRotationY is provided (from props via Stepper), use it. 
    // Otherwise fall back to controls (though controls won't auto-update from props without more code)
    // Priority: Prop > Control. 
    const targetY = targetRotationY !== undefined ? targetRotationY : rotation[1];
    
    // Smooth damping (adjust factor 2.0 for speed)
    currentRotationY.current = THREE.MathUtils.damp(currentRotationY.current, targetY, 2, delta);
    
    // Apple rotation to group
    if (groupRef.current) {
        groupRef.current.rotation.x = rotation[0];
        groupRef.current.rotation.y = currentRotationY.current; // Apply animated Y
        groupRef.current.rotation.z = rotation[2];
    }

    // Track camera rotation changes
    lastRotationUpdate.current += delta;
    if (lastRotationUpdate.current > 0.1 && onRotationChange) {
      lastRotationUpdate.current = 0;
      const camera = state.camera;
      const position = camera.position;
      const azimuth = Math.atan2(position.x, position.z);
      onRotationChange({ azimuth }); 
    }
    
    // Reset if not visible
    if (!isVisible) {
      openDoorProgress.current = 0;
      const resetDoor = (d) => { if (d) d.rotation.y = 0; };
      [doorParts.solidLeft].forEach(resetDoor);
      [doorParts.solidRight].forEach(resetDoor);
      return;
    }

    // Door Animation
    if (isVisible && openDoorProgress.current < 1) {
       openDoorProgress.current = Math.min(openDoorProgress.current + delta * doorOpenSpeed, 1);
       
       const maxRotation = Math.PI * 0.35;
       const currentRotation = maxRotation * openDoorProgress.current;

       [doorParts.solidLeft].forEach(door => {
           if(door) door.rotation.y = currentRotation;
       });
       [doorParts.solidRight].forEach(door => {
           if(door) door.rotation.y = -currentRotation;
       });
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}> {/* Rotation handled in useFrame */}
       <primitive object={solidScene} />
    </group>
  );
}

export default function BMWModel({ height = '500px', debugY = 0.8, debugZ = 0, targetRotationY, enableCustomColor = true, onRotationChange }) {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '0px' } 
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', height, borderRadius: '1rem', overflow: 'hidden', position: 'relative' }}>
        {/* Leva panel - fixed position to ensure it's accessible everywhere */}
        <Leva /> 

      <Canvas
        shadows
        gl={{ antialias: true, alpha: true, localClippingEnabled: true }}
        style={{ background: 'transparent' }}
      >
        <PerspectiveCamera makeDefault position={[6, 2, 6]} fov={45} />
        
        <Lighting />
        
        {/* 3D Model */}
        <Suspense fallback={null}>
          <Model 
            isVisible={isVisible} 
            initialY={debugY} 
            initialZ={debugZ} 
            targetRotationY={targetRotationY}
            enableCustomColor={enableCustomColor}
            onRotationChange={onRotationChange}
          />
        </Suspense>
        
        {/* Controls */}
        <OrbitControls 
          enableZoom={true} // Enabled zoom for debugging
          enablePan={true}  // Enabled pan for debugging
          enableRotate={true}
          minDistance={1}   // Allow closer zoom
          maxDistance={20}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}
