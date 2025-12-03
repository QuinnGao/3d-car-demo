# 3D Car Driving Game

A 3D car driving game built with React and Three.js, featuring realistic physics, terrain following, and collision detection.

---

## Features

### Core Features

- 🗺️ **3D Terrain Rendering**
  - Loads terrain from GLB model
  - Dynamic terrain height detection
  - Water rendering with transparency

- 🚗 **Car Control**
  - WASD keyboard controls
  - Realistic physics system with spring-damping
  - Terrain following with vibration effects
  - Y-axis only rotation

- 💥 **Collision Detection**
  - OBB (Oriented Bounding Box) collision detection
  - Dynamic object detection
  - Climbable obstacles (up to 80% of car height)
  - Boundary collision prevention

- 📷 **Camera System**
  - Smooth camera following
  - Third-person view

---

## Controls

| Key | Action | Description |
|-----|--------|-------------|
| **W** | Forward | Accelerate forward |
| **S** | Backward | Reverse |
| **A** | Left | Turn left |
| **D** | Right | Turn right |

---

## Installation & Running

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open in browser**
   - Usually at `http://localhost:5173`

---

## Project Structure

```
match-3-game/
├── public/
│   ├── car.glb          # Car model
│   └── terrain.glb      # Terrain model
├── src/
│   ├── components/      # React components
│   │   ├── Scene.jsx    # Main scene component
│   │   ├── Terrain.jsx  # Terrain component
│   │   └── Car.jsx      # Car component
│   ├── hooks/           # Custom React hooks
│   │   ├── useKeyboardControls.js  # Keyboard input
│   │   ├── useCarPhysics.js        # Car physics system
│   │   ├── useCarMovement.js       # Car movement control
│   │   ├── useCarCollision.js      # Collision detection
│   │   └── useTerrainInfo.js       # Terrain information
│   ├── utils/           # Utility functions
│   │   ├── carPhysics.js           # Physics calculations
│   │   ├── carMovement.js          # Movement calculations
│   │   ├── collisionDetection.js   # Collision detection logic
│   │   └── terrainUtils.js         # Terrain utilities
│   ├── App.jsx          # Main app component
│   ├── App.css          # Styles
│   └── main.jsx         # Entry point
├── package.json
├── vite.config.js
└── README.md
```

---

## Code Organization

### Components

#### `Car.jsx`
Main car component that orchestrates physics, movement, and collision detection.

#### `Terrain.jsx`
Handles terrain loading, bounds calculation, and water material setup. Includes water ripple animation.

#### `Scene.jsx`
Main scene component that manages terrain and car.

### Hooks

#### `useCarPhysics`
Manages car physics including height, velocity, and spring-damping system.

#### `useCarMovement`
Handles car movement, speed, and rotation based on keyboard input.

#### `useCarCollision`
Provides collision detection for boundaries and objects.

#### `useTerrainInfo`
Provides terrain height and normal information at given positions.

### Utils

#### `carPhysics.js`
Spring-damping physics system for realistic car suspension.

#### `carMovement.js`
Movement calculations, camera following, and rotation.

#### `collisionDetection.js`
OBB collision detection, boundary checking, and object collection.

#### `terrainUtils.js`
Terrain height detection using raycasting.

---

## Physics System

The car uses a **spring-damping system** to simulate realistic suspension:

- **Spring Force**: `F = k * x` (Hooke's Law)
  - Keeps car close to terrain
  - `springConstant = 200`

- **Damping Force**: `F = -damping * velocity`
  - Reduces vibration
  - `damping = 0.7`

- **Impact Force**: Based on terrain roughness and speed
  - Creates vibration when terrain changes
  - Stronger at higher speeds

- **Mass**: `mass = 0.5`
  - Lower mass = faster response

---

## Collision Detection

### OBB (Oriented Bounding Box)

The car uses OBB for more accurate collision detection than AABB:

1. **Broad Phase**: AABB intersection test
2. **Narrow Phase**: Raycast-based height checking
3. **Climbable Height**: Up to 80% of car height

### Dynamic Object Detection

- Automatically detects all non-water, non-car meshes in the scene
- No need for manual object registration

---

## Technical Stack

- **React 18** - UI framework
- **Three.js** - 3D graphics library
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers
- **Vite** - Build tool

---

## Development Notes

### Adding New Features

1. **New Physics Parameters**
   - Modify `useCarPhysics.js` hook

2. **New Movement Controls**
   - Modify `useCarMovement.js` hook

3. **New Collision Types**
   - Extend `collisionDetection.js` utilities

### Performance Optimization

- Collision detection uses broad-phase (AABB) before narrow-phase (raycast)
- Terrain height detection cached per frame
- Dynamic object collection only when needed

---

## License

MIT

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
