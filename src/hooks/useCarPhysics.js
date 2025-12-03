/**
 * useCarPhysics Hook
 * 汽车物理系统 Hook
 * 
 * Manages car physics including height, velocity, and spring-damping system
 * 管理汽车物理系统，包括高度、速度和弹簧阻尼系统
 */

import { useRef } from 'react'
import { updateCarHeight } from '../utils/carPhysics'

export const useCarPhysics = () => {
  // Physics system refs
  // 物理系统引用
  const heightVelocity = useRef(0)      // Height change velocity / 高度变化速度
  const currentHeight = useRef(0)       // Current height / 当前高度
  const previousHeight = useRef(0)      // Previous frame height / 上一帧高度
  
  // Physics parameters
  // 物理参数
  const springConstant = 200  // Spring constant (higher = tighter to terrain) / 弹簧常数（增大让汽车更紧贴）
  const damping = 0.7         // Damping coefficient (lower = more persistent vibration) / 阻尼系数（减小让震动更持久）
  const mass = 0.5            // Mass (lower = faster response) / 质量（减小让响应更快）

  /**
   * Update car height using physics system
   * 使用物理系统更新汽车高度
   */
  const updateHeight = (
    position,
    getTerrainInfo,
    carBoxSize,
    speed,
    elapsedTime,
    dt
  ) => {
    updateCarHeight(
      position,
      getTerrainInfo,
      carBoxSize,
      currentHeight,
      previousHeight,
      heightVelocity,
      speed,
      elapsedTime,
      dt,
      springConstant,
      damping,
      mass
    )
  }

  /**
   * Initialize car height
   * 初始化汽车高度
   */
  const initializeHeight = (targetHeight) => {
    currentHeight.current = targetHeight
    previousHeight.current = targetHeight
    heightVelocity.current = 0
  }

  return {
    currentHeight,
    previousHeight,
    heightVelocity,
    updateHeight,
    initializeHeight,
    springConstant,
    damping,
    mass
  }
}

