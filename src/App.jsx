import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera, Environment } from '@react-three/drei'
import Scene from './components/Scene'
import './App.css'

function App() {
  return (
    <Canvas shadows gl={{ alpha: true, antialias: true }}>
      <PerspectiveCamera makeDefault position={[0, 10, 10]} fov={75} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <Environment preset="sunset" />
      <Scene />
    </Canvas>
  )
}

export default App

