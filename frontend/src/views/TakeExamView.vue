<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api from '../api/axios';

const route = useRoute();
const exam = ref(null);
const questions = ref([]);
const answers = ref({});
const result = ref(null);

onMounted(async () => {
  const { data } = await api.get(`/exams/${route.params.id}/questions`);
  exam.value = data.exam;
  questions.value = data.questions;
});

async function submitExam() {
  const { data } = await api.post(`/exams/${route.params.id}/submit`, { answers: answers.value });
  result.value = data;
}
</script>

<template>
  <div v-if="exam">
    <h3 class="fw-bold mb-3">{{ exam.title }}</h3>

    <div v-if="result" class="card border-0 shadow-sm text-center p-4">
      <h4 :class="result.passed ? 'text-success' : 'text-danger'" class="fw-bold">
        {{ result.passed ? 'ยินดีด้วย! คุณสอบผ่าน' : 'เสียใจด้วย คุณยังไม่ผ่านเกณฑ์' }}
      </h4>
      <p class="fs-5 mb-3">
        คะแนน: <strong>{{ result.score_obtained }} / {{ result.total_score }}</strong> ({{ result.percentage }}%)
      </p>
      <div>
        <router-link to="/" class="btn btn-primary">กลับหน้าแดชบอร์ด</router-link>
      </div>
    </div>

    <form v-else @submit.prevent="submitExam">
      <div v-for="(q, idx) in questions" :key="q.id" class="card border-0 shadow-sm mb-3">
        <div class="card-body">
          <p class="fw-bold mb-2">{{ idx + 1 }}. {{ q.question_text }}</p>
          <div v-for="opt in ['A', 'B', 'C', 'D']" :key="opt" class="form-check">
            <input
              class="form-check-input"
              type="radio"
              :name="`q_${q.id}`"
              :id="`q_${q.id}_${opt}`"
              :value="opt"
              v-model="answers[q.id]"
              required
            />
            <label class="form-check-label" :for="`q_${q.id}_${opt}`">
              {{ opt }}. {{ q[`option_${opt.toLowerCase()}`] }}
            </label>
          </div>
        </div>
      </div>
      <button type="submit" class="btn btn-success">
        <i class="bi bi-check2-circle me-1"></i>ส่งคำตอบ
      </button>
    </form>
  </div>
</template>