import React, { useRef } from 'react';
import { useImageEditorStore } from '../store/imageEditorStore';
import { ImageProcessor } from '../utils/imageProcessor';

export const FileControls: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    setOriginalImage,
    setCurrentImageData,
    addToHistory,
    currentImageData,
    currentState,
    setLoading,
    resetImage,
  } = useImageEditorStore();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    try {
      setLoading(true);
      const image = await ImageProcessor.loadImageFromFile(file);
      const imageData = ImageProcessor.getImageData(image);
      
      setOriginalImage(image);
      setCurrentImageData(imageData);
      addToHistory(imageData, {
        width: image.width,
        height: image.height,
        brightness: 0,
        contrast: 0,
        grayscale: 0,
        sepia: 0,
        blur: 0,
        inverted: false,
        rotation: 0,
        flipX: false,
        flipY: false,
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
      });
    } catch (error) {
      console.error('Error loading image:', error);
      alert('Failed to load image. Please try another file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!currentImageData) {
      alert('No image to download');
      return;
    }

    // Create a canvas with the current image data and filters applied
    const canvas = document.createElement('canvas');
    canvas.width = currentImageData.width;
    canvas.height = currentImageData.height;
    
    const ctx = canvas.getContext('2d')!;
    const filteredImageData = ImageProcessor.applyFilters(currentImageData, currentState);
    ctx.putImageData(filteredImageData, 0, 0);
    
    ImageProcessor.downloadCanvas(canvas);
  };

  const handleOpenFile = () => {
    fileInputRef.current?.click();
  };

  const handleNewImage = () => {
    if (currentImageData && confirm('Are you sure you want to start over? All changes will be lost.')) {
      resetImage();
    }
  };

  return (
    <div className="file-controls">
      <h3>File</h3>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      
      <div className="button-group">
        <button
          className="control-button primary"
          onClick={handleOpenFile}
          title="Open image file"
        >
          📁 Open Image
        </button>
        
        <button
          className="control-button"
          onClick={handleDownload}
          disabled={!currentImageData}
          title="Download edited image"
        >
          💾 Download
        </button>
        
        <button
          className="control-button"
          onClick={handleNewImage}
          disabled={!currentImageData}
          title="Start new project"
        >
          🆕 New
        </button>
      </div>
    </div>
  );
};
