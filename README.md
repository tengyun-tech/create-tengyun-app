# create-tengyun-app

宁夏腾云科技有限公司开源的 **零配置现代 Web 工程脚手架 CLI**，内置 Vue 3 / React + TypeScript + Tailwind CSS v4 + GitHub Actions CI 模板。

## 安装与使用

### 方式一：直接使用 `npx`（推荐，无需全局安装）

```bash
npx create-tengyun-app@latest my-app
```

### 方式二：全局安装

```bash
npm install -g create-tengyun-app
# 或使用 pnpm
pnpm add -g create-tengyun-app

# 安装后直接运行
create-tengyun-app my-app
```

### 方式三：从 GitHub 源码本地安装

```bash
git clone https://github.com/tengyun-tech/create-tengyun-app.git
cd create-tengyun-app
npm install
npm run build
npm link

# 之后可在任意目录执行
create-tengyun-app my-app
```

### 命令行参数（非交互模式）

```bash
npx create-tengyun-app@latest my-vue-app --template vue-ts --yes
npx create-tengyun-app@latest my-react-app --template react-ts --yes
```

- `-t, --template <name>`：指定模板（`vue-ts` 或 `react-ts`，默认 `vue-ts`）
- `--no-ci`：不生成 `.github/workflows/ci.yml`
- `-y, --yes`：跳过交互提示，直接使用默认配置
- `-h, --help`：查看帮助信息

## 内置模板

- **`vue-ts`**：Vue 3（`<script setup lang="ts">`）+ Vite 6 + TypeScript + Tailwind CSS v4
- **`react-ts`**：React 18 + Vite 6 + TypeScript + Tailwind CSS v4
- 默认附带 `.github/workflows/ci.yml`、`.editorconfig` 与 `.gitignore`

## 页面预览

### 工作台主界面（可折叠左侧导航栏 + 右上角用户弹出菜单）

![工作台主界面](docs/images/dashboard.png)

### 登录页面

![登录页面](docs/images/login.png)

### 注册页面

![注册页面](docs/images/register.png)

## 开源协议

本项目基于 [MIT License](LICENSE) 协议开源。
