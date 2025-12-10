import type { Project } from '../types';

const STORAGE_KEY = 'cardnews_project_v1';

export const saveProject = (project: Project) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch (e) {
        console.error('Failed to save project', e);
    }
};

export const loadProject = (): Project | null => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Failed to load project', e);
        return null;
    }
};

export const clearProject = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
        console.error('Failed to clear project', e);
    }
};
