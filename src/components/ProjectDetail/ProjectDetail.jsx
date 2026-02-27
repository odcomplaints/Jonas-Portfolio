import React from 'react';
import './ProjectDetail.css';

const ProjectDetail = ({ project, onBack }) => {
  if (!project) {
    return <div style={{ color: 'red', padding: '20px' }}>Error: No project selected</div>;
  }

  const ProjectComponent = project.component;

  return (
    <div className="project-detail-container">
      <button className="back-button" onClick={onBack}>
        ← Zurück
      </button>
      
      <div className="project-content">
        <div className="project-header">
          <div className="title-wrapper">
             <h1 className="project-title">{project.title}</h1>
             <div className="project-year">2026</div> {/* Can be dynamic */}
          </div>
          <div className="project-tags">
            {project.tags && project.tags.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
        </div>

        <div className="project-body">
          <div className="project-image-container">
            {project.component ? (
               <div className="interactive-component-wrapper">
                  <ProjectComponent />
               </div>
            ) : (
              <img src={project.image} alt={project.title} className="project-image" />
            )}
          </div>
          
          <div className="project-info">
            <div className="info-block">
              <h2>Über das Projekt</h2>
              <p>{project.description}</p>
            </div>

            {project.details && (
              <div className="info-block">
                <h3>Details</h3>
                <p className="detail-text">{project.details}</p>
              </div>
            )}
            
            {project.link && (
              <a href={project.link} target="_blank" rel="noopener noreferrer" className="project-link-button">
                Zur Website <span className="arrow">↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
