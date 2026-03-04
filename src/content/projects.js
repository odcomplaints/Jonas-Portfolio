// Import project thumbnails
import project1Thumb from '../components/InfinitMenu/projects/1/thumbnail.png';
import project2Thumb from '../components/InfinitMenu/projects/2/thumbnail.png';
import project3Thumb from '../components/InfinitMenu/projects/3/thumbnail.png';
import project4Thumb from '../components/InfinitMenu/projects/4/thumbnail.png';
import project5Thumb from '../components/InfinitMenu/projects/5/thumbnail.png';
import project6Thumb from '../components/InfinitMenu/projects/6/thumbnail.png';
import project7Thumb from '../components/InfinitMenu/projects/7/thumbnail.png';

// Import components if needed
import Project9 from '../components/InfinitMenu/projects/4/Project9';
import Project7 from '../components/InfinitMenu/projects/7/Project7';

export const projects = [
  {
    image: project1Thumb,
    // link: 'https://google.com/', 
    title: 'Project Alpha: Watchfaces',
    description: 'A revolutionary web application for managing tasks. This project focuses on minimalism and efficiency.',
    tags: ['Productivity', 'Minimalism', 'Web App'],
    details: `This project started as an experiment in minimalistic UI design, aimed at reducing cognitive load for users who manage complex daily schedules.
    
    The core challenge was to balance functionality with simplicity. We used a component-based architecture to ensure that every element on the screen serves a distinct purpose. The color palette was carefully chosen to reduce eye strain during prolonged use, utilizing a dark mode by default with high-contrast accents for critical actions.
    
    technical Implementation:
    - Frontend: React with tailored hooks for state management.
    - Backend: Node.js serving a RESTful API.
    - Database: MongoDB for flexible schema design.
    
    During the development phase, we conducted several rounds of user testing. The feedback was instrumental in refining the navigation flow. Users reported a 30% increase in task completion speed compared to their previous tools.
    
    One of the key features is the "Focus Mode", which hides all non-essential interface elements, allowing the user to concentrate on a single task. This was implemented using CSS transitions and React Context to manage the global state of the application seamlessly.
    
    Future Roadmap:
    We plan to integrate AI-driven task suggestions and a collaborative mode for teams. The foundational code is already modular enough to support these extensions without a major refactor.`
  },
  {
    image: project2Thumb,
    title: 'Project Beta: Artist Portfolio',
    description: 'A sleek portfolio design for a modern artist. Emphasizing typography and whitespace.',
    tags: ['Portfolio', 'Art', 'Typography'],
    details: `Project Beta is a digital exhibition space designed to let the artwork speak for itself. The design philosophy revolves around "invisible UI" – where the interface elements recede into the background, allowing the content to take center stage.
    
    Typography plays a crucial role here. We selected a pairing of a classic serif font for headings to evoke a sense of gallery tradition, contrasting with a clean sans-serif for body text to maintain modern readability.
    
    Key Features:
    1. Dynamic Grid Layout: The gallery adapts to different aspect ratios of the artwork, ensuring that portrait and landscape pieces are displayed harmoniously.
    2. Lazy Loading: High-resolution images are loaded progressively to ensure fast initial page loads, crucial for retaining visitors on mobile networks.
    3. Custom CMS: The artist can easily upload new works and categorize them without touching a line of code.
    
    The technical stack includes Next.js for server-side rendering, ensuring SEO optimization so the artist's work can be easily found. Animation libraries like Framer Motion were used to add subtle interactions – images gently fade in, and text slides up, providing a premium feel without being distracting.
    
    We also implemented a "Darkroom" mode, which inverts the color scheme to allow viewers to experience the art in a different context, mimicking the feel of a physical darkroom or a cinematic experience.`
  },
  {
    image: project3Thumb,
    title: 'Project Gamma: Neuseeland Handelsströme',
    description: 'An interactive data visualization dashboard. Making complex data accessible and beautiful.',
    tags: ['Data Viz', 'Dashboard', 'Interactive'],
    details: `Project Gamma transforms raw logistical data into an immersive visual story about New Zealand's trade routes. The goal was to make dry statistical data engaging for a general audience.
    
    Using WebGL and D3.js, we created a 3D globe where trade routes are visualized as flowing arcs. The thickness and color of the arcs represent trade volume and commodity type, respectively. This allows users to intuitively grasp the magnitude and direction of economic flows.
    
    Challenges:
    - Performance: Rendering thousands of data points in real-time required heavy optimization. We used instanced mesh rendering in Three.js to keep the frame rate at a smooth 60fps on average devices.
    - Data Cleaning: The raw dataset contained inconsistencies which had to be normalized before visualization. A custom Python script was written to preprocess the data.
    
    Interactive Elements:
    Filters allow users to isolate specific industries (e.g., Dairy, Timber, Technology). When a specific port is clicked, the camera smoothly zooms in, and a detailed breakdown of imports and exports for that location is displayed in a sidebar overlays.
    
    The backend is built on Python (Flask), serving aggregated JSON data to the frontend. This separation of concerns allows the dataset to be updated independently of the visualization logic.`
  },
  {
    image: project4Thumb,
    component: Project9,
    title: 'Germany Algo Visualization',
    description: 'Interactive visualization of Germany using Poisson Disc Sampling and D3.',
    tags: ['D3.js', 'Three.js', 'Visualization'],
    details: `This project is a deep dive into algorithmic map generation and visualization. The core visual is generated using Poisson Disc Sampling, an algorithm that distributes points tightly but randomly, creating a pleasing organic distribution often used in computer graphics for object placement.
    
    In this context, we used it to represent population density and key nodes across the map of Germany. The visualization is not just a static map but a living, breathing entity.
    
    Technical Highlights:
    - Poisson Disc Sampling: Implemented from scratch in JavaScript to have full control over the minimum distance parameters, allowing for variable density based on regional data.
    - D3.js Integration: Used for the underlying geographic projections (Mercator) and to calculate the SVG paths for the administrative boundaries.
    - Animation Loop: A custom animation loop handles the "growth" of the points, making the map appear to be drawn in real-time.
    
    The visualization also supports different viewing modes:
    1. Density Mode: Points are colored based on local population density representing urban vs. rural areas.
    2. Network Mode: A Delaunay triangulation is performed on the points to simulate a connectivity graph, representing infrastructure or digital connections.
    
    This project demonstrates the power of combining mathematical algorithms with creative coding to verify geographical data in a novel way.`
  },
  {
    image: project5Thumb,
    title: 'Project Epsilon: Opioid Epidemic',
    description: 'An interactive data visualization dashboard regarding the Opioid crisis. Analysis and Storytelling.',
    tags: ['Social Impact', 'Data Journalism', 'Storytelling'],
    details: `Project Epsilon serves as a digital piece of investigative journalism. It tracks the timeline and spread of the opioid epidemic, providing a sobering look at the statistics through interactive charts and heatmaps.
    
    The narrative structure is "Scrollytelling" – as the user scrolls down, the background visualization updates to reflect the time period being discussed in the text. This keeps the reader engaged and ensures that the data is always contextualized.
    
    Data Sources:
    We aggregated data from the CDC, WHO, and various state health departments. The data was unified into a consistent time-series format used to drive the visualizations.
    
    Visual Design:
    - Color Psychology: We used a muted, serious color palette. Highlights are used sparingly to draw attention to critical turning points in the crisis.
    - Map Visualizations: Choropleth maps show the infection rate by county, allowing users to zoom into their local areas (Data permitting).
    
    Tech Stack:
    - Svelte: Chosen for its performance and ease of creating reactive visualizations.
    - LayerCake: A Svelte graphics library that simplified the creation of responsive charts.
    - Mapbox GL JS: For the detailed geographic maps.
    
    The project aims to raise awareness and provide a resource for researchers and policymakers to visualize the impact of interventions over time.`
  },
  {
    image: project6Thumb,
    title: 'Project Zeta: Private Messenger',
    description: 'An innovative mobile application for secure communication. End-to-end encryption and zero-knowledge architecture.',
    tags: ['Mobile', 'Security', 'Socket.io'],
    details: `In an age of surveillance, Project Zeta offers a sanctuary for private conversation. This is a fully functional chat application built with security as the primary feature, not an afterthought.
    
    Security Architecture:
    - End-to-End Encryption (E2EE): Using the Signal Protocol, messages are encrypted on the sender's device and only decrypted on the recipient's device. The server never sees the plaintext.
    - Zero-Knowledge Proofs: User authentication is handled without transmitting passwords, ensuring that even a server breach does not compromise user credentials.
    
    Real-time Communication:
    Socket.io was used to establish persistent WebSocket connections for instant message delivery. We implemented a custom acknowledgement protocol to handle message delivery status (Sent, Delivered, Read) even in poor network conditions.
    
    The client is a Progressive Web App (PWA) capable of being installed on mobile devices. It includes offline support, caching recent messages locally in an encrypted IndexedDB store.
    
    Development Challenges:
    Managing the encryption keys securely in the browser environment was the biggest hurdle. We utilized the Web Crypto API for high-performance cryptographic operations.
    
    This project is open-source, inviting the community to audit the code, reflecting our belief that security through obscurity is no security at all.`
  },
  {
    image: project7Thumb,
    component: Project7,
    title: 'Project: My Own Shop',
    description: 'Projekt 134340: A custom E-commerce solution built from scratch.',
    tags: ['D3.js', 'React', 'Data Vis'],
    details: `Project 134340 ("My Own Shop") is a bespoke e-commerce platform designed for high-end customizable products. Unlike standard Shopify templates, this solution offers a completely unique checkout flow and product configurator.
    
    The Configurator:
    Using React and HTML5 Canvas, users can visualize their custom products in 2D and pseudo-3D in real-time. Changes to colors, materials, and sizes are instantly reflected.
    
    Backend & Inventory:
    A Node.js/Express backend manages the complex inventory logic. Since each product is custom, the inventory system tracks raw materials rather than finished goods. A custom algorithm calculates the estimated shipping date based on current fabrication queue depth.
    
    Payment Integration:
    Stripe Connect is integrated for handling payments, including support for split payments and multiple currencies.
    
    Analytics:
    We built a custom dashboard for the shop owner that visualizes sales funnels and user drop-off points using D3.js. This insight allows for continuous optimization of the user experience.
    
    The name "134340" refers to the asteroid designation of Pluto, symbolizing the exploration of the edge of what's possible in standard web commerce.`
  },
];
