# Tina 疯狂 8 点 (Tina Crazy Eights)

这是一个使用 React + Vite + Tailwind CSS 开发的经典纸牌游戏《疯狂 8 点》。

## 游戏特性
- **智能 AI**: 挑战具有基础策略的 AI 对手。
- **响应式设计**: 完美适配手机、平板和电脑屏幕。
- **流畅动画**: 使用 `motion` 库实现丝滑的卡片交互。
- **万能 8 点**: 经典的规则实现，打出 8 可随时改变花色。

## 本地开发

1. 安装依赖:
   ```bash
   npm install
   ```

2. 启动开发服务器:
   ```bash
   npm run dev
   ```

3. 构建项目:
   ```bash
   npm run build
   ```

## 部署到 Vercel

本项目已配置好，可以直接部署到 Vercel：

1. 将代码上传到你的 GitHub 仓库。
2. 在 Vercel 控制台点击 "Add New" -> "Project"。
3. 导入你的 GitHub 仓库。
4. Vercel 会自动识别 Vite 项目，默认配置即可：
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. 点击 "Deploy" 即可完成部署。

## 技术栈
- React 19
- Vite
- Tailwind CSS 4
- Motion (Framer Motion)
- Lucide React (图标)
