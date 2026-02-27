import React, { useState, useEffect } from 'react';
import './DebugColors.css';

const numberToHex = (num) => {
  if (num === undefined || num === null) return '#000000';
  return '#' + num.toString(16).padStart(6, '0');
};

const hexToNumber = (hex) => {
  return parseInt(hex.replace('#', ''), 16);
};

const DebugColors = ({ options, setOptions }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === 'c') {
        setIsVisible(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isVisible) return null;

  const handleColorChange = (key, hex) => {
    setOptions(prev => ({
      ...prev,
      colors: {
        ...prev.colors,
        [key]: hexToNumber(hex)
      }
    }));
  };

  const handleArrayColorChange = (key, index, hex) => {
    setOptions(prev => {
      const newArray = [...prev.colors[key]];
      newArray[index] = hexToNumber(hex);
      return {
        ...prev,
        colors: {
          ...prev.colors,
          [key]: newArray
        }
      };
    });
  };

  return (
    <div className="debug-colors-panel">
      <h3>Hyperspeed Colors</h3>
      <div className="debug-scroll-area">
        {Object.entries(options.colors).map(([key, value]) => {
          if (Array.isArray(value)) {
            return (
              <div key={key} className="debug-control-group">
                <label>{key}</label>
                <div className="color-array">
                  {value.map((color, index) => (
                    <input
                      key={index}
                      type="color"
                      value={numberToHex(color)}
                      onChange={(e) => handleArrayColorChange(key, index, e.target.value)}
                    />
                  ))}
                </div>
              </div>
            );
          } else {
            return (
              <div key={key} className="debug-control-group">
                <label>{key}</label>
                <input
                  type="color"
                  value={numberToHex(value)}
                  onChange={(e) => handleColorChange(key, e.target.value)}
                />
              </div>
            );
          }
        })}
      </div>
      <small>Press 'c' to toggle</small>
    </div>
  );
};

export default DebugColors;
