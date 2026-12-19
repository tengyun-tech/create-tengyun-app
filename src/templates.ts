export type TemplateName = 'vue-ts' | 'react-ts';

export interface ScaffoldOptions {
  projectName: string;
  template: TemplateName;
  includeCi: boolean;
}

export function buildTemplateFiles(opts: ScaffoldOptions): Record<string, string> {
  const pkgName =
    opts.projectName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'tengyun-app';

  const files: Record<string, string> = {
    '.gitignore': `node_modules\ndist\n*.local\n.DS_Store\n*.tsbuildinfo\n`,
    '.editorconfig': `root = true\n\n[*]\ncharset = utf-8\nindent_style = space\nindent_size = 2\nend_of_line = lf\ninsert_final_newline = true\n`,
    'README.md': `# ${opts.projectName}\n\nScaffolded with \`create-tengyun-app\` (\`${opts.template}\`). Includes collapsible left sidebar layout, top-right user dropdown menu (fullscreen, profile, change password, logout), Login, and Register pages.\n\n\`\`\`bash\nnpm install\nnpm run dev\nnpm run build\n\`\`\`\n`,
    'src/index.css': `@import "tailwindcss";

:root {
  color-scheme: dark;
}

body {
  @apply bg-slate-950 text-slate-100 antialiased;
}

input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus,
input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 1000px #020617 inset !important;
  -webkit-text-fill-color: #f8fafc !important;
  caret-color: #f8fafc;
  transition: background-color 5000s ease-in-out 0s;
}
`,
  };

  if (opts.includeCi) {
    files['.github/workflows/ci.yml'] = `name: CI

on:
  push:
    branches: [main, master]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install
      - run: npm run build
`;
  }

  const sharedAuthTs = `export interface UserSession {
  name: string;
  email: string;
}

const SESSION_KEY = '${pkgName}.session';

export function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}
`;

  if (opts.template === 'vue-ts') {
    files['package.json'] =
      JSON.stringify(
        {
          name: pkgName,
          private: true,
          version: '0.1.0',
          type: 'module',
          scripts: {
            dev: 'vite',
            build: 'vue-tsc -b && vite build',
            preview: 'vite preview',
          },
          dependencies: {
            vue: '^3.5.13',
          },
          devDependencies: {
            '@tailwindcss/vite': '^4.0.0',
            '@vitejs/plugin-vue': '^5.2.1',
            '@vue/tsconfig': '^0.7.0',
            tailwindcss: '^4.0.0',
            typescript: '~5.6.3',
            vite: '^6.0.3',
            'vue-tsc': '^2.2.0',
          },
        },
        null,
        2,
      ) + '\n';

    files['vite.config.ts'] = `import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [vue(), tailwindcss()],
});
`;

    files['tsconfig.json'] =
      JSON.stringify(
        {
          extends: '@vue/tsconfig/tsconfig.dom.json',
          compilerOptions: {
            strict: true,
            noUnusedLocals: true,
            noUnusedParameters: true,
          },
          include: ['src/**/*.ts', 'src/**/*.vue'],
        },
        null,
        2,
      ) + '\n';

    files['index.html'] = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${opts.projectName}</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`;

    files['src/main.ts'] = `import { createApp } from 'vue';
import './index.css';
import App from './App.vue';

createApp(App).mount('#app');
`;

    files['src/auth.ts'] = sharedAuthTs;

    files['src/pages/LoginPage.vue'] = `<script setup lang="ts">
import { ref } from 'vue';
import type { UserSession } from '../auth';

const emit = defineEmits<{
  (e: 'login', session: UserSession): void;
  (e: 'go-register'): void;
}>();

const email = ref('demo@tengyun.tech');
const password = ref('123456');
const error = ref('');

function handleSubmit() {
  error.value = '';
  if (!email.value.trim() || !email.value.includes('@')) {
    error.value = '请输入有效的邮箱地址';
    return;
  }
  if (password.value.length < 6) {
    error.value = '密码长度至少为 6 位';
    return;
  }
  const name = email.value.split('@')[0] || '用户';
  emit('login', { name, email: email.value.trim() });
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-950 p-4">
    <div class="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
      <div class="flex items-center gap-3">
        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 font-mono text-sm font-bold text-white">
          TY
        </span>
        <div>
          <h1 class="text-xl font-bold text-white">登录 ${opts.projectName}</h1>
          <p class="text-xs text-slate-400">输入账号信息进入工作台</p>
        </div>
      </div>

      <form class="mt-6 space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="mb-1.5 block text-sm text-slate-300">邮箱</label>
          <input
            v-model="email"
            type="email"
            placeholder="you@example.com"
            class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-slate-300">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="至少 6 位密码"
            class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>
        <p v-if="error" class="text-xs text-red-400">{{ error }}</p>
        <button
          type="submit"
          class="w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          登录
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-slate-400">
        还没有账号？
        <button type="button" class="text-cyan-400 hover:underline" @click="emit('go-register')">
          立即注册
        </button>
      </p>
    </div>
  </div>
</template>
`;

    files['src/pages/RegisterPage.vue'] = `<script setup lang="ts">
import { ref } from 'vue';
import type { UserSession } from '../auth';

const emit = defineEmits<{
  (e: 'register', session: UserSession): void;
  (e: 'go-login'): void;
}>();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const error = ref('');

function handleSubmit() {
  error.value = '';
  if (!name.value.trim()) {
    error.value = '请输入用户昵称';
    return;
  }
  if (!email.value.trim() || !email.value.includes('@')) {
    error.value = '请输入有效的邮箱地址';
    return;
  }
  if (password.value.length < 6) {
    error.value = '密码长度至少为 6 位';
    return;
  }
  if (password.value !== confirmPassword.value) {
    error.value = '两次输入的密码不一致';
    return;
  }
  emit('register', { name: name.value.trim(), email: email.value.trim() });
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-950 p-4">
    <div class="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
      <div class="flex items-center gap-3">
        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 font-mono text-sm font-bold text-white">
          TY
        </span>
        <div>
          <h1 class="text-xl font-bold text-white">注册新账号</h1>
          <p class="text-xs text-slate-400">创建账号后将自动进入 ${opts.projectName}</p>
        </div>
      </div>

      <form class="mt-6 space-y-4" autocomplete="off" @submit.prevent="handleSubmit">
        <div>
          <label class="mb-1.5 block text-sm text-slate-300">昵称</label>
          <input
            v-model="name"
            type="text"
            autocomplete="off"
            placeholder="如：张先生"
            class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-slate-300">邮箱</label>
          <input
            v-model="email"
            type="email"
            autocomplete="off"
            placeholder="you@example.com"
            class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-slate-300">密码</label>
          <input
            v-model="password"
            type="password"
            autocomplete="new-password"
            placeholder="至少 6 位密码"
            class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-slate-300">确认密码</label>
          <input
            v-model="confirmPassword"
            type="password"
            autocomplete="new-password"
            placeholder="再次输入密码"
            class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>
        <p v-if="error" class="text-xs text-red-400">{{ error }}</p>
        <button
          type="submit"
          class="w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          注册并登录
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-slate-400">
        已有账号？
        <button type="button" class="text-cyan-400 hover:underline" @click="emit('go-login')">
          返回登录
        </button>
      </p>
    </div>
  </div>
</template>
`;

    files['src/components/AppSidebar.vue'] = `<script setup lang="ts">
export type NavKey = 'dashboard' | 'projects' | 'profile' | 'settings';

defineProps<{
  active: NavKey;
  collapsed: boolean;
}>();

const emit = defineEmits<{
  (e: 'select', key: NavKey): void;
  (e: 'toggle'): void;
}>();

const menus: { key: NavKey; label: string; badge: string }[] = [
  { key: 'dashboard', label: '工作台概览', badge: '01' },
  { key: 'projects', label: '项目管理', badge: '02' },
  { key: 'settings', label: '系统设置', badge: '03' },
];
</script>

<template>
  <aside
    class="flex shrink-0 flex-col border-r border-slate-800/80 bg-slate-900/70 transition-all duration-200"
    :class="collapsed ? 'w-20' : 'w-64'"
  >
    <div class="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
      <div class="flex items-center gap-2.5 overflow-hidden">
        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 font-mono text-xs font-bold text-white">
          TY
        </span>
        <span v-if="!collapsed" class="truncate text-sm font-semibold text-white">${opts.projectName}</span>
      </div>
      <button
        type="button"
        class="rounded-md border border-slate-800 px-2 py-1 font-mono text-xs text-slate-400 hover:text-white"
        @click="emit('toggle')"
      >
        {{ collapsed ? '»' : '«' }}
      </button>
    </div>

    <nav class="flex-1 space-y-1 p-3" aria-label="左侧导航栏">
      <button
        v-for="item in menus"
        :key="item.key"
        type="button"
        class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition"
        :class="
          active === item.key
            ? 'bg-indigo-500/15 text-white border border-indigo-500/40'
            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
        "
        @click="emit('select', item.key)"
      >
        <span class="font-mono text-xs text-cyan-400">{{ item.badge }}</span>
        <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
      </button>
    </nav>
  </aside>
</template>
`;

    files['src/components/UserMenu.vue'] = `<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { UserSession } from '../auth';

defineProps<{
  user: UserSession;
}>();

const emit = defineEmits<{
  (e: 'profile'): void;
  (e: 'change-password'): void;
  (e: 'logout'): void;
}>();

const open = ref(false);
const isFullscreen = ref(false);
const rootRef = ref<HTMLElement | null>(null);

function syncFullscreen() {
  isFullscreen.value = Boolean(document.fullscreenElement);
}

async function toggleFullscreen() {
  open.value = false;
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    await document.exitFullscreen?.().catch(() => {});
  }
}

function handleOutsideClick(e: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleOutsideClick);
  document.addEventListener('fullscreenchange', syncFullscreen);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick);
  document.removeEventListener('fullscreenchange', syncFullscreen);
});
</script>

<template>
  <div ref="rootRef" class="relative">
    <button
      type="button"
      class="flex items-center gap-2.5 rounded-full border border-slate-800 bg-slate-900/80 py-1 pl-1.5 pr-3 transition hover:border-indigo-500/50"
      @click="open = !open"
    >
      <span class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-xs font-bold text-white uppercase">
        {{ user.name.slice(0, 1) }}
      </span>
      <span class="hidden text-left sm:block leading-tight">
        <span class="block text-xs font-semibold text-white">{{ user.name }}</span>
        <span class="block text-[11px] text-slate-400">{{ user.email }}</span>
      </span>
      <svg class="h-3.5 w-3.5 text-slate-400 transition" :class="{ 'rotate-180': open }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <div
      v-if="open"
      class="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/95 p-1.5 shadow-2xl backdrop-blur z-50"
    >
      <button
        type="button"
        class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
        @click="toggleFullscreen"
      >
        <svg v-if="!isFullscreen" class="h-4 w-4 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
        </svg>
        <svg v-else class="h-4 w-4 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
        </svg>
        {{ isFullscreen ? '退出全屏' : '全屏' }}
      </button>

      <button
        type="button"
        class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
        @click="open = false; emit('profile')"
      >
        <svg class="h-4 w-4 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M20 21a8 8 0 1 0-16 0" />
        </svg>
        个人中心
      </button>

      <button
        type="button"
        class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
        @click="open = false; emit('change-password')"
      >
        <svg class="h-4 w-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        修改密码
      </button>

      <div class="my-1 h-px bg-slate-800" />

      <button
        type="button"
        class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
        @click="open = false; emit('logout')"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        退出系统
      </button>
    </div>
  </div>
</template>
`;

    files['src/App.vue'] = `<script setup lang="ts">
import { ref } from 'vue';
import { clearSession, loadSession, saveSession, type UserSession } from './auth';
import AppSidebar, { type NavKey } from './components/AppSidebar.vue';
import UserMenu from './components/UserMenu.vue';
import LoginPage from './pages/LoginPage.vue';
import RegisterPage from './pages/RegisterPage.vue';

const user = ref<UserSession | null>(loadSession());
const authMode = ref<'login' | 'register'>('login');
const activeNav = ref<NavKey>('dashboard');
const sidebarCollapsed = ref(false);

const pwdModalOpen = ref(false);
const oldPwd = ref('');
const newPwd = ref('');
const confirmPwd = ref('');
const pwdError = ref('');
const pwdSuccess = ref('');

function handleAuth(session: UserSession) {
  saveSession(session);
  user.value = session;
}

function handleLogout() {
  clearSession();
  user.value = null;
  authMode.value = 'login';
}

function openPwdModal() {
  oldPwd.value = '';
  newPwd.value = '';
  confirmPwd.value = '';
  pwdError.value = '';
  pwdSuccess.value = '';
  pwdModalOpen.value = true;
}

function submitPwdChange() {
  pwdError.value = '';
  pwdSuccess.value = '';
  if (!oldPwd.value) {
    pwdError.value = '请输入原密码';
    return;
  }
  if (newPwd.value.length < 6) {
    pwdError.value = '新密码长度至少为 6 位';
    return;
  }
  if (newPwd.value !== confirmPwd.value) {
    pwdError.value = '两次输入的新密码不一致';
    return;
  }
  pwdSuccess.value = '密码修改成功';
  setTimeout(() => {
    pwdModalOpen.value = false;
  }, 800);
}

const pageTitles: Record<NavKey, string> = {
  dashboard: '工作台概览',
  projects: '项目管理',
  profile: '个人中心',
  settings: '系统设置',
};
</script>

<template>
  <LoginPage
    v-if="!user && authMode === 'login'"
    @login="handleAuth"
    @go-register="authMode = 'register'"
  />
  <RegisterPage
    v-else-if="!user"
    @register="handleAuth"
    @go-login="authMode = 'login'"
  />
  <div v-else class="flex min-h-screen bg-slate-950 text-slate-200">
    <AppSidebar
      :active="activeNav"
      :collapsed="sidebarCollapsed"
      @select="activeNav = $event"
      @toggle="sidebarCollapsed = !sidebarCollapsed"
    />

    <div class="flex flex-1 flex-col min-w-0">
      <header class="flex h-16 items-center justify-between border-b border-slate-800/80 px-6">
        <h2 class="text-base font-semibold text-white">{{ pageTitles[activeNav] }}</h2>
        <UserMenu
          :user="user"
          @profile="activeNav = 'profile'"
          @change-password="openPwdModal"
          @logout="handleLogout"
        />
      </header>

      <main class="flex-1 p-6">
        <div v-if="activeNav === 'dashboard'" class="grid gap-4 sm:grid-cols-3">
          <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <p class="text-xs text-slate-400">活跃项目</p>
            <p class="mt-2 font-mono text-2xl font-bold text-white">12</p>
          </div>
          <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <p class="text-xs text-slate-400">本周构建</p>
            <p class="mt-2 font-mono text-2xl font-bold text-cyan-300">98.4%</p>
          </div>
          <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <p class="text-xs text-slate-400">当前账号</p>
            <p class="mt-2 truncate text-lg font-semibold text-white">{{ user.name }}</p>
          </div>
        </div>

        <div v-else-if="activeNav === 'projects'" class="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
          <h3 class="text-base font-semibold text-white">项目列表</h3>
          <p class="mt-2 text-sm text-slate-400">此处可扩展业务数据表格、分页与新建弹窗。</p>
        </div>

        <div v-else-if="activeNav === 'profile'" class="max-w-lg rounded-xl border border-slate-800 bg-slate-900/70 p-6">
          <div class="flex items-center gap-4">
            <span class="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-xl font-bold text-white uppercase">
              {{ user.name.slice(0, 1) }}
            </span>
            <div>
              <h3 class="text-lg font-semibold text-white">{{ user.name }}</h3>
              <p class="text-sm text-slate-400">{{ user.email }}</p>
            </div>
          </div>
          <button
            type="button"
            class="mt-6 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
            @click="openPwdModal"
          >
            修改密码
          </button>
        </div>

        <div v-else class="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
          <h3 class="text-base font-semibold text-white">系统设置</h3>
          <p class="mt-2 text-sm text-slate-400">当前登录邮箱：{{ user.email }}</p>
        </div>
      </main>
    </div>

    <!-- Change password modal -->
    <div v-if="pwdModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" @click.self="pwdModalOpen = false">
      <div class="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <h3 class="text-lg font-semibold text-white">修改密码</h3>
        <form class="mt-4 space-y-3" @submit.prevent="submitPwdChange">
          <input v-model="oldPwd" type="password" placeholder="原密码" class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500" />
          <input v-model="newPwd" type="password" placeholder="新密码（至少 6 位）" class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500" />
          <input v-model="confirmPwd" type="password" placeholder="确认新密码" class="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500" />
          <p v-if="pwdError" class="text-xs text-red-400">{{ pwdError }}</p>
          <p v-if="pwdSuccess" class="text-xs text-emerald-400">{{ pwdSuccess }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300" @click="pwdModalOpen = false">取消</button>
            <button type="submit" class="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400">确认修改</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
`;
  } else {
    files['package.json'] =
      JSON.stringify(
        {
          name: pkgName,
          private: true,
          version: '0.1.0',
          type: 'module',
          scripts: {
            dev: 'vite',
            build: 'tsc -b && vite build',
            preview: 'vite preview',
          },
          dependencies: {
            react: '^18.3.1',
            'react-dom': '^18.3.1',
          },
          devDependencies: {
            '@tailwindcss/vite': '^4.0.0',
            '@types/react': '^18.3.12',
            '@types/react-dom': '^18.3.1',
            '@vitejs/plugin-react': '^4.3.4',
            tailwindcss: '^4.0.0',
            typescript: '~5.6.3',
            vite: '^6.0.3',
          },
        },
        null,
        2,
      ) + '\n';

    files['vite.config.ts'] = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

    files['tsconfig.json'] =
      JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            lib: ['ES2022', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            moduleResolution: 'Bundler',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
          },
          include: ['src'],
        },
        null,
        2,
      ) + '\n';

    files['index.html'] = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${opts.projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

    files['src/main.tsx'] = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`;

    files['src/auth.ts'] = sharedAuthTs;

    files['src/pages/LoginPage.tsx'] = `import { useState, type FormEvent } from 'react';
import type { UserSession } from '../auth';

export function LoginPage({
  onLogin,
  onGoRegister,
}: {
  onLogin: (session: UserSession) => void;
  onGoRegister: () => void;
}) {
  const [email, setEmail] = useState('demo@tengyun.tech');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('请输入有效的邮箱地址');
      return;
    }
    if (password.length < 6) {
      setError('密码长度至少为 6 位');
      return;
    }
    onLogin({ name: email.split('@')[0] || '用户', email: email.trim() });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 font-mono text-sm font-bold text-white">
            TY
          </span>
          <div>
            <h1 className="text-xl font-bold text-white">登录 ${opts.projectName}</h1>
            <p className="text-xs text-slate-400">输入账号信息进入工作台</p>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-sm text-slate-300">邮箱</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-300">密码</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="至少 6 位密码"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          >
            登录
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          还没有账号？
          <button type="button" className="ml-1 text-cyan-400 hover:underline" onClick={onGoRegister}>
            立即注册
          </button>
        </p>
      </div>
    </div>
  );
}
`;

    files['src/pages/RegisterPage.tsx'] = `import { useState, type FormEvent } from 'react';
import type { UserSession } from '../auth';

export function RegisterPage({
  onRegister,
  onGoLogin,
}: {
  onRegister: (session: UserSession) => void;
  onGoLogin: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('请输入用户昵称');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('请输入有效的邮箱地址');
      return;
    }
    if (password.length < 6) {
      setError('密码长度至少为 6 位');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    onRegister({ name: name.trim(), email: email.trim() });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 font-mono text-sm font-bold text-white">
            TY
          </span>
          <div>
            <h1 className="text-xl font-bold text-white">注册新账号</h1>
            <p className="text-xs text-slate-400">创建账号后将自动进入 ${opts.projectName}</p>
          </div>
        </div>

        <form className="mt-6 space-y-4" autoComplete="off" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-sm text-slate-300">昵称</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              autoComplete="off"
              placeholder="如：张先生"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-300">邮箱</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="off"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-300">密码</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="new-password"
              placeholder="至少 6 位密码"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-300">确认密码</label>
            <input
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              type="password"
              autoComplete="new-password"
              placeholder="再次输入密码"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          >
            注册并登录
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          已有账号？
          <button type="button" className="ml-1 text-cyan-400 hover:underline" onClick={onGoLogin}>
            返回登录
          </button>
        </p>
      </div>
    </div>
  );
}
`;

    files['src/components/AppSidebar.tsx'] = `export type NavKey = 'dashboard' | 'projects' | 'profile' | 'settings';

const menus: { key: NavKey; label: string; badge: string }[] = [
  { key: 'dashboard', label: '工作台概览', badge: '01' },
  { key: 'projects', label: '项目管理', badge: '02' },
  { key: 'settings', label: '系统设置', badge: '03' },
];

export function AppSidebar({
  active,
  collapsed,
  onSelect,
  onToggle,
}: {
  active: NavKey;
  collapsed: boolean;
  onSelect: (key: NavKey) => void;
  onToggle: () => void;
}) {
  return (
    <aside
      className={\`flex shrink-0 flex-col border-r border-slate-800/80 bg-slate-900/70 transition-all duration-200 \${collapsed ? 'w-20' : 'w-64'}\`}
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 font-mono text-xs font-bold text-white">
            TY
          </span>
          {!collapsed && <span className="truncate text-sm font-semibold text-white">${opts.projectName}</span>}
        </div>
        <button
          type="button"
          className="rounded-md border border-slate-800 px-2 py-1 font-mono text-xs text-slate-400 hover:text-white"
          onClick={onToggle}
        >
          {collapsed ? '»' : '«'}
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="左侧导航栏">
        {menus.map((item) => (
          <button
            key={item.key}
            type="button"
            className={\`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition border \${
              active === item.key
                ? 'bg-indigo-500/15 text-white border-indigo-500/40'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border-transparent'
            }\`}
            onClick={() => onSelect(item.key)}
          >
            <span className="font-mono text-xs text-cyan-400">{item.badge}</span>
            {!collapsed && <span className="truncate">{item.label}</span>}
          </button>
        ))}
      </nav>
    </aside>
  );
}
`;

    files['src/components/UserMenu.tsx'] = `import { useEffect, useRef, useState } from 'react';
import type { UserSession } from '../auth';

export function UserMenu({
  user,
  onProfile,
  onChangePassword,
  onLogout,
}: {
  user: UserSession;
  onProfile: () => void;
  onChangePassword: () => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('click', onOutside);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      document.removeEventListener('click', onOutside);
    };
  }, []);

  async function toggleFullscreen() {
    setOpen(false);
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      await document.exitFullscreen?.().catch(() => {});
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="flex items-center gap-2.5 rounded-full border border-slate-800 bg-slate-900/80 py-1 pl-1.5 pr-3 transition hover:border-indigo-500/50"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-xs font-bold text-white uppercase">
          {user.name.slice(0, 1)}
        </span>
        <span className="hidden text-left sm:block leading-tight">
          <span className="block text-xs font-semibold text-white">{user.name}</span>
          <span className="block text-[11px] text-slate-400">{user.email}</span>
        </span>
        <svg className={\`h-3.5 w-3.5 text-slate-400 transition \${open ? 'rotate-180' : ''}\`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/95 p-1.5 shadow-2xl backdrop-blur z-50">
          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
            onClick={() => void toggleFullscreen()}
          >
            <svg className="h-4 w-4 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {isFullscreen ? (
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              ) : (
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              )}
            </svg>
            {isFullscreen ? '退出全屏' : '全屏'}
          </button>

          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
            onClick={() => { setOpen(false); onProfile(); }}
          >
            <svg className="h-4 w-4 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M20 21a8 8 0 1 0-16 0" />
            </svg>
            个人中心
          </button>

          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
            onClick={() => { setOpen(false); onChangePassword(); }}
          >
            <svg className="h-4 w-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            修改密码
          </button>

          <div className="my-1 h-px bg-slate-800" />

          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
            onClick={() => { setOpen(false); onLogout(); }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            退出系统
          </button>
        </div>
      )}
    </div>
  );
}
`;

    files['src/App.tsx'] = `import { useState, type FormEvent } from 'react';
import { clearSession, loadSession, saveSession, type UserSession } from './auth';
import { AppSidebar, type NavKey } from './components/AppSidebar';
import { UserMenu } from './components/UserMenu';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const pageTitles: Record<NavKey, string> = {
  dashboard: '工作台概览',
  projects: '项目管理',
  profile: '个人中心',
  settings: '系统设置',
};

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => loadSession());
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [activeNav, setActiveNav] = useState<NavKey>('dashboard');
  const [collapsed, setCollapsed] = useState(false);

  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  function handleAuth(session: UserSession) {
    saveSession(session);
    setUser(session);
  }

  function handleLogout() {
    clearSession();
    setUser(null);
    setAuthMode('login');
  }

  function openPwdModal() {
    setOldPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setPwdError('');
    setPwdSuccess('');
    setPwdModalOpen(true);
  }

  function submitPwdChange(e: FormEvent) {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');
    if (!oldPwd) { setPwdError('请输入原密码'); return; }
    if (newPwd.length < 6) { setPwdError('新密码长度至少为 6 位'); return; }
    if (newPwd !== confirmPwd) { setPwdError('两次输入的新密码不一致'); return; }
    setPwdSuccess('密码修改成功');
    setTimeout(() => setPwdModalOpen(false), 800);
  }

  if (!user) {
    return authMode === 'login' ? (
      <LoginPage onLogin={handleAuth} onGoRegister={() => setAuthMode('register')} />
    ) : (
      <RegisterPage onRegister={handleAuth} onGoLogin={() => setAuthMode('login')} />
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">
      <AppSidebar
        active={activeNav}
        collapsed={collapsed}
        onSelect={setActiveNav}
        onToggle={() => setCollapsed((c) => !c)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-800/80 px-6">
          <h2 className="text-base font-semibold text-white">{pageTitles[activeNav]}</h2>
          <UserMenu
            user={user}
            onProfile={() => setActiveNav('profile')}
            onChangePassword={openPwdModal}
            onLogout={handleLogout}
          />
        </header>

        <main className="flex-1 p-6">
          {activeNav === 'dashboard' && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <p className="text-xs text-slate-400">活跃项目</p>
                <p className="mt-2 font-mono text-2xl font-bold text-white">12</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <p className="text-xs text-slate-400">本周构建</p>
                <p className="mt-2 font-mono text-2xl font-bold text-cyan-300">98.4%</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <p className="text-xs text-slate-400">当前账号</p>
                <p className="mt-2 truncate text-lg font-semibold text-white">{user.name}</p>
              </div>
            </div>
          )}
          {activeNav === 'projects' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
              <h3 className="text-base font-semibold text-white">项目列表</h3>
              <p className="mt-2 text-sm text-slate-400">此处可扩展业务数据表格、分页与新建弹窗。</p>
            </div>
          )}
          {activeNav === 'profile' && (
            <div className="max-w-lg rounded-xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-xl font-bold text-white uppercase">
                  {user.name.slice(0, 1)}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{user.name}</h3>
                  <p className="text-sm text-slate-400">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                className="mt-6 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
                onClick={openPwdModal}
              >
                修改密码
              </button>
            </div>
          )}
          {activeNav === 'settings' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
              <h3 className="text-base font-semibold text-white">系统设置</h3>
              <p className="mt-2 text-sm text-slate-400">当前登录邮箱：{user.email}</p>
            </div>
          )}
        </main>
      </div>

      {pwdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setPwdModalOpen(false); }}>
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-white">修改密码</h3>
            <form className="mt-4 space-y-3" onSubmit={submitPwdChange}>
              <input value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} type="password" placeholder="原密码" className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              <input value={newPwd} onChange={(e) => setNewPwd(e.target.value)} type="password" placeholder="新密码（至少 6 位）" className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              <input value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} type="password" placeholder="确认新密码" className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              {pwdError && <p className="text-xs text-red-400">{pwdError}</p>}
              {pwdSuccess && <p className="text-xs text-emerald-400">{pwdSuccess}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300" onClick={() => setPwdModalOpen(false)}>取消</button>
                <button type="submit" className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400">确认修改</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
`;
  }

  return files;
}
