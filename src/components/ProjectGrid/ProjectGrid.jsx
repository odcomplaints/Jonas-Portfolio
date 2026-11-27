import './ProjectGrid.css';

const ProjectGrid = ({ items, leaving, onOpen }) => (
  <div className={`project-grid-view${leaving ? ' is-leaving' : ''}`}>
    <div className="project-grid">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="project-grid-card"
          onClick={(event) => {
            const thumb = event.currentTarget.querySelector('.project-grid-thumb');
            const r = thumb.getBoundingClientRect();
            onOpen(item, { left: r.left, top: r.top, width: r.width, height: r.height });
          }}
        >
          <span className={`project-grid-thumb${item.thumbnailFit === 'contain' ? ' is-contained' : ''}`}>
            <img src={item.image} alt={item.title} draggable="false" />
          </span>
          <span className="project-grid-title">{item.title}</span>
          {item.tags?.length > 0 && <span className="project-grid-tags">{item.tags.slice(0, 2).join(' · ')}</span>}
        </button>
      ))}
    </div>
  </div>
);

export default ProjectGrid;
