# Electron Application

A basic Electron application with a clean structure and modern UI.

## Features

- Main and renderer process separation
- Preload script for secure IPC communication
- Modern styling with CSS
- Easy to extend with additional features

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm start
```

This will launch the Electron application.

### Build

```bash
npm run build
```

## Project Structure

- `main.js` - Main process file (handles window creation)
- `preload.js` - Preload script (secure context bridge)
- `renderer.js` - Renderer process code (UI interactions)
- `index.html` - Main application UI
- `styles.css` - Application styles
- `package.json` - Project dependencies and scripts

## License

MIT
