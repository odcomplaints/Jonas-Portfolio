import React, { useEffect, useRef, useState } from 'react';
import './PhotoVideo.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PhotoVideo = () => {
  const containerRef = useRef(null);

  // Import all images from ../photography folder
  const [allImages, setAllImages] = useState([]);

  useEffect(() => {
    const modules = import.meta.glob('../photography/*.{png,PNG,jpg,jpeg}', { eager: true });
    // modules is object: { './path/to/img.png': { default: '/src/...' } }
    const images = Object.values(modules).map(mod => mod.default);
    setAllImages(images);
  }, []);

  // Distribute images to categories (fallback to slice if not enough, logic to reuse if plenty)
  // We have ~33 images. 
  
  // First 3 for Travel
  const travelImages = [
    { city: "Focus", img: allImages[0] },
    { city: "Perspective", img: allImages[1] },
    { city: "Moments", img: allImages[2] }
  ].filter(i => i.img);

  // Next 6 for Sports (using a grid of 3 is fine, or more)
  const sportImages = allImages.slice(3, 9);

  // Next 6 for Fashion/Portraits
  const fashionImages = allImages.slice(9, 15);
  
  // Remaining for a "More Works" Masonry or similar?
  // Or just extend the existing grids. 
  // Let's add an "Exploration" section with the rest if any.
  const explorationImages = allImages.slice(15);

  const equipment = [
    { name: "Canon R6 Mark II", role: "Primary Camera" },
    { name: "Canon 90D", role: "B-Roll & Backup" },
    { name: "DJI Ronin RS2", role: "Stabilization" },
    { name: "DJI Mavic Air 2", role: "Aerial Footage" },
    { name: "Lightroom", role: "Color Grading" },
    { name: "Premiere Pro", role: "Video Editing" },
    { name: "After Effects", role: "Motion Graphics" },
    { name: "Canon RF 24-70mm", role: "Allround Zoom" },
  ];

  useEffect(() => {
    // Reveal animations
    const sections = gsap.utils.toArray('.reveal-section');
    sections.forEach(section => {
      gsap.fromTo(section, 
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            scroller: containerRef.current
          }
        }
      );
    });

  }, [allImages]); // Re-run when images load to ensure correct layout heights? usually ok.

  if (allImages.length === 0) return null; // Wait for load

  return (
    <div className="photo-video-container" ref={containerRef}>
      
      {/* Intro Section */}
      <section className="pv-intro reveal-section">
        <h2 className="pv-subtitle">From Frames to Experiences</h2>
        <h1 className="pv-title">Capturing Time,<br/>Framing Stories.</h1>
        <p className="pv-description">
          Photography and videography have always been more than just a passion for me—they are my way of exploring movement, light, and perspective. Especially through hyperlapses, I love transforming moments into dynamic visual narratives.
        </p>
      </section>

      {/* Travel / Horizontal Scroll section style */}
      <section className="pv-travel-section reveal-section">
        <div className="city-grid">
          {travelImages.map((item, index) => (
            <div className="city-card" key={index}>
              <div className="city-image-wrapper">
                <img src={item.img} alt={item.city} className="city-image" />
                <div className="city-overlay">
                  <span className="city-name">{item.city}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sport Section */}
      <section className="pv-section reveal-section">
        <h3 className="pv-section-title">Sports Photography</h3>
        <p className="pv-section-desc">Sports photography allows me to capture raw emotion and dynamic movement in a single frame.</p>
        <div className="pv-grid-3">
          {sportImages.map((src, i) => (
            <div className="pv-image-card" key={i}>
              <img src={src} alt={`Sport ${i}`} />
            </div>
          ))}
        </div>
      </section>

      {/* Fashion Section */}
      <section className="pv-section reveal-section">
        <h3 className="pv-section-title">Fashion Photography</h3>
        <p className="pv-section-desc">Fashion photography merges artistic vision with commercial appeal. Showcasing textures and details.</p>
        <div className="pv-grid-2">
           {fashionImages.map((src, i) => (
            <div className="pv-image-card" key={i}>
              <img src={src} alt={`Fashion ${i}`} />
            </div>
          ))}
        </div>
      </section>
      
       {/* Exploration Section (New) */}
       {explorationImages.length > 0 && (
        <section className="pv-section reveal-section">
          <h3 className="pv-section-title">Exploration</h3>
          <p className="pv-section-desc">Experimental shots and visual diaries.</p>
          <div className="pv-grid-3">
             {explorationImages.map((src, i) => (
              <div className="pv-image-card" key={i}>
                <img src={src} alt={`Exploration ${i}`} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gear Section */}
      <section className="pv-section reveal-section">
        <h3 className="pv-section-title">My Creative Arsenal</h3>
        <p className="pv-section-desc">Crafting pictures and videos with these tools.</p>
        
        <div className="gear-grid">
          {equipment.map((item, i) => (
            <div className="gear-item" key={i}>
              <div className="gear-name">{item.name}</div>
              <div className="gear-role">{item.role}</div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default PhotoVideo;
