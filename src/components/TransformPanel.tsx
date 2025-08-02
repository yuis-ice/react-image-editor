import React from 'react';
import { useImageEditorStore } from '../store/imageEditorStore';

export const TransformPanel: React.FC = () => {
  const {
    currentState,
    updateState,
    currentImageData,
    addToHistory,
  } = useImageEditorStore();

  const handleRotate = (degrees: number) => {
    const newRotation = (currentState.rotation + degrees) % 360;
    updateState({ rotation: newRotation });
  };

  const handleFlip = (direction: 'x' | 'y') => {
    if (direction === 'x') {
      updateState({ flipX: !currentState.flipX });
    } else {
      updateState({ flipY: !currentState.flipY });
    }
  };

  const handleResize = () => {
    const newWidth = prompt('Enter new width:', currentState.width.toString());
    const newHeight = prompt('Enter new height:', currentState.height.toString());
    
    if (newWidth && newHeight) {
      const width = parseInt(newWidth);
      const height = parseInt(newHeight);
      
      if (width > 0 && height > 0) {
        updateState({ width, height });
      }
    }
  };

  const applyTransform = () => {
    if (!currentImageData) return;

    // This would apply the current transforms permanently to the image data
    // For now, we'll just add to history
    addToHistory(currentImageData, currentState);
  };

  return (
    <div className="transform-panel">
      <h3>Transforms</h3>
      
      <div className="transform-group">
        <h4>Rotation</h4>
        <div className="button-group">
          <button
            className="control-button"
            onClick={() => handleRotate(-90)}
            title="Rotate left 90°"
          >
            ↶ 90°
          </button>
          <button
            className="control-button"
            onClick={() => handleRotate(90)}
            title="Rotate right 90°"
          >
            ↷ 90°
          </button>
          <button
            className="control-button"
            onClick={() => handleRotate(180)}
            title="Rotate 180°"
          >
            ↻ 180°
          </button>
        </div>
        <div className="current-value">
          Current: {currentState.rotation}°
        </div>
      </div>

      <div className="transform-group">
        <h4>Flip</h4>
        <div className="button-group">
          <button
            className={`control-button ${currentState.flipX ? 'active' : ''}`}
            onClick={() => handleFlip('x')}
            title="Flip horizontally"
          >
            ↔️ Horizontal
          </button>
          <button
            className={`control-button ${currentState.flipY ? 'active' : ''}`}
            onClick={() => handleFlip('y')}
            title="Flip vertically"
          >
            ↕️ Vertical
          </button>
        </div>
      </div>

      <div className="transform-group">
        <h4>Size</h4>
        <div className="size-info">
          {currentState.width} × {currentState.height}
        </div>
        <button
          className="control-button"
          onClick={handleResize}
          title="Resize image"
        >
          📏 Resize
        </button>
      </div>

      <div className="transform-group">
        <button
          className="apply-button"
          onClick={applyTransform}
          title="Apply current transforms"
        >
          ✅ Apply Transforms
        </button>
      </div>
    </div>
  );
};
