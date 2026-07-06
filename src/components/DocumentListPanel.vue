<template>
  <div class="document-list-panel">
    <el-card class="card-container">
      <template #header>
        <div class="card-header">
          <el-icon class="header-icon" :size="20"><FolderOpened /></el-icon>
          <span class="header-text">文档管理</span>
        </div>
      </template>
      <div class="search-bar">
        <el-form :model="searchForm" class="search-form">
          <el-form-item label="知识库ID">
            <el-input 
              v-model="searchForm.kbId" 
              placeholder="请输入知识库ID"
              class="input-field"
              prefix-icon="Folder"
              clearable
            />
          </el-form-item>
          <el-form-item>
            <el-button 
              type="primary" 
              :loading="loading" 
              @click="loadDocuments"
              class="btn-primary"
            >
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button @click="resetSearch" class="btn-default">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="table-container">
        <el-table 
          :data="documents" 
          v-loading="loading"
          border
          class="document-table"
        >
          <el-table-column prop="document_id" label="文档ID" width="180">
            <template #default="scope">
              <span class="document-id">{{ scope.row.document_id }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="file_name" label="文件名" min-width="200">
            <template #default="scope">
              <div class="file-name">
                <el-icon class="file-icon"><FileText /></el-icon>
                <span>{{ extractFileName(scope.row.file_name) }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="kb_id" label="知识库ID" width="100" />
          <el-table-column prop="chunk_count" label="片段数" width="80" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusTagType(scope.row.status)" size="small">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="create_time" label="创建时间" width="180" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button 
                type="primary" 
                size="small" 
                @click="viewDetail(scope.row)"
                class="btn-mini"
              >
                <el-icon><Eye /></el-icon>
                详情
              </el-button>
              <el-button 
                type="danger" 
                size="small" 
                @click="handleDelete(scope.row)"
                class="btn-mini"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="documents.length === 0 && !loading" class="empty-state">
          <el-icon class="empty-icon" :size="48"><FolderOpened /></el-icon>
          <div class="empty-text">暂无文档数据</div>
          <div class="empty-tip">请输入知识库ID后点击查询</div>
        </div>
      </div>
    </el-card>
    <el-dialog 
      v-model="showDetail" 
      title="文档详情" 
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedDocument" class="detail-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="文档ID">
            {{ selectedDocument.document_id }}
          </el-descriptions-item>
          <el-descriptions-item label="知识库ID">
            {{ selectedDocument.kb_id }}
          </el-descriptions-item>
          <el-descriptions-item label="文件名">
            {{ extractFileName(selectedDocument.file_name) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(selectedDocument.status)" size="small">
              {{ getStatusText(selectedDocument.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="片段数">
            {{ selectedDocument.chunk_count }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ selectedDocument.create_time }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ selectedDocument.update_time }}
          </el-descriptions-item>
        </el-descriptions>
        <div v-if="selectedDocument.chunks && selectedDocument.chunks.length > 0" class="chunks-section">
          <h4 class="chunks-title">文档片段</h4>
          <div class="chunks-list">
            <div 
              v-for="(chunk, index) in selectedDocument.chunks.slice(0, 5)" 
              :key="index" 
              class="chunk-item"
            >
              <span class="chunk-index">{{ index + 1 }}</span>
              <span class="chunk-text">{{ chunk.content.slice(0, 100) }}...</span>
            </div>
            <div v-if="selectedDocument.chunks.length > 5" class="chunk-more">
              还有 {{ selectedDocument.chunks.length - 5 }} 个片段...
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { 
  FolderOpened, Search, Refresh, FileText, 
  Eye, Delete 
} from '@element-plus/icons-vue'
import { listDocuments, getDocumentDetail, deleteDocument } from '../api/request'

const searchForm = reactive({
  kbId: ''
})

const documents = ref([])
const loading = ref(false)
const showDetail = ref(false)
const selectedDocument = ref(null)

const extractFileName = (fileName) => {
  if (!fileName) return ''
  const parts = fileName.split('_')
  if (parts.length >= 3) {
    return parts.slice(2).join('_')
  }
  return fileName
}

const getStatusTagType = (status) => {
  const types = {
    'PROCESSING': 'warning',
    'COMPLETED': 'success',
    'FAILED': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'PROCESSING': '处理中',
    'COMPLETED': '已完成',
    'FAILED': '失败'
  }
  return texts[status] || status
}

const loadDocuments = async () => {
  if (!searchForm.kbId) {
    documents.value = []
    return
  }
  
  loading.value = true
  try {
    const response = await listDocuments(searchForm.kbId)
    if (response.data && response.data.code === 0) {
      documents.value = response.data.data || []
    } else {
      documents.value = []
    }
  } catch (error) {
    console.error('Load documents error:', error)
    documents.value = []
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.kbId = ''
  documents.value = []
}

const viewDetail = async (row) => {
  loading.value = true
  try {
    const response = await getDocumentDetail(row.kb_id, row.document_id)
    if (response.data && response.data.code === 0) {
      selectedDocument.value = response.data.data
      showDetail.value = true
    }
  } catch (error) {
    console.error('Get document detail error:', error)
  } finally {
    loading.value = false
  }
}

const handleDelete = (row) => {
  if (!confirm(`确定要删除文档 ${row.document_id} 吗？`)) return
  
  loading.value = true
  deleteDocument(row.kb_id, row.document_id)
    .then(response => {
      if (response.data && response.data.code === 0) {
        documents.value = documents.value.filter(doc => doc.document_id !== row.document_id)
      }
    })
    .catch(error => {
      console.error('Delete document error:', error)
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<style scoped>
.document-list-panel {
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

.search-bar {
  margin-bottom: 16px;
}

.search-form {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-form :deep(.el-form-item__label) {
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

.table-container {
  overflow-x: auto;
}

.document-table :deep(.el-table) {
  background: rgba(15, 23, 42, 0.4);
}

.document-table :deep(.el-table th) {
  background: rgba(30, 41, 59, 0.8);
  color: #94a3b8;
  font-weight: 500;
}

.document-table :deep(.el-table td) {
  color: #cbd5e1;
  border-bottom: 1px solid #334155;
}

.document-table :deep(.el-table tr:hover > td) {
  background: rgba(96, 165, 250, 0.05);
}

.document-id {
  font-family: monospace;
  color: #60a5fa;
}

.file-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-icon {
  color: #f59e0b;
}

.btn-mini {
  margin-right: 8px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.empty-icon {
  color: #475569;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #94a3b8;
  margin-bottom: 8px;
}

.empty-tip {
  font-size: 13px;
  color: #64748b;
}

.detail-content {
  padding: 10px 0;
}

.detail-content :deep(.el-descriptions__label) {
  color: #94a3b8;
}

.detail-content :deep(.el-descriptions__content) {
  color: #f1f5f9;
}

.chunks-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #334155;
}

.chunks-title {
  font-size: 14px;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 12px;
}

.chunks-list {
  max-height: 300px;
  overflow-y: auto;
}

.chunk-item {
  display: flex;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #334155;
}

.chunk-index {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(96, 165, 250, 0.2);
  color: #60a5fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
}

.chunk-text {
  color: #cbd5e1;
  font-size: 13px;
  line-height: 1.6;
}

.chunk-more {
  padding: 8px 0;
  color: #64748b;
  font-size: 12px;
  text-align: center;
}
</style>
