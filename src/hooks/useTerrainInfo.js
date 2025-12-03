/**
 * useTerrainInfo Hook
 * 地形信息 Hook
 * 
 * Provides terrain height and normal information at given positions
 * 提供指定位置的地形高度和法线信息
 */

import { useCallback } from 'react'
import { getTerrainInfo } from '../utils/terrainUtils'

export const useTerrainInfo = (terrainData, raycaster) => {
  /**
   * Get terrain information at position
   * 获取位置的地形信息
   */
  const getTerrainInfoAt = useCallback(
    (position) => {
      return getTerrainInfo(position, terrainData, raycaster.current)
    },
    [terrainData, raycaster],
  )

  return { getTerrainInfo: getTerrainInfoAt }
}
