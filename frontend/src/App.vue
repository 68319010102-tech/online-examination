<script setup>
import { useAuthStore } from './stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

function handleLogout() {
  auth.logout();
  router.push('/login');
}
</script>

<template>
  <nav v-if="auth.isAuthenticated" class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
    <div class="container">
      <router-link class="navbar-brand fw-bold" to="/">
        <i class="bi bi-journal-check me-2"></i>ระบบข้อสอบออนไลน์
      </router-link>
      <div class="navbar-nav me-auto">
        <router-link class="nav-link" to="/">แดชบอร์ด</router-link>
        <router-link class="nav-link" to="/exams">ชุดข้อสอบ</router-link>
      </div>
      <div class="d-flex align-items-center text-white gap-3">
        <span class="small">
          <i class="bi bi-person-circle me-1"></i>
          {{ auth.user?.full_name }}
          <span class="badge bg-light text-primary ms-1">{{ auth.role }}</span>
        </span>
        <button class="btn btn-outline-light btn-sm" @click="handleLogout">
          <i class="bi bi-box-arrow-right me-1"></i>ออกจากระบบ
        </button>
      </div>
    </div>
  </nav>
  <main class="container py-4">
    <router-view />
  </main>
</template>