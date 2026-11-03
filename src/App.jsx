import { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import Hyperspeed, { hyperspeedPresets } from './components/Hyperspeed/Hyperspeed';
import Typewriter from './components/Typewriter/Typewriter';
import FlowingMenu from './components/FlowingMenu/FlowingMenu';
import MagicBento from './components/MagicBento/MagicBento';
import PhotoVideo from './components/PhotoVideo/PhotoVideo';
import Impressum from './components/Legal/Impressum';
import Datenschutz from './components/Legal/Datenschutz';
import InfiniteMenu from './components/InfinitMenu/src/InfiniteMenu';
import ProjectGrid from './components/ProjectGrid/ProjectGrid';
import ProjectDetail from './components/ProjectDetail/ProjectDetail';
import StaggeredMenu from './components/StaggeredMenu/StaggeredMenu';
import Footer from './components/Footer/Footer';
import Contact from './components/Contact/Contact';

import project1Thumb from './components/InfinitMenu/projects/1/thumbnail.png';
import project2Thumb from './components/InfinitMenu/projects/2/thumbnail.png';
import project3Thumb from './components/InfinitMenu/projects/3/thumbnail.png';
import project4Thumb from './components/InfinitMenu/projects/4/thumbnail.png';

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
  <circle cx="256" cy="256" r="200" fill="none" stroke="#000" stroke-width="5" stroke-dasharray="22,16" />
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
  const [showAbout, setShowAbout] = useState(false);
  const [showPhotoVideo, setShowPhotoVideo] = useState(false);
  const [showImpressum, setShowImpressum] = useState(false);
  const [showDatenschutz, setShowDatenschutz] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [viewMode, setViewMode] = useState('spin');
  const [menuLeaving, setMenuLeaving] = useState(false);
  const menuCtl = useRef(null);
  const morphBusy = useRef(false);
  const morphItem = useRef(null);
  const morphLayer = useRef(null);

  const endMorph = () => {
    morphLayer.current?.cancel?.();
    morphLayer.current?.el.remove();
    morphLayer.current = null;
    document.documentElement.removeAttribute('data-morph');
    morphBusy.current = false;
  };

  // One shared thumbnail layer flies between the menu disc and the detail hero
  const flyThumbnail = (image, discRect, heroRect, toHero, onDone) => {
    const root = document.documentElement;
    const natural = new Image();
    natural.src = image;
    const iw = natural.naturalWidth || 1;
    const ih = natural.naturalHeight || 1;
    // The disc stretches the image over a square; the hero shows it uncropped (contain)
    const stretchSize = (r) => `${r.width}px ${r.height}px`;
    const coverSize = (r) => {
      const k = Math.min(r.width / iw, r.height / ih);
      return `${iw * k}px ${ih * k}px`;
    };
    const frame = (r, size, radius) => ({
      left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
      backgroundSize: size, borderRadius: radius
    });
    const disc = (r) => frame(r, stretchSize(r), '50%');
    const hero = (r) => frame(r, coverSize(r), '0px');

    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'fixed', zIndex: 10050, pointerEvents: 'none', overflow: 'hidden',
      backgroundImage: `url(${image})`, backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center', willChange: 'left, top, width, height'
    });
    const first = toHero ? disc(discRect) : hero(heroRect);
    const last = toHero ? hero(heroRect) : disc(discRect);
    Object.assign(el.style, first);
    document.body.appendChild(el);
    morphLayer.current = { el };
    root.setAttribute('data-morph', toHero ? 'open' : 'close');

    const anim = el.animate([first, last], {
      duration: 800, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards'
    });
    morphLayer.current.cancel = () => anim.cancel();
    anim.onfinish = onDone;
    // the rest of the page fades in while the image is still landing
    if (toHero) setTimeout(() => {
      if (morphLayer.current?.el === el) root.setAttribute('data-morph', 'open-late');
    }, 450);
  };

  // Text FLIP: detail title/lead travel from the menu text position into place
  const flyText = (fromRects) => {
    [['.project-detail-title', fromRects.title], ['.project-detail-lead', fromRects.lead]].forEach(([sel, from]) => {
      const node = document.querySelector(sel);
      if (!node || !from) return;
      const to = node.getBoundingClientRect();
      if (!to.height) return;
      const s = Math.min(1, from.height / to.height) || 1;
      node.animate(
        [
          { transformOrigin: 'top left', opacity: 0, transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${s})` },
          { transformOrigin: 'top left', opacity: 1, transform: 'translate(0,0) scale(1)' }
        ],
        { duration: 800, easing: 'cubic-bezier(.65,0,.25,1)' }
      );
    });
  };

  const openProject = (item, discRect) => {
    if (morphBusy.current || item.title === 'Demnächst') return;
    morphBusy.current = true;
    morphItem.current = item;
    const rectOf = (sel) => document.querySelector(sel)?.getBoundingClientRect();
    const textFrom = { title: rectOf('.infinite-menu-container .project-title'), lead: rectOf('.infinite-menu-container .project-description') };
    setMenuLeaving(true);
    if (item.image) document.documentElement.setAttribute('data-morph', 'open');
    flushSync(() => setSelectedProject(item));
    const hero = document.querySelector('.project-hero-media');
    if (!item.image || !hero) {
      document.documentElement.setAttribute('data-morph', 'plain');
      setTimeout(() => { endMorph(); }, 500);
      return;
    }
    flyText(textFrom);
    flyThumbnail(item.image, discRect, hero.getBoundingClientRect(), true, endMorph);
  };

  const closeProject = () => {
    if (morphBusy.current || !selectedProject) return;
    morphBusy.current = true;
    const root = document.documentElement;
    const hero = document.querySelector('.project-hero-media');
    const box = hero?.getBoundingClientRect();
    const visible = box && box.bottom > 0 && box.top < window.innerHeight;
    const finish = () => {
      flushSync(() => setSelectedProject(null));
      menuCtl.current?.setDiscHidden(false);
      endMorph();
    };
    setMenuLeaving(false);
    if (!visible || !selectedProject.image || !menuCtl.current || morphItem.current !== selectedProject) {
      root.setAttribute('data-morph', 'fade');
      setTimeout(finish, 450);
      return;
    }
    menuCtl.current.setDiscHidden(true);
    flyThumbnail(selectedProject.image, menuCtl.current.getDiscRect(), box, false, finish);
  };
  
  const [hyperspeedOptions] = useState(hyperspeedPresets.one);
  const scrollContainerRef = useRef(null);

  const aboutFitRef = useRef(null);

  // Scales the about page to fit the viewport so it never needs a scrollbar
  useEffect(() => {
    const el = aboutFitRef.current;
    if (!showAbout || !el) return;
    const fit = () => {
      const scale = Math.min(1, (window.innerHeight - 40) / el.offsetHeight, window.innerWidth / el.offsetWidth);
      el.style.transform = `scale(${scale})`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [showAbout]);

  // Light mode is permanent; visitors have no choice
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);
  
  const scrollToSection = (sectionId, behavior = 'smooth') => {
    const container = scrollContainerRef.current;
    const section = document.getElementById(sectionId);
    if (!container || !section) return;

    const top = section.getBoundingClientRect().top
      - container.getBoundingClientRect().top
      + container.scrollTop;
    container.scrollTo({ top, behavior });
  };

  const socialItems = [
    { label: 'LinkedIn', link: '#' },
    { label: 'GitHub', link: '#' },
    { label: 'Instagram', link: '#' }
  ];

  const closeOverlays = () => {
    setShowDesigns(false);
    setShowPhotoVideo(false);
    setShowAbout(false);
    setShowImpressum(false);
    setShowDatenschutz(false);
    setSelectedProject(null);
    setMenuLeaving(false);
    endMorph();
  };

  const menuItems = [
    {
      label: 'Startseite',
      description: 'Zurück zum Anfang',
      onClick: () => {
        closeOverlays();
        scrollToSection('home');
      }
    },
    {
      label: 'Design & Code',
      description: 'Ausgewählte digitale Projekte',
      onClick: () => {
        closeOverlays();
        scrollToSection('overview', 'instant');
        setShowDesigns(true);
      }
    },
    {
      label: 'Foto & Video',
      description: 'Visuelle Geschichten und Produktionen',
      onClick: () => {
        closeOverlays();
        scrollToSection('overview', 'instant');
        setShowPhotoVideo(true);
      }
    },
    {
      label: 'Über mich',
      description: 'Einblicke in meinen Hintergrund',
      onClick: () => {
        closeOverlays();
        scrollToSection('overview', 'instant');
        setShowAbout(true);
      }
    }
  ];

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

  return (
    <>
      <StaggeredMenu
        isFixed
        position="right"
        items={menuItems}
        socialItems={socialItems}
        logoUrl=""
        colors={['#B497CF', '#5227FF']}
        accentColor="#8400ff"
        menuButtonColor="#000000"
        openMenuButtonColor="#000000"
      />
      <main ref={scrollContainerRef} className="scroll-container">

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
              textColor="#000000"
              bgColor="#ffffff"
              marqueeBgColor="#ffffff"
              marqueeTextColor="#000000"
              borderColor="#000000"
              items={[
                { 
                  link: '#design-code', 
                  text: 'Design & Code', 
                  image: project1Thumb, 
                  images: [project1Thumb, project2Thumb, project3Thumb, project4Thumb],
                  onClick: () => {
                    // Haupt-Layout sofort auf #overview positionieren (unsichtbar im Hintergrund)
                    scrollToSection('overview', 'instant');
                    setShowDesigns(true);
                  }
                },
                { 
                  link: '#foto-video', 
                  text: 'Foto & Video', 
                  image: photoVideoImg, 
                  images: [photoVideoImg, photoVideoImg2, photoVideoImg3, photoVideoImg4],
                  onClick: () => {
                    scrollToSection('overview', 'instant');
                    setShowPhotoVideo(true);
                  }
                },
                { 
                  link: '#about', 
                  text: 'Über Mich', 
                  image: profileImg, 
                  images: [profileImg, profileImg, profileImg, profileImg],
                  onClick: () => {
                    scrollToSection('overview', 'instant');
                    setShowAbout(true);
                  }
                }
              ]}
            />
          </div>
        </section>
        <section className="section" id="contact-page" style={{ position: 'relative' }}>
          <Contact />
          <Footer onImpressum={() => setShowImpressum(true)} onDatenschutz={() => setShowDatenschutz(true)} />
        </section>
      </main>
      
      {showImpressum && <Impressum onClose={() => setShowImpressum(false)} />}
      {showDatenschutz && <Datenschutz onClose={() => setShowDatenschutz(false)} />}

      {/* ── OVERLAYS (immer über dem Haupt-Layout, kein Unmount des Haupt-Layouts) ── */}

      {/* ProjectDetail – liegt über dem Design-Overlay */}
      {showDesigns && selectedProject && (
        <ProjectDetail
          project={selectedProject}
          onBack={closeProject}
          onSelectProject={setSelectedProject}
        />
      )}

      {/* Design & Code (bleibt unter dem Projekt gemountet, damit die Auswahl beim Zurückscrollen erhalten bleibt) */}
      {showDesigns && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'var(--primary-bg)', zIndex: 9999 }}>
          <button
            onClick={() => {
              setShowDesigns(false);
              setSelectedProject(null);
              setMenuLeaving(false);
            }}
            className="back-button-floating" aria-label="Zurück"
            style={{ position: 'absolute', opacity: menuLeaving ? 0 : 1, transition: 'opacity 0.4s ease' }}
          >
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span>
          </button>
          <div className="view-toggle" role="group" aria-label="Ansicht" style={{ opacity: menuLeaving ? 0 : 1, pointerEvents: menuLeaving ? 'none' : 'auto' }}>
            {['spin', 'grid'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={viewMode === mode ? 'active' : ''}
                onClick={() => {
                  if (mode === 'grid') menuCtl.current = null;
                  setViewMode(mode);
                }}
              >
                {mode}
              </button>
            ))}
          </div>
          {viewMode === 'spin' ? (
            <div style={{ height: '100vh', width: '100vw' }}>
              <InfiniteMenu
                items={designItems}
                leaving={menuLeaving}
                controlRef={menuCtl}
                onOpen={openProject}
              />
            </div>
          ) : (
            <ProjectGrid items={designItemsRaw} leaving={menuLeaving} onOpen={openProject} />
          )}
        </div>
      )}

      {/* Foto & Video */}
      {showPhotoVideo && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'var(--primary-bg)', zIndex: 9999, overflowY: 'auto', scrollSnapType: 'y mandatory', display: 'flex', flexDirection: 'column' }}>
          <button
            onClick={() => setShowPhotoVideo(false)}
            className="back-button-floating" aria-label="Zurück"
            style={{ position: 'fixed' }}
          >
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span>
          </button>
          <PhotoVideo />
        </div>
      )}

      {/* Über Mich */}
      {showAbout && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'var(--primary-bg)', zIndex: 9999, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button
            onClick={() => setShowAbout(false)}
            className="back-button-floating" aria-label="Zurück"
            style={{ position: 'fixed' }}
          >
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span>
          </button>
          <div ref={aboutFitRef} className="about-fit" style={{ width: '100%', maxWidth: '1440px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <h2 className="section-heading">Über Mich</h2>
            <MagicBento />
          </div>
        </div>
      )}
    </>
  )
}

export default App
