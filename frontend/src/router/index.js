import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MapView from '../views/MapView.vue'
import qrscanner from '../views/qrscanner.vue'
import MuseumMapView from '../views/MuseumMapView.vue'
import AdminView from '../views/AdminView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/kort', name: 'map', component: MapView },
  { path: '/kort/museum', name: 'museum-map', component: MuseumMapView },
  { path: '/scan', name: 'scan', component: qrscanner },
  { path: '/admin', name: 'admin', component: AdminView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
