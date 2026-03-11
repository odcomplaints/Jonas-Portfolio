import React, { useEffect, useRef, useState } from 'react';
import './PhotoVideo.css';
import DomeGallery from './DomeGallery';

const PhotoVideo = () => {
  const [allImages, setAllImages] = useState([]);
  const [videoSrc, setVideoSrc] = useState('');
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !videoSrc) {
          setVideoSrc('https://www.youtube.com/embed/5-nSdBQOE6g?autoplay=1&rel=0&modestbranding=1');
        }
      },
      { threshold: 0.5 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [videoSrc]);

  useEffect(() => {
    const modules = import.meta.glob('../photography/*.{png,PNG,jpg,jpeg}', { eager: true });
    const images = Object.values(modules).map(mod => mod.default);
    setAllImages(images);
  }, []);

  if (allImages.length === 0) return null;

  return (
    <>
      <div style={{ width: '100vw', height: '100vh', background: '#0a0a0a', position: 'relative', scrollSnapAlign: 'start', flexShrink: 0 }}>
        <DomeGallery
          images={allImages}
          fit={0.55}
          minRadius={300}
          maxVerticalRotationDeg={0}
          segments={35}
          dragDampening={0.4}
          grayscale={false}
        />
        <div style={{
          position: 'absolute',
          bottom: '2rem',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 100
        }}>
          <div
            className="scroll-indicator"
            style={{ cursor: 'pointer' }}
            onClick={() => {
              const nextSection = document.getElementById('photo-video-next');
              if (nextSection) {
                nextSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >↓</div>
        </div>
      </div>
      <div
        id="photo-video-next"
        ref={sectionRef}
        style={{ width: '100vw', height: '100vh', background: '#0a0a0a', scrollSnapAlign: 'start', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {videoSrc && (
          <iframe
            src={videoSrc}
            style={{ width: '100%', height: '100%', border: 'none' }}
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        )}
      </div>
    </>
  );
};

export default PhotoVideo;
