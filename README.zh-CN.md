<div align="center">

# LumaDot

**零依赖 WebGL2 半色调液态光波着色器 · AI 生图加载与丝滑出图揭晓组件库**

*React · Vue 3 · Svelte · Web Component (`<luma-dot>`) · 原生 JS / TypeScript*

[![npm version](https://img.shields.io/npm/v/lumadot?color=4e7aff&label=npm)](https://www.npmjs.com/package/lumadot)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

[English](./README.md) · [简体中文](./README.zh-CN.md)

<br />

<img src="./assets/preview.png" alt="LumaDot 实时调参台预览" width="860" />

</div>

---

## 项目简介

**LumaDot** 1:1 复刻了现代 AI 生图界面（如 Google Gemini App 生成图片等待过程）标志性的**半色调液态色散光波（Halftone Liquid Wave）**视觉特效，并内置 **GPU 级生图完成丝滑溶解揭晓（Image Reveal）**、**零闪烁响应式 Uniform 调参**与**全主流前端框架封装**。

底层基于**原生 WebGL2（`#version 300 es`）编写，零运行时第三方依赖**：既提供开箱即用的 **11 参数可视化调参工作台（支持一键导出各框架代码）**，也发布了包含完整 TypeScript 类型声明（`.d.ts`）的多入口 npm 标准包。

## 核心亮点

- **调参台 JSON 一键透传 & 单属性响应式绑定** — 在网页调参台调出满意效果后，既可 `<LumaDot params={copiedJson} />` 一键还原，也可将任意参数绑定到业务状态实时渐变（内部仅更新 GPU Uniform，绝不销毁重建 WebGL 画布）。
- **GPU 出图丝滑揭晓（`imageSrc` + `revealed`）** — 生图中展示彩色流体网点；图片 URL 返回后，光波网点随流体波峰自然膨胀聚拢并丝滑溶解为真实高清图片（内置 `object-fit: cover` 比例自适应），揭晓完成后自动停帧进入 **0% GPU 静默态**。
- **双通道 FBO 高性能架构 + 离屏自动休眠** — `256×256` 离屏流体缓冲减少约 **96%** 片元噪声计算开销，稳锁 **60 / 120 FPS**；默认开启 `IntersectionObserver` 离屏与后台标签页自动休眠（0 算力浪费），并支持 `maxFps` 帧率上限。
- **主流前端框架全覆盖** — 内置 `lumadot/react`（兼容 React 18/19 与 Next.js App Router）、`lumadot/vue`（Vue 3 / Nuxt 3）、`lumadot/svelte`（Svelte 4 / 5）、`lumadot/element`（`<luma-dot>` 原生 Web Component，通吃 Angular / Solid / Astro / HTML）与原生 `lumadot`。

---

## 安装

```bash
npm install lumadot
# 或使用 pnpm / yarn
pnpm add lumadot
```

---

## 多框架快速上手

### 1. React / Next.js (`lumadot/react`)

内置 `"use client"` 标记，支持传 `params` 预设对象或任意响应式属性：

```tsx
import { LumaDot } from "lumadot/react";

export function AiImageCard({ imageUrl, isGenerating }: { imageUrl?: string; isGenerating: boolean }) {
  return (
    <LumaDot
      width={360}
      height={360}
      gridDensity={95}
      chromatic={isGenerating ? 0.85 : 0.25}
      loopSpeed={isGenerating ? 0.65 : 0.35}
      cornerRadius={0.18}
      imageSrc={imageUrl}
      revealed={Boolean(imageUrl)}
    />
  );
}
```

### 2. Vue 3 / Nuxt 3 (`lumadot/vue`)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { LumaDot } from "lumadot/vue";

const imageUrl = ref("");
</script>

<template>
  <LumaDot
    :width="360"
    :height="360"
    :grid-density="95"
    :chromatic="0.85"
    :corner-radius="0.18"
    :image-src="imageUrl"
    :revealed="Boolean(imageUrl)"
  />
</template>
```

### 3. Svelte 4 & Svelte 5 (`lumadot/svelte`)

```svelte
<script lang="ts">
  import { lumadot } from "lumadot/svelte";
  export let imageUrl = "";
</script>

<canvas
  style="width: 360px; height: 360px;"
  use:lumadot={{
    gridDensity: 95,
    chromatic: 0.85,
    cornerRadius: 0.18,
    imageSrc: imageUrl,
    revealed: Boolean(imageUrl),
  }}
/>
```

### 4. Web Component (`lumadot/element`) — Angular / Solid / Astro / 原生 HTML / CDN

无需任何框架编译依赖，注册 `<luma-dot>` 自定义标签即可在任意框架或静态网页中使用：

```html
<script type="module">
  import "lumadot/element";
  // 或直接通过 CDN 引入：
  // <script src="https://unpkg.com/lumadot/dist/element.global.js"></script>
</script>

<luma-dot
  style="width: 360px; height: 360px;"
  grid-density="95"
  chromatic="0.85"
  corner-radius="0.18"
  image-src="https://example.com/generated.png"
  revealed
></luma-dot>
```

### 5. 原生 JS / TypeScript (`lumadot`)

```ts
import { LumaDot } from "lumadot";

const loader = new LumaDot("#ai-loader", {
  gridDensity: 95,
  chromatic: 0.85,
  loopSpeed: 0.5,
});

// 当生图接口返回图片 URL 后，丝滑溶解揭晓为真实照片：
await loader.setImage("https://example.com/generated.png");
```

---

## 可视化调参工作台（Playground）

双击打开根目录 `index.html`（或通过 GitHub Pages 访问），即可：
- 实时拖动 **11 项流体与网点滑块**；
- 点击 **「✨ 模拟出图揭晓」**（快捷键 `I`）或上传本地图片测试丝滑出图过渡；
- 点击右下角 **「导出组件代码」** 一键复制包含当前参数的 React / Vue 3 / Svelte / Web Component / Vanilla JS 代码。

---

## 参数与配置项一览

### 11 项着色器视觉参数

| 属性名 (`camelCase` / `kebab-case`) | 默认值 | 推荐范围 | 作用说明 |
| :--- | :---: | :---: | :--- |
| `gridDensity` / `grid-density` | `95` | `30 – 140` | 卡片单边横跨的半色调网点列数 |
| `rotation` | `10.0` | `0° – 90°` | 半色调点阵网屏旋转角 |
| `chromatic` | `0.85` | `0.00 – 2.50` | 同轴 R/G/B 棱镜色散偏移幅度（`0` 为纯净银白波浪） |
| `loopSpeed` / `loop-speed` | `0.50` | `0.25x – 3.00x` | 10 秒无缝循环的播放速率倍率 |
| `edgeFeather` / `edge-feather` | `0.048` | `0.002 – 0.075` | 圆角卡片外边缘 SDF 柔和羽化过渡宽度 |
| `liquidSwirl` / `liquid-swirl` | `0.38` | `0.00 – 2.50` | 第二重域扭曲的涡流旋转与折叠强度 |
| `fluidScale` / `fluid-scale` | `0.60` | `0.25 – 3.00` | 液态光团的宏观空间尺度 |
| `liquidSheen` / `liquid-sheen` | `0.55` | `0.00 – 1.20` | 波峰交叠核心的丝绸镜面香槟高光强度 |
| `dotScale` / `dot-scale` | `0.43` | `0.15 – 0.72` | 单个网格单元内网点膨胀的最大半径比例 |
| `cornerRadius` / `corner-radius` | `0.180` | `0.000 – 0.500` | 圆角正方形 SDF 圆角曲率半径 |
| `innerVignette` / `inner-vignette` | `0.110` | `0.000 – 0.300` | 卡片内周暗角压暗与边缘网点收缩衰减幅度 |

### 出图揭晓与性能控制属性

| 属性名 | 默认值 | 说明 |
| :--- | :---: | :--- |
| `params` | `undefined` | 直接透传调参台导出的 JSON 参数对象（单个同名属性优先级高于 `params`） |
| `imageSrc` | `undefined` | 生图完成后的目标图片 URL、`HTMLImageElement`、`HTMLCanvasElement` 或 `ImageBitmap` |
| `revealed` | `Boolean(imageSrc)` | 控制是否揭晓显示图片（设为 `false` 可逆向溶解退回流体网点态） |
| `revealDuration` | `1.15` | 出图溶解揭晓过渡时长（秒） |
| `pauseOffscreen` | `true` | 元素滚出视口或切到后台标签页时自动休眠暂停渲染，节省电量 |
| `maxFps` | `0` | 可选帧率上限（如 `30` 或 `60`）；默认 `0` 跟随屏幕原生刷新率 |
| `transparent` | `false` | 开启后圆角卡片外部区域输出透明 Alpha 通道，可悬浮在任意网页背景之上 |
| `backgroundColor` | `"#07080b"` | 非透明模式下圆角卡片外部的背景色 |

## 开源许可

基于 [MIT License](./LICENSE) 开源发布。
