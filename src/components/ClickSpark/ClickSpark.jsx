import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import './ClickSpark.css';

const ClickSpark = ({
  sparkColor = '#fff',
  sparkSize = 10,
  sparkRadius = 15,
  sparkCount = 8,
  duration = 400,
  easing = 'easeOut',
  extraScale = 1,
  children
}) => {
  const [sparks, setSparks] = useState([]);

  const handleClick = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newSpark = {
      id: Date.now() + Math.random(),
      x,
      y
    };
    
    setSparks(prev => [...prev, newSpark]);
    
    setTimeout(() => {
      setSparks(prev => prev.filter(s => s.id !== newSpark.id));
    }, duration);
  }, [duration]);

  return (
    <div className="click-spark-wrapper" onClick={handleClick}>
      {children}
      <AnimatePresence>
        {sparks.map(spark => (
          <Spark 
            key={spark.id}
            x={spark.x}
            y={spark.y}
            color={sparkColor}
            size={sparkSize}
            radius={sparkRadius}
            count={sparkCount}
            duration={duration}
            easing={easing}
            extraScale={extraScale}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

const Spark = ({ x, y, color, size, radius, count, duration, easing, extraScale }) => {
  return (
    <div className="spark-group" style={{ left: x, top: y }}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (360 / count) * i;
        return (
          <div 
            key={i} 
            className="spark-line-wrapper"
            style={{ 
              position: 'absolute',
              transform: `rotate(${angle}deg)` 
            }}
          >
            <motion.div
              initial={{ x: 0, opacity: 1, scale: 1 }}
              animate={{ 
                x: [0, radius * extraScale],
                opacity: [1, 0],
                scale: [1, 0.5] // Optional scale down effect
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: duration / 1000, 
                ease: easing
              }}
              style={{
                width: size,
                height: 2, // Thickness can be adjustable or fixed
                background: color,
                borderRadius: 1,
                position: 'absolute',
                top: -1 // Center vertically
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

export default ClickSpark;
