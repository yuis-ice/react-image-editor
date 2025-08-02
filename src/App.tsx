import { CanvasComponent } from './components/CanvasComponent';
import { ToolBar } from './components/ToolBar';
import { FilterPanel } from './components/FilterPanel';
import { TransformPanel } from './components/TransformPanel';
import { FileControls } from './components/FileControls';
import { useImageEditorStore } from './store/imageEditorStore';
import './App.css';

function App() {
  const { isLoading, currentImageData } = useImageEditorStore();

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎨 React Image Editor</h1>
        <p>Full-featured image editor built with React, TypeScript, and Canvas API</p>
      </header>

      <div className="app-content">
        <aside className="sidebar">
          <FileControls />
          <ToolBar />
          <FilterPanel />
          <TransformPanel />
        </aside>

        <main className="main-content">
          {isLoading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading image...</p>
            </div>
          ) : currentImageData ? (
            <CanvasComponent />
          ) : (
            <div className="welcome">
              <div className="welcome-content">
                <h2>Welcome to React Image Editor</h2>
                <p>Select an image to get started</p>
                <div className="features">
                  <h3>Features:</h3>
                  <ul>
                    <li>✨ Brightness, Contrast, and Grayscale adjustments</li>
                    <li>🔄 Rotate and flip transformations</li>
                    <li>📏 Resize and crop tools</li>
                    <li>↶ Undo/Redo functionality</li>
                    <li>💾 Download edited images</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
