import { Loader2, AlertCircle, Image as ImageIcon, RotateCw } from 'lucide-react';
import { useProject } from '../../store/ProjectContext';
import type { SceneStatus } from '../../types';

export function CanvasPanel() {
    const { project, selectScene, selectedSceneId, retryScene } = useProject();

    const handleRetry = (e: React.MouseEvent, sceneId: string) => {
        e.stopPropagation();
        retryScene(sceneId);
    };

    // Empty State
    if (project.scenes.length === 0) {
        return (
            <div className="flex-1 bg-neutral-950 flex flex-col items-center justify-center text-neutral-600 relative overflow-hidden">
                <div className="absolute inset-0 opacity-5"
                    style={{ backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
                </div>

                <div className="text-center z-10 p-8 max-w-md">
                    <div className="w-20 h-20 bg-neutral-900 rounded-2xl border border-neutral-800 mx-auto mb-6 flex items-center justify-center shadow-2xl rotate-3">
                        <div className="w-16 h-16 bg-neutral-800 rounded-xl flex items-center justify-center">
                            <ImageIcon className="text-neutral-700 w-8 h-8" />
                        </div>
                    </div>
                    <h3 className="text-lg font-medium text-neutral-400 mb-2">No Cards Generated</h3>
                    <p className="text-sm text-neutral-500">
                        Set your options in the left panel and start generating.<br />
                        Your result will appear here.
                    </p>
                </div>
            </div>
        );
    }

    const getStatusBadge = (status: SceneStatus) => {
        switch (status) {
            case 'generating': return <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-bold border border-blue-500/30 backdrop-blur-sm shadow-sm z-10">GEN</span>;
            case 'error': return <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-bold border border-red-500/30 backdrop-blur-sm shadow-sm z-10">ERR</span>;
            case 'done': return <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-[10px] font-bold border border-green-500/30 backdrop-blur-sm shadow-sm z-10">DONE</span>;
            default: return null;
        }
    };

    return (
        <div className="flex-1 bg-neutral-950 p-8 overflow-y-auto relative">
            <div className="absolute inset-0 opacity-5 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6 relative z-10 pb-20">
                {project.scenes.map((scene) => (
                    <div
                        key={scene.id}
                        id={`card-scene-${scene.id}`}
                        onClick={() => selectScene(scene.id)}
                        className={`
                aspect-[4/5] bg-neutral-900 rounded-xl border-2 transition-all cursor-pointer group hover:scale-[1.01] hover:shadow-xl relative overflow-hidden flex flex-col
                ${selectedSceneId === scene.id ? 'border-red-600 shadow-lg shadow-red-900/10' : 'border-neutral-800 hover:border-neutral-700'}
            `}
                    >
                        {/* Card Content */}
                        <div className="flex-1 p-4 flex flex-col">
                            <div className="flex items-center justify-between mb-3">
                                <div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-mono text-neutral-400 border border-neutral-700">
                                    {scene.order}
                                </div>
                            </div>

                            {/* Image Area */}
                            <div className="flex-1 bg-neutral-950/50 rounded-lg mb-3 relative overflow-hidden border border-neutral-800 group-hover:border-neutral-700 transition-colors">
                                {getStatusBadge(scene.status)}

                                {scene.status === 'generating' ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900/50 backdrop-blur-sm gap-2">
                                        <Loader2 className="w-5 h-5 text-red-500 animate-spin" />
                                        <span className="text-[10px] text-neutral-500 uppercase tracking-widest">Processing</span>
                                    </div>
                                ) : scene.status === 'error' ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900/80 gap-3 p-4 text-center z-20">
                                        <div className="flex flex-col items-center gap-1">
                                            <AlertCircle className="w-6 h-6 text-red-500" />
                                            <span className="text-xs text-red-400">{scene.errorMessage || "Generation Failed"}</span>
                                        </div>
                                        <button
                                            onClick={(e) => handleRetry(e, scene.id)}
                                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-md shadow-lg transition-colors flex items-center gap-1"
                                        >
                                            <RotateCw className="w-3 h-3" />
                                            Retry
                                        </button>
                                    </div>
                                ) : scene.imageUrl ? (
                                    <img src={scene.imageUrl} alt={scene.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full">
                                        <ImageIcon className="w-8 h-8 text-neutral-800" />
                                    </div>
                                )}
                            </div>

                            {/* Text Preview */}
                            <div className="space-y-1">
                                <h3 className={`text-sm font-bold line-clamp-1 ${scene.title ? 'text-neutral-200' : 'text-neutral-600 italic'}`}>
                                    {scene.title || 'Untitled Scene'}
                                </h3>
                                <p className={`text-xs line-clamp-2 ${scene.body ? 'text-neutral-400' : 'text-neutral-600 italic'}`}>
                                    {scene.body || 'Content waiting for generation...'}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
