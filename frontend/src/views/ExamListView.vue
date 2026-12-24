<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api/axios';

const exams = ref([]);
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

// เช็กสิทธิ์ผู้ดูแล
const isManager = computed(() => {
  return user.value && ['SuperAdmin', 'Admin', 'staff'].includes(user.value.role);
});

// สถานะฟอร์มเพิ่มชุดข้อสอบ
const showExamModal = ref(false);
const newExam = ref({
  title: '',
  description: '',
  duration_minutes: 20,
  pass_score: 60,
  is_published: true
});

// สถานะฟอร์มเพิ่มคำถาม
const showQuestionModal = ref(false);
const selectedExam = ref(null);
const newQuestion = ref({
  question_text: '',
  option_a: '',
  option_b: '',
  option_c: '',
  option_d: '',
  correct_option: 'A',
  score: 1
});

const fetchExams = async () => {
  const { data } = await api.get('/exams');
  exams.value = data;
};

onMounted(fetchExams);

// ฟังก์ชันสร้างชุดข้อสอบใหม่
const createExam = async () => {
  if (!newExam.value.title.trim()) return alert('กรุณากรอกชื่อชุดข้อสอบ');
  try {
    await api.post('/exams', newExam.value);
    alert('สร้างชุดข้อสอบสำเร็จ!');
    showExamModal.value = false;
    newExam.value = { title: '', description: '', duration_minutes: 20, pass_score: 60, is_published: true };
    await fetchExams();
  } catch (err) {
    alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการสร้างชุดข้อสอบ');
  }
};

// เปิดหน้าต่างเพิ่มคำถาม
const openQuestionModal = (exam) => {
  selectedExam.value = exam;
  newQuestion.value = {
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A',
    score: 1
  };
  showQuestionModal.value = true;
};

// ฟังก์ชันบันทึกคำถามใหม่
const createQuestion = async () => {
  if (!newQuestion.value.question_text.trim()) return alert('กรุณากรอกโจทย์คำถาม');
  try {
    await api.post(`/exams/${selectedExam.value.id}/questions`, newQuestion.value);
    alert('เพิ่มคำถามสำเร็จ!');
    showQuestionModal.value = false;
    await fetchExams();
  } catch (err) {
    alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการเพิ่มคำถาม');
  }
};
</script>

<template>
  <div>
    <!-- ส่วนหัว + ปุ่มเพิ่มชุดข้อสอบ (แสดงเฉพาะ Admin/SuperAdmin/staff) -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="fw-bold mb-0">ชุดข้อสอบทั้งหมด</h3>
      <button v-if="isManager" @click="showExamModal = true" class="btn btn-success btn-sm">
        <i class="bi bi-plus-circle me-1"></i>เพิ่มชุดข้อสอบ
      </button>
    </div>

    <!-- รายการชุดข้อสอบ -->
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
              <span v-if="!exam.is_published" class="badge bg-warning text-dark">ฉบับร่าง</span>
            </div>
            <div class="d-flex gap-2">
              <router-link :to="`/exams/${exam.id}/take`" class="btn btn-primary btn-sm">
                <i class="bi bi-play-circle me-1"></i>เริ่มทำข้อสอบ
              </router-link>
              <button
                v-if="isManager"
                @click="openQuestionModal(exam)"
                class="btn btn-outline-success btn-sm"
              >
                <i class="bi bi-plus-lg me-1"></i>เพิ่มคำถาม
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: เพิ่มชุดข้อสอบ -->
    <div v-if="showExamModal" class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">เพิ่มชุดข้อสอบใหม่</h5>
            <button type="button" class="btn-close" @click="showExamModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label small fw-bold">ชื่อชุดข้อสอบ</label>
              <input v-model="newExam.title" type="text" class="form-control" placeholder="เช่น แบบทดสอบคณิตศาสตร์" />
            </div>
            <div class="mb-2">
              <label class="form-label small fw-bold">คำอธิบาย</label>
              <textarea v-model="newExam.description" class="form-control" rows="2" placeholder="รายละเอียดชุดข้อสอบ"></textarea>
            </div>
            <div class="row g-2 mb-2">
              <div class="col-6">
                <label class="form-label small fw-bold">เวลา (นาที)</label>
                <input v-model.number="newExam.duration_minutes" type="number" class="form-control" min="1" />
              </div>
              <div class="col-6">
                <label class="form-label small fw-bold">เกณฑ์ผ่าน (%)</label>
                <input v-model.number="newExam.pass_score" type="number" class="form-control" min="1" max="100" />
              </div>
            </div>
            <div class="form-check mt-2">
              <input v-model="newExam.is_published" class="form-check-input" type="checkbox" id="pubCheck" />
              <label class="form-check-label small" for="pubCheck">เปิดให้ผู้เข้าสอบทำได้ทันที</label>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" @click="showExamModal = false">ยกเลิก</button>
            <button type="button" class="btn btn-primary btn-sm" @click="createExam">บันทึกชุดข้อสอบ</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: เพิ่มคำถาม -->
    <div v-if="showQuestionModal" class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">เพิ่มคำถาม: {{ selectedExam?.title }}</h5>
            <button type="button" class="btn-close" @click="showQuestionModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label small fw-bold">โจทย์คำถาม</label>
              <textarea v-model="newQuestion.question_text" class="form-control" rows="2" placeholder="พิมพ์คำถาม..."></textarea>
            </div>
            <div class="mb-2">
              <label class="form-label small">ตัวเลือก A</label>
              <input v-model="newQuestion.option_a" type="text" class="form-control form-control-sm" />
            </div>
            <div class="mb-2">
              <label class="form-label small">ตัวเลือก B</label>
              <input v-model="newQuestion.option_b" type="text" class="form-control form-control-sm" />
            </div>
            <div class="mb-2">
              <label class="form-label small">ตัวเลือก C</label>
              <input v-model="newQuestion.option_c" type="text" class="form-control form-control-sm" />
            </div>
            <div class="mb-2">
              <label class="form-label small">ตัวเลือก D</label>
              <input v-model="newQuestion.option_d" type="text" class="form-control form-control-sm" />
            </div>
            <div class="row g-2">
              <div class="col-6">
                <label class="form-label small fw-bold">เฉลยที่ถูก</label>
                <select v-model="newQuestion.correct_option" class="form-select form-select-sm">
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small fw-bold">คะแนน</label>
                <input v-model.number="newQuestion.score" type="number" class="form-control form-control-sm" min="1" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" @click="showQuestionModal = false">ยกเลิก</button>
            <button type="button" class="btn btn-primary btn-sm" @click="createQuestion">บันทึกคำถาม</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
