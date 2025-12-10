import { Maximize2, RotateCcw, Wand2, Loader2 } from 'lucide-react';
import { useProject } from '../../store/ProjectContext';
import type { ProjectSettings } from '../../types';
import { useState } from 'react';
import { generateScenesFromText, generateImagesForScenes } from '../../services/ai/mockGenerator';

export function InputPanel() {
    const { project, updateInputText, updateSettings, resetProject, setScenes, updateScene } = useProject();
    const [isGenerating, setIsGenerating] = useState(false);

    const handleSettingChange = <K extends keyof ProjectSettings>(key: K, value: ProjectSettings[K]) => {
        updateSettings({ [key]: value });
    };

    const handleFullGenerate = async () => {
        if (!project.inputText.trim()) {
            alert("Please enter some text content first.");
            return;
        }

        setIsGenerating(true);

        try {
            // 1. Generate Text Scenarios
            const newScenes = await generateScenesFromText(
                project.inputText,
                project.settings,
                project.models
            );

            // Update context with initial scenes (status: idle)
            setScenes(newScenes);

            // 2. Generate Images Sequentially
            await generateImagesForScenes(
                newScenes,
                project.models,
                project.settings,
                updateScene // Callback to update individual scenes
            );

        } catch (e) {
            console.error("Full generation failed", e);
            alert("Generation failed. Check console.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-neutral-900 border-r border-neutral-800 w-80 flex-shrink-0">
            {/* Reset Header */}
            <div className="p-4 border-b border-neutral-800 flex justify-between items-center bg-neutral-900/50">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Project Panel</span>
                <button
                    onClick={resetProject}
                    className="text-xs flex items-center gap-1 text-neutral-500 hover:text-red-500 transition-colors"
                >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                </button>
            </div>

            <div className="flex-1 overflow-y-auto">
                {/* Section 1: Content Input */}
                <div className="p-4 border-b border-neutral-800">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-sm font-semibold text-neutral-200">1. Content</h2>
                        <button className="text-neutral-500 hover:text-neutral-300">
                            <Maximize2 className="w-3 h-3" />
                        </button>
                    </div>
                    <div className="relative">
                        <textarea
                            className="w-full h-32 bg-neutral-800 border border-neutral-700 rounded-lg p-3 text-sm text-neutral-200 placeholder-neutral-500 resize-none focus:ring-1 focus:ring-red-500 focus:border-red-500 focus:outline-none transition-all"
                            placeholder="Enter your topic or full text here (e.g. news article, blog post)..."
                            value={project.inputText}
                            onChange={(e) => updateInputText(e.target.value)}
                        />
                        <div className="absolute bottom-2 right-3 text-xs text-neutral-500">
                            {project.inputText.length} chars
                        </div>
                    </div>
                </div>

                {/* Section 2: Generation Settings */}
                <div className="p-4">
                    <h2 className="text-sm font-semibold text-neutral-200 mb-4">2. Settings</h2>

                    <div className="space-y-4">
                        {/* Scene Count */}
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-neutral-400">Scene Count</label>
                            <input
                                type="number"
                                min={1}
                                max={20}
                                className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-red-500"
                                value={project.settings.sceneCount}
                                onChange={(e) => handleSettingChange('sceneCount', parseInt(e.target.value) || 8)}
                            />
                        </div>

                        {/* Ratio */}
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-neutral-400">Aspect Ratio</label>
                            <select
                                className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-red-500"
                                value={project.settings.ratio}
                                onChange={(e) => handleSettingChange('ratio', e.target.value as any)}
                            >
                                <option value="1:1">1:1 (Square)</option>
                                <option value="4:5">4:5 (Instagram)</option>
                                <option value="16:9">16:9 (Youtube)</option>
                            </select>
                        </div>

                        {/* Resolution */}
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-neutral-400">Resolution</label>
                            <select
                                className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-red-500"
                                value={project.settings.resolution}
                                onChange={(e) => handleSettingChange('resolution', e.target.value as any)}
                            >
                                <option value="1K">1K (Standard)</option>
                                <option value="2K">2K (High)</option>
                            </select>
                        </div>

                        {/* Art Style */}
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-neutral-400">Art Style</label>
                            <select
                                className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-red-500"
                                value={project.settings.artStyle}
                                onChange={(e) => handleSettingChange('artStyle', e.target.value as any)}
                            >
                                <option value="modern_minimal">Modern Minimal</option>
                                <option value="neutral_poster">Neutral Poster</option>
                                <option value="soft_gradient">Soft Gradient</option>
                            </select>
                        </div>

                        {/* Generation Mode */}
                        <div className="flex items-center justify-between p-3 bg-neutral-800/50 rounded-lg border border-neutral-800">
                            <span className="text-xs font-medium text-neutral-400">Sequential Mode</span>
                            <div className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={project.settings.genMode === 'sequential'}
                                    readOnly
                                />
                                <div className="w-9 h-5 bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-600"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Generate Action Area */}
            <div className="p-4 border-t border-neutral-800 bg-neutral-900 z-10">
                <button
                    onClick={handleFullGenerate}
                    disabled={isGenerating || !project.inputText.trim()}
                    className="w-full bg-red-600 hover:bg-red-700 text-white disabled:bg-neutral-800 disabled:text-neutral-500 py-3 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-900/20 active:scale-[0.98]"
                >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    <span>{isGenerating ? 'Generating...' : 'Generate All Scenes'}</span>
                </button>
            </div>
        </div>
    );
}
