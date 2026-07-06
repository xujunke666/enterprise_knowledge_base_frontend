<template>
  <div class="app-container">
    <el-container style="height: 100vh">
      <el-aside width="220px" class="aside">
        <div class="logo-section">
          <div class="logo-icon">
            <el-icon :size="32"><Reading /></el-icon>   <!-- BookOpen → Reading -->
          </div>
          <div class="logo-text">企业知识库</div>
        </div>
        <el-menu
          :default-active="activeTab"
          class="main-menu"
          background-color="#1e293b"
          text-color="#94a3b8"
          active-text-color="#60a5fa"
          @select="handleMenuSelect"
        >
          <el-menu-item index="upload">
            <el-icon><Upload /></el-icon>
            <span>文件上传</span>
          </el-menu-item>
          <el-menu-item index="documents">
            <el-icon><FolderOpened /></el-icon>
            <span>文档管理</span>
          </el-menu-item>
          <el-menu-item index="chat">
            <el-icon><ChatDotRound /></el-icon>   <!-- MessageSquare → ChatDotRound -->
            <span>智能问答</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header class="header">
          <div class="header-content">
            <el-icon class="header-icon" :size="24"><Star /></el-icon>   <!-- Sparkles → Star 或 Magic -->
            <span class="header-title">{{ pageTitle }}</span>
          </div>
        </el-header>
        <el-main class="main">
          <Transition name="fade" mode="out-in">
            <UploadPanel v-if="activeTab === 'upload'" />
            <DocumentListPanel v-else-if="activeTab === 'documents'" />
            <ChatPanel v-else-if="activeTab === 'chat'" />
          </Transition>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Reading, Upload, ChatDotRound, Star } from '@element-plus/icons-vue'  // 更新导入
import UploadPanel from './components/uploadPanel.vue'
import ChatPanel from './components/chatPanel.vue'

const activeTab = ref('upload')

const pageTitle = computed(() => {
  const titles = {
    'upload': '文档上传管理',
    'documents': '文档列表管理',
    'chat': '智能问答助手'
  }
  return titles[activeTab.value] || '企业知识库'
})

const handleMenuSelect = (index) => {
  activeTab.value = index
}
</script>

<style>
/* 样式保持不变，省略 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
}

.app-container {
  height: 100%;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
}

.aside {
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
  border-right: 1px solid #334155;
}

.logo-section {
  padding: 24px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #334155;
}

.logo-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: #f1f5f9;
}

.main-menu {
  border-right: none;
  margin-top: 16px;
}

.main-menu :deep(.el-menu-item) {
  margin: 0 12px;
  border-radius: 8px;
}

.main-menu :deep(.el-menu-item:hover) {
  background-color: rgba(96, 165, 250, 0.1);
}

.main-menu :deep(.el-menu-item.is-active) {
  background-color: rgba(96, 165, 250, 0.15);
}

.header {
  background: rgba(30, 41, 59, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #334155;
  padding: 0 24px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 100%;
}

.header-icon {
  color: #60a5fa;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #f1f5f9;
}

.main {
  padding: 24px;
  background: transparent;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>