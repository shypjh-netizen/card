import React, { createContext, useContext, useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Project, ProjectSettings, ModelSettings, Scene } from '../types';
import * as storage from '../services/storage';
import { useDebouncedSave } from '../hooks/useDebouncedSave';
import { generateImagesForScenes } from '../services/ai/mockGenerator';

interface ProjectContextType {
    project: Project;
    updateInputText: (text: string) => void;
    updateSettings: (settings: Partial<ProjectSettings>) => void;
    updateModels: (models: Partial<ModelSettings>) => void;
    setScenes: (scenes: Scene[]) => void;
    updateScene: (sceneId: string, updates: Partial<Scene>) => void;
    selectScene: (sceneId: string | null) => void;
    regenerateSceneImage: (sceneId: string) => Promise<void>;
    retryScene: (sceneId: string) => Promise<void>;
    selectedSceneId: string | null;
    resetProject: () => void;
}

const DEFAULT_SETTINGS: ProjectSettings = {
    sceneCount: 8,
    ratio: '1:1',
    resolution: '2K',
    artStyle: 'modern_minimal',
    genMode: 'sequential',
};

const DEFAULT_MODELS: ModelSettings = {
    textModel: 'gpt-4-turbo',
    imageModel: 'dall-e-3',
};

const createDefaultProject = (): Project => ({
    projectId: uuidv4(),
    inputText: '',
    settings: DEFAULT_SETTINGS,
    models: DEFAULT_MODELS,
    scenes: [],
    selectedSceneId: null,
});

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
    const [project, setProject] = useState<Project>(() => {
        const loaded = storage.loadProject();
        if (loaded) {
            return { ...createDefaultProject(), ...loaded };
        }
        return createDefaultProject();
    });

    useDebouncedSave(project, 500);

    const updateInputText = useCallback((inputText: string) => {
        setProject(prev => ({ ...prev, inputText }));
    }, []);

    const updateSettings = useCallback((settings: Partial<ProjectSettings>) => {
        setProject(prev => ({
            ...prev,
            settings: { ...prev.settings, ...settings },
        }));
    }, []);

    const updateModels = useCallback((models: Partial<ModelSettings>) => {
        setProject(prev => ({
            ...prev,
            models: { ...prev.models, ...models },
        }));
    }, []);

    const setScenes = useCallback((scenes: Scene[]) => {
        setProject(prev => ({ ...prev, scenes }));
    }, []);

    const updateScene = useCallback((sceneId: string, updates: Partial<Scene>) => {
        setProject(prev => ({
            ...prev,
            scenes: prev.scenes.map(scene =>
                scene.id === sceneId ? { ...scene, ...updates } : scene
            ),
        }));
    }, []);

    const selectScene = useCallback((sceneId: string | null) => {
        setProject(prev => ({ ...prev, selectedSceneId: sceneId }));
    }, []);

    const resetProject = useCallback(() => {
        if (window.confirm('All progress will be lost. Reset project?')) {
            const newProject = createDefaultProject();
            setProject(newProject);
            storage.clearProject();
        }
    }, []);

    const regenerateSceneImage = useCallback(async (sceneId: string) => {
        const scene = project.scenes.find(s => s.id === sceneId);
        if (!scene) return;

        // Optimistic update
        updateScene(sceneId, { status: 'generating' });

        try {
            // Re-use usage of generateImagesForScenes but for single scene
            await generateImagesForScenes(
                [scene],
                project.models,
                project.settings,
                updateScene
            );
        } catch (e) {
            console.error("Regeneration failed", e);
            updateScene(sceneId, { status: 'error', errorMessage: 'Regeneration failed' });
        }
    }, [project.scenes, project.models, project.settings, updateScene]);

    const retryScene = useCallback(async (sceneId: string) => {
        // Retry logic is essentially same as regenerate for now
        await regenerateSceneImage(sceneId);
    }, [regenerateSceneImage]);


    const value = {
        project,
        updateInputText,
        updateSettings,
        updateModels,
        setScenes,
        updateScene,
        selectScene,
        regenerateSceneImage,
        retryScene,
        selectedSceneId: project.selectedSceneId,
        resetProject,
    };

    return (
        <ProjectContext.Provider value={value}>
            {children}
        </ProjectContext.Provider>
    );
}

export function useProject() {
    const context = useContext(ProjectContext);
    if (context === undefined) {
        throw new Error('useProject must be used within a ProjectProvider');
    }
    return context;
}
