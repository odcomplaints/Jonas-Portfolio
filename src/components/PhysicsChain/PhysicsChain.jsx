import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import './PhysicsChain.css';
import PullSvg from '../../assets/PULL.svg';

function PhysicsChain({ onChainPull }) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const renderRef = useRef(null);
  const runnerRef = useRef(null);
  const ropeRef = useRef(null);
  const mouseConstraintRef = useRef(null);
  const lastYRef = useRef(0);
  const lightsOnRef = useRef(true);
  const [svgPosition, setSvgPosition] = useState({ x: 0, y: 0 });

  // Debug state
  const [showDebug, setShowDebug] = useState(false);
  const [config, setConfig] = useState({
    top: -15,
    left: 990,
    width: 250,
    height: 200,
    circleSize: 5,
    chainCount: 6,
    spacing: 6
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const Engine = Matter.Engine;
    const Render = Matter.Render;
    const Runner = Matter.Runner;
    const Body = Matter.Body;
    const Composite = Matter.Composite;
    const Composites = Matter.Composites;
    const Constraint = Matter.Constraint;
    const MouseConstraint = Matter.MouseConstraint;
    const Mouse = Matter.Mouse;
    const Bodies = Matter.Bodies;

    // Create engine
    const engine = Engine.create();
    const world = engine.world;
    engineRef.current = engine;

    // Create renderer
    const render = Render.create({
      element: containerRef.current,
      engine: engine,
      options: {
        width: config.width,
        height: config.height,
        wireframes: true,
        background: 'transparent',
        showAngleIndicator: false,
        showCollisions: false,
        showVelocity: false,
        wireframeStrokeStyle: '#666666',
        wireframeBackground: 'transparent'
      }
    });
    renderRef.current = render;

    Render.run(render);

    // Create runner
    const runner = Runner.create();
    runnerRef.current = runner;
    Runner.run(runner, engine);

    // Create chain group
    const group = Body.nextGroup(true);
    
    // Create a single chain with circles
    const rope = Composites.stack(25, 10, config.chainCount, 1, config.spacing, config.spacing, function(x, y) {
      return Bodies.circle(x, y, config.circleSize, { 
        collisionFilter: { group: group },
        render: {
          strokeStyle: '#666666',
          lineWidth: 2
        }
      });
    });
    
    // Chain the bodies together
    Composites.chain(rope, 0.5, 0, -0.5, 0, { 
      stiffness: 0.8, 
      length: 2, 
      render: { 
        type: 'line',
        strokeStyle: '#666666',
        lineWidth: 2
      } 
    });
    
    // Add constraint to fix the first body
    Composite.add(rope, Constraint.create({ 
      bodyB: rope.bodies[0],
      pointB: { x: -config.circleSize, y: 0 },
      pointA: { x: rope.bodies[0].position.x, y: rope.bodies[0].position.y },
      stiffness: 0.5,
      render: {
        strokeStyle: '#666666',
        lineWidth: 2
      }
    }));
    
    // Store rope reference
    ropeRef.current = rope;
    
    // Add chain to world
    Composite.add(world, [rope]);

    // Add mouse control
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: {
          visible: false
        }
      }
    });
    mouseConstraintRef.current = mouseConstraint;

    Composite.add(world, mouseConstraint);
    render.mouse = mouse;

    // Toggle lights on grab
    const Events = Matter.Events;
    
    Events.on(mouseConstraint, 'startdrag', () => {
      if (onChainPull) {
        lightsOnRef.current = !lightsOnRef.current;
        onChainPull(!lightsOnRef.current);
      }
    });

    // Update SVG position to follow last body
    Events.on(engine, 'afterUpdate', () => {
      if (ropeRef.current && ropeRef.current.bodies) {
        const lastBody = ropeRef.current.bodies[ropeRef.current.bodies.length - 1];
        setSvgPosition({
          x: lastBody.position.x,
          y: lastBody.position.y
        });
      }
    });

    // Cleanup
    return () => {
      if (renderRef.current) {
        Render.stop(renderRef.current);
        renderRef.current.canvas.remove();
      }
      if (runnerRef.current && engineRef.current) {
        Runner.stop(runnerRef.current);
        Engine.clear(engineRef.current);
      }
    };
  }, [config]);

  return (
    <>
      <div 
        ref={containerRef} 
        className="physics-chain-container"
        style={{
          top: `${config.top}px`,
          left: `${config.left}px`
        }}
      />
      
      {/* PULL SVG follows last chain body */}
      <img 
        src={PullSvg}
        alt="Pull"
        className="chain-pull-svg"
        style={{
          position: 'absolute',
          top: `${config.top + svgPosition.y + 20}px`,
          left: `${config.left + svgPosition.x - 16}px`,
          width: '32px',
          height: '9px',
          pointerEvents: 'none',
          filter: 'invert(0.5)',
          zIndex: 11,
          transform: 'rotate(90deg)'
        }}
      />
      
      {/* Debug Toggle Button */}
      <button 
        onClick={() => setShowDebug(!showDebug)}
        className="physics-debug-toggle"
        title="Toggle Physics Debug"
      >
        ⚙️
      </button>

      {/* Debug Panel */}
      {showDebug && (
        <div className="physics-debug-panel">
          <h3>Physics Chain Debug</h3>
          
          <label>
            Top: {config.top}px
            <input 
              type="range" 
              min="-200" 
              max="800" 
              value={config.top}
              onChange={(e) => setConfig({...config, top: parseInt(e.target.value)})}
            />
          </label>

          <label>
            Left: {config.left}px
            <input 
              type="range" 
              min="-200" 
              max="1500" 
              value={config.left}
              onChange={(e) => setConfig({...config, left: parseInt(e.target.value)})}
            />
          </label>

          <label>
            Width: {config.width}px
            <input 
              type="range" 
              min="50" 
              max="1200" 
              value={config.width}
              onChange={(e) => setConfig({...config, width: parseInt(e.target.value)})}
            />
          </label>

          <label>
            Height: {config.height}px
            <input 
              type="range" 
              min="50" 
              max="800" 
              value={config.height}
              onChange={(e) => setConfig({...config, height: parseInt(e.target.value)})}
            />
          </label>

          <label>
            Circle Size: {config.circleSize}px
            <input 
              type="range" 
              min="2" 
              max="50" 
              value={config.circleSize}
              onChange={(e) => setConfig({...config, circleSize: parseInt(e.target.value)})}
            />
          </label>

          <label>
            Chain Count: {config.chainCount}
            <input 
              type="range" 
              min="2" 
              max="30" 
              value={config.chainCount}
              onChange={(e) => setConfig({...config, chainCount: parseInt(e.target.value)})}
            />
          </label>

          <label>
            Spacing: {config.spacing}px
            <input 
              type="range" 
              min="1" 
              max="50" 
              value={config.spacing}
              onChange={(e) => setConfig({...config, spacing: parseInt(e.target.value)})}
            />
          </label>

          <button 
            onClick={() => {
              console.log('Physics Chain Config:', config);
              alert('Config logged to console');
            }}
            style={{ marginTop: '10px', width: '100%' }}
          >
            Log Config
          </button>
        </div>
      )}
    </>
  );
}

export default PhysicsChain;
