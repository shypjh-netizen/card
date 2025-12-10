import { Header } from './Header';
import { InputPanel } from '../Panels/InputPanel';
import { CanvasPanel } from '../Panels/CanvasPanel';
import { PreviewPanel } from '../Panels/PreviewPanel';

export function MainLayout() {
    return (
        <div className="flex flex-col h-screen bg-neutral-950 text-neutral-100 overflow-hidden font-sans">
            <Header />
            <main className="flex-1 flex overflow-hidden">
                <InputPanel />
                <CanvasPanel />
                <PreviewPanel />
            </main>
        </div>
    );
}
