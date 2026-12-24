<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import api from '../api/axios';

const auth = useAuthStore();
const router = useRouter();

// สลับโหมด: false = เข้าสู่ระบบ, true = สมัครสมาชิก
const isRegister = ref(false);

const username = ref('');
const password = ref('');
const fullName = ref('');
const email = ref('');

const error = ref('');
const success = ref('');
const loading = ref(false);

function toggleMode() {
  isRegister.value = !isRegister.value;
  error.value = '';
  success.value = '';
}

async function submit() {
  error.value = '';
  success.value = '';
  loading.value = true;
  try {
    if (isRegister.value) {
      // โหมดสมัครสมาชิก
      await api.post('/auth/register', {
        username: username.value,
        password: password.value,
        full_name: fullName.value,
        email: email.value || null,
      });
      success.value = 'สมัครสมาชิกสำเร็จ! กำลังเข้าสู่โหมดเข้าสู่ระบบ...';
      // สลับกลับไปหน้า Login โดยคง username ไว้ให้
      isRegister.value = false;
      password.value = '';
      fullName.value = '';
      email.value = '';
    } else {
      // โหมดเข้าสู่ระบบ
      await auth.login(username.value, password.value);
      router.push('/');
    }
  } catch (err) {
    error.value = err.response?.data?.message || (isRegister.value ? 'สมัครสมาชิกไม่สำเร็จ' : 'เข้าสู่ระบบไม่สำเร็จ');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="row justify-content-center mt-5">
    <div class="col-md-5 col-lg-4">
      <div class="card shadow-sm border-0">
        <div class="card-body p-4">
          <h4 class="text-center mb-4 fw-bold" :class="isRegister ? 'text-success' : 'text-primary'">
            <i :class="isRegister ? 'bi bi-person-plus me-2' : 'bi bi-shield-lock me-2'"></i>
            {{ isRegister ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ' }}
          </h4>

          <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
          <div v-if="success" class="alert alert-success py-2 small">{{ success }}</div>

          <form @submit.prevent="submit">
            <div class="mb-3">
              <label class="form-label">ชื่อผู้ใช้งาน</label>
              <input v-model="username" type="text" class="form-control" required autofocus />
            </div>

            <div class="mb-3">
              <label class="form-label">รหัสผ่าน</label>
              <input v-model="password" type="password" class="form-control" required />
            </div>

            <template v-if="isRegister">
              <div class="mb-3">
                <label class="form-label">ชื่อ-นามสกุล</label>
                <input v-model="fullName" type="text" class="form-control" placeholder="เช่น สมชาย ใจดี" required />
              </div>
              <div class="mb-3">
                <label class="form-label">อีเมล (ไม่บังคับ)</label>
                <input v-model="email" type="email" class="form-control" placeholder="example@email.com" />
              </div>
            </template>

            <button
              type="submit"
              class="btn w-100"
              :class="isRegister ? 'btn-success' : 'btn-primary'"
              :disabled="loading"
            >
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
              {{ isRegister ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ' }}
            </button>
          </form>

          <div class="text-center mt-3 small">
            <span class="text-muted">
              {{ isRegister ? 'มีบัญชีอยู่แล้ว?' : 'ยังไม่มีบัญชี?' }}
            </span>
            <a href="#" @click.prevent="toggleMode" class="fw-bold text-decoration-none ms-1">
              {{ isRegister ? 'เข้าสู่ระบบที่นี่' : 'สมัครสมาชิกที่นี่' }}
            </a>
          </div>

          <div v-if="!isRegister" class="mt-3 p-2 bg-light rounded small text-muted">
            <strong>บัญชีทดสอบ (รหัสผ่าน 123456):</strong><br />
            superadmin / admin / staff01 / customer01
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
