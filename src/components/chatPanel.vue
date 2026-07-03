<template>
  <div class="layout">

    <!-- ========== 左侧会话列表 ========== -->
    <div class="sidebar">
      <div class="sidebar-top">
        <el-button type="primary" size="small" @click="newChat">
          + 新建对话
        </el-button>
      </div>

      <div class="session-list">
        <div
          v-for="item in sessions"
          :key="item.session_id"
          class="session-item"
          :class="{ active: item.session_id === form.sessionId }"
          @click="selectSession(item)"
        >
          {{ item.title || item.session_id }}
        </div>
      </div>
    </div>

    <!-- ========== 主区域 ========== -->
    <div class="main">

      <!-- header -->
      <div class="header">
        <div>智能问答助手</div>

        <el-button size="small" @click="clearMessages">
          清空
        </el-button>
      </div>

      <!-- 配置 -->
      <div class="config">
        <el-input v-model="form.kbId" placeholder="知识库ID" />
        <el-input v-model="form.documentId" placeholder="文档ID" />
        <el-input v-model="form.sessionId" disabled />
      </div>

      <!-- 消息区 -->
      <div class="chat-box" ref="boxRef">
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="msg"
          :class="msg.role"
        >
          <div class="bubble">
            {{ msg.content }}
          </div>
        </div>
        <div v-if="loading" class="loading-tip">
          数据加载中，请稍后...
        </div>

      </div>

      <!-- 输入区（固定底部） -->
      <div class="input-bar">
        <el-input
          v-model="inputMessage"
          type="textarea"
          :rows="2"
          placeholder="请输入问题..."
        />

        <el-button type="primary" @click="handleSend">
          发送
        </el-button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { watch } from 'vue'
import {
  getSessions,
  createSession,
  getChatHistory,
  chatStream
} from '../api/request'

const sessions = ref([])
const messages = ref([])
const inputMessage = ref('')
const boxRef = ref(null)
const loading = ref(false)

const form = reactive({
  kbId: '',
  documentId: '',
  sessionId: ''
})

/* ========== session ========== */
const newChat = async () => {
  if (!form.kbId) {
    alert("请先输入知识库ID")
    return
  }

  const sessionId = 'session_' + Date.now()

  form.sessionId = sessionId
  messages.value = []

  await createSession(form.kbId, sessionId)

  await loadSessions()
}

/* ========== 会话列表 ========== */
const loadSessions = async () => {
  if (!form.kbId) return

  const res = await getSessions(form.kbId)
  sessions.value = res.data.data || []
}

/* ========== 切换会话 ========== */
const selectSession = async (item) => {
  form.sessionId = item.session_id
  await loadHistory()
}

/* ========== 历史记录 ========== */
const loadHistory = async () => {
  if (!form.kbId || !form.sessionId) return

  const res = await getChatHistory(form.kbId, form.sessionId)

  if (res.data.code === 0) {
    messages.value = res.data.data || []
    scrollBottom()
  }
}

watch(() => form.kbId, async (val) => {
  if (!val) return

  await loadSessions()
})

/* ========== 发送消息（流式输出） ========== */
const handleSend = async () => {
  const query = inputMessage.value.trim()
  if (!query) return

  const sessionId = form.sessionId || generateSessionId()
  form.sessionId = sessionId

  messages.value.push({
    id: Date.now(),
    role: 'user',
    content: query,
    time: new Date().toLocaleTimeString()
  })

  inputMessage.value = ''
  loading.value = true

  const assistantMsg = {
    id: Date.now() + Math.random(),
    role: 'assistant',
    content: '',
    time: new Date().toLocaleTimeString(),
    isLoading: true
  }

  messages.value.push(assistantMsg)

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        kb_id: form.kbId,
        document_id: form.documentId,
        session_id: sessionId,
        query
      })
    })

    const reader = res.body.getReader()
    const decoder = new TextDecoder()

    let result = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      result += decoder.decode(value, { stream: true })

      assistantMsg.content = result

      messages.value = messages.value.map(m =>
        m.id === assistantMsg.id ? assistantMsg : m
      )

      await nextTick()
      scrollBottom()
    }

    assistantMsg.isLoading = false

  } catch (e) {
    assistantMsg.content = '请求失败：' + e.message
    assistantMsg.isLoading = false
  } finally {
    loading.value = false
  }
}

/* ========== 清空 ========== */
const clearMessages = () => {
  messages.value = []
}

/* ========== 自动滚动 ========== */
const scrollBottom = async () => {
  await nextTick()
  if (boxRef.value) {
    boxRef.value.scrollTop = boxRef.value.scrollHeight
  }
}

/* ========== 初始化 ========== */
onMounted(async () => {
  form.sessionId = 'session_' + Date.now()

  await loadSessions()
})
</script>


<style scoped>
.layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: #0f172a;
}

/* 左侧 */
.sidebar {
  width: 260px;
  background: #111827;
  color: white;
  overflow-y: auto;
  padding: 10px;
}

.session-item {
  padding: 10px;
  cursor: pointer;
  border-radius: 6px;
}

.session-item:hover {
  background: #1f2937;
}

.session-item.active {
  background: #2563eb;
}

/* 主体 */
.main {
  flex: 1;
  height: 100vh;
  overflow: hidden;

  display: flex;
  flex-direction: column;
}

/* header */
.header {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  color: white;
}

/* config */
.config {
  display: flex;
  gap: 10px;
  padding: 10px;
}

/* chat */
.chat-box {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px;
}

/* message */
.msg {
  margin-bottom: 10px;
}

.msg.user {
  text-align: right;
}

.bubble {
  display: inline-block;
  padding: 10px 14px;
  border-radius: 10px;
  background: #1f2937;
  color: white;
  max-width: 70%;
}

.msg.user .bubble {
  background: #2563eb;
}

/* input */
.input-bar {
  flex: 0 0 auto;
  display: flex;
  gap: 10px;
  padding: 12px;
  background: #111827;
}

.loading-tip {
  margin: 10px 0;
  color: #94a3b8;
  font-size: 13px;
  text-align: center;
  animation: blink 1.2s infinite;
}

@keyframes blink {
  0% { opacity: 0.4; }
  50% { opacity: 1; }
  100% { opacity: 0.4; }
}
</style>