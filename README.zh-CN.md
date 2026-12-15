<div align="center">

# LumaDot

**零依赖 WebGL2 半色调液态光波着色器 · AI 生图加载动效引擎**

*4D Simplex 无缝循环 · 双重域扭曲 · 同轴棱镜色散 · 旋转半色调网点矩阵*

[English](./README.md) · [简体中文](./README.zh-CN.md)

<br />

<img src="./assets/preview.png" alt="LumaDot 实时调参台预览" width="860" />

</div>

---

## 项目简介

**LumaDot** 复刻了现代 AI 生图界面（如 Google Gemini App 生成图片等待过程）标志性的**半色调液态色散光波（Halftone Liquid Wave）**视觉特效。

全项目基于**原生 WebGL2（`#version 300 es`）编写，零第三方依赖、零构建步骤**：既内置了开箱即用的 **11 参数实时可视化调参台（Playground）**，也将底层渲染管线抽离成了不足 `10 KB` 的独立引擎 [`src/lumadot.js`](./src/lumadot.js)，方便直接嵌入任意 Web / React / Vue AI 应用中作为生图占位加载卡片。

## 核心技术特性

- **10.00 秒严格无缝循环** — 利用 **4D Simplex 噪声**在第 3、4 维空间走闭合圆周采样，数学上保证首尾 100% 无缝衔接，无任何跳帧或交叉淡化痕迹。
- **双重域扭曲（Double Domain Warping）** — 两层级联低频 4D 空间扭曲叠加柔和旋涡分量，在保留约 50% 深邃丝绒暗谷微孔质感的同时，卷起宽缓丝滑的液态光浪。
- **同轴光学棱镜色散** — 严格沿局部流体旋涡法向对 `R / G / B` 三通道做连续折射偏移，使波峰核心呈现温润香槟炽白，一侧舒展为暖琥珀与珊瑚橘红，另一侧渐变为冷调雾霾蓝紫。
- **双通道 FBO 高性能架构（稳锁 60 / 120 FPS）** — Pass 1 先在 `256×256` 离屏帧缓冲（优先 `RGBA16F` 半浮点线性过滤，自动兼容回退 `RGBA8`）计算连续色散流体场，减少约 **96%** 片元噪声开销；Pass 2 在主画布渲染高分屏抗锯齿半色调网点、底层 OLED 柔光漫反射以及圆角矩形 SDF 羽化暗角。
- **零构建即开即用** — 根目录 `index.html` 既可直接推送到 GitHub 开启 **GitHub Pages** 在线预览，也支持在本地直接双击打开（`file://`）。

---

## 快速上手

### 1. 运行可视化调参工作台

直接双击打开根目录的 `index.html`，或启动任意静态服务：

```bash
npx serve . -l 8765
# 或使用 Python
python -m http.server 8765
```

**快捷键：**
- `R` — 平滑插值重组全新的随机 4D 流体形态
- `Space` — 暂停 / 继续循环动画

### 2. 嵌入到你的前端项目

将 [`src/lumadot.js`](./src/lumadot.js) 引入页面即可（完整最小示例见 [`examples/minimal-card.html`](./examples/minimal-card.html)）：

```html
<canvas id="ai-loader" style="width: 360px; height: 360px;"></canvas>

<script src="./src/lumadot.js"></script>
<script>
  const loader = new LumaDot("#ai-loader", {
    gridDensity: 95,
    rotation: 10.0,
    chromatic: 0.85,
    loopSpeed: 0.5,
  });

  // 运行时动态修改任意参数（可直接传入调参台导出的 JSON）
  // loader.setParams({ chromatic: 1.15, liquidSwirl: 0.6 });

  // 平滑随机重组流体波形
  // loader.randomize();

  // 组件卸载时释放 WebGL 显存与监听器
  // loader.destroy();
</script>
```

---

## 参数一览（共 11 项）

| 参数字段 | 面板名称 | 默认值 | 推荐范围 | 作用说明 |
| :--- | :--- | :---: | :---: | :--- |
| `gridDensity` | 网格密度 | `95` | `30 – 140` | 卡片单边横跨的半色调网点列数 |
| `rotation` | 旋转角度 | `10.0` | `0° – 90°` | 半色调点阵网屏旋转角（避开横平竖直呆板感） |
| `chromatic` | 色散强度 | `0.85` | `0.00 – 2.50` | 同轴 R/G/B 棱镜色散偏移幅度（`0` 为纯净银白波浪） |
| `loopSpeed` | 循环速度 | `0.50` | `0.25x – 3.00x` | 10 秒无缝循环的播放速率倍率 |
| `edgeFeather` | 圆角羽化 | `0.048` | `0.002 – 0.075` | 圆角卡片外边缘 SDF 柔和羽化过渡宽度 |
| `liquidSwirl` | 流体翻滚度 | `0.38` | `0.00 – 2.50` | 第二重域扭曲的涡流旋转与折叠强度 |
| `fluidScale` | 液团尺度 | `0.60` | `0.25 – 3.00` | 液态光团的宏观空间尺度（越大液团越宽广柔和） |
| `liquidSheen` | 液面高光感 | `0.55` | `0.00 – 1.20` | 波峰交叠核心的丝绸镜面香槟高光强度 |
| `dotScale` | 网点最大半径 | `0.43` | `0.15 – 0.72` | 单个网格单元内网点膨胀的最大半径比例 |
| `cornerRadius` | 圆角半径 | `0.180` | `0.000 – 0.500` | 圆角正方形 SDF 圆角曲率半径 |
| `innerVignette` | 内边缘暗角 | `0.110` | `0.000 – 0.300` | 卡片内周暗角压暗与边缘网点收缩衰减幅度 |

---

## 目录结构

```text
lumadot/
├── index.html                 # 零构建交互式调参工作台（兼容 GitHub Pages 与本地双击直开）
├── src/
│   └── lumadot.js             # 独立零依赖 WebGL2 核心渲染引擎 (UMD / 全局 LumaDot)
├── playground/
│   ├── playground.css         # 暗色工作台与滑块控件样式
│   └── playground.js          # 11 参数实时绑定、时间轴 Scrub 与 JSON 导出逻辑
├── examples/
│   └── minimal-card.html      # 20 行极简 AI 生图加载卡片嵌入示例
├── assets/
│   └── preview.png            # 渲染实拍预览图
└── LICENSE                    # MIT 开源许可证
```

## 开源许可

基于 [MIT License](./LICENSE) 开源发布。
