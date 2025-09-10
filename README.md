# FlowCraft

FlowCraft is a lightweight, modern, browser-based node/graph editor built with React, TypeScript, Vite, Tailwind CSS, and shadcn-ui. It lets you create, connect, and configure nodes, save and load graphs, and manage properties in a clean UI.

## Why FlowCraft?

- Rapid prototyping of data flows and logic
- Clean, accessible UI using shadcn-ui
- Strong TypeScript types for reliability
- Easy import/export for sharing graphs
- Extensible node definitions and customizable properties

## Features

- Node library with draggable node definitions
- Canvas for placing and moving nodes
- Connect nodes with edges (multiple connections per input supported)
- Properties panel with live parameter editing and delete action
- Generic/custom node type with dynamic inputs/outputs
- Save/Load to browser storage
- Import/Export graph as JSON
- Zoom controls, reset view, recenter canvas
- Toast notifications for user feedback
- Clean, responsive UI with Tailwind and shadcn-ui

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS + shadcn-ui (Radix UI)
- React Router
- Sonner (toasts)
- Recharts (example charts)
- Lucide Icons

## Getting Started

Prerequisites:
- Node.js 18+ and npm

Install dependencies:
```bash
npm install
```

Start the dev server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

Lint:
```bash
npm run lint
```

## Project Structure

- `src/pages/Index.tsx` — Main app shell that composes the layout and wires callbacks
- `src/components/NodeCanvas.tsx` — Canvas rendering nodes and edges, selection, pan/zoom hooks
- `src/components/NodeLibrary.tsx` — Draggable node list
- `src/components/NodeProperties.tsx` — Properties panel, parameters editing, delete node action
- `src/components/Toolbar.tsx` — Top toolbar (execute, save/load, zoom controls, settings, import/export)
- `src/hooks/useNodeGraph.ts` — Core graph state (nodes, edges, operations, selection)
- `src/lib/types.ts` — Strong typing for nodes, edges, socket data types
- `src/contexts/SettingsContext.tsx` — App settings (e.g., grid snap)
- `public/` — Static assets (icons, robots.txt, etc.)

## Usage

- Drag a node from the library (left panel) onto the canvas.
- Move nodes by dragging them on the canvas.
- Create edges between compatible sockets.
- Select a node to edit its parameters in the Properties panel (right).
- Use the toolbar to:
  - Execute the graph
  - Save/Load (local storage)
  - Import/Export JSON
  - Zoom in/out, reset view, recenter
  - Open settings

## Development Notes

- Components follow shadcn-ui patterns for consistent, accessible UI.
- Graph state is encapsulated in `useNodeGraph` to keep components declarative.
- Generic/custom node supports dynamic input/output configuration with automatic cleanup of invalid connections.

## Roadmap Ideas

- Keyboard shortcuts (delete, duplicate, pan/zoom)
- Minimap
- Grouping/frames
- Execution engine with async nodes and runtime visualization
- Persisted projects with backend storage

## License

MIT 

---

Author: Emmanuel Forgues  
Year: 2025  
Version: 1.0