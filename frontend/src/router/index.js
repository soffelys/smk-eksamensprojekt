import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MapView from '../views/MapView.vue'
import qrscanner from '../views/qrscanner.vue'
import MuseumMapView from '../views/MuseumMapView.vue'
import AdminView from '../views/AdminView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/kort', name: 'map', component: MapView },
  { path: '/kort/museum', name: 'museum-map', component: MuseumMapView },
  // QR-koderne i rummene peger hertil, fx /kort/museum/101
  { path: '/kort/museum/:room', name: 'museum-room', component: MuseumMapView },
  { path: '/scan', name: 'scan', component: qrscanner },
  { path: '/admin', name: 'admin', component: AdminView },
  // 404 – skal stå sidst
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
