/**
 * Car Movement Utilities
 * 汽车移动工具函数
 * 
 * Handles car movement, rotation, and camera following
 * 处理汽车移动、旋转和相机跟随
 */

import * as THREE from 'three'

/**
 * Calculate car movement position
 * 计算汽车移动位置
 * 
 * @param {THREE.Object3D} car - Car object
 * @param {number} speed - Current speed
 * @param {number} rotationY - Y-axis rotation
 * @param {Function} checkBoundary - Boundary collision check function
 * @param {Function} checkCollision - Object collision check function
 * @returns {THREE.Vector3} New position
 */
export const calculateMovement = (car, speed, rotationY, checkBoundary, checkCollision) => {
  let newPosition = car.position.clone()
  
  if (Math.abs(speed) > 0.01) {
    // Calculate movement direction based on rotation
    // 根据旋转计算移动方向
    const dir = new THREE.Vector3(0, 0, 1)
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY)

    newPosition = car.position.clone().add(dir.multiplyScalar(speed))

    // Check collisions
    // 检查碰撞
    if (checkBoundary(newPosition) || checkCollision(newPosition, rotationY)) {
      newPosition = car.position.clone()
    }
  }
  
  return newPosition
}

/**
 * Update camera to follow car
 * 更新相机跟随汽车
 * 
 * @param {THREE.Camera} camera - Camera object
 * @param {THREE.Vector3} carPosition - Car position
 * @param {number} carRotationY - Car Y-axis rotation
 */
export const updateCamera = (camera, carPosition, carRotationY) => {
  // Camera offset from car (behind and above)
  // 相机相对于汽车的偏移（后方和上方）
  const offset = new THREE.Vector3(0, 8, 12)
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), carRotationY)
  const targetPos = carPosition.clone().add(offset)

  // Smooth camera movement using lerp
  // 使用线性插值实现平滑的相机移动
  camera.position.lerp(targetPos, 0.1)
  camera.lookAt(carPosition)
}

/**
 * Calculate rotation amount based on speed
 * 根据速度计算转向量
 * 
 * @param {number} speed - Current speed
 * @param {number} maxSpeed - Maximum speed
 * @param {number} baseRotationSpeed - Base rotation speed
 * @returns {number} Rotation amount
 */
export const calculateRotationAmount = (speed, maxSpeed, baseRotationSpeed) => {
  // Base rotation speed
  // 基础转向速度
  const baseTurn = baseRotationSpeed
  
  // Rotation increases slightly with speed, but minimum 0.7x
  // 转向随速度略微增强，但保证至少有 0.7 倍
  const speedFactor = 0.7 + (Math.abs(speed) / maxSpeed) * 0.6
  
  return baseTurn * speedFactor
}

