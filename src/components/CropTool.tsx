import { useRef, useCallback, useState } from 'react';
import { useImageEditorStore } from '../store/imageEditorStore';
import { ImageProcessor } from '../utils/imageProcessor';

interface CropSelection {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const CropTool: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selection, setSelection] = useState<CropSelection | null>(null);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  
  const {
    currentImageData,
    currentState,
    selectedTool,
    setCurrentImageData,
    addToHistory,
    updateState,
  } = useImageEditorStore();

  const getCanvasCoordinates = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }, []);

  const handleMouseDown = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectedTool !== 'crop' || !currentImageData) return;

    const coords = getCanvasCoordinates(event);
    setStartPoint(coords);
    setIsSelecting(true);
    setSelection(null);
  }, [selectedTool, currentImageData, getCanvasCoordinates]);

  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isSelecting || !startPoint || selectedTool !== 'crop') return;

    const coords = getCanvasCoordinates(event);
    const newSelection: CropSelection = {
      x: Math.min(startPoint.x, coords.x),
      y: Math.min(startPoint.y, coords.y),
      width: Math.abs(coords.x - startPoint.x),
      height: Math.abs(coords.y - startPoint.y),
    };

    setSelection(newSelection);
  }, [isSelecting, startPoint, selectedTool, getCanvasCoordinates]);

  const handleMouseUp = useCallback(() => {
    setIsSelecting(false);
    setStartPoint(null);
  }, []);

  const applyCrop = useCallback(() => {
    if (!selection || !currentImageData) return;

    try {
      const croppedImageData = ImageProcessor.cropImageData(
        currentImageData,
        Math.round(selection.x),
        Math.round(selection.y),
        Math.round(selection.width),
        Math.round(selection.height)
      );

      setCurrentImageData(croppedImageData);
      updateState({
        width: croppedImageData.width,
        height: croppedImageData.height,
      });
      addToHistory(croppedImageData, {
        ...currentState,
        width: croppedImageData.width,
        height: croppedImageData.height,
      });
      
      setSelection(null);
    } catch (error) {
      console.error('Error applying crop:', error);
      alert('Failed to apply crop. Please try again.');
    }
  }, [selection, currentImageData, setCurrentImageData, updateState, addToHistory, currentState]);

  const cancelCrop = useCallback(() => {
    setSelection(null);
    setIsSelecting(false);
    setStartPoint(null);
  }, []);

  return (
    <>
      {selectedTool === 'crop' && (
        <div className="crop-tool">
          <div className="crop-instructions">
            <p>Click and drag to select an area to crop</p>
            {selection && (
              <div className="crop-actions">
                <div className="crop-info">
                  Selection: {Math.round(selection.width)} × {Math.round(selection.height)} px
                </div>
                <div className="crop-buttons">
                  <button 
                    className="control-button primary"
                    onClick={applyCrop}
                    disabled={selection.width < 10 || selection.height < 10}
                  >
                    ✂️ Apply Crop
                  </button>
                  <button 
                    className="control-button"
                    onClick={cancelCrop}
                  >
                    ❌ Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          pointerEvents: selectedTool === 'crop' ? 'auto' : 'none',
          zIndex: selectedTool === 'crop' ? 10 : 1,
        }}
      />
    </>
  );
};
