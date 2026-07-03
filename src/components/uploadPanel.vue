<template>
  <div class="upload-panel">
    <el-card class="card-container">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon" :size="20"><Upload /></el-icon>
          <span class="header-text">文档上传</span>
        </div>
      </template>
      <el-form :model="form" label-width="120px" class="upload-form">
        <el-form-item label="知识库ID">
          <el-input 
            v-model="form.kbId" 
            placeholder="请输入知识库ID"
            class="input-field"
            prefix-icon="Folder"
          />
        </el-form-item>
        <el-form-item label="文档ID">
          <el-input 
            v-model="form.documentId" 
            placeholder="请输入文档ID"
            class="input-field"
            prefix-icon="FileText"
          />
        </el-form-item>
        <el-form-item label="选择文件">
          <el-upload
            ref="uploadRef"
            class="upload-demo"
            drag
            :auto-upload="false"
            :on-change="handleFileChange"
            :before-upload="beforeUpload"
            accept=".pdf"
            :show-file-list="false"
          >
            <div class="upload-area">
              <el-icon class="upload-icon" :size="48"><UploadFilled /></el-icon>
              <div class="upload-text">将PDF文件拖到此处，或<em>点击上传</em></div>
              <div class="upload-tip">
                <el-icon><InfoFilled /></el-icon>
                <span>仅支持PDF格式文件</span>
              </div>
            </div>
          </el-upload>
          <el-alert
            v-if="selectedFile"
            type="success"
            :title="'已选择: ' + selectedFile.name"
            show-icon
            style="margin-top: 12px"
            :closable="false"
          />
        </el-form-item>
        <el-form-item>
          <div class="button-group">
            <el-button
              type="primary"
              :loading="uploading"
              :disabled="!form.kbId || !form.documentId || !selectedFile"
              @click="handleUpload"
              class="btn-primary"
            >
              <el-icon><Upload /></el-icon>
              开始上传
            </el-button>
            <el-button @click="resetForm" class="btn-default">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card class="card-container logs-card" v-if="uploadLogs.length > 0">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon" :size="20"><Document /></el-icon>
          <span class="header-text">上传日志</span>
        </div>
      </template>
      <div class="logs-container">
        <div v-for="(log, index) in uploadLogs" :key="index" :class="'log-item ' + log.type">
          <el-icon class="log-icon">
            <CircleCheck v-if="log.type === 'success'" />
            <CircleClose v-else-if="log.type === 'error'" />
            <InfoFilled v-else />
          </el-icon>
          <span class="log-time">{{ log.time }}</span>
          <span class="log-content">{{ log.content }}</span>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import {
  Upload,
  UploadFilled,
  Refresh,
  Document,
  InfoFilled,
  CircleCheck,
  CircleClose
} from '@element-plus/icons-vue'
import { uploadFile } from '../api/request'

const form = reactive({
  kbId: '',
  documentId: ''
})

const uploadRef = ref(null)          // 上传组件引用
const selectedFile = ref(null)
const uploading = ref(false)
const uploadLogs = ref([])

const addLog = (content, type = 'info') => {
  uploadLogs.value.push({
    time: new Date().toLocaleString('zh-CN', {
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }),
    content,
    type
  })
}

const handleFileChange = (file) => {
  if (file.status === 'ready') {
    selectedFile.value = file.raw
  }
}

const beforeUpload = (file) => {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    addLog('仅支持PDF文件格式', 'error')
    return false
  }
  return true
}

const handleUpload = async () => {
  uploading.value = true
  addLog(`开始上传文件: ${selectedFile.value.name}`, 'info')

  try {
    const response = await uploadFile(form.kbId, form.documentId, selectedFile.value)
    if (response.data === '上传成功') {
      addLog('文件上传成功！', 'success')
      uploadRef.value?.clearFiles()
      selectedFile.value = null
    } else {
      addLog(`上传结果: ${response.data}`, 'info')
    }
  } catch (error) {
    addLog(`上传失败: ${error.message}`, 'error')
    console.error('Upload error:', error)
  } finally {
    uploading.value = false
  }
}

const resetForm = () => {
  form.kbId = ''
  form.documentId = ''
  selectedFile.value = null
  uploadLogs.value = []
  uploadRef.value?.clearFiles()
}
</script>

<style scoped>
.upload-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.card-container {
  background: rgba(30, 41, 59, 0.6);
  backdrop-filter: blur(10px);
  border: 1px solid #334155;
  border-radius: 16px;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-icon {
  color: #60a5fa;
}
.header-text {
  font-size: 16px;
  font-weight: 600;
  color: #f1f5f9;
}
.upload-form :deep(.el-form-item__label) {
  color: #94a3b8;
}
.input-field :deep(.el-input__wrapper) {
  background: rgba(15, 23, 42, 0.6);
  border-color: #334155;
}
.input-field :deep(.el-input__wrapper:hover) {
  border-color: #60a5fa;
}
.input-field :deep(.el-input__inner) {
  color: #f1f5f9;
}
.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: rgba(15, 23, 42, 0.4);
  border: 2px dashed #334155;
  border-radius: 12px;
  transition: all 0.3s ease;
}
.upload-area:hover {
  border-color: #60a5fa;
  background: rgba(96, 165, 250, 0.05);
}
.upload-icon {
  color: #60a5fa;
  margin-bottom: 16px;
}
.upload-text {
  font-size: 14px;
  color: #94a3b8;
  margin-bottom: 8px;
}
.upload-text em {
  color: #60a5fa;
  font-style: normal;
}
.upload-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
}
.button-group {
  display: flex;
  gap: 12px;
}
.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  padding: 10px 24px;
  font-weight: 500;
}
.btn-primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
}
.btn-default {
  background: rgba(15, 23, 42, 0.6);
  border-color: #334155;
  color: #94a3b8;
}
.btn-default:hover {
  background: rgba(15, 23, 42, 0.8);
  border-color: #475569;
}
.logs-card {
  max-height: 400px;
  overflow: hidden;
}
.logs-container {
  max-height: 300px;
  overflow-y: auto;
  padding-right: 8px;
}
.logs-container::-webkit-scrollbar {
  width: 6px;
}
.logs-container::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.4);
  border-radius: 3px;
}
.logs-container::-webkit-scrollbar-thumb {
  background: #475569;
  border-radius: 3px;
}
.log-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #334155;
}
.log-item:last-child {
  border-bottom: none;
}
.log-icon {
  font-size: 14px;
}
.log-item.success .log-icon {
  color: #22c55e;
}
.log-item.error .log-icon {
  color: #ef4444;
}
.log-item.info .log-icon {
  color: #60a5fa;
}
.log-time {
  font-size: 12px;
  color: #64748b;
  min-width: 160px;
}
.log-content {
  font-size: 13px;
  color: #cbd5e1;
}
.log-item.success .log-content {
  color: #86efac;
}
.log-item.error .log-content {
  color: #fca5a5;
}
</style>