export type AspectRatio = '1:1' | '4:5' | '16:9';
export type Resolution = '1K' | '2K';
export type ArtStyle = 'modern_minimal' | 'neutral_poster' | 'soft_gradient';
export type GenMode = 'sequential'; // Currently only sequential as per request
export type SceneStatus = 'idle' | 'generating' | 'done' | 'error';

export interface ProjectSettings {
    sceneCount: number;
    ratio: AspectRatio;
    resolution: Resolution;
    artStyle: ArtStyle;
    genMode: GenMode;
}

export interface ModelSettings {
    textModel: string;
    imageModel: string;
}

export interface Scene {
    id: string;
    order: number; // Added for convenience in sorting/display
    title: string;
    body: string;
    keywords: string[];
    imagePrompt: string;
    imageUrl?: string;
    status: SceneStatus;
    errorMessage?: string;
}

export interface Project {
    projectId: string;
    inputText: string;
    settings: ProjectSettings;
    models: ModelSettings;
    scenes: Scene[];
    selectedSceneId: string | null; // Included for state persistence
}

export interface ProjectState extends Project {
    updateInputText: (text: string) => void;
    updateSettings: (settings: Partial<ProjectSettings>) => void;
    updateModels: (models: Partial<ModelSettings>) => void;
    setScenes: (scenes: Scene[]) => void;
    updateScene: (sceneId: string, updates: Partial<Scene>) => void;
    selectScene: (sceneId: string | null) => void;
    resetProject: () => void;
}
