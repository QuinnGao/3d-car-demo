/**
 * Collision Detection Utilities
 * 碰撞检测工具函数
 * 
 * Implements OBB (Oriented Bounding Box) and raycast-based collision detection
 * 实现基于 OBB（定向包围盒）和射线检测的碰撞检测
 */

import * as THREE from 'three'

/**
 * Calculate car OBB (Oriented Bounding Box) at given position and rotation
 * 计算指定位置和旋转下的汽车 OBB（定向包围盒）
 * 
 * @param {THREE.Vector3} position - Car position
 * @param {number} rotationY - Y-axis rotation
 * @param {Object} carBoxSize - Car bounding box size {width, height, depth}
 * @returns {Object} OBB data {corners, box, center, rotation}
 */
export const getCarOBB = (position, rotationY, carBoxSize) => {
  const halfWidth = carBoxSize.width / 2
  const halfHeight = carBoxSize.height / 2
  const halfDepth = carBoxSize.depth / 2

  // Car's 8 corner points (local coordinate system)
  // 汽车的8个角点（本地坐标系）
  const localCorners = [
    new THREE.Vector3(-halfWidth, -halfHeight, -halfDepth),
    new THREE.Vector3(halfWidth, -halfHeight, -halfDepth),
    new THREE.Vector3(halfWidth, -halfHeight, halfDepth),
    new THREE.Vector3(-halfWidth, -halfHeight, halfDepth),
    new THREE.Vector3(-halfWidth, halfHeight, -halfDepth),
    new THREE.Vector3(halfWidth, halfHeight, -halfDepth),
    new THREE.Vector3(halfWidth, halfHeight, halfDepth),
    new THREE.Vector3(-halfWidth, halfHeight, halfDepth),
  ]

  // Apply rotation
  // 应用旋转
  const quat = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(0, rotationY, 0),
  )
  const worldCorners = localCorners.map((c) =>
    c.clone().applyQuaternion(quat).add(position),
  )
  
  return {
    corners: worldCorners,
    box: new THREE.Box3().setFromPoints(worldCorners),
    center: position.clone(),
    rotation: rotationY
  }
}

/**
 * Get car's key test points for precise collision detection
 * 获取汽车的关键检测点（用于精确碰撞检测）
 * 
 * @param {THREE.Vector3} position - Car position
 * @param {number} rotationY - Y-axis rotation
 * @param {Object} carBoxSize - Car bounding box size
 * @returns {Object} Test points {bottom, top, all}
 */
export const getCarTestPoints = (position, rotationY, carBoxSize) => {
  const halfWidth = carBoxSize.width / 2
  const halfHeight = carBoxSize.height / 2
  const halfDepth = carBoxSize.depth / 2

  // Key points at car bottom (4 corners + center)
  // 汽车底部的关键点（4个角 + 中心）
  const bottomPoints = [
    new THREE.Vector3(-halfWidth, -halfHeight, -halfDepth), // Front left / 前左
    new THREE.Vector3(halfWidth, -halfHeight, -halfDepth),   // Front right / 前右
    new THREE.Vector3(halfWidth, -halfHeight, halfDepth),    // Back right / 后右
    new THREE.Vector3(-halfWidth, -halfHeight, halfDepth),   // Back left / 后左
    new THREE.Vector3(0, -halfHeight, 0),                    // Center / 中心
  ]

  // Key points at car top
  // 汽车顶部的关键点
  const topPoints = [
    new THREE.Vector3(0, halfHeight, 0), // Top center / 顶部中心
  ]

  const quat = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(0, rotationY, 0),
  )

  const worldBottomPoints = bottomPoints.map((p) =>
    p.clone().applyQuaternion(quat).add(position),
  )
  const worldTopPoints = topPoints.map((p) =>
    p.clone().applyQuaternion(quat).add(position),
  )

  return {
    bottom: worldBottomPoints,
    top: worldTopPoints,
    all: [...worldBottomPoints, ...worldTopPoints]
  }
}

/**
 * Check boundary collision
 * 检查边界碰撞
 * 
 * @param {THREE.Vector3} position - Position to check
 * @param {Object} terrainBounds - Terrain bounds {minX, maxX, minZ, maxZ}
 * @returns {boolean} True if collision detected
 */
export const checkBoundaryCollision = (position, terrainBounds) => {
  if (!terrainBounds) return false
  
  const margin = 1
  const minX = terrainBounds.minX + margin
  const maxX = terrainBounds.maxX - margin
  const minZ = terrainBounds.minZ + margin
  const maxZ = terrainBounds.maxZ - margin

  return (
    position.x < minX ||
    position.x > maxX ||
    position.z < minZ ||
    position.z > maxZ
  )
}

/**
 * Collect collidable objects from terrain data
 * 从地形数据中收集可碰撞对象
 * 
 * @param {Object} terrainData - Terrain data with object tree
 * @returns {Array} Array of collidable mesh objects
 */
export const collectCollidableObjects = (terrainData) => {
  if (!terrainData || !terrainData.object) return []
  
  const objectsToCheck = []
  terrainData.object.traverse((child) => {
    if (child.isMesh) {
      const name = child.name.toLowerCase()
      
      // Exclude car itself
      // 排除汽车自身
      if (name.includes('car') || name.includes('汽车')) {
        return
      }
      
      // Exclude water (can enter)
      // 排除水体（可以进入）
      const material = Array.isArray(child.material) ? child.material[0] : child.material
      const materialName = material?.name?.toLowerCase() || ''
      
      const isWater = name.includes('water') || name.includes('pond') || name.includes('水') ||
                     materialName.includes('pond') || materialName.includes('water')
      
      if (!isWater) {
        objectsToCheck.push(child)
      }
    }
  })
  
  return objectsToCheck
}

/**
 * Check collision between car and a mesh
 * 检查汽车与网格的碰撞
 * 
 * @param {THREE.Mesh} mesh - Mesh to check
 * @param {Object} carOBB - Car OBB data
 * @param {number} carBottom - Car bottom Y coordinate
 * @param {number} maxClimbHeight - Maximum climbable height
 * @param {THREE.Vector3} position - Car position
 * @param {THREE.Raycaster} raycaster - Raycaster instance
 * @returns {boolean} True if collision detected
 */
export const checkMeshCollision = (mesh, carOBB, carBottom, maxClimbHeight, position, raycaster) => {
  if (!mesh.geometry) return false
  
  // Quick AABB detection (broad phase)
  // 快速 AABB 检测（粗检测）
  const meshBox = new THREE.Box3().setFromObject(mesh)
  if (!carOBB.box.intersectsBox(meshBox)) return false
  
  const obstacleTop = meshBox.max.y
  
  // If obstacle top is below car bottom, can pass over
  // 如果障碍物顶部在汽车底部下方，可以跨越
  if (obstacleTop < carBottom) return false
  
  // Calculate height difference
  // 计算高度差
  const heightDifference = obstacleTop - carBottom
  
  // If height difference is within climbable range, allow climbing
  // 如果高度差在可爬范围内，允许翻越
  if (heightDifference > 0 && heightDifference <= maxClimbHeight) return false
  
  // Use raycast for precise detection
  // 使用射线检测精确判断
  if (heightDifference > maxClimbHeight || carBottom < obstacleTop) {
    const carBottomPoint = position.clone()
    carBottomPoint.y = carBottom
    const rayOrigin = carBottomPoint.clone()
    rayOrigin.y = obstacleTop + 1
    raycaster.set(rayOrigin, new THREE.Vector3(0, -1, 0))
    raycaster.far = meshBox.max.y - meshBox.min.y + 2
    const intersects = raycaster.intersectObject(mesh, true)
    
    if (intersects.length > 0) {
      const actualHeightDiff = intersects[0].point.y - carBottom
      if (actualHeightDiff > 0 && actualHeightDiff <= maxClimbHeight) return false
      if (actualHeightDiff < 0.1 || actualHeightDiff > maxClimbHeight) return true
    } else if (heightDifference > maxClimbHeight) {
      return true
    }
  }
  
  return false
}

