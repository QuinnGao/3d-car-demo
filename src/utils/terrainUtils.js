/**
 * Terrain Utilities
 * 地形工具函数
 * 
 * Handles terrain height detection and information retrieval
 * 处理地形高度检测和信息获取
 */

import * as THREE from 'three'

/**
 * Get terrain information at given position using raycast
 * 使用射线检测获取指定位置的地形信息
 * 
 * @param {THREE.Vector3} position - Position to check
 * @param {Object} terrainData - Terrain data with meshes
 * @param {THREE.Raycaster} raycaster - Raycaster instance
 * @returns {Object|null} Terrain info {height, normal, point} or null
 */
export const getTerrainInfo = (position, terrainData, raycaster) => {
  if (!terrainData || !terrainData.meshes || terrainData.meshes.length === 0) {
    return null
  }

  // Cast ray downward from above position
  // 从位置上方向下投射射线
  const origin = position.clone()
  origin.y += 20
  raycaster.set(origin, new THREE.Vector3(0, -1, 0))
  const hits = raycaster.intersectObjects(terrainData.meshes, true)
  
  if (hits.length === 0) return null
  
  const hit = hits[0]
  return {
    height: hit.point.y,
    normal: hit.face 
      ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize() 
      : new THREE.Vector3(0, 1, 0),
    point: hit.point.clone()
  }
}

