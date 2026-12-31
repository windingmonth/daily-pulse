# STAR VIPER 3D — 雷电星际战机

基于 **Three.js + Vite + TypeScript** 的低多边形 2.5D 竖版卷轴射击小游戏。零外部模型、零贴图、零音效素材，所有材质与 WebAudio 音效均为程序化生成。

## 文件结构

```text
game/
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
└─ src/
   ├─ main.ts              # 入口挂载
   ├─ style.css            # HUD / 虚拟摇杆 / 三选一强化界面样式
   └─ game/
      ├─ types.ts          # 共享类型、边界常量、道具元数据
      ├─ objectPool.ts     # 泛型对象池（避免 GC 与频繁创建销毁）
      ├─ collision.ts      # 手写球形 / AABB 碰撞检测（无物理引擎）
      ├─ materials.ts      # 程序化 Canvas 贴图与低多边形材质
      ├─ audio.ts          # WebAudio 合成音效
      ├─ scene.ts          # 渲染器、倾斜俯视相机、星空、雾效、滚动网格、震屏
      ├─ particles.ts      # 对象池化爆炸碎片与冲击波环
      ├─ bullet.ts         # 对象池化子弹与拖尾（含追踪导弹）
      ├─ player.ts         # 玩家战机、护盾穹顶、僚机浮游炮与自动射击
      ├─ enemy.ts          # 6 种敌机（侦察/脉冲/突击/重装/精英/Boss）
      ├─ pickup.ts         # 6 种掉落道具与经验晶体磁吸
      ├─ waveSpawner.ts    # 参数化无限波次生成器（D = 1 + t/60 + kills/100）
      ├─ upgradeSystem.ts  # 经验曲线与三选一肉鸽强化系统
      ├─ ui.ts             # HTML/CSS 覆盖层 HUD 与移动端虚拟摇杆
      └─ engine.ts         # 主循环、输入与状态机编排
```

## 本地运行与构建

```bash
cd game
npm install
npm run dev        # 启动开发服务器（http://localhost:5173）
npm run build      # 独立构建到 dist/
npm run build:site # 构建到 ../public/raiden/ 供 Daily Pulse 网站 /game 路由加载
```
