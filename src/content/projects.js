// Import project thumbnails
import project1Thumb from '../components/InfinitMenu/projects/1/thumbnail.png';
import project2Thumb from '../components/InfinitMenu/projects/2/thumbnail.png';
import project3Thumb from '../components/InfinitMenu/projects/3/thumbnail.png';
import project4Thumb from '../components/InfinitMenu/projects/4/thumbnail.png';
import project5Thumb from '../components/InfinitMenu/projects/5/thumbnail.png';
import project6Thumb from '../components/InfinitMenu/projects/6/thumbnail.png';
import project7Thumb from '../components/InfinitMenu/projects/7/thumbnail.png';
import project8Thumb from '../components/InfinitMenu/projects/8/thumbnail.png';
import project9Thumb from '../components/InfinitMenu/projects/9/thumbnail.png';
import project10Thumb from '../components/InfinitMenu/projects/10/thumbnail.png';
import project11Thumb from '../components/InfinitMenu/projects/11/thumbnail.png';
import project12Thumb from '../components/InfinitMenu/projects/12/thumbnail.png';
import project13Thumb from '../components/InfinitMenu/projects/13/thumbnail.png';

// Import components if needed
import Project9 from '../components/InfinitMenu/projects/4/Project9';
import Project7 from '../components/InfinitMenu/projects/7/Project7';
// Import project thumbnails
// (Make sure to import your images at the top of src/content/projects.js)

// Import project thumbnails
// (Make sure to import your images at the top of src/content/projects.js)
// Import project thumbnails
// (Make sure to import your images at the top of src/content/projects.js)

export const projects = [
  {
    "image": "/src/components/InfinitMenu/projects/1/thumbnail.png",
    "title": "Watchfaces",
    "description": "blabla  mit p5.js + matter.js",
    "tags": [
      "Code",
      "Physics",
      "Web App"
    ],
    "details": "Im Rahmen des Kurses **Programmiertes Entwerfen** haben wir interaktive und animierte Ziffernblätter für eine Smart Watch entwickelt. Ziel war es, trotz technischer Einschränkungen wie begrenzter Rechenleistung und reduzierter grafischer Möglichkeiten, kreative und funktionale Watch Faces zu gestalten. Die dabei entstandenen Entwürfe verbinden visuelle Gestaltung mit physikalischer Simulation und eröffnen neue Perspektiven auf Zeitdarstellung und Interaktion."
  },
  {
    "image": "/src/components/InfinitMenu/projects/2/thumbnail.png",
    "title": "Palazzi",
    "description": "Mein Eigener Online Shop Second hand",
    "tags": [
      "Svelte",
      "Web",
      "Framework"
    ],
    "details": "Mein Eigener Online Shop Second hand junge ich bin zu krass"
  },
  {
    "image": "/src/components/InfinitMenu/projects/3/thumbnail.png",
    "title": "Data Visualisation",
    "description": "An interactive data visualization dashboard. Making complex data accessible and beautiful.",
    "tags": [
      "Data Viz",
      "Dashboard",
      "Interactive"
    ],
    "details": "Project Gamma transforms raw logistical data into an immersive visual story about New Zealand's trade routes. The goal was to make dry statistical data engaging for a general audience.\n    \n    Using WebGL and D3.js, we created a 3D globe where trade routes are visualized as flowing arcs. The thickness and color of the arcs represent trade volume and commodity type, respectively. This allows users to intuitively grasp the magnitude and direction of economic flows.\n    \n    Challenges:\n    - Performance: Rendering thousands of data points in real-time required heavy optimization. We used instanced mesh rendering in Three.js to keep the frame rate at a smooth 60fps on average devices.\n    - Data Cleaning: The raw dataset contained inconsistencies which had to be normalized before visualization. A custom Python script was written to preprocess the data.\n    \n    Interactive Elements:\n    Filters allow users to isolate specific industries (e.g., Dairy, Timber, Technology). When a specific port is clicked, the camera smoothly zooms in, and a detailed breakdown of imports and exports for that location is displayed in a sidebar overlays.\n    \n    The backend is built on Python (Flask), serving aggregated JSON data to the frontend. This separation of concerns allows the dataset to be updated independently of the visualization logic."
  },
  {
    "image": "/src/components/InfinitMenu/projects/4/thumbnail.png",
    "title": "Germany Algo Visualization",
    "description": "Interactive visualization of Germany using Poisson Disc Sampling and D3.",
    "tags": [
      "D3.js",
      "Three.js",
      "Visualization"
    ],
    "details": "This project is a deep dive into algorithmic map generation and visualization. The core visual is generated using Poisson Disc Sampling, an algorithm that distributes points tightly but randomly, creating a pleasing organic distribution often used in computer graphics for object placement.\n    \n    In this context, we used it to represent population density and key nodes across the map of Germany. The visualization is not just a static map but a living, breathing entity.\n    \n    Technical Highlights:\n    - Poisson Disc Sampling: Implemented from scratch in JavaScript to have full control over the minimum distance parameters, allowing for variable density based on regional data.\n    - D3.js Integration: Used for the underlying geographic projections (Mercator) and to calculate the SVG paths for the administrative boundaries.\n    - Animation Loop: A custom animation loop handles the \"growth\" of the points, making the map appear to be drawn in real-time.\n    \n    The visualization also supports different viewing modes:\n    1. Density Mode: Points are colored based on local population density representing urban vs. rural areas.\n    2. Network Mode: A Delaunay triangulation is performed on the points to simulate a connectivity graph, representing infrastructure or digital connections.\n    \n    This project demonstrates the power of combining mathematical algorithms with creative coding to verify geographical data in a novel way."
  },
  {
    "image": "/src/components/InfinitMenu/projects/5/thumbnail.png",
    "title": "The Opioid Epidemic",
    "description": "An interactive data visualization dashboard regarding the Opioid crisis. Analysis and Storytelling.",
    "tags": [
      "Social Impact",
      "Data Journalism",
      "Storytelling"
    ],
    "details": "Project Epsilon serves as a digital piece of investigative journalism. It tracks the timeline and spread of the opioid epidemic, providing a sobering look at the statistics through interactive charts and heatmaps.\n    \n    The narrative structure is \"Scrollytelling\" – as the user scrolls down, the background visualization updates to reflect the time period being discussed in the text. This keeps the reader engaged and ensures that the data is always contextualized.\n    \n    Data Sources:\n    We aggregated data from the CDC, WHO, and various state health departments. The data was unified into a consistent time-series format used to drive the visualizations.\n    \n    Visual Design:\n    - Color Psychology: We used a muted, serious color palette. Highlights are used sparingly to draw attention to critical turning points in the crisis.\n    - Map Visualizations: Choropleth maps show the infection rate by county, allowing users to zoom into their local areas (Data permitting).\n    \n    Tech Stack:\n    - Svelte: Chosen for its performance and ease of creating reactive visualizations.\n    - LayerCake: A Svelte graphics library that simplified the creation of responsive charts.\n    - Mapbox GL JS: For the detailed geographic maps.\n    \n    The project aims to raise awareness and provide a resource for researchers and policymakers to visualize the impact of interventions over time."
  },
  {
    "image": "/src/components/InfinitMenu/projects/6/thumbnail.png",
    "title": "Private Messenger Server",
    "description": "An innovative mobile application for secure communication. End-to-end encryption and zero-knowledge architecture.",
    "tags": [
      "Mobile",
      "Security",
      "Socket.io"
    ],
    "details": "In an age of surveillance, Project Zeta offers a sanctuary for private conversation. This is a fully functional chat application built with security as the primary feature, not an afterthought.\n    \n    Security Architecture:\n    - End-to-End Encryption (E2EE): Using the Signal Protocol, messages are encrypted on the sender's device and only decrypted on the recipient's device. The server never sees the plaintext.\n    - Zero-Knowledge Proofs: User authentication is handled without transmitting passwords, ensuring that even a server breach does not compromise user credentials.\n    \n    Real-time Communication:\n    Socket.io was used to establish persistent WebSocket connections for instant message delivery. We implemented a custom acknowledgement protocol to handle message delivery status (Sent, Delivered, Read) even in poor network conditions.\n    \n    The client is a Progressive Web App (PWA) capable of being installed on mobile devices. It includes offline support, caching recent messages locally in an encrypted IndexedDB store.\n    \n    Development Challenges:\n    Managing the encryption keys securely in the browser environment was the biggest hurdle. We utilized the Web Crypto API for high-performance cryptographic operations.\n    \n    This project is open-source, inviting the community to audit the code, reflecting our belief that security through obscurity is no security at all."
  },
  {
    "image": "/src/components/InfinitMenu/projects/7/thumbnail.png",
    "title": "Projekt 134340",
    "description": "Projekt 134340: A custom E-commerce solution built from scratch.",
    "tags": [
      "D3.js",
      "React",
      "Data Vis"
    ],
    "details": "Project 134340 (\"My Own Shop\") is a bespoke e-commerce platform designed for high-end customizable products. Unlike standard Shopify templates, this solution offers a completely unique checkout flow and product configurator.\n    \n    The Configurator:\n    Using React and HTML5 Canvas, users can visualize their custom products in 2D and pseudo-3D in real-time. Changes to colors, materials, and sizes are instantly reflected.\n    \n    Backend & Inventory:\n    A Node.js/Express backend manages the complex inventory logic. Since each product is custom, the inventory system tracks raw materials rather than finished goods. A custom algorithm calculates the estimated shipping date based on current fabrication queue depth.\n    \n    Payment Integration:\n    Stripe Connect is integrated for handling payments, including support for split payments and multiple currencies.\n    \n    Analytics:\n    We built a custom dashboard for the shop owner that visualizes sales funnels and user drop-off points using D3.js. This insight allows for continuous optimization of the user experience.\n    \n    The name \"134340\" refers to the asteroid designation of Pluto, symbolizing the exploration of the edge of what's possible in standard web commerce."
  },
  {
    "image": "/src/components/InfinitMenu/projects/8/thumbnail.png",
    "title": "Project: My Own Shop",
    "description": "Component Library",
    "tags": [
      "D3.js",
      "React",
      "Data Vis"
    ],
    "details": "Component Library - A collection of custom-built components for modern web applications."
  },
  {
    "image": "/src/components/InfinitMenu/projects/9/thumbnail.png",
    "title": "Component Library",
    "description": "A cool Library with a lot of Components i build myself",
    "tags": [
      "D3.js",
      "React",
      "Data Vis"
    ],
    "details": "A cool Library with a lot of Components i build myself - Custom components designed for flexibility and performance."
  },
  {
    "image": "/src/components/InfinitMenu/projects/10/thumbnail.png",
    "title": "Data ViZ",
    "description": "Crazy looking bar chart",
    "tags": [
      "D3.js",
      "React",
      "Data Vis"
    ],
    "details": "Crazy looking bar chart - An innovative approach to data visualization with stunning visual effects."
  },
  {
    "image": "/src/components/InfinitMenu/projects/11/thumbnail.png",
    "title": "Pi-Hole AD-Block",
    "description": "Pi-Hole AD-Block System filtert Werbungs anfragen sauber aus dem Heimnetz",
    "tags": [
      "Network",
      "Raspberry Pi",
      "DNS"
    ],
    "details": "Ein leistungsstarkes Pi-Hole AD-Block System, das als DNS-Filter in meinem Heimnetzwerk läuft. Diese Lösung blockiert Werbung und Tracking auf Netzwerkebene für alle verbundenen Geräte, bevor sie überhaupt geladen werden. Implementiert auf einem Raspberry Pi bietet es eine netzwerkweite Lösung ohne zusätzliche Software auf einzelnen Geräten."
  },
  {
    "image": "/src/components/InfinitMenu/projects/12/thumbnail.png",
    "title": "Raspberry Pi Heim Server",
    "description": "Localer Tunnel zugriff auf Heimserver über Raspberry Pi",
    "tags": [
      "Server",
      "Raspberry Pi",
      "Tunneling"
    ],
    "details": "Ein dedizierter Raspberry Pi Heim Server mit sicherem Remote-Zugang durch Tunneling-Technologie. Dieser Server ermöglicht den Zugriff auf lokale Dienste von überall auf der Welt, während die Daten sicher im eigenen Netzwerk bleiben. Perfekt für Self-Hosting von Anwendungen und Dateien."
  },
  {
    "image": "/src/components/InfinitMenu/projects/13/thumbnail.png",
    "title": "Dentist Website",
    "description": "Professionelle Website für eine Zahnarztpraxis mit Terminbuchungssystem",
    "tags": [
      "Web Design",
      "React",
      "Business"
    ],
    "details": "Eine moderne, benutzerfreundliche Website für eine Zahnarztpraxis. Die Seite bietet umfassende Informationen über die Praxis, das Team und die angebotenen Leistungen. Ein integriertes Terminbuchungssystem ermöglicht es Patienten, bequem online Termine zu vereinbaren."
  }
];