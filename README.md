# window.devicePixelRatio 实时监测

## 简介

用 Vite + TypeScript 写的一页小工具：用 `requestAnimationFrame` 每帧读取 `window.devicePixelRatio` 和 `visualViewport`，在页面上常驻显示，并在 DPR 变化时写入简短日志，方便你在不同浏览器、缩放比例或多显示器环境下对比数值。

## 快速开始

### 环境要求

Node.js 18+（用于运行 Vite）。

### 运行

```bash
cd typescript-vite-window-device-pixel-ratio-live-demo
npm install
npm run dev
```

浏览器打开终端里提示的本地地址即可。

### 构建

```bash
npm run build
npm run preview
```

## 概念讲解

### 第一部分：devicePixelRatio 是什么

`window.devicePixelRatio` 表示：**1 个 CSS 像素对应多少个设备像素**（逻辑像素与物理像素的比例）。在 Retina 屏上常见为 `2` 或 `3`；桌面显示器上常见为 `1`。

### 第二部分：为什么要用 requestAnimationFrame 轮询

浏览器**没有**「devicePixelRatio 变化」的专用事件。缩放页面、移动窗口到另一块屏幕、旋转手机等情况下，DPR 或相关布局会变，但触发的事件组合因浏览器而异。用 `requestAnimationFrame` 每帧读取一次，可以保证页面上显示的是**当前帧**的最新值，满足「始终显示、随时跟着变」的需求（代价是多一次浮点读取，开销很小）。

### 第三部分：和 VisualViewport 一起看

`window.visualViewport` 描述**可视视口**（尤其是移动端 pinch-zoom、键盘弹出时）。字段如 `scale`、`width`、`height` 在缩放时往往会变，和 `devicePixelRatio` 一起看，更容易理解「页面缩放」和「设备像素比」分别改了什么。

下面是一段精简的核心逻辑（完整代码见 `src/main.ts`）：

```ts
function tick(): void {
  const dpr = window.devicePixelRatio;
  elDpr.textContent = String(dpr);
  if (dpr !== lastDpr) {
    pushLog(dpr);
    lastDpr = dpr;
  }
  elWin.textContent = formatWinScreen();
  elVv.textContent = formatVv();
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
```

## 完整示例

项目入口 `index.html` 只挂载 `#app`，逻辑全部在 `src/main.ts`：创建 DOM、绑定展示区域、在 `tick` 里更新大号 DPR、窗口尺寸、`visualViewport` 文本，并在 `dpr !== lastDpr` 时往列表头部插入带时间戳的记录。

样式在 `src/style.css`，使用深色背景和大号等宽数字，方便远距离观察。

## 注意事项

不同浏览器对「页面缩放（Ctrl/⌘ + 加减）」是否改变 `devicePixelRatio` **行为不一致**：有的浏览器会改 DPR，有的主要改 `innerWidth` / `visualViewport.scale` 而 DPR 不变。本 Demo 的价值正是让你**实测当前环境**的表现，而不是死记规范。

若把窗口拖到另一台 DPI 不同的外接屏，部分系统下 DPR 会跳变，列表里会看到新记录。

---

## 完整讲解（通俗版）

你可以把 **CSS 像素**想成网页里写的 `width: 100px` 这种单位；**设备像素**是屏幕上的真实小点。`devicePixelRatio` 就是说：画 1 个 CSS 像素时，背后大概要占几个设备像素。数越大，同样 CSS 宽度在物理上越「细」、越清晰。

这个 Demo 不停问浏览器：「现在 DPR 是多少？」并且把答案用超大字显示在页面中间。你只要**缩放页面**、**换显示器**或**转手机**，一旦数字变了，下面「变化记录」里就会多一行带时间戳，表示「这一瞬间 DPR 和上一帧不一样了」。

为什么要同时显示 `innerWidth` 和 `VisualViewport`？因为有时候你缩放页面，浏览器不一定改 DPR，而是改「布局视口」或「可视缩放」——你会看到窗口宽高或 `visualViewport.scale` 在变，但 DPR 不动。把几项放在一起，就不会把「缩放」和「像素比」混成一件事。

最后提醒：这是**观测用**小工具，不是生产里检测 DPR 的最佳实践；线上项目通常用 `resize`/`visualViewport` 事件 + 按需读取即可，不必每帧都读。这里为了教学和「肉眼可见的实时感」才用 `requestAnimationFrame` 全开。
