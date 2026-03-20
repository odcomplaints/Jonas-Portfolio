import React, { useEffect, useRef, useState } from 'react';
import './PhotoVideo.css';
import DomeGallery from './DomeGallery';

const PhotoVideo = () => {
  const [allImages, setAllImages] = useState([]);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const sectionRef = useRef(null);
  const observerRef = useRef(null);

  useEffect(() => {
    const modules = import.meta.glob('../photography/*.{png,PNG,jpg,jpeg}', { eager: true });
    const images = Object.values(modules).map(mod => mod.default);
    setAllImages(images);
  }, []);

  useEffect(() => {
    // Warte kurz bis das DOM gerendert ist
    const timer = setTimeout(() => {
      const el = sectionRef.current;
      if (!el) return;

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVideoLoaded(true);
            // Einmal beobachtet, Observer stoppen
            observerRef.current?.disconnect();
          }
        },
        {
          threshold: 0.3,
          // Kein root → nutzt den viewport, funktioniert auch mit scroll-snap
        }
      );

      observerRef.current.observe(el);
    }, 300);

    return () => {
      clearTimeout(timer);
      observerRef.current?.disconnect();
    };
  }, [allImages]); // Startet sobald Bilder geladen sind

  if (allImages.length === 0) return null;

  const videoSrc = videoLoaded
    ? 'https://www.youtube.com/embed/5-nSdBQOE6g?autoplay=1&mute=0&rel=0&modestbranding=1&playsinline=1'
    : '';

  return (
    <>
      {/* Section 1: Dome Gallery */}
      <div style={{
        width: '100vw',
        height: '100vh',
        background: '#0a0a0a',
        position: 'relative',
        scrollSnapAlign: 'start',
        flexShrink: 0
      }}>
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

      {/* Section 2: YouTube Video */}
      <div
        id="photo-video-next"
        ref={sectionRef}
        style={{
          width: '100vw',
          height: '100vh',
          background: '#0a0a0a',
          scrollSnapAlign: 'start',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {videoLoaded ? (
          <iframe
            src={videoSrc}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              display: 'block',
            }}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            title="YouTube Video"
          />
        ) : (
          /* Placeholder während Section noch nicht sichtbar */
          <div style={{
            width: '100%',
            height: '100%',
            background: '#0a0a0a',
          }} />
        )}
      </div>
    </>
  );
};

export default PhotoVideo;
