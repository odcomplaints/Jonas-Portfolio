wimport { useState } from 'react';

export default function BMWDebugPanel({ rotation, onRotationChange }) {
  const [isOpen, setIsOpen] = useState(false);

  const updateRotation = (axis, value) => {
    const newRotation = { ...rotation };
    newRotation[axis] = value;
    onRotationChange(newRotation);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          background: 'rgba(0, 0, 0, 0.7)',
          color: '#fff',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '8px',
          padding: '0.5rem 1rem',
          cursor: 'pointer',
          fontSize: '0.8rem',
          fontFamily: 'monospace',
          zIndex: 1000
        }}
      >
        🛠️ BMW Debug
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '2rem',
      right: '2rem',
      background: 'rgba(0, 0, 0, 0.9)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '12px',
      padding: '1rem',
      zIndex: 1000,
      minWidth: '280px',
      fontFamily: 'monospace',
      fontSize: '0.75rem'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, color: '#fff', fontSize: '0.9rem' }}>BMW Model Rotation</h3>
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

      {/* Rotation Controls */}
      <div>
        <div style={{ color: '#94a3b8', marginBottom: '0.25rem' }}>Rotation (Radians)</div>
        {[
          { label: 'X', key: 'x' },
          { label: 'Y', key: 'y' },
          { label: 'Z', key: 'z' }
        ].map(({ label, key }) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ color: '#94a3b8', width: '15px' }}>{label}:</span>
            <input
              type="range"
              min="-6.28"
              max="6.28"
              step="0.01"
              value={rotation[key] || 0}
              onChange={(e) => updateRotation(key, parseFloat(e.target.value))}
              style={{ flex: 1 }}
            />
            <span style={{ color: '#fff', width: '50px', textAlign: 'right' }}>
              {(rotation[key] || 0).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={() => {
          console.log('BMW Rotation:', rotation);
          alert('Rotation logged to console');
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
        Log Rotation
      </button>
    </div>
  );
}
