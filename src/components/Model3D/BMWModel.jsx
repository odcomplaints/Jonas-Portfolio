import React, { Suspense, useRef, useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import * as THREE from 'three';

// Default Lighting Settings (Hardcoded as debug panel is removed)
function Lighting() {
  return (
    <>
      <ambientLight intensity={0.0} />
      <spotLight 
        position={[10, 10, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={0.0} 
        castShadow 
      />
      <pointLight position={[-10, 5, -10]} intensity={1.5} />
      <pointLight position={[5, 5, 5]} intensity={1.5} />
      <Environment preset="studio" />
    </>
  );
}

function Model({ 
  isVisible, 
  position, 
  rotation, 
  scale, 
  targetRotationX,
  targetRotationY, 
  targetRotationZ,
  targetPosition, 
  targetScale, 
  enableCustomColor = true, 
  onRotationChange, 
  movementSpeed = 4,
  onPointerOver,
  onPointerOut
}) {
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
  
  // Hardcoded defaults for appearance
  const lackierung = '#000000';
  const envMapIntensity = 3.0;
  const globalBrightness = 0.1;
  const wireframeMode = false;
  const doorOpenSpeed = 0.85;

  // Ref to track current Y rotation for smooth animation
  const currentRotationX = useRef(rotation[0]);
  const currentRotationY = useRef(rotation[1]);
  const currentRotationZ = useRef(rotation[2]);
  // Ref to track current Position for smooth animation
  const currentPosition = useRef(new THREE.Vector3(position[0], position[1], position[2]));
  // Ref to track current Scale
  const currentScale = useRef(scale);
  
  // Update ref when prop changes (if not targeting specific animation)
  useEffect(() => {
     if (targetRotationX === undefined) currentRotationX.current = rotation[0];
     if (targetRotationY === undefined) currentRotationY.current = rotation[1];
     if (targetRotationZ === undefined) currentRotationZ.current = rotation[2];
  }, [rotation, targetRotationX, targetRotationY, targetRotationZ]);

  useEffect(() => {
    if (targetPosition === undefined) {
        currentPosition.current.set(position[0], position[1], position[2]);
    }
  }, [position, targetPosition]);
  
  useEffect(() => {
    if (targetScale === undefined) {
        currentScale.current = scale;
    }
  }, [scale, targetScale]);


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
    
    // Smoothly animate rotations for all axes
    const targetX = targetRotationX !== undefined ? targetRotationX : rotation[0];
    const targetY = targetRotationY !== undefined ? targetRotationY : rotation[1];
    const targetZ = targetRotationZ !== undefined ? targetRotationZ : rotation[2];
    
    // Smooth damping (adjust factor 2.0 for speed)
    currentRotationX.current = THREE.MathUtils.damp(currentRotationX.current, targetX, 2, delta);
    currentRotationY.current = THREE.MathUtils.damp(currentRotationY.current, targetY, 2, delta);
    currentRotationZ.current = THREE.MathUtils.damp(currentRotationZ.current, targetZ, 2, delta);

    if (groupRef.current) {
        // Determine target pos
        const targetPos = new THREE.Vector3();
        if (targetPosition !== undefined) {
             // If a component of targetPosition is null/undefined, fallback to the prop 'position' (which is responsive)
             const x = (targetPosition[0] !== null && targetPosition[0] !== undefined) ? targetPosition[0] : position[0];
             const y = (targetPosition[1] !== null && targetPosition[1] !== undefined) ? targetPosition[1] : position[1];
             const z = (targetPosition[2] !== null && targetPosition[2] !== undefined) ? targetPosition[2] : position[2];
             
             targetPos.set(x, y, z);
        } else {
             targetPos.set(position[0], position[1], position[2]);
        }
        
        // Smoothly interpolate current vector towards target
        // Factor 4 is default, use prop movementSpeed for control.
        currentPosition.current.lerp(targetPos, delta * movementSpeed);

        groupRef.current.position.copy(currentPosition.current);
        groupRef.current.rotation.x = currentRotationX.current;
        groupRef.current.rotation.y = currentRotationY.current;
        groupRef.current.rotation.z = currentRotationZ.current;
        
        // Apply uniform scale with smoothing
        const targetS = targetScale !== undefined ? targetScale : scale;
        // Match speed with position (delta * 4 ~= damp lambda 4)
        currentScale.current = THREE.MathUtils.damp(currentScale.current, targetS, 4, delta);
        groupRef.current.scale.set(currentScale.current, currentScale.current, currentScale.current);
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
    <group 
      ref={groupRef} 
      onPointerOver={onPointerOver} 
      onPointerOut={onPointerOut}
    > 
       <primitive object={solidScene} />
    </group>
  );
}

export default function BMWModel({ 
  height = '500px', 
  debugY = 0.8, 
  debugZ = 0, 
  targetRotationX,
  targetRotationY, 
  targetRotationZ,
  targetPosition, 
  targetScale, 
  enableCustomColor = true, 
  onRotationChange, 
  movementSpeed = 4,
  onModelHover,
  onModelLeave
}) {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef();
  
  // Custom Debug State for Transformations
  const [modelPos, setModelPos] = useState([-0.2, 0.8, 0]);
  const [modelRot, setModelRot] = useState([0, 1.47, 0]);
  const [modelScale, setModelScale] = useState(0.2);
  const [cameraPosition, setCameraPosition] = useState([6, 2, 6]);
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 480) {
        setModelScale(0.19); // Further increased scale for mobile
        setCameraPosition([9, 3, 9]);
        setModelPos([-0.2, 2.0, 0]); // Moved drastically further up
      } else if (window.innerWidth < 768) {
        setModelScale(0.20); // Further increased for tablet
        setCameraPosition([8, 2.5, 8]); 
        setModelPos([-0.2, 1.4, 0]); // Moved further up
      } else {
        setModelScale(0.2);
        setCameraPosition([6, 2, 6]);
        setModelPos([-0.2, 0.8, 0]);
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /* removed debug effect to allow responsive positioning */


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
    <>
      {/* Custom Debug Panel - Rendered via Portal to ensure clicking works above all layers */}
      {showDebug && createPortal(
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '20px',
          background: 'rgba(10, 10, 10, 0.95)',
          color: '#fff',
          borderRadius: '12px',
          zIndex: 999999, /* Extrem high z-index */
          fontFamily: "'Inter', sans-serif",
          fontSize: '13px',
          width: '320px',
          pointerEvents: 'all', /* Force pointer events */
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(10px)'
        }}
        onMouseDown={(e) => e.stopPropagation()} 
        onClick={(e) => e.stopPropagation()}
        >
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px' }}>
             <strong style={{ fontSize: '15px', fontWeight: 600 }}>Model Transform</strong>
             <button onClick={() => setShowDebug(false)} style={{ background: 'none', border: 'none', color: '#ff5555', cursor: 'pointer', fontSize: '18px', padding: '0 5px' }}>&times;</button>
           </div>
           
           {/* Position Controls */}
           <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#aaa', marginBottom: '8px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Position (X, Y, Z)</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {['x','y','z'].map((axis, i) => (
                  <div key={axis} style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '10px', pointerEvents: 'none' }}>{axis.toUpperCase()}</div>
                    <input 
                      type="number" 
                      step="0.1" 
                      value={modelPos[i]} 
                      onChange={(e) => {
                        const newPos = [...modelPos];
                        newPos[i] = parseFloat(e.target.value);
                        setModelPos(newPos);
                      }}
                      style={{ 
                        width: '100%', 
                        background: 'rgba(255, 255, 255, 0.05)', 
                        border: '1px solid rgba(255, 255, 255, 0.1)', 
                        color: '#fff', 
                        padding: '6px 8px 6px 24px',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    />
                  </div>
                ))}
              </div>
           </div>

           {/* Rotation Controls */}
           <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#aaa', marginBottom: '8px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rotation (X, Y, Z)</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {['x','y','z'].map((axis, i) => (
                  <div key={axis} style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '10px', pointerEvents: 'none' }}>{axis.toUpperCase()}</div>
                    <input 
                      type="number" 
                      step="0.1" 
                      value={modelRot[i]} 
                      onChange={(e) => {
                        const newRot = [...modelRot];
                        newRot[i] = parseFloat(e.target.value);
                        setModelRot(newRot);
                      }}
                       style={{ 
                        width: '100%', 
                        background: 'rgba(255, 255, 255, 0.05)', 
                        border: '1px solid rgba(255, 255, 255, 0.1)', 
                        color: '#fff', 
                        padding: '6px 8px 6px 24px',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    />
                  </div>
                ))}
              </div>
           </div>

           {/* Scale Control */}
           <div>
              <div style={{ color: '#aaa', marginBottom: '8px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Scale</div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input 
                  type="range" 
                  min="0.1" 
                  max="2.0" 
                  step="0.01" 
                  value={modelScale} 
                  onChange={(e) => setModelScale(parseFloat(e.target.value))}
                  style={{ flex: 1, cursor: 'pointer' }}
                />
                <input 
                   type="number" 
                   step="0.01" 
                   value={modelScale} 
                   onChange={(e) => setModelScale(parseFloat(e.target.value))}
                   style={{ 
                      width: '60px', 
                      background: 'rgba(255, 255, 255, 0.05)', 
                      border: '1px solid rgba(255, 255, 255, 0.1)', 
                      color: '#fff', 
                      padding: '6px',
                      borderRadius: '4px',
                      textAlign: 'center',
                      fontSize: '12px'
                   }}
                />
              </div>
           </div>
        </div>,
        document.body
      )}
      


      
      <div ref={containerRef} style={{ width: '100%', height, borderRadius: '1rem', overflow: 'hidden', position: 'relative' }}>
      <Canvas
        shadows
        gl={{ antialias: true, alpha: true, localClippingEnabled: true }}
        style={{ background: 'transparent' }}
      >
        <PerspectiveCamera makeDefault position={cameraPosition} fov={45} />
        
        <Lighting />

        
        {/* 3D Model */}
        <Suspense fallback={null}>
          <Model 
            isVisible={isVisible} 
            position={modelPos}
            rotation={modelRot}
            scale={modelScale}
            targetRotationX={targetRotationX}
            targetRotationY={targetRotationY}
            targetRotationZ={targetRotationZ}
            targetPosition={targetPosition}
            targetScale={targetScale}
            movementSpeed={movementSpeed}
            enableCustomColor={enableCustomColor}
            onRotationChange={onRotationChange}
            onPointerOver={onModelHover}
            onPointerOut={onModelLeave}
          />
        </Suspense>
        
        {/* Controls */}
        <OrbitControls 
          enableZoom={false} // Disabled zoom to prevent scroll interference
          enablePan={false}  // Disabled pan for better UX
          enableRotate={false} // Disabled rotation to prevent mouse interaction
          minDistance={1}   // Allow closer zoom
          maxDistance={20}
          autoRotate={false}
        />
      </Canvas>
      </div>
    </>
  );
}
