<script setup>
import { ref, onMounted } from 'vue';
import api from '../api/axios';

const exams = ref([]);

onMounted(async () => {
  const { data } = await api.get('/exams');
  exams.value = data;
});
</script>

<template>
  <div>
    <h3 class="fw-bold mb-3">ชุดข้อสอบทั้งหมด</h3>
    <div class="row g-3">
      <div v-for="exam in exams" :key="exam.id" class="col-md-6">
        <div class="card h-100 border-0 shadow-sm">
          <div class="card-body">
            <h5 class="card-title fw-bold">{{ exam.title }}</h5>
            <p class="card-text text-muted small">{{ exam.description }}</p>
            <div class="d-flex gap-2 mb-3 small">
              <span class="badge bg-info text-dark">{{ exam.question_count }} ข้อ</span>
              <span class="badge bg-secondary">{{ exam.duration_minutes }} นาที</span>
              <span class="badge bg-success">ผ่าน {{ exam.pass_score }}%</span>
            </div>
            <router-link :to="`/exams/${exam.id}/take`" class="btn btn-primary btn-sm">
              <i class="bi bi-play-circle me-1"></i>เริ่มทำข้อสอบ
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>