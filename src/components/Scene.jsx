import { useState, useRef } from 'react'
import Terrain from './Terrain'
import Car from './Car'

function Scene() {
  const [terrainBounds, setTerrainBounds] = useState(null)
  const terrainDataRef = useRef(null)
  const collidableObjectsRef = useRef([])
  
  const handleBoundsCalculated = (bounds) => {
    setTerrainBounds(bounds)
  }
  
  const handleTerrainReady = (terrainData) => {
    terrainDataRef.current = terrainData
    // 地形不添加到碰撞对象列表，只用于高度检测
    // 这样汽车可以进入水池等地形凹陷处
  }
  
  const addCollidableObject = (object) => {
    collidableObjectsRef.current.push(object)
  }
  
  return (
    <>
      <Terrain 
        onBoundsCalculated={handleBoundsCalculated}
        onTerrainReady={handleTerrainReady}
      />
      <Car 
        terrainBounds={terrainBounds}
        terrainData={terrainDataRef.current}
      />
    </>
  )
}

export default Scene

