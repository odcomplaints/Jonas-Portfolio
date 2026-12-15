import { projects as baseProjects } from './projects';
import settings from './project-settings.json';
import { mergeRecords, resolveProjects } from './project-model';

export const projectRecords = mergeRecords(baseProjects, settings);
export const projects = resolveProjects(baseProjects, projectRecords);
export { baseProjects };
