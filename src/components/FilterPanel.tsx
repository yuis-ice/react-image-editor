import React from 'react';
import { useImageEditorStore } from '../store/imageEditorStore';

export const FilterPanel: React.FC = () => {
  const {
    currentState,
    updateState,
  } = useImageEditorStore();

  const handleSliderChange = (property: string, value: number) => {
    updateState({ [property]: value });
  };

  const handleToggle = (property: string) => {
    updateState({ [property]: !currentState[property as keyof typeof currentState] });
  };

  return (
    <div className="filter-panel">
      <h3>Filters & Adjustments</h3>
      
      <div className="filter-group">
        <label htmlFor="brightness">
          Brightness: {currentState.brightness}
        </label>
        <input
          id="brightness"
          type="range"
          min="-100"
          max="100"
          value={currentState.brightness}
          onChange={(e) => handleSliderChange('brightness', parseInt(e.target.value))}
          className="filter-slider"
        />
      </div>

      <div className="filter-group">
        <label htmlFor="contrast">
          Contrast: {currentState.contrast}
        </label>
        <input
          id="contrast"
          type="range"
          min="-100"
          max="100"
          value={currentState.contrast}
          onChange={(e) => handleSliderChange('contrast', parseInt(e.target.value))}
          className="filter-slider"
        />
      </div>

      <div className="filter-group">
        <label htmlFor="grayscale">
          Grayscale: {currentState.grayscale}%
        </label>
        <input
          id="grayscale"
          type="range"
          min="0"
          max="100"
          value={currentState.grayscale}
          onChange={(e) => handleSliderChange('grayscale', parseInt(e.target.value))}
          className="filter-slider"
        />
      </div>

      <div className="filter-group">
        <label htmlFor="sepia">
          Sepia: {currentState.sepia}%
        </label>
        <input
          id="sepia"
          type="range"
          min="0"
          max="100"
          value={currentState.sepia}
          onChange={(e) => handleSliderChange('sepia', parseInt(e.target.value))}
          className="filter-slider"
        />
      </div>

      <div className="filter-group">
        <label htmlFor="blur">
          Blur: {currentState.blur}px
        </label>
        <input
          id="blur"
          type="range"
          min="0"
          max="10"
          step="1"
          value={currentState.blur}
          onChange={(e) => handleSliderChange('blur', parseInt(e.target.value))}
          className="filter-slider"
        />
      </div>

      <div className="filter-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={currentState.inverted}
            onChange={() => handleToggle('inverted')}
            className="filter-checkbox"
          />
          <span className="checkmark"></span>
          Invert Colors
        </label>
      </div>
    </div>
  );
};
