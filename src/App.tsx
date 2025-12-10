import { ProjectProvider } from './store/ProjectContext';
import { MainLayout } from './components/Layout/MainLayout';

function App() {
  return (
    <ProjectProvider>
      <MainLayout />
    </ProjectProvider>
  );
}

export default App;
