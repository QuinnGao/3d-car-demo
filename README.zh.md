# 3D 驾驶游戏

基于 React 和 Three.js 创建的 3D 驾驶游戏，具有真实的物理效果、地形跟随和碰撞检测功能。

---

## 功能特性

### 核心功能

- 🗺️ **3D 地形渲染**
  - 从 GLB 模型加载地形
  - 动态地形高度检测
  - 带透明度的水体渲染

- 🚗 **汽车控制**
  - WASD 键盘控制
  - 带弹簧阻尼的真实物理系统
  - 地形跟随与震动效果
  - 仅 Y 轴旋转

- 💥 **碰撞检测**
  - OBB 定向包围盒碰撞检测
  - 动态物体检测
  - 可攀爬障碍物（最高汽车高度的80%）
  - 边界碰撞防护

- 📷 **相机系统**
  - 平滑相机跟随
  - 第三人称视角

---

## 控制说明

| 按键 | 动作 | 描述 |
|-----|------|------|
| **W** | 前进 | 向前加速 |
| **S** | 后退 | 倒车 |
| **A** | 左转 | 向左转向 |
| **D** | 右转 | 向右转向 |

---

## 安装和运行

### 前置要求

- Node.js 16+ 
- npm 或 yarn

### 步骤

1. **安装依赖**
   ```bash
   npm install
   ```

2. **启动开发服务器**
   ```bash
   npm run dev
   ```

3. **在浏览器中打开**
   - 通常在 `http://localhost:5173`

---

## 项目结构

```
match-3-game/
├── public/
│   ├── car.glb          # 汽车模型
│   └── terrain.glb      # 地形模型
├── src/
│   ├── components/      # React 组件
│   │   ├── Scene.jsx    # 主场景组件
│   │   ├── Terrain.jsx  # 地形组件
│   │   └── Car.jsx      # 汽车组件
│   ├── hooks/           # 自定义 React Hooks
│   │   ├── useKeyboardControls.js  # 键盘输入
│   │   ├── useCarPhysics.js        # 汽车物理系统
│   │   ├── useCarMovement.js       # 汽车移动控制
│   │   ├── useCarCollision.js      # 碰撞检测
│   │   └── useTerrainInfo.js       # 地形信息
│   ├── utils/           # 工具函数
│   │   ├── carPhysics.js           # 物理计算
│   │   ├── carMovement.js          # 移动计算
│   │   ├── collisionDetection.js   # 碰撞检测逻辑
│   │   └── terrainUtils.js         # 地形工具
│   ├── App.jsx          # 主应用组件
│   ├── App.css          # 样式文件
│   └── main.jsx         # 入口文件
├── package.json
├── vite.config.js
└── README.md
```

---

## 代码组织

### 组件

#### `Car.jsx`
主要的汽车组件，协调物理、移动和碰撞检测。

#### `Terrain.jsx`
处理地形加载、边界计算和水体材质设置。包含水体波纹动画。

#### `Scene.jsx`
主场景组件，管理地形和汽车。

### Hooks

#### `useCarPhysics`
管理汽车物理系统，包括高度、速度和弹簧阻尼系统。

#### `useCarMovement`
处理基于键盘输入的汽车移动、速度和旋转。

#### `useCarCollision`
提供边界和物体的碰撞检测。

#### `useTerrainInfo`
提供指定位置的地形高度和法线信息。

### 工具函数

#### `carPhysics.js`
弹簧阻尼物理系统，实现真实的汽车悬挂效果。

#### `carMovement.js`
移动计算、相机跟随和旋转。

#### `collisionDetection.js`
OBB 碰撞检测、边界检查和物体收集。

#### `terrainUtils.js`
使用射线检测的地形高度检测。

---

## 物理系统

汽车使用**弹簧阻尼系统**模拟真实的悬挂效果：

- **弹簧力**: `F = k * x`（胡克定律）
  - 让汽车紧贴地形
  - `springConstant = 200`

- **阻尼力**: `F = -damping * velocity`
  - 减少震动
  - `damping = 0.7`

- **冲击力**: 基于地形粗糙度和速度
  - 地形变化时产生震动
  - 速度越快冲击越大

- **质量**: `mass = 0.5`
  - 质量越小响应越快

---

## 碰撞检测

### OBB（定向包围盒）

汽车使用 OBB 进行比 AABB 更精确的碰撞检测：

1. **粗检测**: AABB 相交测试
2. **精确检测**: 基于射线的高度检查
3. **可攀爬高度**: 最高汽车高度的80%

### 动态物体检测

- 自动检测场景中所有非水体、非汽车的网格
- 无需手动注册物体

---

## 技术栈

- **React 18** - UI 框架
- **Three.js** - 3D 图形库
- **@react-three/fiber** - Three.js 的 React 渲染器
- **@react-three/drei** - 实用工具集
- **Vite** - 构建工具

---

## 开发说明

### 添加新功能

1. **新物理参数**
   - 修改 `useCarPhysics.js` hook

2. **新移动控制**
   - 修改 `useCarMovement.js` hook

3. **新碰撞类型**
   - 扩展 `collisionDetection.js` 工具函数

### 性能优化

- 碰撞检测在精确检测（射线）前使用粗检测（AABB）
- 地形高度检测每帧缓存
- 仅在需要时动态收集物体

---

## 许可证

MIT

---

## 贡献

欢迎贡献！请随时提交 Pull Request。

