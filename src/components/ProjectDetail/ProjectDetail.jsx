import React from 'react';
import './ProjectDetail.css';

const ProjectDetail = ({ project, onBack }) => {
  if (!project) return null;

  return (
    <div className="project-detail-container">
      <button className="back-button" onClick={onBack}>
        ← Zurück
      </button>
      
      <div className="project-content">
        <div className="project-header">
          <h1 className="project-title">{project.title}</h1>
          <div className="project-tags">
            {project.tags && project.tags.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
        </div>

        <div className="project-body">
          <div className="project-image-container">
            <img src={project.image} alt={project.title} className="project-image" />
          </div>
          
          <div className="project-description">
            <h2>Über das Projekt</h2>
            <p>{project.description}</p>
            
            {project.link && (
              <a href={project.link} target="_blank" rel="noopener noreferrer" className="project-link">
                Zur Website besuchen ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
