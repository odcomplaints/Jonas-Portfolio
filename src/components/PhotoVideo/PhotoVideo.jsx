import React, { useEffect, useState } from 'react';
import './PhotoVideo.css';
import DomeGallery from './DomeGallery';

const PhotoVideo = () => {
  // Import all images from ../photography folder
  const [allImages, setAllImages] = useState([]);

  useEffect(() => {
    const modules = import.meta.glob('../photography/*.{png,PNG,jpg,jpeg}', { eager: true });
    const images = Object.values(modules).map(mod => mod.default);
    setAllImages(images);
  }, []);

  if (allImages.length === 0) return null;

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a0a' }}>
      <DomeGallery
        images={allImages}
        fit={0.55}
        minRadius={300}
        maxVerticalRotationDeg={0}
        segments={35}
        dragDampening={0.4}
        grayscale={false}
      />
    </div>
  );
};

export default PhotoVideo;
