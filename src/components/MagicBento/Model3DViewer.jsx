import { Canvas, useLoader, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Suspense, useState, useEffect, useRef } from 'react';

export const models = [
  { name: 'Keyboard', url: '/src/assets/3D/logitech_mechanical_gaming_keyboard.glb' },
  { name: 'Pullup Bar', url: '/src/assets/3D/outdoor_gymnastics_pullup_bar.glb' },
  { name: 'Camera', url: '/src/assets/3D/polaroid_camera.glb' },
  { name: 'Tattoo Machine', url: '/src/assets/3D/tattoo_machine.glb' }
];

export const defaultSettings = [
  { position: [0.0, 0.0, 0.0], scale: 0.005, rotation: [0, 0, 0] },
  { position: [-0.5, -0.7, 0.0], scale: 0.6, rotation: [0, 0, 0] },
  { position: [0.0, -0.5, 0.0], scale: 0.3, rotation: [0, 0, 0] },
  { position: [0.5, 0.3, 0.0], scale: 0.2, rotation: [0, 0, 0] }
];

function Model({ url, settings, mousePosition }) {
  const gltf = useLoader(GLTFLoader, url);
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

export function DebugPanel({ settings, onSettingsChange, currentModelIndex }) {
  const [isOpen, setIsOpen] = useState(false);

  const updateSetting = (index, property, axis, value) => {
    const newSettings = [...settings];
    if (property === 'position') {
      const newPosition = [...newSettings[index].position];
      newPosition[axis] = value;
      newSettings[index] = { ...newSettings[index], position: newPosition };
    } else if (property === 'rotation') {
      const newRotation = [...newSettings[index].rotation];
      newRotation[axis] = value;
      newSettings[index] = { ...newSettings[index], rotation: newRotation };
    } else if (property === 'scale') {
      newSettings[index] = { ...newSettings[index], scale: value };
    }
    onSettingsChange(newSettings);
  };

  const resetModel = (index) => {
    const newSettings = [...settings];
    newSettings[index] = { ...defaultSettings[index] };
    onSettingsChange(newSettings);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          background: 'rgba(0, 0, 0, 0.7)',
          color: '#fff',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '8px',
          padding: '0.5rem 1rem',
          cursor: 'pointer',
          fontSize: '0.8rem',
          fontFamily: 'monospace',
          height: 'fit-content'
        }}
      >
        🛠️ Debug
      </button>
    );
  }

  return (
    <div style={{
      background: 'rgba(0, 0, 0, 0.9)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '12px',
      padding: '1rem',
      maxHeight: '80vh',
      overflowY: 'auto',
      minWidth: '280px',
      fontFamily: 'monospace',
      fontSize: '0.75rem'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, color: '#fff', fontSize: '0.9rem' }}>3D Model Debug</h3>
        <button
          onClick={() => setIsOpen(false)}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '1.2rem',
            padding: 0,
            lineHeight: 1
          }}
        >
          ×
        </button>
      </div>

      {models.map((model, index) => (
        <div
          key={index}
          style={{
            marginBottom: '1.5rem',
            padding: '0.75rem',
            background: index === currentModelIndex ? 'rgba(74, 144, 226, 0.2)' : 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: index === currentModelIndex ? '1px solid rgba(74, 144, 226, 0.5)' : '1px solid transparent'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <strong style={{ color: '#fff' }}>{model.name}</strong>
            <button
              onClick={() => resetModel(index)}
              style={{
                background: 'rgba(255, 59, 48, 0.7)',
                border: 'none',
                color: '#fff',
                borderRadius: '4px',
                padding: '0.25rem 0.5rem',
                cursor: 'pointer',
                fontSize: '0.7rem'
              }}
            >
              Reset
            </button>
          </div>

          {/* Position Controls */}
          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ color: '#94a3b8', marginBottom: '0.25rem' }}>Position</div>
            {['X', 'Y', 'Z'].map((axis, axisIndex) => (
              <div key={axis} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ color: '#94a3b8', width: '15px' }}>{axis}:</span>
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.1"
                  value={settings[index].position[axisIndex]}
                  onChange={(e) => updateSetting(index, 'position', axisIndex, parseFloat(e.target.value))}
                  style={{ flex: 1 }}
                />
                <span style={{ color: '#fff', width: '40px', textAlign: 'right' }}>
                  {settings[index].position[axisIndex].toFixed(1)}
                </span>
              </div>
            ))}
          </div>

          {/* Scale Control */}
          <div>
            <div style={{ color: '#94a3b8', marginBottom: '0.25rem' }}>Scale</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={settings[index].scale}
                onChange={(e) => updateSetting(index, 'scale', null, parseFloat(e.target.value))}
                style={{ flex: 1 }}
              />
              <span style={{ color: '#fff', width: '40px', textAlign: 'right' }}>
                {settings[index].scale.toFixed(1)}
              </span>
            </div>
          </div>

          {/* Rotation Controls */}
          <div style={{ marginTop: '0.75rem' }}>
            <div style={{ color: '#94a3b8', marginBottom: '0.25rem' }}>Rotation (Radians)</div>
            {['X', 'Y', 'Z'].map((axis, axisIndex) => (
              <div key={axis} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ color: '#94a3b8', width: '15px' }}>{axis}:</span>
                <input
                  type="range"
                  min="-3.14"
                  max="3.14"
                  step="0.01"
                  value={settings[index].rotation[axisIndex]}
                  onChange={(e) => updateSetting(index, 'rotation', axisIndex, parseFloat(e.target.value))}
                  style={{ flex: 1 }}
                />
                <span style={{ color: '#fff', width: '40px', textAlign: 'right' }}>
                  {settings[index].rotation[axisIndex].toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={() => {
          console.log('Model Settings:', JSON.stringify(settings, null, 2));
          alert('Settings logged to console');
        }}
        style={{
          width: '100%',
          background: 'rgba(52, 199, 89, 0.7)',
          border: 'none',
          color: '#fff',
          borderRadius: '6px',
          padding: '0.5rem',
          cursor: 'pointer',
          fontSize: '0.75rem',
          marginTop: '0.5rem'
        }}
      >
        Log Settings
      </button>
    </div>
  );
}

export default function Model3DViewer({ modelSettings, currentModelIndex }) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef();

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        // Normalize mouse position to -1 to 1 range
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        setMousePosition({ x, y });
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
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
