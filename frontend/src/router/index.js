import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import ExamListView from '../views/ExamListView.vue';
import TakeExamView from '../views/TakeExamView.vue';

const routes = [
  { path: '/login', name: 'Login', component: LoginView },
  { path: '/', name: 'Dashboard', component: DashboardView, meta: { requiresAuth: true } },
  { path: '/exams', name: 'Exams', component: ExamListView, meta: { requiresAuth: true } },
  { path: '/exams/:id/take', name: 'TakeExam', component: TakeExamView, meta: { requiresAuth: true } },
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) return { name: 'Login' };
  if (to.name === 'Login' && auth.isAuthenticated) return { name: 'Dashboard' };
});

export default router;