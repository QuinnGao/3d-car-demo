/**
 * useCarMovement Hook
 * 汽车移动控制 Hook
 * 
 * Handles car movement, speed, and rotation based on keyboard input
 * 处理基于键盘输入的汽车移动、速度和旋转
 */

import { useRef } from 'react'
import { calculateMovement, updateCamera, calculateRotationAmount } from '../utils/carMovement'

export const useCarMovement = () => {
  const speed = useRef(0)
  
  // Movement parameters
  // 移动参数
  const maxSpeed = 0.15        // Maximum forward speed / 最大前进速度
  const acceleration = 0.01   // Acceleration rate / 加速度
  const deceleration = 0.02   // Deceleration rate / 减速度
  const rotationSpeed = 0.03  // Base rotation speed / 基础转向速度

  /**
   * Handle keyboard input and update speed
   * 处理键盘输入并更新速度
   */
  const handleKeyboardInput = (keys) => {
    let forwardKey = false
    let backwardKey = false
    let leftKey = false
    let rightKey = false

    // Support both event.key and event.code for different keyboard layouts
    // 同时支持 event.key 和 event.code，兼容不同键盘布局
    if (keys.current['w'] || keys.current['W'] || keys.current['KeyW']) forwardKey = true
    if (keys.current['s'] || keys.current['S'] || keys.current['KeyS']) backwardKey = true
    if (keys.current['a'] || keys.current['A'] || keys.current['KeyA']) leftKey = true
    if (keys.current['d'] || keys.current['D'] || keys.current['KeyD']) rightKey = true

    // Update speed
    // 更新速度
    if (forwardKey) {
      speed.current = Math.min(speed.current + acceleration, maxSpeed)
    } else if (backwardKey) {
      speed.current = Math.max(speed.current - acceleration, -maxSpeed * 0.5)
    } else {
      if (speed.current > 0) {
        speed.current = Math.max(0, speed.current - deceleration)
      } else if (speed.current < 0) {
        speed.current = Math.min(0, speed.current + deceleration)
      }
    }

    return { forwardKey, backwardKey, leftKey, rightKey }
  }

  /**
   * Update car rotation
   * 更新汽车旋转
   */
  const updateRotation = (car, leftKey, rightKey) => {
    const turnAmount = calculateRotationAmount(speed.current, maxSpeed, rotationSpeed)
    
    if (leftKey) car.rotation.y += turnAmount
    if (rightKey) car.rotation.y -= turnAmount
  }

  /**
   * Calculate new position
   * 计算新位置
   */
  const calculateNewPosition = (car, checkBoundary, checkCollision) => {
    return calculateMovement(
      car,
      speed.current,
      car.rotation.y,
      checkBoundary,
      checkCollision
    )
  }

  /**
   * Update camera to follow car
   * 更新相机跟随汽车
   */
  const followCamera = (camera, carPosition, carRotationY) => {
    updateCamera(camera, carPosition, carRotationY)
  }

  return {
    speed,
    maxSpeed,
    acceleration,
    deceleration,
    rotationSpeed,
    handleKeyboardInput,
    updateRotation,
    calculateNewPosition,
    followCamera
  }
}

