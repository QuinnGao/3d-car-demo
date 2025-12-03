/**
 * useCarCollision Hook
 * 汽车碰撞检测 Hook
 *
 * Handles collision detection for boundaries and objects
 * 处理边界和物体的碰撞检测
 */

import { useCallback } from "react";
import { getCarOBB, checkBoundaryCollision, collectCollidableObjects, checkMeshCollision } from "../utils/collisionDetection";

export const useCarCollision = (terrainData, carBoxSize, raycaster) => {
  /**
   * Check object collision
   * 检查物体碰撞
   */
  const checkObjectCollision = useCallback(
    (position, rotationY) => {
      const objectsToCheck = collectCollidableObjects(terrainData);
      if (objectsToCheck.length === 0) return false;

      const carOBB = getCarOBB(position, rotationY, carBoxSize);
      const carBottom = carOBB.box.min.y;
      const maxClimbHeight = carBoxSize.height * 0.8; // 80% of car height / 汽车高度的50%

      for (const mesh of objectsToCheck) {
        if (checkMeshCollision(mesh, carOBB, carBottom, maxClimbHeight, position, raycaster.current)) {
          return true;
        }
      }
      return false;
    },
    [terrainData, carBoxSize, raycaster]
  );

  /**
   * Check boundary collision
   * 检查边界碰撞
   */
  const checkBoundary = useCallback((position, terrainBounds) => {
    return checkBoundaryCollision(position, terrainBounds);
  }, []);

  return {
    checkObjectCollision,
    checkBoundary,
  };
};
