import { useState, useEffect, useRef } from 'react';
import LightRays from './components/LightRays/LightRays';
import Hyperspeed, { hyperspeedPresets } from './components/Hyperspeed/Hyperspeed';
import Typewriter from './components/Typewriter/Typewriter';
import FlowingMenu from './components/FlowingMenu/FlowingMenu';
import MagicBento from './components/MagicBento/MagicBento';
import PhotoVideo from './components/PhotoVideo/PhotoVideo';
import Stepper, { Step } from './components/Stepper/Stepper';
import BMWModel from './components/Model3D/BMWModel';
import BMWDebugPanel from './components/Model3D/BMWDebugPanel';
import Impressum from './components/Legal/Impressum';
import Datenschutz from './components/Legal/Datenschutz';
import AdminPanel from './components/Admin/AdminPanel';
import Project9 from './components/InfinitMenu/projects/4/Project9';
import InfiniteMenu from './components/InfinitMenu/src/InfiniteMenu';
import ProjectDetail from './components/ProjectDetail/ProjectDetail';
import DebugColors from './components/DebugColors/DebugColors';

import project1Thumb from './components/InfinitMenu/projects/1/thumbnail.png';
import project2Thumb from './components/InfinitMenu/projects/2/thumbnail.png';
import project3Thumb from './components/InfinitMenu/projects/3/thumbnail.png';
import project4Thumb from './components/InfinitMenu/projects/4/thumbnail.png';
import project5Thumb from './components/InfinitMenu/projects/5/thumbnail.png';
import project6Thumb from './components/InfinitMenu/projects/6/thumbnail.png';

// Fallback for missing thumbnails
const project7Thumb = project1Thumb;
const project8Thumb = project2Thumb;
const project9Thumb = project4Thumb; 

import comingSoonThumb from './assets/coming-soon.svg';
import profileImg from './components/photography/profilbild.jpg';
import photoVideoImg from './components/photography/IMG_9226.png';
import photoVideoImg2 from './components/photography/IMG_0789.png';
import photoVideoImg3 from './components/photography/IMG_1887.png';
import photoVideoImg4 from './components/photography/IMG_6562.png';

import './assets/fonts/fonts.css';
import './assets/glitch.css';
import './App.css'

const fontList = [
  "'Courier New', monospace", 
  "'Inter', sans-serif",
  "'Playfair Display', serif",
  "'Space Mono', monospace",
  "'Righteous', cursive",
  "'Permanent Marker', cursive",
  "'Abril Fatface', cursive",
  "'Anton', sans-serif", 
  "'Pacifico', cursive"
];

const greetings = [
  "Hallo",      // German
  "你好",        // Chinese
  "Hello",      // English
  "Ciao",       // Italian
  "こんにちは",  // Japanese
  "안녕하세요"   // Korean
];

const introductions = [
  "Ich bin Jonas",      // German
  "我是 Jonas",          // Chinese
  "I am Jonas",         // English
  "Sono Jonas",         // Italian
  "私は Jonas です",      // Japanese
  "저는 Jonas 입니다"     // Korean
];

import { projects } from './content/projects';

// SVG Data URI für den gestrichelten Kreis (gestrichelt, weiß, transparent)
const emptyImage = `data:image/svg+xml;base64,${btoa(`
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <circle cx="256" cy="256" r="200" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="4" stroke-dasharray="20,20" />
</svg>
`)}`;

const comingSoonItem = {
  image: emptyImage,
  link: '',
  title: 'Demnächst',
  description: 'Weitere Projekte sind auf dem Weg!'
};

const designItemsRaw = projects;

const designItems = [...designItemsRaw, ...Array(42 - designItemsRaw.length).fill(comingSoonItem)];

function App() {
  const [showDesigns, setShowDesigns] = useState(false);
  const [currentFontIndex, setCurrentFontIndex] = useState(0);
  const [currentGreetingIndex, setCurrentGreetingIndex] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [isWarping, setIsWarping] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [showAbout, setShowAbout] = useState(false);
  const [showPhotoVideo, setShowPhotoVideo] = useState(false);
  const [showImpressum, setShowImpressum] = useState(false);
  const [showDatenschutz, setShowDatenschutz] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  
  const [hyperspeedOptions, setHyperspeedOptions] = useState(hyperspeedPresets.one);
  const [bmwRotationX, setBmwRotationX] = useState(0);
  const [bmwRotationY, setBmwRotationY] = useState(1.47);
  const [bmwRotationZ, setBmwRotationZ] = useState(0);
  const [bmwTargetPos, setBmwTargetPos] = useState(undefined); // undefined means use debug/default position
  const [bmwTargetScale, setBmwTargetScale] = useState(undefined);
  const [bmwMovementSpeed, setBmwMovementSpeed] = useState(4);
  const [hideContent, setHideContent] = useState(false);
  const [isPageTransitioning, setIsPageTransitioning] = useState(false);
  const scrollContainerRef = useRef(null);
  
  // Light Rays State
  const [showLightRays, setShowLightRays] = useState(false);
  const [modelBrightMode, setModelBrightMode] = useState(false);
  
  // 3D Model Animation State
  const [carAnimationActive, setCarAnimationActive] = useState(false);
  const workSectionRef = useRef(null);
  const collaborateSectionRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  
  // LightRays Toggle with 'X' key - DISABLED (Now hover-based)
  /*
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'x' || e.key === 'X') {
        setShowLightRays(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);
  */
  
  // Intersection Observer for work section to trigger car animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCarAnimationActive(true);
        } else {
          setCarAnimationActive(false);
        }
      },
      { threshold: 0.2 }
    );
    
    if (workSectionRef.current) {
      observer.observe(workSectionRef.current);
    }
    
    return () => {
      if (workSectionRef.current) {
        observer.unobserve(workSectionRef.current);
      }
    };
  }, []);

  // Intersection Observer for collaborate section to trigger light rays
  useEffect(() => {
    let lightRaysTimeoutId = null;
    let modelBrightTimeoutId = null;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Deaktiviere erst
          setShowLightRays(false);
          setModelBrightMode(false);
          
          // Light Rays nach 1 Sekunde aktivieren (3s fade in → fertig bei 4s)
          lightRaysTimeoutId = setTimeout(() => {
            setShowLightRays(true);
          }, 1000);
          
          // Modell Helligkeit nach 3.5 Sekunden aktivieren (kurz vor Ende)
          modelBrightTimeoutId = setTimeout(() => {
            setModelBrightMode(true);
          }, 3500);
        } else {
          // Sofort deaktivieren wenn Section verlassen wird
          if (lightRaysTimeoutId) {
            clearTimeout(lightRaysTimeoutId);
          }
          if (modelBrightTimeoutId) {
            clearTimeout(modelBrightTimeoutId);
          }
          setShowLightRays(false);
          setModelBrightMode(false);
        }
      },
      { threshold: 0.3 }
    );
    
    if (collaborateSectionRef.current) {
      observer.observe(collaborateSectionRef.current);
    }
    
    return () => {
      if (lightRaysTimeoutId) {
        clearTimeout(lightRaysTimeoutId);
      }
      if (modelBrightTimeoutId) {
        clearTimeout(modelBrightTimeoutId);
      }
      if (collaborateSectionRef.current) {
        observer.unobserve(collaborateSectionRef.current);
      }
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setIsGlitching(true);
      setTimeout(() => {
        setCurrentFontIndex((prev) => (prev + 1) % fontList.length);
        setCurrentGreetingIndex((prev) => (prev + 1) % greetings.length);
      }, 150); // Change font & text exactly in the middle of the glitch
      setTimeout(() => {
        setIsGlitching(false);
      }, 300); // Stop glitch after 300ms
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  if (showDesigns) {
    if (selectedProject) {
      return (
        <ProjectDetail 
          project={selectedProject} 
          onBack={() => setSelectedProject(null)} 
        />
      );
    }
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'var(--primary-bg)', zIndex: 9999 }}>
        <button 
          onClick={() => {
            setShowDesigns(false);
            setSelectedProject(null);
            requestAnimationFrame(() => {
              const overviewSection = document.getElementById('overview');
              if (overviewSection) {
                const offsetTop = overviewSection.offsetTop;
                window.scrollTo({ top: offsetTop, behavior: 'auto' });
              }
            });
          }}
          className="back-button-floating"
          style={{ position: 'absolute' }} // Keep absolute for designs view
        >
          <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span> Zurück
        </button>
        <div style={{ height: '100vh', width: '100vw' }}>
          <InfiniteMenu 
            items={designItems} 
            onItemClick={(item) => {
              if (item.title === 'Demnächst') return;
              setSelectedProject(item);
            }}
          />
        </div>
      </div>
    );
  }

  if (showPhotoVideo) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'var(--primary-bg)', zIndex: 9999, overflowY: 'auto' }}>
        <button 
          onClick={() => {
            setShowPhotoVideo(false);
            requestAnimationFrame(() => {
              const overviewSection = document.getElementById('overview');
              if (overviewSection) {
                const offsetTop = overviewSection.offsetTop;
                window.scrollTo({ top: offsetTop, behavior: 'auto' });
              }
            });
          }}
          className="back-button-floating"
          style={{ position: 'fixed' }} // Fix for scrollable content
        >
          <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span> Zurück
        </button>
        <PhotoVideo />
      </div>
    );
  }

  if (showAbout) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'var(--primary-bg)', zIndex: 9999, overflowY: 'auto' }}>
        <button 
          onClick={() => {
            setShowAbout(false);
            requestAnimationFrame(() => {
              const overviewSection = document.getElementById('overview');
              if (overviewSection) {
                const offsetTop = overviewSection.offsetTop;
                window.scrollTo({ top: offsetTop, behavior: 'auto' });
              }
            });
          }}
          className="back-button-floating"
          style={{ position: 'fixed' }} // Fix for scrollable content
        >
          <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span> Zurück
        </button>
        <div style={{ width: '100%', maxWidth: '1440px', margin: '0 auto', padding: '100px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
          <h2 className="section-heading">Über Mich</h2>
          <MagicBento />
        </div>
      </div>
    );
  }

  return (
    <>
      <main ref={scrollContainerRef} className="scroll-container">
        {/* Full-screen Transition Overlay (Black) */}
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'var(--primary-bg)',
          zIndex: 10000,
          opacity: isPageTransitioning ? 1 : 0,
          pointerEvents: 'none',
          transition: 'opacity 0.8s ease-in-out'
        }} />

        <section 
          className={`section ${isWarping ? 'is-warping' : ''}`}
          id="home"
          onMouseDown={() => setIsWarping(true)}
          onMouseUp={() => setIsWarping(false)}
          onMouseLeave={() => setIsWarping(false)}
        >
          <div className="section-background">
            <Hyperspeed effectOptions={hyperspeedOptions} />
          </div>

          <DebugColors options={hyperspeedOptions} setOptions={setHyperspeedOptions} />

          {/* Warp Text Overlay */}
          <div className="warp-text-overlay"
             style={{ 
              position: 'absolute', 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)', 
              opacity: isWarping ? 1 : 0, 
              transition: 'opacity 0.3s ease',
              pointerEvents: 'none',
              zIndex: 10,
              textAlign: 'center',
              width: '100%'
            }}
          >
            {isWarping && (
              <h2>
                 <Typewriter text="Let's build something amazing together" delay={30} />
              </h2>
            )}
          </div>
          
          <header className="home-header" style={{ opacity: isWarping ? 0 : 1, transition: 'opacity 0.3s ease' }}>
            <div className="header-left">© Jonas Portfolio</div>
            <div className="header-right">
              <button className="lang-btn">DE</button>
              <button className="theme-btn" onClick={toggleTheme}>
                {theme === 'dark' ? '☾' : '☀'}
              </button>
            </div>
          </header>

          <div className="content-box" style={{ opacity: isWarping ? 0 : 1, transition: 'opacity 0.3s ease' }}>
            <div className="text-container">
              <h1 
                className={`title-hallo ${isGlitching ? 'glitch-active' : ''}`}
                style={{ fontFamily: fontList[currentFontIndex] }} // Removed transition for instant switch during glitch
              >
                {greetings[currentGreetingIndex]}
              </h1>
              <h2 
                className={`title-sub`}
                style={{ fontFamily: fontList[currentFontIndex] }}
              >
                <Typewriter text={introductions[currentGreetingIndex]} delay={70} />
              </h2>
              <p className="description-text">
                <Typewriter 
                  text="ein Interaction-Design Student mit einer Leidenschaft für intuitive und fesselnde digitale Erlebnisse." 
                  delay={30} 
                  startDelay={3000}
                />
              </p>
            </div>
            
            <div className="warp-trigger">
              <div className="mouse-icon"></div>
              <span>HALTEN FÜR WARP</span>
            </div>
          </div>

          <footer className="home-footer" style={{ opacity: isWarping ? 0 : 1, transition: 'opacity 0.3s ease' }}>
            <div className="footer-left">
              <span onClick={() => setShowImpressum(true)} style={{ cursor: 'pointer' }}>Impressum</span>
              <span onClick={() => setShowDatenschutz(true)} style={{ cursor: 'pointer' }}>Datenschutzerklärung</span>
              <span onClick={() => setShowAdmin(true)} style={{ cursor: 'pointer', opacity: 0.1, marginLeft: '10px' }}>Admin</span>
            </div>
            <div className="footer-center">
              <div className="scroll-indicator">↓</div>
            </div>
            <div className="footer-right">
              <a href="#">LinkedIn</a>
              <a href="#">GitHub</a>
              <a href="#">Instagram</a>
            </div>
          </footer>
        </section>
        <section className="section" id="overview">
          <div style={{ height: '60vh', width: '100%', position: 'relative' }}>
            <FlowingMenu
              textColor={theme === 'dark' ? '#ffffff' : '#000000'}
              bgColor={theme === 'dark' ? 'var(--primary-bg)' : '#ffffff'}
              marqueeBgColor={theme === 'dark' ? 'var(--primary-bg)' : '#ffffff'}
              marqueeTextColor={theme === 'dark' ? '#ffffff' : '#000000'}
              borderColor={theme === 'dark' ? '#ffffff' : '#000000'}
              items={[
                { 
                  link: '#design-code', 
                  text: 'Design & Code', 
                  image: project1Thumb, 
                  images: [project1Thumb, project2Thumb, project3Thumb, project4Thumb],
                  onClick: () => setShowDesigns(true) 
                },
                { 
                  link: '#foto-video', 
                  text: 'Foto & Video', 
                  image: photoVideoImg, 
                  images: [photoVideoImg, photoVideoImg2, photoVideoImg3, photoVideoImg4],
                  onClick: () => setShowPhotoVideo(true) 
                },
                { 
                  link: '#about', 
                  text: 'Über Mich', 
                  image: profileImg, 
                  images: [profileImg, profileImg, profileImg, profileImg], // Using same image for now as requested "4 different" might not be possible for profile, but structure is there. user can change later.
                  onClick: () => setShowAbout(true)
                }
              ]}
            />
          </div>
        </section>

        <section ref={workSectionRef} className="section" id="work">
            {/* 3D BMW Model - Background */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
              <BMWModel 
                height="100%" 
                targetRotationX={bmwRotationX}
                targetRotationY={bmwRotationY}
                targetRotationZ={bmwRotationZ}
                targetPosition={bmwTargetPos}
                targetScale={bmwTargetScale}
                movementSpeed={bmwMovementSpeed}
                enableCustomColor={!modelBrightMode}
                // animateZ={carAnimationActive}
              />
            </div>
          
            {/* Light Rays Effect - Only in Work Section, controlled by 'X' key */}
            {showLightRays && (
              <div className="light-rays-container">
                <LightRays
                  raysColor="#ffffff"
                  raysSpeed={0}
                  raysOrigin="top-center"
                  lightSpread={0.8}
                  rayLength={1.5}
                  pulsating={false}
                  fadeDistance={1.0}
                  saturation={1.0}
                  followMouse={false}
                  mouseInfluence={0}
                  noiseAmount={0}
                  distortion={0}
                />
              </div>
            )}
            

          <div className="content-box" style={{ 
            position: 'relative', 
            background: 'transparent', 
            backdropFilter: 'none', 
            padding: 0, 
            width: '100%', 
            maxWidth: 'none', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            zIndex: 1,
            opacity: hideContent ? 0 : 1,
            transition: 'opacity 0.3s ease-out',
            pointerEvents: 'none'
          }}>
            

            <div ref={collaborateSectionRef} className="collaborate-header" style={{ pointerEvents: hideContent ? 'none' : 'auto' }}>
              <h2 className="section-heading">Lass uns zusammenarbeiten</h2>
              <p className="section-text">
                Du suchst jemanden, der Design-Thinking mit technischer Umsetzung verbindet? Ich blühe in kollaborativen Umgebungen auf und liebe es, komplexe Herausforderungen in elegante Lösungen zu verwandeln. Wenn du denkst, dass ich gut in dein Team passe, lass uns connecten.
              </p>
            </div>

            <div className="stepper-wrapper" style={{ pointerEvents: hideContent ? 'none' : 'auto' }}>
            <Stepper
              initialStep={1}
              onStepChange={(step) => {
                // Determine if we are moving forward or backward
                if (step === 4) {
                   // 1.76 + 2*PI (6.28) = ~8.04 ensures LEFT rotation from 5.47
                   setBmwRotationY(8.04); 
                   setBmwTargetPos([0, null, 0]); // Use null for Y to keep responsive height
                   setBmwTargetScale(undefined);
                } else if (step === 3) {
                   setBmwMovementSpeed(4);
                   setBmwRotationY(5.47);
                   setBmwTargetPos(undefined); // Reset Pos
                   setBmwTargetScale(undefined);
                } else if (step === 2) {
                   setBmwMovementSpeed(4);
                   setBmwRotationY(3.47);
                   setBmwTargetPos(undefined); // Reset Pos
                   setBmwTargetScale(undefined);
                } else if (step === 1) {
                   setBmwMovementSpeed(4);
                   setBmwRotationY(1.47);
                   setBmwTargetPos(undefined); // Reset Pos
                   setBmwTargetScale(undefined);
                }
              }}
              onFinalStepCompleted={() => {
                // Move straight out of frame (to the right) instead of towards camera
                setBmwMovementSpeed(2.0);
                setBmwTargetPos([20, null, 0]); // Move far to the right, keep Z at 0
                setBmwTargetScale(undefined); // Let natural perspective handle size
                setHideContent(true); // Fade out content
                
                // Start screen transition to black (fade out view) significantly sooner
                setTimeout(() => {
                   setIsPageTransitioning(true);
                }, 800);

                // Jump to landing page after animation (approx 1.5 seconds)
                setTimeout(() => {
                   if (scrollContainerRef.current) {
                      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' });
                   } else {
                      window.scrollTo({ top: 0, behavior: 'instant' });
                   }
                   
                   // Reset state after jump, then fade back in
                   setTimeout(() => {
                      setHideContent(false);
                      setBmwTargetPos(undefined);
                      setBmwRotationY(1.47);
                      setBmwMovementSpeed(4); // Reset speed
                      setIsPageTransitioning(false); // Fade in view
                   }, 300);
                }, 1600);

                console.log("All steps completed!");
              }}
              backButtonText="Zurück"
              nextButtonText="Weiter"
              stepCircleContainerClassName="custom-stepper-container"
              stepContainerClassName="custom-step-indicator"
              contentClassName="custom-step-content"
              footerClassName="custom-step-footer"
            >
              <Step>
                <div className="step-inner-content">
                  <h3 className="stepper-heading">Kontaktieren Sie mich</h3>
                  <p className="stepper-text">Lassen Sie uns zusammenarbeiten!</p>
                </div>
              </Step>
              <Step>
                <div className="step-inner-content">
                  <h3 className="stepper-heading">Ihr Name</h3>
                  <input 
                    type="text" 
                    placeholder="Wie heißen Sie?" 
                    className="stepper-input" 
                  />
                </div>
              </Step>
              <Step>
                <div className="step-inner-content">
                  <h3 className="stepper-heading">Email</h3>
                  <input 
                    type="email" 
                    placeholder="Ihre Email-Adresse" 
                    className="stepper-input" 
                  />
                </div>
              </Step>
              <Step>
                <div className="step-inner-content">
                  <h3 className="stepper-heading">Nachricht</h3>
                  <textarea 
                    placeholder="Wie kann ich Ihnen helfen?" 
                    rows={4}
                    className="stepper-input" 
                  />
                </div>
              </Step>
            </Stepper>
            </div>

          </div>

          {/* BMW Debug Panel - Outside content-box for pointer events */}
          <BMWDebugPanel 
            rotation={{ x: bmwRotationX, y: bmwRotationY, z: bmwRotationZ }}
            onRotationChange={(newRotation) => {
              setBmwRotationX(newRotation.x);
              setBmwRotationY(newRotation.y);
              setBmwRotationZ(newRotation.z);
            }}
          />

        </section>
      </main>
      
      {showImpressum && <Impressum onClose={() => setShowImpressum(false)} />}
      {showDatenschutz && <Datenschutz onClose={() => setShowDatenschutz(false)} />}
      {showAdmin && <AdminPanel projects={projects} onClose={() => setShowAdmin(false)} />}
    </>
  )
}

export default App
