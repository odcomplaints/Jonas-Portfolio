import InfiniteMenu from './InfiniteMenu';

import project1Thumbnail from '../projects/1/thumbnail.png';
import project2Thumbnail from '../projects/2/thumbnail.png';
import project3Thumbnail from '../projects/3/thumbnail.png';
import project4Thumbnail from '../projects/4/thumbnail.png';
import project5Thumbnail from '../projects/5/thumbnail.png';
import project6Thumbnail from '../projects/6/thumbnail.png';
import project7Thumbnail from '../projects/7/thumbnail.png';

// SVG Data URI für den gestrichelten Kreis (gestrichelt, weiß, transparent)
const emptyImage = `data:image/svg+xml;base64,${btoa(`
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <circle cx="256" cy="256" r="200" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="4" stroke-dasharray="20,20" />
</svg>
`)}`;

const projects = [
  {
    image: project1Thumbnail,
    link: '#',
    title: 'Project: Watchfaces',
    description: 'An interactive data visualization dashboard. Making complex data accessible and beautiful.',
    tags: ['E-Commerce', 'React', 'Node.js'],
    credits: 'Jonas & Team'
  },
  {
    image: project2Thumbnail,
    link: '#',
    title: 'Project: My Own Shop',
    description: 'An interactive data visualization dashboard. Making complex data accessible and beautiful.',
    tags: ['Dashboard', 'D3.js', 'WebGL'],
    credits: 'Frontend Masters'
  },
  {
    image: project3Thumbnail,
    link: '#',
    title: 'Project Neuseeland Handelsströme',
    description: 'An interactive data visualization dashboard. Making complex data accessible and beautiful.',
    tags: ['Data Viz', 'Three.js', 'Geography'],
    credits: 'Data Team'
  },
  {
    image: project4Thumbnail,
    link: '#',
    title: 'Germany Algo Visualization',
    description: 'Interactive D3 + Three.js visualization of Germany map algo',
    tags: ['Algorithms', 'Mapping', 'Education'],
    credits: 'Research Lab'
  },
  {
    image: project5Thumbnail,
    link: '#',
    title: 'Project: The Opioid Epedemic',
    description: 'An interactive data visualization dashboard. Making complex data accessible and beautiful.',
    tags: ['UI/UX', 'Design', 'Prototyping'],
    credits: 'Design Studio'
  },
  {
    image: project6Thumbnail,
    link: '#',
    title: 'Project: My Own Private Messenger Server',
    description: 'Private Messenger Server',
    tags: ['Backend', 'Security', 'Socket.io'],
    credits: 'Backend Devs'
  },
  {
    image: project7Thumbnail,
    link: '#',
    title: 'Project: My Own Shop',
    description: 'Projekt 134340',
    tags: ['D3.js', 'React', 'Data Vis'],
    credits: 'Jonas'
  }
];

// Fülle die restlichen Slots auf 42 auf
const emptyItem = {
  image: emptyImage,
  link: '#',
  title: 'DEMNÄCHST',
  description: 'Weitere Projekte sind auf dem Weg!',
  tags: [],
  credits: ''
};

const items = [...projects, ...Array(42 - projects.length).fill(emptyItem)];

function App() {
  return (
    <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
        <InfiniteMenu items={items}/>
    </div>
  );
}

export default App;
