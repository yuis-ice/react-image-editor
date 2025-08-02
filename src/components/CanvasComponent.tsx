import { useRef, useEffect, useCallback, useState } from 'react';
import { useImageEditorStore } from '../store/imageEditorStore';
import { ImageProcessor } from '../utils/imageProcessor';

interface CanvasComponentProps {
  width?: number;
  height?: number;
  className?: string;
}

interface CropSelection {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const CanvasComponent: React.FC<CanvasComponentProps> = ({
  width = 800,
  height = 600,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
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

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentImageData) return;

    // Apply filters to image data
    const filteredImageData = ImageProcessor.applyFilters(currentImageData, currentState);
    
    // Render to canvas
    ImageProcessor.renderToCanvas(canvas, filteredImageData, currentState);
  }, [currentImageData, currentState]);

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

  const drawCropOverlay = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas || !selection || selectedTool !== 'crop') {
      // Clear overlay if no selection
      if (canvas) {
        const ctx = canvas.getContext('2d')!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const ctx = canvas.getContext('2d')!;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Save context
    ctx.save();
    
    // Draw dark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Clear selection area
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(selection.x, selection.y, selection.width, selection.height);
    
    // Draw selection border
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(selection.x, selection.y, selection.width, selection.height);
    
    // Restore context
    ctx.restore();
  }, [selection, selectedTool]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!canvas || !overlayCanvas) return;

    canvas.width = width;
    canvas.height = height;
    overlayCanvas.width = width;
    overlayCanvas.height = height;
    
    // Clear canvas with a light background
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, width, height);
    
    redrawCanvas();
    drawCropOverlay();
  }, [width, height, redrawCanvas, drawCropOverlay]);

  // Crop tool handlers
  const handleMouseDown = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectedTool === 'crop' && currentImageData) {
      const coords = getCanvasCoordinates(event);
      setStartPoint(coords);
      setIsSelecting(true);
      setSelection(null);
    }
  }, [selectedTool, currentImageData, getCanvasCoordinates]);

  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (isSelecting && startPoint && selectedTool === 'crop') {
      const coords = getCanvasCoordinates(event);
      const newSelection: CropSelection = {
        x: Math.min(startPoint.x, coords.x),
        y: Math.min(startPoint.y, coords.y),
        width: Math.abs(coords.x - startPoint.x),
        height: Math.abs(coords.y - startPoint.y),
      };
      setSelection(newSelection);
    }
  }, [isSelecting, startPoint, selectedTool, getCanvasCoordinates]);

  const handleMouseUp = useCallback(() => {
    setIsSelecting(false);
    setStartPoint(null);
  }, []);

  const applyCrop = useCallback(() => {
    if (!selection || !currentImageData || selection.width < 10 || selection.height < 10) {
      alert('Selection too small. Please select a larger area.');
      return;
    }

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
    <div className={`canvas-container ${className}`}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <canvas
          ref={canvasRef}
          style={{
            border: '1px solid #ccc',
            borderRadius: '4px',
            display: 'block',
          }}
        />
        <canvas
          ref={overlayCanvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            cursor: selectedTool === 'crop' ? 'crosshair' : 'default',
            pointerEvents: selectedTool === 'crop' ? 'auto' : 'none',
          }}
        />
      </div>
      
      {/* Crop controls */}
      {selectedTool === 'crop' && (
        <div className="crop-controls">
          <div className="crop-instructions">
            {!selection ? (
              <p>🖱️ Click and drag to select an area to crop</p>
            ) : (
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
    </div>
  );
};
