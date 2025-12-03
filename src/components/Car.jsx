/**
 * Car Component
 * 汽车组件
 * 
 * Main car component with physics, movement, and collision detection
 * 主要的汽车组件，包含物理、移动和碰撞检测功能
 * 
 * Features:
 * - Y-axis only rotation
 * - Raycast-based terrain height detection
 * - OBB collision detection
 * - Spring-damping physics system
 * 
 * 功能：
 * - 仅绕 Y 轴旋转
 * - 基于射线检测的地形高度检测
 * - OBB 碰撞检测
 * - 弹簧阻尼物理系统
 */

import { useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { useKeyboardControls } from '../hooks/useKeyboardControls'
import { useCarPhysics } from '../hooks/useCarPhysics'
import { useCarMovement } from '../hooks/useCarMovement'
import { useCarCollision } from '../hooks/useCarCollision'
import { useTerrainInfo } from '../hooks/useTerrainInfo'
import * as THREE from 'three'

function Car({ terrainBounds, terrainData }) {
  const carRef = useRef()
  const gltf = useLoader(GLTFLoader, '/car.glb')
  const keys = useKeyboardControls()
  const initialized = useRef(false)
  const raycaster = useRef(new THREE.Raycaster())

  // Car physics system
  // 汽车物理系统
  const physics = useCarPhysics()

  // Car movement system
  // 汽车移动系统
  const movement = useCarMovement()

  // Calculate car bounding box size
  // 计算汽车包围盒尺寸
  const carBoxSize = useMemo(() => {
    if (!gltf.scene) return { width: 2, height: 1, depth: 4 }
    const box = new THREE.Box3().setFromObject(gltf.scene)
    return {
      width: box.max.x - box.min.x,
      height: box.max.y - box.min.y,
      depth: box.max.z - box.min.z,
    }
  }, [gltf])

  // Collision detection
  // 碰撞检测
  const { checkObjectCollision, checkBoundary } = useCarCollision(terrainData, carBoxSize, raycaster)
  const checkBoundaryCollision = (position) => checkBoundary(position, terrainBounds)

  // Terrain information
  // 地形信息
  const { getTerrainInfo } = useTerrainInfo(terrainData, raycaster)

  useFrame((state, delta) => {
    if (!carRef.current) return
    const car = carRef.current
    const dt = Math.min(delta, 0.1) // Limit delta time to avoid large jumps / 限制delta时间，避免大跳跃

    // Initialize car position at terrain center
    // 在地形中心初始化汽车位置
    if (terrainBounds && !initialized.current) {
      const centerPos = new THREE.Vector3(
        (terrainBounds.minX + terrainBounds.maxX) / 2,
        car.position.y,
        (terrainBounds.minZ + terrainBounds.maxZ) / 2,
      )
      const terrainInfo = getTerrainInfo(centerPos)
      if (terrainInfo !== null) {
        const carBottomOffset = carBoxSize.height / 2 + 0.05
        const targetY = terrainInfo.height + carBottomOffset
        centerPos.y = targetY
        physics.initializeHeight(targetY)
      }
      car.position.copy(centerPos)
      initialized.current = true
    }

    // Handle keyboard input
    // 处理键盘输入
    const { forwardKey, backwardKey, leftKey, rightKey } = movement.handleKeyboardInput(keys)

    // Update rotation
    // 更新旋转
    movement.updateRotation(car, leftKey, rightKey)

    // Calculate new position
    // 计算新位置
    const newPosition = movement.calculateNewPosition(car, checkBoundaryCollision, checkObjectCollision)

    // Update height using physics system
    // 使用物理系统更新高度
    physics.updateHeight(
      newPosition,
      getTerrainInfo,
      carBoxSize,
      movement.speed.current,
      state.clock.elapsedTime,
      dt
    )

    car.position.copy(newPosition)

    // Ensure rotation only on Y-axis (avoid accumulated error)
    // 确保旋转只在 Y 轴（避免累积误差）
    car.rotation.x = 0
    car.rotation.z = 0

    // Camera follow
    // 相机跟随
    movement.followCamera(state.camera, car.position, car.rotation.y)
  })

  return (
    <group ref={carRef} position={[0, 0, 0]}>
      <primitive object={gltf.scene} />
    </group>
  )
}

export default Car
