import { Download, LayoutTemplate, Layers, Loader2 } from 'lucide-react';
import { useProject } from '../../store/ProjectContext';
import { useState } from 'react';

export function Header() {
    const { project, updateModels } = useProject();
    const [isExporting, setIsExporting] = useState(false);

    const handleDownloadAll = async () => {
        if (project.scenes.length === 0) return;

        setIsExporting(true);
        try {
            const { downloadAllScenes } = await import('../../services/downloadService');
            await downloadAllScenes(project);
        } catch (e) {
            console.error(e);
            alert("Download failed");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <header className="h-14 border-b border-neutral-800 bg-neutral-900 flex items-center justify-between px-4 z-10 sticky top-0">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-red-700 rounded-md flex items-center justify-center shadow-lg shadow-red-900/20">
                        <span className="font-bold text-white text-lg">N</span>
                    </div>
                    <span className="font-bold text-neutral-200 tracking-tight">NewsGen</span>
                </div>

                <div className="w-px h-6 bg-neutral-800" />

                {/* Model Selectors */}
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <select
                            className="bg-neutral-800 text-xs font-medium text-neutral-300 rounded-md pl-2 pr-6 py-1.5 border border-neutral-700 focus:outline-none focus:border-red-500 appearance-none"
                            value={project.models.textModel}
                            onChange={(e) => updateModels({ textModel: e.target.value })}
                        >
                            <option value="gpt-4-turbo">GPT-4 Turbo</option>
                            <option value="claude-3-sonnet">Claude 3.5 Sonnet</option>
                        </select>
                    </div>
                    <div className="relative">
                        <select
                            className="bg-neutral-800 text-xs font-medium text-neutral-300 rounded-md pl-2 pr-6 py-1.5 border border-neutral-700 focus:outline-none focus:border-red-500 appearance-none"
                            value={project.models.imageModel}
                            onChange={(e) => updateModels({ imageModel: e.target.value })}
                        >
                            <option value="dall-e-3">DALL-E 3</option>
                            <option value="midjourney">Midjourney v6</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-neutral-800 rounded-full text-xs font-mono text-neutral-400 border border-neutral-700">
                    Scenes: {project.scenes.length} / {project.settings.sceneCount}
                </div>

                <div className="w-px h-6 bg-neutral-800 mx-1" />

                <button disabled className="p-2 text-neutral-600 cursor-not-allowed" title="Manual (Coming Soon)">
                    <LayoutTemplate className="w-4 h-4" />
                </button>
                <button disabled className="p-2 text-neutral-600 cursor-not-allowed" title="AI Settings (Coming Soon)">
                    <Layers className="w-4 h-4" />
                </button>

                <button
                    onClick={handleDownloadAll}
                    disabled={project.scenes.length === 0 || isExporting}
                    className="flex items-center gap-2 bg-neutral-100 hover:bg-white text-neutral-900 disabled:bg-neutral-800 disabled:text-neutral-600 px-3 py-1.5 rounded-md text-sm font-bold transition-colors"
                >
                    {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    <span>{isExporting ? 'Exporting...' : 'Download All'}</span>
                </button>
            </div>
        </header>
    );
}
