import React from 'react';
import { useImageEditorStore } from '../store/imageEditorStore';

export const ToolBar: React.FC = () => {
  const {
    selectedTool,
    setSelectedTool,
    canUndo,
    canRedo,
    undo,
    redo,
    resetFilters,
  } = useImageEditorStore();

  const tools = [
    { id: 'select', name: 'Select', icon: '👆' },
    { id: 'crop', name: 'Crop', icon: '✂️' },
    { id: 'rotate', name: 'Rotate', icon: '🔄' },
    { id: 'flip', name: 'Flip', icon: '🔀' },
    { id: 'resize', name: 'Resize', icon: '📏' },
  ];

  return (
    <div className="toolbar">
      <div className="tool-group">
        <h3>Tools</h3>
        <div className="tools">
          {tools.map((tool) => (
            <button
              key={tool.id}
              className={`tool-button ${selectedTool === tool.id ? 'active' : ''}`}
              onClick={() => setSelectedTool(tool.id)}
              title={tool.name}
            >
              <span className="tool-icon">{tool.icon}</span>
              <span className="tool-name">{tool.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="tool-group">
        <h3>History</h3>
        <div className="history-controls">
          <button
            className="control-button"
            onClick={undo}
            disabled={!canUndo()}
            title="Undo"
          >
            ↶ Undo
          </button>
          <button
            className="control-button"
            onClick={redo}
            disabled={!canRedo()}
            title="Redo"
          >
            ↷ Redo
          </button>
        </div>
      </div>

      <div className="tool-group">
        <h3>Quick Actions</h3>
        <button
          className="control-button"
          onClick={resetFilters}
          title="Reset all filters"
        >
          🔄 Reset Filters
        </button>
      </div>
    </div>
  );
};
