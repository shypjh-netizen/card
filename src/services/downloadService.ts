import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { Scene, Project } from '../types';

export async function downloadScene(scene: Scene, nodeId: string, fileName: string) {
    try {
        let blob: Blob | null = null;

        // 1. Try to fetch the image URL directly if available
        if (scene.imageUrl) {
            try {
                const response = await fetch(scene.imageUrl);
                blob = await response.blob();
            } catch (e) {
                console.warn("Failed to fetch image directly, falling back to DOM capture", e);
            }
        }

        // 2. Fallback to DOM capture if direct fetch failed
        if (!blob) {
            const node = document.getElementById(nodeId);
            if (!node) {
                console.error(`Node not found: ${nodeId}`);
                return;
            }
            const dataUrl = await toPng(node, { cacheBust: true });
            const res = await fetch(dataUrl);
            blob = await res.blob();
        }

        saveAs(blob, `${fileName}.png`);

    } catch (error) {
        console.error('Failed to download scene', error);
        alert('Failed to download scene. Check console for details.');
    }
}

export async function downloadAllScenes(project: Project) {
    const zip = new JSZip();
    const folderName = `cardnews_${project.projectId}`;
    const folder = zip.folder(folderName);

    if (!folder) return;

    // Add JSON Metadata
    folder.file("project.json", JSON.stringify({
        projectId: project.projectId,
        input: project.inputText,
        settings: project.settings,
        models: project.models
    }, null, 2));

    folder.file("scenes.json", JSON.stringify(project.scenes, null, 2));

    // Add Images
    const promises = project.scenes.map(async (scene) => {
        let blob: Blob | null = null;
        const fileName = `scene_${String(scene.order).padStart(2, '0')}.png`;

        try {
            if (scene.imageUrl) {
                const response = await fetch(scene.imageUrl);
                blob = await response.blob();
            }
        } catch (e) {
            console.warn(`Failed to fetch image for scene ${scene.id}, trying DOM`, e);
        }

        if (!blob) {
            const nodeId = `card-scene-${scene.id}`;
            const node = document.getElementById(nodeId);
            if (node) {
                try {
                    const dataUrl = await toPng(node, { cacheBust: true });
                    const res = await fetch(dataUrl);
                    blob = await res.blob();
                } catch (e) {
                    console.error(`Failed to capture DOM for scene ${scene.id}`, e);
                }
            }
        }

        if (blob) {
            folder.file(fileName, blob);
        }
    });

    await Promise.all(promises);

    try {
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, `${folderName}.zip`);
    } catch (error) {
        console.error('Failed to generate zip', error);
        alert('Failed to generate ZIP file.');
    }
}
