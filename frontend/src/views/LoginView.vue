<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const router = useRouter();
const username = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.login(username.value, password.value);
    router.push('/');
  } catch (err) {
    error.value = err.response?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ';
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
          <h4 class="text-center mb-4 fw-bold text-primary">
            <i class="bi bi-shield-lock me-2"></i>เข้าสู่ระบบ
          </h4>
          <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
          <form @submit.prevent="submit">
            <div class="mb-3">
              <label class="form-label">ชื่อผู้ใช้งาน</label>
              <input v-model="username" type="text" class="form-control" required autofocus />
            </div>
            <div class="mb-3">
              <label class="form-label">รหัสผ่าน</label>
              <input v-model="password" type="password" class="form-control" required />
            </div>
            <button type="submit" class="btn btn-primary w-100" :disabled="loading">
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
              เข้าสู่ระบบ
            </button>
          </form>
          <div class="mt-3 p-2 bg-light rounded small text-muted">
            <strong>บัญชีทดสอบ (รหัสผ่าน 123456):</strong><br />
            superadmin / admin / staff01 / customer01
          </div>
        </div>
      </div>
    </div>
  </div>
</template>