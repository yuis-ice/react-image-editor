# Copilot Instructions for React Image Editor

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

This is a React TypeScript image editor project built with:

- **React 18** with TypeScript for the UI framework
- **Canvas API** for image manipulation and rendering
- **Zustand** for state management (editing history, undo/redo, tool states)
- **Vite** for build tooling and development server

## Project Architecture

- Use functional components with React hooks
- Implement Canvas API for all image operations (display, resize, crop, rotate, flip, filters)
- Use Zustand store for managing:
  - Image editing history (for undo/redo functionality)
  - Current tool selection
  - Image state and transformations
  - UI state

## Key Features to Implement

1. **Image Operations**: Load, display, resize, crop, rotate, flip
2. **Filters**: Brightness, contrast, grayscale adjustments
3. **History Management**: Undo/redo with state snapshots
4. **File Operations**: Upload via FileReader API, download via canvas.toBlob()
5. **UI Controls**: Intuitive interface for all editing tools

## Code Style

- Use TypeScript strict mode
- Prefer Canvas API over external image libraries
- Implement pixel manipulation using ImageData for filters
- Use React.useRef for canvas element access
- Organize components logically with clear separation of concerns
