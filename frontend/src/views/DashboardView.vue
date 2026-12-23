<script setup>
import { ref, onMounted } from 'vue';
import api from '../api/axios';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const history = ref([]);

onMounted(async () => {
  const { data } = await api.get('/exams/history/me');
  history.value = data;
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

    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white fw-bold">ประวัติการทำข้อสอบ</div>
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
  </div>
</template>