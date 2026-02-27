// Import project thumbnails
import project1Thumb from '../components/InfinitMenu/projects/1/thumbnail.png';
import project2Thumb from '../components/InfinitMenu/projects/2/thumbnail.png';
import project3Thumb from '../components/InfinitMenu/projects/3/thumbnail.png';
import project4Thumb from '../components/InfinitMenu/projects/4/thumbnail.png';
import project5Thumb from '../components/InfinitMenu/projects/5/thumbnail.png';
import project6Thumb from '../components/InfinitMenu/projects/6/thumbnail.png';

// Import components if needed
import Project9 from '../components/InfinitMenu/projects/4/Project9';

export const projects = [
  {
    id: 'project-alpha',
    image: project1Thumb,
    // link: 'https://google.com/', 
    title: 'Project Alpha',
    description: 'A revolutionary web application for managing tasks. This project focuses on minimalism and efficiency.',
    tags: ['Productivity', 'Minimalism', 'Web App'],
    details: 'This is the detailed description for Project Alpha. Here you can write a longer text about the project, the challenges, the solution, etc.'
  },
  {
    id: 'project-beta',
    image: project2Thumb,
    title: 'Project Beta',
    description: 'A sleek portfolio design for a modern artist. Emphasizing typography and whitespace.',
    tags: ['Portfolio', 'Art', 'Typography'],
    details: 'Detailed description for Project Beta...'
  },
  {
    id: 'project-gamma',
    image: project3Thumb,
    title: 'Project Gamma',
    description: 'An interactive data visualization dashboard. Making complex data accessible and beautiful.',
    tags: ['Data Viz', 'Dashboard', 'Interactive'],
    details: 'Detailed description for Project Gamma...'
  },
  {
    id: 'germany-algo',
    image: project4Thumb,
    component: Project9,
    title: 'Germany Algorithm',
    description: 'Interactive visualization of Germany using Poisson Disc Sampling and D3.',
    tags: ['D3.js', 'Three.js', 'Visualization'],
    details: 'Detailed description for Germany Algorithm...'
  },
  {
    id: 'project-epsilon',
    image: project5Thumb,
    title: 'Project Epsilon',
    description: 'A sleek portfolio design for a modern artist. Emphasizing typography and whitespace.',
    tags: ['Artist', 'Design', 'Whitespace'],
    details: 'Detailed description for Project Epsilon...'
  },
  {
    id: 'project-zeta',
    image: project6Thumb,
    title: 'Project Zeta',
    description: 'An innovative mobile application for fitness tracking. Integrating social features and gamification.',
    tags: ['Mobile', 'Fitness', 'Social'],
    details: 'Detailed description for Project Zeta...'
  },
];
