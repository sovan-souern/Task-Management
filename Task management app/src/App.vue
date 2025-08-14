<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
    <div class="max-w-7xl mx-auto">
      <!-- Header with Create Button -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-bold text-slate-800 mb-2">Task Manager</h1>
          <p class="text-slate-600">Organize your work efficiently</p>
        </div>
        <button
          @click="showModal = true"
          class="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
          </svg>
          Create Task
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="mt-2 text-slate-600">Loading tasks...</p>
      </div>

      <!-- Error State -->
      <div v-if="error" class="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div>
            <h3 class="text-red-800 font-semibold">Error loading tasks</h3>
            <p class="text-red-600 text-sm">{{ error }}</p>
          </div>
        </div>
        <button 
          @click="fetchTasks" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>

      <!-- Status Filter Bar -->
      <div v-if="!loading && tasks.length" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <h3 class="text-lg font-semibold text-slate-800">
              Tasks ({{ filteredTasks.length }} of {{ tasks.length }})
            </h3>
            <div class="flex items-center gap-2">
              <span class="text-sm text-slate-600">Filter:</span>
              <div class="flex gap-1">
                <button
                  v-for="status in ['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED']"
                  :key="status"
                  @click="filterStatus = status"
                  :class="[
                    'px-3 py-1.5 text-sm font-medium rounded-lg transition-all',
                    filterStatus === status
                      ? 'bg-blue-100 text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  ]"
                >
                  {{ getFilterLabel(status) }}
                </button>
              </div>
            </div>
          </div>
          
          <!-- Status Summary -->
          <div class="flex items-center gap-4 text-sm">
            <div class="flex items-center gap-1">
              <div class="w-3 h-3 bg-yellow-400 rounded-full"></div>
              <span class="text-slate-600">{{ getStatusCount('PENDING') }} Pending</span>
            </div>
            <div class="flex items-center gap-1">
              <div class="w-3 h-3 bg-blue-400 rounded-full"></div>
              <span class="text-slate-600">{{ getStatusCount('IN_PROGRESS') }} In Progress</span>
            </div>
            <div class="flex items-center gap-1">
              <div class="w-3 h-3 bg-green-400 rounded-full"></div>
              <span class="text-slate-600">{{ getStatusCount('COMPLETED') }} Completed</span>
            </div>
          </div>
        </div>
      </div>

   <!-- Tasks Table -->
<div v-if="!loading && tasks.length" 
     class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full table-auto border-collapse">
      <thead class="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
        <tr>
          <th class="px-4 py-3 text-left text-sm font-semibold text-slate-700">Task</th>
          <th class="px-4 py-3 text-left text-sm font-semibold text-slate-700">Description</th>
          <th class="px-4 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
          <th class="px-4 py-3 text-left text-sm font-semibold text-slate-700">Created</th>
          <th class="px-4 py-3 text-center text-sm font-semibold text-slate-700">Actions</th>
        </tr>
      </thead>

      <TransitionGroup name="table-row" tag="tbody" class="divide-y divide-slate-200">
        <tr v-for="task in filteredTasks" :key="task.id" 
            class="hover:bg-slate-50 transition-colors h-20 even:bg-slate-50/30">
          
          <!-- Task -->
          <td class="px-4 py-3 align-top">
            <h4 class="font-semibold text-slate-800 truncate text-base leading-tight">
              {{ task.title }}
            </h4>
          </td>

          <!-- Description -->
          <td class="px-4 py-3 align-top">
            <div class="max-h-24 overflow-y-auto">
              <p class="text-sm text-slate-600 leading-relaxed">
                {{ task.description }}
              </p>
            </div>
          </td>

          <!-- Status -->
          <td class="px-4 py-3 align-top">
            <span :class="[
              'inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full',
              getStatusColor(task.status)
            ]">
              {{ getStatusEmoji(task.status) }} {{ task.status.replace('_', ' ') }}
            </span>
          </td>

          <!-- Created -->
          <td class="px-4 py-3 align-top text-sm text-slate-600">
            {{ formatDate(task.createdAt) }}
          </td>

        <!-- Actions -->
<td class="px-4 py-3 align-top text-center">
  <div class="flex items-center justify-center gap-2">
    <!-- Edit button -->
    <button @click="editTask(task)" :disabled="submitting"
      class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
      title="Edit task">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M15.232 5.232l3.536 3.536M16 3l5 5-11 11H5v-5L16 3z" />
      </svg>
    </button>

   <!-- Delete button -->
<button @click="deleteTask(task.id)" :disabled="submitting"
  class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
  title="Delete task">
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-5 h-5">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
      d="M19 7L5 7M6 7v12a2 2 0 002 2h8a2 2 0 002-2V7M10 11v6M14 11v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3" />
  </svg>
</button>


  </div>
</td>

        </tr>
      </TransitionGroup>
    </table>
  </div>
</div>


      <!-- Empty State -->
      <div v-if="!loading && !tasks.length && !error" class="text-center py-12">
        <div class="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-slate-800 mb-2">No tasks yet</h3>
        <p class="text-slate-600 mb-4">Create your first task to get started!</p>
        <button
          @click="showModal = true"
          class="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
        >
          Create First Task
        </button>
      </div>
    </div>

    <!-- Modal Overlay -->
    <Transition name="modal">
      <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <!-- Modal Header -->
          <div class="flex items-center justify-between p-6 border-b border-slate-200">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                </svg>
              </div>
              <h2 class="text-xl font-semibold text-slate-800">
                {{ editingTask ? 'Edit Task' : 'Create New Task' }}
              </h2>
            </div>
            <button
              @click="closeModal"
              class="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6">
            <form @submit.prevent="handleSubmit" class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-2">
                  <label for="title" class="block text-sm font-medium text-slate-700">
                    Task Title
                  </label>
                  <input
                    v-model="newTask.title"
                    id="title"
                    type="text"
                    required
                    :disabled="submitting"
                    class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:bg-slate-50"
                    placeholder="Enter task title..."
                    :class="{ 'border-red-300': titleError }"
                  >
                  <p v-if="titleError" class="text-sm text-red-600">{{ titleError }}</p>
                </div>

                <div class="space-y-2">
                  <label for="status" class="block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    v-model="newTask.status"
                    id="status"
                    required
                    :disabled="submitting"
                    class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:bg-slate-50"
                  >
                    <option value="PENDING">📋 Pending</option>
                    <option value="IN_PROGRESS">⚡ In Progress</option>
                    <option value="COMPLETED">✅ Completed</option>
                  </select>
                </div>
              </div>

              <div class="space-y-2">
                <label for="description" class="block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  v-model="newTask.description"
                  id="description"
                  required
                  rows="4"
                  :disabled="submitting"
                  class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none disabled:bg-slate-50"
                  placeholder="Describe your task in detail..."
                  :class="{ 'border-red-300': descriptionError }"
                ></textarea>
                <p v-if="descriptionError" class="text-sm text-red-600">{{ descriptionError }}</p>
              </div>

              <div class="flex gap-3 pt-4">
                <button
                  type="submit"
                  :disabled="submitting || titleError || descriptionError"
                  class="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <div v-if="submitting" class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {{ submitting ? 'Saving...' : (editingTask ? 'Update Task' : 'Add Task') }}
                </button>
                
                <button
                  type="button"
                  @click="closeModal"
                  :disabled="submitting"
                  class="px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import axios from 'axios'

const tasks = ref([])
const editingTask = ref(null)
const filterStatus = ref('ALL')
const loading = ref(false)
const submitting = ref(false)
const error = ref(null)
const showModal = ref(false)

const API_BASE_URL = 'http://localhost:8080'

const newTask = reactive({
  title: '',
  description: '',
  status: 'PENDING'
})

// Form validation
const titleError = computed(() => {
  if (newTask.title.length > 0 && newTask.title.length < 3) {
    return 'Title must be at least 3 characters long'
  }
  return null
})

const descriptionError = computed(() => {
  if (newTask.description.length > 0 && newTask.description.length < 10) {
    return 'Description must be at least 10 characters long'
  }
  return null
})

// Computed properties
const filteredTasks = computed(() => {
  if (filterStatus.value === 'ALL') return tasks.value
  return tasks.value.filter(task => task.status === filterStatus.value)
})

const fetchTasks = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await axios.get(`${API_BASE_URL}/tasks`)
    tasks.value = response.data
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to fetch tasks. Please check if the server is running.'
    console.error('Error fetching tasks:', err)
  } finally {
    loading.value = false
  }
}

const createTask = async (taskData) => {
  const response = await axios.post(`${API_BASE_URL}/tasks`, taskData)
  return response.data
}

const updateTask = async (id, taskData) => {
  const response = await axios.put(`${API_BASE_URL}/tasks/${id}`, taskData)
  return response.data
}

const removeTask = async (id) => {
  await axios.delete(`${API_BASE_URL}/tasks/${id}`)
}

const handleSubmit = async () => {
  if (titleError.value || descriptionError.value) return
  
  submitting.value = true
  try {
    if (editingTask.value) {
      const updatedTask = await updateTask(editingTask.value.id, newTask)
      const index = tasks.value.findIndex(task => task.id === editingTask.value.id)
      tasks.value[index] = updatedTask
    } else {
      const createdTask = await createTask({
        ...newTask,
        createdAt: new Date().toISOString()
      })
      tasks.value.push(createdTask)
    }
    closeModal()
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to save task'
    console.error('Error saving task:', err)
  } finally {
    submitting.value = false
  }
}

const editTask = (task) => {
  editingTask.value = { ...task }
  Object.assign(newTask, task)
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingTask.value = null
  resetForm()
}

const deleteTask = async (id) => {
  if (!confirm('Are you sure you want to delete this task?')) return
  
  submitting.value = true
  try {
    await removeTask(id)
    tasks.value = tasks.value.filter(task => task.id !== id)
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to delete task'
    console.error('Error deleting task:', err)
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  Object.assign(newTask, {
    title: '',
    description: '',
    status: 'PENDING'
  })
  editingTask.value = null
}

const getStatusColor = (status) => {
  const colors = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-green-100 text-green-800'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

const getStatusEmoji = (status) => {
  const emojis = {
    PENDING: '📋',
    IN_PROGRESS: '⚡',
    COMPLETED: '✅'
  }
  return emojis[status] || '📋'
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now - date)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return 'today'
  if (diffDays === 2) return 'yesterday'
  if (diffDays <= 7) return `${diffDays - 1} days ago`
  return date.toLocaleDateString()
}

const getFilterLabel = (status) => {
  const labels = {
    ALL: 'All Tasks',
    PENDING: '📋 Pending',
    IN_PROGRESS: '⚡ In Progress',
    COMPLETED: '✅ Completed'
  }
  return labels[status] || status
}

const getStatusCount = (status) => {
  return tasks.value.filter(task => task.status === status).length
}

onMounted(() => {
  fetchTasks()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
  hyphens: auto;
}

.table-row-enter-active,
.table-row-leave-active {
  transition: all 0.3s ease;
}

.table-row-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.table-row-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .bg-white,
.modal-leave-to .bg-white {
  transform: scale(0.9) translateY(-20px);
}
</style>
