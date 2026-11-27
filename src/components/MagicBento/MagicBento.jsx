import { useRef, useEffect, useCallback, useState } from 'react';
import { gsap } from 'gsap';
import './MagicBento.css';
import profileImg from '../photography/profilbild.jpg';
import biometricImg from '../photography/Understanding-Biometric-Passports.png';
import Model3DViewer, { models, defaultSettings } from './Model3DViewer';
import PixelTransition from './PixelTransition';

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
  const sectionRef = useRef(null);
  const [currentStackIndex, setCurrentStackIndex] = useState(0);
  const [currentModelIndex, setCurrentModelIndex] = useState(0);
  const [modelSettings, setModelSettings] = useState(defaultSettings);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Tech stacks that will rotate automatically
  const techStacks = [
    [
      { title: "DALL-E 3", subtitle: "KI-Bilder" },
      { title: "GPT Image", subtitle: "KI-Slider" },
      { title: "Flux 2", subtitle: "KI-Bilder" },
      { title: "Claude 4.5", subtitle: "KI-Assistant" }
    ],
    [
      { title: "React", subtitle: "Framework" },
      { title: "Three.js", subtitle: "3D Graphics" },
      { title: "GSAP", subtitle: "Animation" },
      { title: "Vite", subtitle: "Build Tool" }
    ],
    [
      { title: "Blender", subtitle: "3D Modeling" },
      { title: "Photoshop", subtitle: "Design" },
      { title: "Premiere", subtitle: "Video Edit" },
      { title: "Adobe AE", subtitle: "Motion" }
    ],
    [
      { title: "Node.js", subtitle: "Backend" },
      { title: "Express", subtitle: "Server" },
      { title: "MongoDB", subtitle: "Database" },
      { title: "Firebase", subtitle: "Cloud" }
    ],
    [
      { title: "Git", subtitle: "Version Control" },
      { title: "VS Code", subtitle: "IDE" },
      { title: "Figma", subtitle: "UI Design" },
      { title: "Docker", subtitle: "Container" }
    ]
  ];

  // Auto-rotate stacks every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStackIndex((prev) => (prev + 1) % techStacks.length);
    }, 3000);
    
    return () => clearInterval(interval);
  }, [techStacks.length]);

  // Auto-rotate 3D models every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentModelIndex((prev) => (prev + 1) % models.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Track mouse position across entire section
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        // Normalize mouse position to -1 to 1 range
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        setMousePosition({ x, y });
      }
    };

    const section = sectionRef.current;
    if (section) {
      section.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      if (section) {
        section.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, []);

  // Images replicating the look from fxma.design
  // Using high quality placeholders that match the vibe
  const profileImage = profileImg; 

  return (
    <section ref={sectionRef}>
      <GlobalSpotlight 
        gridRef={gridRef} 
        disableAnimations={disableAnimations} 
        spotlightRadius={spotlightRadius} 
        glowColor={glowColor} 
      />

      <div className="card-grid bento-section" ref={gridRef}>
        
        {/* ROW 1 */}
        {/* Profile Pic: Span 1 col, 2 rows – mit PixelTransition Hover-Effekt */}
        <BentoCard enableTilt={true} enableParticles={false} style={{ padding: 0, position: 'relative' }} className="col-span-1 row-span-2">
          <PixelTransition
            firstContent={
              <img
                src={profileImage}
                alt="Profilbild"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            }
            secondContent={
              <img
                src={biometricImg}
                alt="Understanding Biometric Passports"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            }
            gridSize={10}
            pixelColor="#ffffff"
            animationStepDuration={0.4}
            once={false}
          />
        </BentoCard>

        {/* Stack Grid (AI & Dev): Span 1 col, 2 rows */}
        <BentoCard className="col-span-1 row-span-2">
           <div className="tech-grid">
             {techStacks[currentStackIndex].map((tech, index) => (
               <div key={index} className="tech-item">
                 <span>{tech.title}</span>
                 <span>{tech.subtitle}</span>
               </div>
             ))}
           </div>
           
           {/* Pagination Dots */}
           <div className="pagination-dots">
             {techStacks.map((_, index) => (
               <div 
                 key={index} 
                 className={`dot ${index === currentStackIndex ? 'active' : ''}`}
               ></div>
             ))}
           </div>
        </BentoCard>

        {/* Timeline (Wide - spans 2 cols on right) */}
        <BentoCard className="col-span-2 row-span-3 scroll-card">
          <h3 className="bento-title">Mein Werdegang</h3>
          <div className="timeline">
            
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">03/2025 - Aktuell</div>
              <div className="timeline-title">Student Interaktionsgestaltung</div>
              <div className="timeline-subtitle">Hochschule Für Gestaltung</div>
              <div className="timeline-desc">Studium</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">01.09.2023 - 25.09.2024</div>
              <div className="timeline-title">Ausbildung als Industriemechaniker</div>
              <div className="timeline-subtitle">Bansbach-Easylift, Lorch</div>
              <div className="timeline-desc">Barbarossastraße 8, 73547 Lorch</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">09/2023 - 09/2024</div>
              <div className="timeline-title">Gewerbliche Schule / GSGD</div>
              <div className="timeline-subtitle">Schwäbisch Gmünd</div>
              <div className="timeline-desc">Heidenheimer Straße 1, 73529 Schwäbisch Gmünd</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">07/2023</div>
              <div className="timeline-title">Praktikum IT-Systemintegration</div>
              <div className="timeline-subtitle">KuhnlT, Welzheim</div>
              <div className="timeline-desc">Berufserfahrung</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">10/2022 (2 Wochen)</div>
              <div className="timeline-title">Praktikum Konstruktionsmechaniker</div>
              <div className="timeline-subtitle">DreamsOfSteel, Fichtenberg</div>
              <div className="timeline-desc">Berufserfahrung</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">09/2019 - 07/2022</div>
              <div className="timeline-title">Informations- und Kommunikationstechnischer Assistent / FH Reife</div>
              <div className="timeline-subtitle">Progenius, Schwäbisch Gmünd</div>
              <div className="timeline-desc">Lorcher Straße 135/2, 73529 Schwäbisch Gmünd</div>
            </div>

            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-year">09/2013 - 07/2019</div>
              <div className="timeline-title">Realschule Hornbergschule</div>
              <div className="timeline-subtitle">Mittlere Reife, Mutlangen</div>
              <div className="timeline-desc">Forststraße 6, 73557 Mutlangen</div>
            </div>
            
          </div>
        </BentoCard>

        {/* ROW 2 */}

        {/* About Text (Span 2 cols on left): Span 2 cols, 2 rows */}
        <BentoCard className="col-span-2 row-span-3" enableParticles={true} style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 className="bento-title" style={{ flexShrink: 0 }}>Über Mich</h3>
          <div className="scrollable-content">
            <p className="about-text">
              Designer an der Schnittstelle von Design und Technologie. Meine Leidenschaft liegt im Zusammenspiel von UI/UX und Programmierung — von Webdesign über Datenvisualisierungen bis hin zu User-Research. Innovation und neue Technologien sind für mich essentiell.
            </p>
            
            <div style={{ marginTop: '1.5rem' }}>
              <h4 className="card-subtitle">Wo ich zuhause bin</h4>
              <div className="tools-row">
                <div className="tool-badge"><span className="icon">🎨</span> Figma</div>
                <div className="tool-badge"><span className="icon">🐧</span> Linux </div>
                <div className="tool-badge"><span className="icon">💻</span> VS Code</div>
                <div className="tool-badge"><span className="icon">🧩</span> Miro</div>
                <div className="tool-badge"><span className="icon">📦</span> VirtualBox</div>
                <div className="tool-badge"><span className="icon">🧊</span> Blender</div>
                <div className="tool-badge"><span className="icon">🐳</span> Docker</div>
                <div className="tool-badge"><span className="icon">✒️</span> Adobe</div>
              </div>
            </div>
          </div>
        </BentoCard>

        {/* Hobbies (Small - Col 3): Span 1 col, 2 rows */}
         <BentoCard className="col-span-1 row-span-2">
            <h3 className="bento-title">Meine Hobbys</h3>
            <div className="tech-grid hobbies-tech-grid" style={{ gridTemplateColumns: '1fr', gridTemplateRows: 'repeat(4, 1fr)', gap: '0.5rem', height: '100%', marginBottom: 0 }}>
               <div className="tech-item" style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '0.5rem 0 0.5rem 1rem', alignItems: 'center', overflow: 'visible' }}>
                 <span style={{ fontSize: '0.8rem' }}>Coding</span>
                 <span style={{ fontSize: '1.2rem', marginLeft: 'auto', transform: 'translateX(6rem)' }}>💻</span>
               </div>
               <div className="tech-item" style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '0.5rem 0 0.5rem 1rem', alignItems: 'center', overflow: 'visible' }}>
                 <span style={{ fontSize: '0.8rem' }}>Tätowieren</span>
                 <span style={{ fontSize: '1.2rem', marginLeft: 'auto', transform: 'translateX(6rem)' }}>✒️</span>
               </div>
               <div className="tech-item" style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '0.5rem 0 0.5rem 1rem', alignItems: 'center', overflow: 'visible' }}>
                 <span style={{ fontSize: '0.8rem' }}>Fotografie</span>
                 <span style={{ fontSize: '1.2rem', marginLeft: 'auto', transform: 'translateX(6rem)' }}>📸</span>
               </div>
               <div className="tech-item" style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '0.5rem 0 0.5rem 1rem', alignItems: 'center', overflow: 'visible' }}>
                 <span style={{ fontSize: '0.8rem' }}>Calisthenics</span>
                 <span style={{ fontSize: '1.2rem', marginLeft: 'auto', transform: 'translateX(6rem)' }}>💪</span>
               </div>
            </div>
         </BentoCard>

        {/* 3D Models Viewer (Medium - Col 4) */}
        <BentoCard style={{ padding: 0 }} className="col-span-1 row-span-2">
           <Model3DViewer 
             modelSettings={modelSettings}
             currentModelIndex={currentModelIndex}
             mousePosition={mousePosition}
           />
        </BentoCard>

      </div>
    </section>
  );
};

export default MagicBento;
