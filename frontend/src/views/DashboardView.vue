<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api/axios';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const history = ref([]);
const allHistory = ref([]);

const isManager = computed(() => {
  return ['SuperAdmin', 'Admin', 'staff'].includes(auth.role);
});

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('th-TH', {
    dateStyle: 'short',
    timeStyle: 'short'
  });
};

onMounted(async () => {
  const { data } = await api.get('/exams/history/me');
  history.value = data;

  if (isManager.value) {
    try {
      const resAll = await api.get('/exams/history/all');
      allHistory.value = resAll.data;
    } catch (err) {
      console.error('ไม่สามารถดึงคะแนนผู้เข้าสอบทั้งหมดได้:', err);
    }
  }
});
</script>

<template>
  <div>
    <h3 class="fw-bold mb-3">ยินดีต้อนรับ, {{ auth.user?.full_name }}</h3>
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body d-flex justify-content-between align-items-center">
        <div>
          <div class="text-muted small">ระดับสิทธิ์ของคุณ</div>
          <span class="badge bg-primary fs-6">{{ auth.role }}</span>
        </div>
        <router-link to="/exams" class="btn btn-primary">
          <i class="bi bi-pencil-square me-1"></i>ไปที่ชุดข้อสอบ
        </router-link>
      </div>
    </div>

    <!-- ตารางประวัติการทำข้อสอบส่วนตัว -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white fw-bold">ประวัติการทำข้อสอบของคุณ</div>
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th>ชุดข้อสอบ</th>
              <th>คะแนน</th>
              <th>ร้อยละ</th>
              <th>ผลการสอบ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="history.length === 0">
              <td colspan="4" class="text-center text-muted py-3">ยังไม่มีประวัติการทำข้อสอบ</td>
            </tr>
            <tr v-for="item in history" :key="item.id">
              <td>{{ item.exam_title }}</td>
              <td>{{ item.score_obtained }} / {{ item.total_score }}</td>
              <td>{{ item.percentage }}%</td>
              <td>
                <span :class="item.passed ? 'badge bg-success' : 'badge bg-danger'">
                  {{ item.passed ? 'ผ่าน' : 'ไม่ผ่าน' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ตารางคะแนนผู้เข้าสอบทั้งหมด (แสดงเฉพาะ SuperAdmin, Admin, staff) -->
    <div v-if="isManager" class="card border-0 shadow-sm">
      <div class="card-header bg-white fw-bold d-flex justify-content-between align-items-center">
        <span>คะแนนผู้เข้าสอบทั้งหมด</span>
        <span class="badge bg-secondary">{{ allHistory.length }} รายการ</span>
      </div>
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th>ผู้เข้าสอบ</th>
              <th>ชุดข้อสอบ</th>
              <th>คะแนน</th>
              <th>ร้อยละ</th>
              <th>ผลการสอบ</th>
              <th>วันที่ส่ง</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="allHistory.length === 0">
              <td colspan="6" class="text-center text-muted py-3">ยังไม่มีผู้เข้าสอบส่งคำตอบ</td>
            </tr>
            <tr v-for="item in allHistory" :key="item.id">
              <td>
                <div class="fw-semibold">{{ item.full_name }}</div>
                <div class="text-muted small">{{ item.username }}</div>
              </td>
              <td>{{ item.exam_title }}</td>
              <td>{{ item.score_obtained }} / {{ item.total_score }}</td>
              <td>{{ item.percentage }}%</td>
              <td>
                <span :class="item.passed ? 'badge bg-success' : 'badge bg-danger'">
                  {{ item.passed ? 'ผ่าน' : 'ไม่ผ่าน' }}
                </span>
              </td>
              <td class="text-muted small">{{ formatDate(item.submitted_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
