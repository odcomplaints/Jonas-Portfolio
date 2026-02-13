import { useRef, useEffect, useCallback, useState } from 'react';
import { gsap } from 'gsap';
import './MagicBento.css';
import profileImg from '../photography/profilbild.jpg';

const DEFAULT_PARTICLE_COUNT = 8;
const DEFAULT_SPOTLIGHT_RADIUS = 300;
const DEFAULT_GLOW_COLOR = '255, 255, 255';

const createParticleElement = (x, y, color = DEFAULT_GLOW_COLOR) => {
  const el = document.createElement('div');
  el.className = 'particle';
  el.style.cssText = `
    position: absolute;
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: rgba(${color}, 1);
    box-shadow: 0 0 4px rgba(${color}, 0.6);
    pointer-events: none;
    z-index: 100;
    left: ${x}px;
    top: ${y}px;
  `;
  return el;
};

const calculateSpotlightValues = radius => ({
  proximity: radius * 0.5,
  fadeDistance: radius * 0.75
});

const updateCardGlowProperties = (card, mouseX, mouseY, glow, radius) => {
  const rect = card.getBoundingClientRect();
  const relativeX = ((mouseX - rect.left) / rect.width) * 100;
  const relativeY = ((mouseY - rect.top) / rect.height) * 100;

  card.style.setProperty('--glow-x', `${relativeX}%`);
  card.style.setProperty('--glow-y', `${relativeY}%`);
  card.style.setProperty('--glow-intensity', glow.toString());
  card.style.setProperty('--glow-radius', `${radius}px`);
};

const BentoCard = ({
  children,
  className = '',
  disableAnimations = false,
  style,
  particleCount = DEFAULT_PARTICLE_COUNT,
  glowColor = DEFAULT_GLOW_COLOR,
  enableTilt = true,
  enableMagnetism = true,
  enableParticles = false
}) => {
  const cardRef = useRef(null);
  const particlesRef = useRef([]);
  const timeoutsRef = useRef([]);
  const isHoveredRef = useRef(false);
  const memoizedParticles = useRef([]);
  const particlesInitialized = useRef(false);
  const magnetismAnimationRef = useRef(null);

  const initializeParticles = useCallback(() => {
    if (particlesInitialized.current || !cardRef.current || !enableParticles) return;

    const { width, height } = cardRef.current.getBoundingClientRect();
    memoizedParticles.current = Array.from({ length: particleCount }, () =>
      createParticleElement(Math.random() * width, Math.random() * height, glowColor)
    );
    particlesInitialized.current = true;
  }, [particleCount, glowColor, enableParticles]);

  const clearAllParticles = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    magnetismAnimationRef.current?.kill();

    particlesRef.current.forEach(particle => {
      gsap.to(particle, {
        scale: 0,
        opacity: 0,
        duration: 0.3,
        ease: 'back.in(1.7)',
        onComplete: () => {
          particle.parentNode?.removeChild(particle);
        }
      });
    });
    particlesRef.current = [];
  }, []);

  const animateParticles = useCallback(() => {
    if (!cardRef.current || !isHoveredRef.current || !enableParticles) return;

    if (!particlesInitialized.current) {
      initializeParticles();
    }

    memoizedParticles.current.forEach((particle, index) => {
      const timeoutId = setTimeout(() => {
        if (!isHoveredRef.current || !cardRef.current) return;

        const clone = particle.cloneNode(true);
        cardRef.current.appendChild(clone);
        particlesRef.current.push(clone);

        gsap.fromTo(clone, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)' });

        gsap.to(clone, {
          x: (Math.random() - 0.5) * 100,
          y: (Math.random() - 0.5) * 100,
          rotation: Math.random() * 360,
          duration: 2 + Math.random() * 2,
          ease: 'none',
          repeat: -1,
          yoyo: true
        });

        gsap.to(clone, {
          opacity: 0.3,
          duration: 1.5,
          ease: 'power2.inOut',
          repeat: -1,
          yoyo: true
        });
      }, index * 100);

      timeoutsRef.current.push(timeoutId);
    });
  }, [initializeParticles, enableParticles]);

  useEffect(() => {
    if (disableAnimations || !cardRef.current) return;

    const element = cardRef.current;

    const handleMouseEnter = () => {
      isHoveredRef.current = true;
      if (enableParticles) animateParticles();

      if (enableTilt) {
        gsap.to(element, {
          rotateX: 2,
          rotateY: 2,
          duration: 0.3,
          ease: 'power2.out',
          transformPerspective: 1000
        });
      }
    };

    const handleMouseLeave = () => {
      isHoveredRef.current = false;
      if (enableParticles) clearAllParticles();

      if (enableTilt) {
        gsap.to(element, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.3,
          ease: 'power2.out'
        });
      }

      if (enableMagnetism) {
        gsap.to(element, {
          x: 0,
          y: 0,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    };

    const handleMouseMove = e => {
      if (!enableTilt && !enableMagnetism) return;

      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      if (enableTilt) {
        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;

        gsap.to(element, {
          rotateX,
          rotateY,
          duration: 0.1,
          ease: 'power2.out',
          transformPerspective: 1000
        });
      }

      if (enableMagnetism) {
        const magnetX = (x - centerX) * 0.02;
        const magnetY = (y - centerY) * 0.02;

        magnetismAnimationRef.current = gsap.to(element, {
          x: magnetX,
          y: magnetY,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);
    element.addEventListener('mousemove', handleMouseMove);

    return () => {
      isHoveredRef.current = false;
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
      element.removeEventListener('mousemove', handleMouseMove);
      if (enableParticles) clearAllParticles();
    };
  }, [animateParticles, clearAllParticles, disableAnimations, enableTilt, enableMagnetism, enableParticles]);

  return (
    <div
      ref={cardRef}
      className={`magic-bento-card magic-bento-card--border-glow ${className}`}
      style={{ ...style, '--glow-color': glowColor }}
    >
      {children}
    </div>
  );
};

const GlobalSpotlight = ({
  gridRef,
  disableAnimations = false,
  enabled = true,
  spotlightRadius = DEFAULT_SPOTLIGHT_RADIUS,
  glowColor = DEFAULT_GLOW_COLOR
}) => {
  const spotlightRef = useRef(null);
  const isInsideSection = useRef(false);

  useEffect(() => {
    if (disableAnimations || !gridRef?.current || !enabled) return;

    const spotlight = document.createElement('div');
    spotlight.className = 'global-spotlight';
    spotlight.style.cssText = `
      position: fixed;
      width: 800px;
      height: 800px;
      border-radius: 50%;
      pointer-events: none;
      background: radial-gradient(circle,
        rgba(${glowColor}, 0.15) 0%,
        rgba(${glowColor}, 0.08) 15%,
        rgba(${glowColor}, 0.04) 25%,
        rgba(${glowColor}, 0.02) 40%,
        rgba(${glowColor}, 0.01) 65%,
        transparent 70%
      );
      z-index: 200;
      opacity: 0;
      transform: translate(-50%, -50%);
      mix-blend-mode: screen;
    `;
    document.body.appendChild(spotlight);
    spotlightRef.current = spotlight;

    const handleMouseMove = e => {
      if (!spotlightRef.current || !gridRef.current) return;

      const section = gridRef.current.closest('.bento-section');
      const rect = section?.getBoundingClientRect();
      const mouseInside =
        rect && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;

      isInsideSection.current = mouseInside || false;
      const cards = gridRef.current.querySelectorAll('.magic-bento-card');

      if (!mouseInside) {
        gsap.to(spotlightRef.current, { opacity: 0, duration: 0.3 });
        cards.forEach(card => card.style.setProperty('--glow-intensity', '0'));
        return;
      }

      const { proximity, fadeDistance } = calculateSpotlightValues(spotlightRadius);
      let minDistance = Infinity;

      cards.forEach(card => {
        const cardRect = card.getBoundingClientRect();
        const centerX = cardRect.left + cardRect.width / 2;
        const centerY = cardRect.top + cardRect.height / 2;
        const distance = Math.hypot(e.clientX - centerX, e.clientY - centerY) - Math.max(cardRect.width, cardRect.height) / 2;
        const effectiveDistance = Math.max(0, distance);
        minDistance = Math.min(minDistance, effectiveDistance);

        let glowIntensity = 0;
        if (effectiveDistance <= proximity) {
          glowIntensity = 1;
        } else if (effectiveDistance <= fadeDistance) {
          glowIntensity = (fadeDistance - effectiveDistance) / (fadeDistance - proximity);
        }

        updateCardGlowProperties(card, e.clientX, e.clientY, glowIntensity, spotlightRadius);
      });

      gsap.to(spotlightRef.current, {
        left: e.clientX,
        top: e.clientY,
        opacity: minDistance <= fadeDistance ? 0.8 : 0,
        duration: 0.1
      });
    };

    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      spotlightRef.current?.remove();
    };
  }, [gridRef, disableAnimations, enabled, spotlightRadius, glowColor]);

  return null;
};

const MagicBento = ({
  disableAnimations = false,
  spotlightRadius = DEFAULT_SPOTLIGHT_RADIUS,
  glowColor = DEFAULT_GLOW_COLOR,
}) => {
  const gridRef = useRef(null);

  // Images replicating the look from fxma.design
  // Using high quality placeholders that match the vibe
  const profileImage = profileImg; 
  const carRender = "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"; 

  return (
    <>
      <GlobalSpotlight 
        gridRef={gridRef} 
        disableAnimations={disableAnimations} 
        spotlightRadius={spotlightRadius} 
        glowColor={glowColor} 
      />

      <div className="card-grid bento-section" ref={gridRef}>
        
        {/* ROW 1 */}
        {/* Order on page: Stack, Profile, Timeline */}
        {/* Based on fxma.design visible layout: usually 3 cols */}
        {/* Col 1: Profile (Top), Stack (Bottom?) */}
        {/* Col 2: Timeline (Occupies Right side?) */}
        
        {/* Let's stick to the 3-col grid I designed which works well */}

        {/* 1. Profile Pic */}
        <BentoCard enableTilt={true} enableParticles={false} style={{ padding: 0 }}>
          <img src={profileImage} alt="Profile" className="profile-image" />
        </BentoCard>

        {/* 2. Stack Grid (AI & Dev) */}
        <BentoCard>
           <div className="tech-grid">
             <div className="tech-item">
                <span>ChatGPT</span>
                <span>KI-Assistent</span>
             </div>
             <div className="tech-item">
                <span>Stable Diffusion</span>
                <span>KI-Bilder</span>
             </div>
             <div className="tech-item">
                <span>ElevenLabs</span>
                <span>KI-Stimme</span>
             </div>
             <div className="tech-item">
                <span>SvelteKit</span>
                <span>Web-Framework</span>
             </div>
           </div>
           
           {/* Pagination Dots */}
           <div className="pagination-dots">
             <div className="dot"></div>
             <div className="dot active"></div>
             <div className="dot"></div>
             <div className="dot"></div>
             <div className="dot"></div>
           </div>
        </BentoCard>

        {/* 3. Timeline (Tall - spans 2 rows vertically) */}
        <BentoCard className="row-span-2 scroll-card">
          <h3 className="bento-title">My Journey</h3>
          <div className="timeline">
            
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">08.2025-12.2025</div>
              <div className="timeline-title">Intern at BMW</div>
              <div className="timeline-subtitle">UI-UX Prototyping</div>
              <div className="timeline-desc">Building UI prototypes, user research & exploring future concepts</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">02.2025-07.2025</div>
              <div className="timeline-title">Assistant AI+D Lab</div>
              <div className="timeline-subtitle">HfG Schwäbisch Gmünd</div>
              <div className="timeline-desc">Research work in AI-driven interactive technologies</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">2024-2025</div>
              <div className="timeline-title">Student Parliament</div>
              <div className="timeline-subtitle">HfG Schwäbisch Gmünd</div>
              <div className="timeline-desc">Representing student interests</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">2023-Present</div>
              <div className="timeline-title">Interaction Design</div>
              <div className="timeline-subtitle">HfG Schwäbisch Gmünd</div>
              <div className="timeline-desc">Focus on user experience and interactive systems</div>
            </div>
            
             <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">2021-2025</div>
              <div className="timeline-title">Commercial Photographer</div>
              <div className="timeline-subtitle">Freelance</div>
              <div className="timeline-desc">Creative photo projects for various clients</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">2017-2023</div>
              <div className="timeline-title">Media Informatics</div>
              <div className="timeline-subtitle">Universität Ulm</div>
              <div className="timeline-desc">Foundations in computer science and media design</div>
            </div>

          </div>
        </BentoCard>

        {/* ROW 2 */}

        {/* 4. About Text (Span 2 cols) */}
        <BentoCard className="col-span-2" enableParticles={true}>
          <h3 className="bento-title">About Me</h3>
          <p className="about-text">
            I'm a designer working at the intersection of design and technology. My passion lies in the interplay between UI/UX and programming various systems — from web design to data visualizations to user research interactions. Innovation and keeping up with new technologies are essential to me for developing contemporary interaction concepts.
          </p>
          
          <div style={{ marginTop: '2.5rem' }}>
            <h4 className="card-subtitle">Where I'm Home</h4>
            <div className="tools-row">
              <div className="tool-badge"><span className="icon">🎨</span> Figma</div>
              <div className="tool-badge"><span className="icon">⚡</span> ProtoPie</div>
              <div className="tool-badge"><span className="icon">💻</span> VS Code</div>
              <div className="tool-badge"><span className="icon">📋</span> Miro</div>
            </div>
          </div>
        </BentoCard>

        {/* ROW 3 */}

         {/* 5. Hobbies / Recharge (Span 2 cols) */}
         <BentoCard className="col-span-2">
            <h3 className="bento-title">HOW I RECHARGE MY CREATIVITY</h3>
            <div className="hobbies-grid">
               <div className="hobby-item">
                 <span className="hobby-icon">✈️</span>
                 <span>Traveling</span>
               </div>
               <div className="hobby-item">
                 <span className="hobby-icon">📸</span>
                 <span>Photography</span>
               </div>
               <div className="hobby-item">
                  <span className="hobby-icon">⚽</span>
                  <span>Soccer</span>
               </div>
               <div className="hobby-item">
                  <span className="hobby-icon">🍳</span>
                  <span>Cooking</span>
               </div>
               <div className="hobby-item">
                  <span className="hobby-icon">💪</span>
                  <span>Gym</span>
               </div>
               <div className="hobby-item">
                  <span className="hobby-icon">📖</span>
                  <span>Reading</span>
               </div>
               <div className="hobby-item">
                  <span className="hobby-icon">💻</span>
                  <span>Programming</span>
               </div>
               <div className="hobby-item">
                  <span className="hobby-icon">🎮</span>
                  <span>Gaming</span>
               </div>
            </div>
         </BentoCard>

        {/* 6. Car Image */}
        <BentoCard style={{ padding: 0 }}>
           <img src={carRender} alt="Car Render" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </BentoCard>

      </div>
    </>
  );
};

export default MagicBento;
