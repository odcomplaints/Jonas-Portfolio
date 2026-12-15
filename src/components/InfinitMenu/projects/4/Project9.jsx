import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as d3 from 'd3';
import germanyPathString from './germanyPath';
// Pin model is now in the same folder
import pinModelUrl from './pin.glb'; 
import './Project9.css';

const Project9 = () => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const animationFrameRef = useRef(null);
    const threeAnimationFrameRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const container = containerRef.current;
        const width = container.clientWidth;
        const height = container.clientHeight;

        // Cleanup function for initial render
        d3.select(container).selectAll("svg").remove();

        // --- D3 SETUP ---
        // Use fixed aspect ratio of Germany map
        const mapWidth = 592;
        const mapHeight = 801;
        
        // Calculate scale to fit container
        const scale = Math.min(width / mapWidth, height / mapHeight) * 0.9;
        const translateX = (width - mapWidth * scale) / 2;
        const translateY = (height - mapHeight * scale) / 2;

        const svg = d3.select(container).append("svg")
            .attr("class", "germany-algo-svg")
            .attr("viewBox", [0, 0, width, height]);

        // Draw the Germany outline
        const countryPath = svg.append("path")
           .attr("d", germanyPathString)
           .attr("transform", `translate(${translateX}, ${translateY}) scale(${scale})`)
           .attr("fill", "none")
           .attr("stroke", "#fff") 
           .attr("stroke-width", 3 / scale) // Adjust width depending on scale
           .attr("stroke-opacity", 0); // Start invisible

        // --- POISSON SAMPLER ---
        const duration = 400; // Animation speed
        
        // Generator Logic
        function* poissonDiscSampler(width, height, radius, scale, tx, ty) {
            const k = 30; // maximum number of samples before rejection
            const radius2 = radius * radius;
            const radius2_3 = 3 * radius2;
            const cellSize = radius * Math.SQRT1_2;
            
            // Grid size based on container size
            const gridWidth = Math.ceil(width / cellSize);
            const gridHeight = Math.ceil(height / cellSize);
            const grid = new Array(gridWidth * gridHeight);
            const queue = [];

            // Create collision map
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext("2d");
            
            if (!germanyPathString) console.error("Germany Path is missing!");
            
            const path = new Path2D(germanyPathString);
            context.save();
            context.translate(tx, ty);
            context.scale(scale, scale);
            context.fillStyle = "white";
            context.fill(path);
            context.restore();
            
            function isInside(x, y) {
                // Ensure we are checking within bounds
                if (x < 0 || x >= width || y < 0 || y >= height) return false;
                return context.isPointInPath(path, (x - tx) / scale, (y - ty) / scale);
            }

            // Find a valid starting point (Target Baden-Württemberg area)
            let startX, startY;
            let attempts = 0;
            
            // BW region approximation in SVG coords relative to map origin
            // mapWidth = 592, mapHeight = 801
            const bwXMin = 150, bwXMax = 300;
            const bwYMin = 600, bwYMax = 750;

            while (attempts++ < 2000) {
                const rX = bwXMin + Math.random() * (bwXMax - bwXMin);
                const rY = bwYMin + Math.random() * (bwYMax - bwYMin);
                
                startX = tx + rX * scale;
                startY = ty + rY * scale;

                if (isInside(startX, startY)) break;
                
                if (attempts > 1000) {
                   startX = width * Math.random();
                   startY = height * Math.random();
                   if (isInside(startX, startY)) break;
                }
            }
            if (attempts >= 2000) return;

            function sample(x, y, parent) {
                const s = [x, y];
                s.parent = parent || null; // Ensure parent is null if undefined
                s.depth = parent ? parent.depth + 1 : 0;
                
                const col = x / cellSize | 0;
                const row = y / cellSize | 0;
                
                if (col >= 0 && col < gridWidth && row >= 0 && row < gridHeight) {
                    grid[gridWidth * row + col] = s;
                    queue.push(s);
                    return s;
                }
                return null;
            }

            function far(x, y) {
                const i = x / cellSize | 0;
                const j = y / cellSize | 0;
                const i0 = Math.max(i - 2, 0);
                const j0 = Math.max(j - 2, 0);
                const i1 = Math.min(i + 3, gridWidth);
                const j1 = Math.min(j + 3, gridHeight);
                for (let j = j0; j < j1; ++j) {
                  const o = j * gridWidth;
                  for (let i = i0; i < i1; ++i) {
                    const s = grid[o + i];
                    if (s) {
                      const dx = s[0] - x;
                      const dy = s[1] - y;
                      if (dx * dx + dy * dy < radius2) return false;
                    }
                  }
                }
                return true;
            }

            const initialSample = sample(startX, startY, null);
            if (initialSample) yield initialSample;

            pick: while (queue.length) {
                const i = Math.random() * queue.length | 0;
                const parent = queue[i];

                for (let j = 0; j < k; ++j) {
                    const a = 2 * Math.PI * Math.random();
                    const r = Math.sqrt(Math.random() * radius2_3 + radius2);
                    const x = parent[0] + r * Math.cos(a);
                    const y = parent[1] + r * Math.sin(a);

                    if (0 <= x && x < width && 0 <= y && y < height && far(x, y)) {
                        if (isInside(x, y)) {
                            const s = sample(x, y, parent);
                            if (s) {
                                yield s;
                                continue pick;
                            }
                        }
                    }
                }

                const r = queue.pop();
                if (i < queue.length) queue[i] = r;
            }
        }

        // Run Generator
        // Initial radius adjusted by scale somewhat, but kept reasonable
        const samplerRadius = 10 * Math.max(0.5, scale); 
        const sampler = poissonDiscSampler(width, height, samplerRadius, scale, translateX, translateY);
        let maxDelay = 0;
        
        let running = true;
        const loop = () => {
            if (!running) return;

            // Process a batch of samples per frame for speed
            for (let i = 0; i < 20; i++) {
                const { value: sample, done } = sampler.next();
                
                if (done) {
                    finishAnimation(maxDelay);
                    running = false;
                    return;
                }

                // Check if sample is valid (could be null/undefined if generator yielded weirdly)
                if (sample && sample.parent) {
                    const currentDelay = sample.depth * (duration * 0.5);
                    if (currentDelay > maxDelay) maxDelay = currentDelay;

                    svg.append("line")
                        .attr("x1", sample.parent[0])
                        .attr("y1", sample.parent[1])
                        .attr("x2", sample.parent[0])
                        .attr("y2", sample.parent[1])
                        .attr("stroke", "#fff") 
                        .attr("stroke-width", 0.8)
                        .attr("stroke-opacity", 0.5) 
                      .transition()
                        .ease(d3.easeCubicOut) 
                        .delay(currentDelay) 
                        .duration(duration)
                        .attr("x2", sample[0])
                        .attr("y2", sample[1]);
                        
                    svg.append("circle")
                      .attr("cx", sample[0])
                      .attr("cy", sample[1])
                      .attr("r", 0)
                      .attr("fill", "#fff")
                    .transition()
                      .delay(currentDelay + duration * 0.8)
                      .duration(duration * 2)
                      .attr("r", 1.2 * Math.max(0.5, scale)); // Scale dot size
                }
            }
            animationFrameRef.current = requestAnimationFrame(loop);
        };
        
        loop();

        function finishAnimation(maxDelay) {
             countryPath
              .raise() // Bring to front
            .transition()
              .delay(maxDelay + duration)
              .duration(2000)
              .attr("stroke", "#ff0033") 
              .attr("stroke-opacity", 1) 
              .attr("filter", "drop-shadow(0 0 15px #ff0033)")
              .on("end", () => start3DAnimation());
        }

        // --- THREE.JS LOGIC ---
        function start3DAnimation() {
            if (!canvasRef.current) return;
            const canvas3d = canvasRef.current; // Use the ref directly

            const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, alpha: true, antialias: true });
            renderer.setSize(width, height);
            renderer.setPixelRatio(window.devicePixelRatio);
            
            const scene = new THREE.Scene();
            
            const camera = new THREE.OrthographicCamera(0, width, 0, height, 0.1, 2000);
            camera.position.set(0, 0, 1000);
            camera.lookAt(0, 0, 0);

            const ambientLight = new THREE.AmbientLight(0xffffff, 2); 
            scene.add(ambientLight);
            
            const dirLight = new THREE.DirectionalLight(0xff0033, 3); 
            dirLight.position.set(0, 0, 10); 
            scene.add(dirLight);

            // Load Pin Model
            const loader = new GLTFLoader();
            
            const pinX = translateX + (225 * scale); 
            const pinY = translateY + (675 * scale);

            loader.load(pinModelUrl, (gltf) => {
                const pin = gltf.scene;
                
                const pinScale = 15000 * scale; 
                pin.scale.set(pinScale, pinScale, pinScale);
                // Flip coordinate system because SVG Y is down, Three usually looks from +Z
                // Actually Orthographic camera 0,0 top-left matches SVG coords if configured right.
                // Camera setup: left=0, right=width, top=0, bottom=height.
                // Wait, default orthographic: top is usually +Y. 
                // script.js uses: new THREE.OrthographicCamera(0, width, 0, height, 0.1, 2000);
                // And looks at 0,0,0.
                // In script.js pin.position.set(pinX, pinY, 0).
                // If camera up is default +Y, then Y going 0 -> height means going DOWN only if bottom is > top?
                // script.js: top=0, bottom=height. This inverts Y axis relative to world Y?
                // Let's stick to script.js logic.
                
                pin.position.set(pinX, pinY, 0); 
                pin.rotation.x = Math.PI / 2; 

                scene.add(pin);
                
                let startTime = null;

                function animate(time) {
                    threeAnimationFrameRef.current = requestAnimationFrame(animate);

                    if (!startTime) startTime = time;
                    const progress = (time - startTime) / 1500; 

                    if (progress < 1) {
                       // Bounce / Fly in effect
                       // Simple ease out cubic
                       const p = 1 - Math.pow(1 - progress, 3);
                       const startS = pinScale * 0.1; 
                       const currentS = startS + (pinScale - startS) * p;
                       pin.scale.set(currentS, currentS, currentS);
                    } else {
                       pin.scale.set(pinScale, pinScale, pinScale);
                    }
                    
                    renderer.render(scene, camera);
                }
                threeAnimationFrameRef.current = requestAnimationFrame(animate);

            }, undefined, (error) => {
                console.error("Error loading pin:", error);
            });
        }

        return () => {
            running = false;
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            if (threeAnimationFrameRef.current) cancelAnimationFrame(threeAnimationFrameRef.current);
            d3.select(container).selectAll("svg").remove();
            
            // Clean up Three.js
            // Ideally discard resources but for now just stop loop
        };

    }, []);

    return (
        <div className="germany-algo-container" ref={containerRef}>
            <canvas ref={canvasRef} className="germany-algo-canvas" />
        </div>
    );
};

export default Project9;
