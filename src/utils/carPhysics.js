/**
 * Car Physics Utilities
 * 汽车物理系统工具函数
 * 
 * Implements spring-damping system for realistic car suspension
 * 实现弹簧阻尼系统，模拟真实的汽车悬挂效果
 */

/**
 * Update car height using spring-damping physics system
 * 使用弹簧阻尼物理系统更新汽车高度
 * 
 * @param {THREE.Vector3} position - Car position (will be modified)
 * @param {Function} getTerrainInfo - Function to get terrain height at position
 * @param {Object} carBoxSize - Car bounding box size {width, height, depth}
 * @param {Object} currentHeight - Ref object for current height
 * @param {Object} previousHeight - Ref object for previous frame height
 * @param {Object} heightVelocity - Ref object for height velocity
 * @param {number} speed - Current car speed
 * @param {number} elapsedTime - Elapsed time from clock
 * @param {number} dt - Delta time
 * @param {number} springConstant - Spring constant (higher = tighter to terrain)
 * @param {number} damping - Damping coefficient (lower = more persistent vibration)
 * @param {number} mass - Car mass (lower = faster response)
 */
export const updateCarHeight = (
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
) => {
  const terrainInfo = getTerrainInfo(position)
  if (!terrainInfo) {
    position.y = currentHeight.current
    return
  }

  // Car bottom offset from terrain surface
  // 汽车底部与地形表面的偏移量
  const carBottomOffset = carBoxSize.height / 2 + 0.05
  const targetHeight = terrainInfo.height + carBottomOffset
  const heightDifference = targetHeight - currentHeight.current

  // Fast convergence for large height differences
  // 高度差过大时快速收敛
  if (Math.abs(heightDifference) > 1) {
    currentHeight.current = targetHeight
    heightVelocity.current = 0
    previousHeight.current = targetHeight
  } else {
    // Calculate terrain slope change (affects vibration intensity)
    // 计算地形坡度变化（影响震动强度）
    const heightChange = targetHeight - previousHeight.current
    const speedFactor = Math.abs(speed) / 0.15 // Normalize to max speed

    // Terrain roughness: calculated from height change and speed
    // 地形粗糙度：根据高度变化和速度计算
    // Faster speed + larger height change = stronger vibration
    // 速度越快，地形变化越大，震动越强
    const terrainRoughness = Math.abs(heightChange) * (1 + speedFactor * 3)

    // Spring force = k * x (Hooke's Law) - keeps car close to terrain
    // 弹簧力 = k * x（胡克定律）- 让汽车紧贴地形
    const springForce = heightDifference * springConstant

    // Damping force = -damping * velocity - reduces vibration
    // 阻尼力 = -damping * velocity - 减少震动
    const dampingForce = -heightVelocity.current * damping * 15

    // Impact force (from terrain changes) - creates vibration
    // 地形冲击力（根据地形变化）- 产生震动
    // Larger impact when height changes, stronger at higher speeds
    // 高度变化时产生冲击，速度越快冲击越大
    const impactForce = terrainRoughness * 20 * (speedFactor + 0.5)

    // Total force = spring force + damping force + impact force
    // 总力 = 弹簧力 + 阻尼力 + 冲击力
    const totalForce = springForce + dampingForce + impactForce

    // Acceleration = F / m
    // 加速度 = F / m
    const acceleration = totalForce / mass

    // Update velocity: v = v + a * dt
    // 更新速度：v = v + a * dt
    heightVelocity.current += acceleration * dt

    // Apply damping decay (natural vibration decay)
    // 应用阻尼衰减（让震动自然衰减）
    heightVelocity.current *= Math.pow(damping, dt * 60)

    // Update height: h = h + v * dt
    // 更新高度：h = h + v * dt
    currentHeight.current += heightVelocity.current * dt

    // Limit height velocity to prevent excessive vibration
    // 限制高度变化速度，避免过度震动
    heightVelocity.current = Math.max(-5, Math.min(5, heightVelocity.current))

    // Add extra vibration effect based on speed
    // 根据速度添加额外的震动效果
    if (Math.abs(speed) > 0.01) {
      const vibration = Math.sin(elapsedTime * 10 + speedFactor * 5) * 0.02 * speedFactor
      currentHeight.current += vibration
    }
  }

  // Apply height to position
  // 应用高度到位置
  position.y = currentHeight.current
  previousHeight.current = targetHeight
}

