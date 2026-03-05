import { useState } from 'react';
import './AdminPanel.css';

const AdminPanel = ({ projects: initialProjects, onClose }) => {
  const [projectsList, setProjectsList] = useState(initialProjects || []);
  const [generatedCode, setGeneratedCode] = useState('');

  const handleProjectChange = (index, field, value) => {
    const updated = [...projectsList];
    updated[index] = { ...updated[index], [field]: value };
    setProjectsList(updated);
  };

  const handleTagsChange = (index, value) => {
    const updated = [...projectsList];
    // Convert comma separated string to array
    updated[index].tags = value.split(',').map(tag => tag.trim());
    setProjectsList(updated);
  };

  const addNewProject = () => {
    setProjectsList([
      ...projectsList,
      {
        title: 'New Project',
        description: 'Description here...',
        tags: ['New', 'Tag'],
        image: null, // Image selection is tricky without CMS
        link: '#',
        details: 'Full details here...'
      }
    ]);
  };

  const removeProject = (index) => {
    if (confirm('Are you sure you want to remove this project?')) {
      const updated = projectsList.filter((_, i) => i !== index);
      setProjectsList(updated);
    }
  };

  const generateProjectFile = () => {
    // We need to reconstruct the imports and the array structure
    // Since images are imported as variables, we need to handle that.
    // However, for this simple editor, we might just output the object literal
    // and let the user handle imports manually if they add new images.
    
    let code = `// Import project thumbnails\n`;
    code += `// (Make sure to import your images at the top of src/content/projects.js)\n\n`;
    
    // We can try to keep existing import lines if we parse the file, but for now let's just output the array.
    // Alternatively, we just output the array content.
    
    const jsonString = JSON.stringify(projectsList, null, 2);
    // Simple regex to remove quotes from keys to make it look like JS object keys (optional but cleaner)
    // and handling image variables which will be strings in our state but should be variables in code.
    
    // Actually, simply exporting the array as JSON is easiest for the user to copy into the file
    // inside "export const projects = [...]"
    
    code += `export const projects = ${jsonString};`;
    
    setGeneratedCode(code);
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h2>Project Admin Panel</h2>
        <button className="close-btn" onClick={onClose}>Close</button>
      </div>

      <div className="projects-list">
        {projectsList.map((project, index) => (
          <div key={index} className="project-editor">
            <div className="form-group">
              <label>Title</label>
              <input 
                value={project.title || ''} 
                onChange={(e) => handleProjectChange(index, 'title', e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label>Description (Short)</label>
              <textarea 
                value={project.description || ''} 
                onChange={(e) => handleProjectChange(index, 'description', e.target.value)}
                style={{ height: '60px' }}
              />
            </div>

            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input 
                value={project.tags ? project.tags.join(', ') : ''} 
                onChange={(e) => handleTagsChange(index, e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Details (Long Description)</label>
              <textarea 
                value={project.details || ''} 
                onChange={(e) => handleProjectChange(index, 'details', e.target.value)}
                style={{ height: '150px' }}
              />
            </div>

            <div className="form-group">
              <label>Link</label>
              <input 
                value={project.link || ''} 
                onChange={(e) => handleProjectChange(index, 'link', e.target.value)}
              />
            </div>

            <button className="btn-danger" onClick={() => removeProject(index)}>Remove Project</button>
          </div>
        ))}
      </div>

      <button className="btn-primary" onClick={addNewProject}>Add New Project</button>

      <div className="export-section">
        <h3>Export Configuration</h3>
        <p>Click Generate, then copy the code below and paste it into <code>src/content/projects.js</code></p>
        <button className="btn-primary" onClick={generateProjectFile}>Generate Code</button>
        
        {generatedCode && (
          <textarea 
            className="code-output" 
            value={generatedCode} 
            readOnly 
            onClick={(e) => e.target.select()}
          />
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
