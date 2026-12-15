import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, OrbitControls, Stage } from '@react-three/drei';
import plutoModelUrl from './pluto(1).glb';

function Model(props) {
  const { scene } = useGLTF(plutoModelUrl);
  return <primitive object={scene} {...props} />;
}

const Project7 = () => {
  return (
    <div style={{ width: '100%', height: '100%', background: 'transparent', borderRadius: '8px', overflow: 'hidden' }}>
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 4], fov: 50 }}>
        <Suspense fallback={null}>
          <Stage environment="city" intensity={0.5} adjustCamera={true}>
            <Model />
          </Stage>
        </Suspense>
        <OrbitControls autoRotate enableZoom={true} />
      </Canvas>
    </div>
  );
};

export default Project7;