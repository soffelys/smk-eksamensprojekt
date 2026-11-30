import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MapView from '../views/MapView.vue'
import ScanView from '../views/ScanView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/kort', name: 'map', component: MapView },
  { path: '/scan', name: 'scan', component: ScanView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
