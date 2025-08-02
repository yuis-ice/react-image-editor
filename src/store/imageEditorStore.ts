import { create } from 'zustand';

export interface ImageState {
  width: number;
  height: number;
  brightness: number;
  contrast: number;
  grayscale: number;
  sepia: number;
  blur: number;
  inverted: boolean;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

export interface HistoryEntry {
  imageData: ImageData;
  state: ImageState;
  timestamp: number;
}

export interface ImageEditorStore {
  // Image data
  originalImage: HTMLImageElement | null;
  currentImageData: ImageData | null;
  
  // Current state
  currentState: ImageState;
  
  // History management
  history: HistoryEntry[];
  historyIndex: number;
  maxHistorySize: number;
  
  // UI state
  selectedTool: string;
  isLoading: boolean;
  
  // Actions
  setOriginalImage: (image: HTMLImageElement) => void;
  setCurrentImageData: (imageData: ImageData) => void;
  updateState: (updates: Partial<ImageState>) => void;
  addToHistory: (imageData: ImageData, state: ImageState) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  setSelectedTool: (tool: string) => void;
  setLoading: (loading: boolean) => void;
  resetImage: () => void;
  resetFilters: () => void;
}

const defaultState: ImageState = {
  width: 0,
  height: 0,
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
};

export const useImageEditorStore = create<ImageEditorStore>((set, get) => ({
  originalImage: null,
  currentImageData: null,
  currentState: { ...defaultState },
  history: [],
  historyIndex: -1,
  maxHistorySize: 50,
  selectedTool: 'select',
  isLoading: false,

  setOriginalImage: (image: HTMLImageElement) => {
    const state = {
      ...defaultState,
      width: image.width,
      height: image.height,
    };
    
    set({
      originalImage: image,
      currentState: state,
      history: [],
      historyIndex: -1,
    });
  },

  setCurrentImageData: (imageData: ImageData) => {
    set({ currentImageData: imageData });
  },

  updateState: (updates: Partial<ImageState>) => {
    set((state) => ({
      currentState: { ...state.currentState, ...updates },
    }));
  },

  addToHistory: (imageData: ImageData, state: ImageState) => {
    set((currentState) => {
      const newEntry: HistoryEntry = {
        imageData: new ImageData(
          new Uint8ClampedArray(imageData.data),
          imageData.width,
          imageData.height
        ),
        state: { ...state },
        timestamp: Date.now(),
      };

      // Remove any history after current index (when adding new entry after undo)
      const newHistory = currentState.history.slice(0, currentState.historyIndex + 1);
      newHistory.push(newEntry);

      // Limit history size
      if (newHistory.length > currentState.maxHistorySize) {
        newHistory.shift();
      } else {
        // Only increment index if we didn't remove from the beginning
        return {
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      }

      return {
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    });
  },

  undo: () => {
    const state = get();
    if (state.canUndo()) {
      const newIndex = state.historyIndex - 1;
      const entry = state.history[newIndex];
      
      set({
        historyIndex: newIndex,
        currentImageData: new ImageData(
          new Uint8ClampedArray(entry.imageData.data),
          entry.imageData.width,
          entry.imageData.height
        ),
        currentState: { ...entry.state },
      });
    }
  },

  redo: () => {
    const state = get();
    if (state.canRedo()) {
      const newIndex = state.historyIndex + 1;
      const entry = state.history[newIndex];
      
      set({
        historyIndex: newIndex,
        currentImageData: new ImageData(
          new Uint8ClampedArray(entry.imageData.data),
          entry.imageData.width,
          entry.imageData.height
        ),
        currentState: { ...entry.state },
      });
    }
  },

  canUndo: () => {
    const state = get();
    return state.historyIndex > 0;
  },

  canRedo: () => {
    const state = get();
    return state.historyIndex < state.history.length - 1;
  },

  setSelectedTool: (tool: string) => {
    set({ selectedTool: tool });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  resetImage: () => {
    set({
      originalImage: null,
      currentImageData: null,
      currentState: { ...defaultState },
      history: [],
      historyIndex: -1,
    });
  },

  resetFilters: () => {
    set((state) => ({
      currentState: {
        ...state.currentState,
        brightness: 0,
        contrast: 0,
        grayscale: 0,
        sepia: 0,
        blur: 0,
        inverted: false,
      },
    }));
  },
}));
