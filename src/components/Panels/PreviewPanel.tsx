import { Download, RefreshCw, Copy, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { useProject } from '../../store/ProjectContext';

export function PreviewPanel() {
    const { project, selectedSceneId, regenerateSceneImage } = useProject();
    const selectedScene = project.scenes.find(s => s.id === selectedSceneId);

    if (!selectedScene) {
        return (
            <div className="w-80 bg-neutral-900 border-l border-neutral-800 flex items-center justify-center p-8 text-center hidden xl:flex flex-col">
                <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-neutral-600">
                    <Download className="w-5 h-5" />
                </div>
                <p className="text-sm text-neutral-400 font-medium">Select a scene to download</p>
                <p className="text-xs text-neutral-600 mt-2">Click on any card in the center grid to view details and export.</p>
            </div>
        );
    }

    const handleDownload = async () => {
        const { downloadScene } = await import('../../services/downloadService');
        const fileName = `cardnews_${project.projectId.substring(0, 8)}_scene_${selectedScene.order}`;
        downloadScene(selectedScene, `card-scene-${selectedScene.id}`, fileName);
    };

    const handleRegenerateImage = () => {
        regenerateSceneImage(selectedScene.id);
    };

    return (
        <div className="w-80 bg-neutral-900 border-l border-neutral-800 flex flex-col h-full overflow-y-auto">
            <div className="p-4 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-600/10 text-red-500 text-xs font-bold ring-1 ring-red-600/20">
                        {selectedScene.order}
                    </span>
                    <h2 className="text-sm font-semibold text-neutral-300">Scene Details</h2>
                </div>
            </div>

            <div className="p-4 space-y-6 flex-1">
                {/* Preview Image */}
                <div className="space-y-2">
                    <div className="aspect-square bg-neutral-950 rounded-lg border border-neutral-800 flex items-center justify-center relative overflow-hidden group">
                        {selectedScene.imageUrl ? (
                            <img src={selectedScene.imageUrl} alt="Scene" className="w-full h-full object-cover" />
                        ) : selectedScene.status === 'generating' ? (
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                                <span className="text-xs text-neutral-500">Generating...</span>
                            </div>
                        ) : selectedScene.status === 'error' ? (
                            <div className="flex flex-col items-center gap-2 text-red-500">
                                <AlertCircle className="w-6 h-6" />
                                <span className="text-xs">Generation Failed</span>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2 text-neutral-700">
                                <ImageIcon className="w-8 h-8" />
                                <span className="text-xs">No Image</span>
                            </div>
                        )}

                        {/* Overlay Actions */}
                        {selectedScene.imageUrl && (
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button
                                    onClick={handleRegenerateImage}
                                    className="p-2 bg-neutral-800 text-neutral-200 rounded-lg hover:bg-neutral-700 hover:text-white transition-colors"
                                    title="Regenerate Image"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={handleRegenerateImage}
                            disabled={selectedScene.status === 'generating'}
                            className="bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-neutral-200 py-2 rounded-md text-xs font-medium transition-colors border border-neutral-700 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            <RefreshCw className={`w-3 h-3 ${selectedScene.status === 'generating' ? 'animate-spin' : ''}`} />
                            Regenerate
                        </button>
                        <button
                            onClick={handleDownload}
                            className="bg-red-600 hover:bg-red-700 text-white py-2 rounded-md text-xs font-bold transition-colors shadow-lg shadow-red-900/20 flex items-center justify-center gap-2"
                        >
                            <Download className="w-3 h-3" />
                            Download
                        </button>
                    </div>
                </div>

                {/* Fields */}
                <div className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-neutral-400">Title</label>
                        <input
                            className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-red-500 placeholder-neutral-600"
                            value={selectedScene.title || ''}
                            readOnly
                            placeholder="Start generating to see content..."
                        />
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-medium text-neutral-400">Body</label>
                            <span className="text-[10px] text-neutral-600">{selectedScene.body?.length || 0} chars</span>
                        </div>
                        <textarea
                            className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-red-500 min-h-[100px] resize-none placeholder-neutral-600"
                            value={selectedScene.body || ''}
                            readOnly
                            placeholder="Content will appear here..."
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-neutral-400">Image Prompt</label>
                        <div className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-xs text-neutral-400 min-h-[60px] relative group break-words">
                            {selectedScene.imagePrompt || <span className="text-neutral-600 italic">No prompt generated</span>}
                            {selectedScene.imagePrompt && (
                                <button className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-neutral-700 rounded bg-neutral-800 border border-neutral-600">
                                    <Copy className="w-3 h-3" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
