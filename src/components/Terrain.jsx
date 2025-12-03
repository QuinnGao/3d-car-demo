import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Terrain({ onBoundsCalculated, onTerrainReady }) {
  const terrainRef = useRef()
  const gltf = useGLTF('/terrain.glb')
  const timeRef = useRef(0)
  const pondMeshesRef = useRef([])
  
  useEffect(() => {
    if (terrainRef.current && onBoundsCalculated) {
      // 计算地形的边界框
      const box = new THREE.Box3().setFromObject(terrainRef.current)
      const bounds = {
        minX: box.min.x,
        maxX: box.max.x,
        minZ: box.min.z,
        maxZ: box.max.z,
        minY: box.min.y,
        maxY: box.max.y
      }
      onBoundsCalculated(bounds)
      
      // 准备碰撞检测用的几何体和网格，并修复材质渲染
      if (onTerrainReady) {
        // 收集所有网格用于碰撞检测，并修复透明材质
        const meshes = []
        pondMeshesRef.current = []
        
        terrainRef.current.traverse((child) => {
          if (child.isMesh) {
            meshes.push(child)
            
            // 查找Pond对象，准备添加波纹效果
            const material = Array.isArray(child.material) ? child.material[0] : child.material
            if (material && material.name && material.name.toLowerCase().includes('pond')) {
              // 克隆几何体用于波纹效果
              const geometry = child.geometry.clone()
              const positions = geometry.attributes.position
              
              if (positions) {
                // 保存原始位置
                const originalPositions = new Float32Array(positions.array)
                pondMeshesRef.current.push({
                  mesh: child,
                  geometry: geometry,
                  originalPositions: originalPositions,
                  positions: positions
                })
              }
            }
          }
        })
        onTerrainReady({
          object: terrainRef.current,
          meshes: meshes,
          bounds: bounds
        })
      }
    }
  }, [gltf, onBoundsCalculated, onTerrainReady])
  
  // 添加水体波纹动画
  useFrame((state) => {
    timeRef.current += 0.01
    
    pondMeshesRef.current.forEach((pondData) => {
      if (!pondData.positions || !pondData.originalPositions) return
      
      const positions = pondData.positions
      const originalPositions = pondData.originalPositions
      const intensity = 0.02
      
      // 为每个顶点添加波纹效果
      for (let i = 0; i < positions.count; i++) {
        const x = originalPositions[i * 3]
        const z = originalPositions[i * 3 + 2]
        
        // 计算波纹高度（使用多个正弦波叠加）
        const wave1 = Math.sin((x * 0.1 + timeRef.current) * 2) * intensity
        const wave2 = Math.sin((z * 0.1 + timeRef.current * 1.3) * 2) * intensity * 0.7
        const wave3 = Math.sin((Math.sqrt(x * x + z * z) * 0.2 + timeRef.current * 0.8) * 2) * intensity * 0.5
        
        const waveHeight = wave1 + wave2 + wave3
        
        // 更新Y坐标
        positions.array[i * 3 + 1] = originalPositions[i * 3 + 1] + waveHeight
      }
      
      positions.needsUpdate = true
    })
  })
  
  return (
    <group ref={terrainRef}>
      <primitive object={gltf.scene} />
    </group>
  )
}

export default Terrain

