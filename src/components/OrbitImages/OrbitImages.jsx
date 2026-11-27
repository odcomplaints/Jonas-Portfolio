import { useEffect, useRef, useState } from 'react';
import './OrbitImages.css';

const ellipsePath = (cx, cy, rx, ry) =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy}`;

const heartPath = (cx, cy, s) => {
  const k = s / 30;
  return `M ${cx} ${cy + 12 * k} C ${cx - 20 * k} ${cy - 5 * k}, ${cx - 12 * k} ${cy - 18 * k}, ${cx} ${cy - 8 * k} C ${cx + 12 * k} ${cy - 18 * k}, ${cx + 20 * k} ${cy - 5 * k}, ${cx} ${cy + 12 * k}`;
};

const OrbitImages = ({
  images = [],
  altPrefix = 'Orbiting image',
  shape = 'ellipse',
  baseWidth = 1400,
  radiusX = 620,
  radiusY = 240,
  radius = 460,
  rotation = -8,
  duration = 40,
  itemSize = 150,
  direction = 'normal',
  showPath = true,
  paused = false
}) => {
  const containerRef = useRef(null);
  const itemRefs = useRef([]);
  const progress = useRef(0);
  const [scale, setScale] = useState(1);
  const path = shape === 'heart'
    ? heartPath(baseWidth / 2, baseWidth / 2 + radius * 0.12, radius * 2)
    : ellipsePath(baseWidth / 2, baseWidth / 2, radiusX, radiusY);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const update = () => setScale(el.clientWidth / baseWidth);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    return () => ro.disconnect();
  }, [baseWidth]);

  useEffect(() => {
    let raf;
    let last = null;
    const speed = 100 / duration;

    const tick = (time) => {
      if (last === null) last = time;
      const delta = Math.min((time - last) / 1000, 0.1);
      last = time;

      if (!paused) {
        const step = direction === 'reverse' ? -speed * delta : speed * delta;
        progress.current = (((progress.current + step) % 100) + 100) % 100;
      }

      itemRefs.current.forEach((node, i) => {
        if (!node) return;
        const offset = (i / images.length) * 100;
        node.style.offsetDistance = `${(progress.current + offset) % 100}%`;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, direction, paused, images.length]);

  return (
    <div ref={containerRef} className="orbit-container" aria-hidden="true">
      <div
        className="orbit-scale"
        style={{ width: baseWidth, height: baseWidth, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <div className="orbit-rot" style={{ transform: `rotate(${rotation}deg)` }}>
          {showPath && (
            <svg className="orbit-svg" viewBox={`0 0 ${baseWidth} ${baseWidth}`}>
              <path d={path} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={2 / Math.max(scale, 0.01)} />
            </svg>
          )}
          {images.map((src, i) => (
            <div
              key={src}
              ref={(node) => { itemRefs.current[i] = node; }}
              className="orbit-item"
              style={{ width: itemSize, height: itemSize, offsetPath: `path('${path}')` }}
            >
              <div className="orbit-item-inner" style={{ transform: `rotate(${-rotation}deg)` }}>
                <img src={src} alt={`${altPrefix} ${i + 1}`} draggable="false" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrbitImages;
