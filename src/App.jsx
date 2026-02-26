import { useState, useEffect } from 'react';
import Hyperspeed, { hyperspeedPresets } from './components/Hyperspeed/Hyperspeed';
import Typewriter from './components/Typewriter/Typewriter';
import FlowingMenu from './components/FlowingMenu/FlowingMenu';
import MagicBento from './components/MagicBento/MagicBento';
import PhotoVideo from './components/PhotoVideo/PhotoVideo';
import Stepper, { Step } from './components/Stepper/Stepper';
import BMWModel from './components/Model3D/BMWModel';
import Impressum from './components/Legal/Impressum';
import Datenschutz from './components/Legal/Datenschutz';
import Project9 from './components/InfinitMenu/projects/4/Project9';
import InfiniteMenu from './components/InfinitMenu/src/InfiniteMenu';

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

const designItemsRaw = [
  {
    image: project1Thumb,
    link: 'https://google.com/',
    title: 'Project Alpha',
    description: 'A revolutionary web application for managing tasks. This project focuses on minimalism and efficiency.',
    tags: ['Productivity', 'Minimalism', 'Web App']
  },
  {
    image: project2Thumb,
    // id: 'germany-algo', // Moved to Project 9
    link: 'https://google.com/',
    title: 'Project Beta',
    description: 'A sleek portfolio design for a modern artist. Emphasizing typography and whitespace.',
    tags: ['Portfolio', 'Art', 'Typography']
  },
  {
    image: project3Thumb,
    link: 'https://google.com/',
    title: 'Project Gamma',
    description: 'An interactive data visualization dashboard. Making complex data accessible and beautiful.',
    tags: ['Data Viz', 'Dashboard', 'Interactive']
  },
  {
    image: project4Thumb,
    id: 'germany-algo',
    component: Project9,
    link: '#',
    title: 'Germany Algorithm',
    description: 'Interactive visualization of Germany using Poisson Disc Sampling and D3.',
    tags: ['D3.js', 'Three.js', 'Visualization']
  },
  {
    image: project5Thumb,
    link: 'https://google.com/',
    title: 'Project Epsilon',
    description: 'A sleek portfolio design for a modern artist. Emphasizing typography and whitespace.',
    tags: ['Artist', 'Design', 'Whitespace']
  },
  {
    image: project6Thumb,
    link: 'https://google.com/',
    title: 'Project Zeta',
    description: 'An innovative mobile application for fitness tracking. Integrating social features and gamification.',
    tags: ['Mobile', 'Fitness', 'Social']
  },
];

const designItems = [...designItemsRaw, ...Array(36).fill(comingSoonItem)];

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
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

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
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#000', zIndex: 9999 }}>
        <button 
          onClick={() => {
            setShowDesigns(false);
            setSelectedProject(null);
          }}
          style={{ 
            position: 'absolute', 
            top: '40px', 
            left: '40px', 
            zIndex: 100, 
            padding: '12px 30px', 
            fontFamily: 'monospace',
            fontSize: '1.1rem', 
            cursor: 'pointer', 
            background: 'rgba(30, 30, 30, 0.6)', 
            color: 'white', 
            border: '1px solid rgba(255, 255, 255, 0.3)', 
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseEnter={(e) => {
             e.currentTarget.style.background = 'rgba(50, 50, 50, 0.8)';
             e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.6)';
             e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
             e.currentTarget.style.background = 'rgba(30, 30, 30, 0.6)';
             e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
             e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span> Zurück
        </button>
        <div style={{ height: '100vh', width: '100vw' }}>
          <InfiniteMenu items={designItems} />
        </div>
      </div>
    );
  }

  if (showPhotoVideo) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#000', zIndex: 9999, overflowY: 'auto' }}>
        <button 
          onClick={() => setShowPhotoVideo(false)}
          style={{ 
            position: 'fixed', 
            top: '40px', 
            left: '40px', 
            zIndex: 100, 
            padding: '12px 30px', 
            fontFamily: 'monospace',
            fontSize: '1.1rem', 
            cursor: 'pointer', 
            background: 'rgba(30, 30, 30, 0.6)', 
            color: 'white', 
            border: '1px solid rgba(255, 255, 255, 0.3)', 
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseEnter={(e) => {
             e.currentTarget.style.background = 'rgba(50, 50, 50, 0.8)';
             e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.6)';
             e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
             e.currentTarget.style.background = 'rgba(30, 30, 30, 0.6)';
             e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
             e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span> Zurück
        </button>
        <PhotoVideo />
      </div>
    );
  }

  if (showAbout) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#000', zIndex: 9999, overflowY: 'auto' }}>
        <button 
          onClick={() => setShowAbout(false)}
          style={{ 
            position: 'fixed', 
            top: '40px', 
            left: '40px', 
            zIndex: 100, 
            padding: '12px 30px', 
            fontFamily: 'monospace',
            fontSize: '1.1rem', 
            cursor: 'pointer', 
            background: 'rgba(30, 30, 30, 0.6)', 
            color: 'white', 
            border: '1px solid rgba(255, 255, 255, 0.3)', 
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseEnter={(e) => {
             e.currentTarget.style.background = 'rgba(50, 50, 50, 0.8)';
             e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.6)';
             e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
             e.currentTarget.style.background = 'rgba(30, 30, 30, 0.6)';
             e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
             e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span> Zurück
        </button>
        <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '100px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
          <h2 style={{ fontSize: '3rem', fontFamily: 'monospace', textAlign: 'center', marginBottom: '1rem', color: '#fff' }}>Über Mich</h2>
          <MagicBento />
        </div>
      </div>
    );
  }

  return (
    <>
      <main className="scroll-container">
        <section 
          className={`section ${isWarping ? 'is-warping' : ''}`}
          id="home"
          onMouseDown={() => setIsWarping(true)}
          onMouseUp={() => setIsWarping(false)}
          onMouseLeave={() => setIsWarping(false)}
        >
          <div className="section-background">
            <Hyperspeed effectOptions={hyperspeedPresets.one} />
          </div>

          {/* Warp Text Overlay */}
          <div 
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
              <h2 style={{ fontSize: '3rem', fontFamily: 'monospace', color: 'white', textShadow: '0 0 10px rgba(255,255,255,0.8)' }}>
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
                <Typewriter text={greetings[currentGreetingIndex]} delay={currentGreetingIndex === 0 ? 200 : 0} />
              </h1>
              <h2 className="title-sub">
                <Typewriter text="Ich bin Jonas" delay={100} startDelay={1500} />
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
              bgColor="#000000"
              marqueeBgColor="#000000"
              marqueeTextColor="#ffffff"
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

        <section className="section" id="work">
          <div className="content-box" style={{ position: 'relative', background: 'transparent', backdropFilter: 'none', padding: 0, width: '100%', maxWidth: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            
            <div style={{ maxWidth: '800px', textAlign: 'center', marginBottom: '3rem', padding: '0 2rem', marginTop: '40vh' }}>
              <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontFamily: 'monospace' }}>Lass uns zusammenarbeiten</h2>
              <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#ccc', fontFamily: 'monospace' }}>
                Du suchst jemanden, der Design-Thinking mit technischer Umsetzung verbindet? Ich blühe in kollaborativen Umgebungen auf und liebe es, komplexe Herausforderungen in elegante Lösungen zu verwandeln. Wenn du denkst, dass ich gut in dein Team passe, lass uns connecten.
              </p>
            </div>

            {/* 3D BMW Model - Background */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, pointerEvents: 'none' }}>
              <BMWModel height="100%" />
            </div>

            <div style={{ background: '#0a0a0a', padding: '2rem', borderRadius: '2rem', border: '1px solid #1f1f1f', width: '100%', maxWidth: '800px', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }}>
            <Stepper
              initialStep={1}
              onStepChange={(step) => {
                console.log(step);
              }}
              onFinalStepCompleted={() => console.log("All steps completed!")}
              backButtonText="Zurück"
              nextButtonText="Weiter"
              stepCircleContainerClassName="custom-stepper-container"
              stepContainerClassName="custom-step-indicator"
              contentClassName="custom-step-content"
              footerClassName="custom-step-footer"
            >
              <Step>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                  <h3 style={{ fontSize: '1.5rem', fontFamily: 'monospace', marginBottom: '1rem' }}>Kontaktieren Sie mich</h3>
                  <p style={{ color: '#aaa', fontFamily: 'monospace', marginBottom: '2rem' }}>Lassen Sie uns zusammenarbeiten!</p>
                </div>
              </Step>
              <Step>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                  <h3 style={{ fontSize: '1.5rem', fontFamily: 'monospace', marginBottom: '1rem' }}>Ihr Name</h3>
                  <input 
                    type="text" 
                    placeholder="Wie heißen Sie?" 
                    style={{ 
                      width: '100%', 
                      padding: '1rem', 
                      background: 'transparent', 
                      border: '1px solid #333', 
                      borderRadius: '8px', 
                      color: 'white',
                      fontSize: '1rem',
                      fontFamily: 'monospace'
                    }} 
                  />
                </div>
              </Step>
              <Step>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                  <h3 style={{ fontSize: '1.5rem', fontFamily: 'monospace', marginBottom: '1rem' }}>Email</h3>
                  <input 
                    type="email" 
                    placeholder="Ihre Email-Adresse" 
                    style={{ 
                      width: '100%', 
                      padding: '1rem', 
                      background: 'transparent', 
                      border: '1px solid #333', 
                      borderRadius: '8px', 
                      color: 'white',
                      fontSize: '1rem',
                      fontFamily: 'monospace'
                    }} 
                  />
                </div>
              </Step>
              <Step>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                  <h3 style={{ fontSize: '1.5rem', fontFamily: 'monospace', marginBottom: '1rem' }}>Nachricht</h3>
                  <textarea 
                    placeholder="Wie kann ich Ihnen helfen?" 
                    rows={4}
                    style={{ 
                      width: '100%', 
                      padding: '1rem', 
                      background: 'transparent', 
                      border: '1px solid #333', 
                      borderRadius: '8px', 
                      color: 'white',
                      fontSize: '1rem',
                      fontFamily: 'monospace',
                      resize: 'none'
                    }} 
                  />
                </div>
              </Step>
            </Stepper>
            </div>
          </div>
        </section>
      </main>
      
      {showImpressum && <Impressum onClose={() => setShowImpressum(false)} />}
      {showDatenschutz && <Datenschutz onClose={() => setShowDatenschutz(false)} />}
    </>
  )
}

export default App
