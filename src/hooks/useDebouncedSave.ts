import { useEffect } from 'react';
import type { Project } from '../types';
import * as storage from '../services/storage';

export function useDebouncedSave(project: Project, delay: number = 500) {
    useEffect(() => {
        const handler = setTimeout(() => {
            // Don't save if project is entirely empty/default (optional optimization)
            storage.saveProject(project);

            // Dev Logger
            console.log(`[AutoSave] Project saved at ${new Date().toLocaleTimeString()} (Debounced)`);
            console.log('[Project State]', project);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [project, delay]);
}
