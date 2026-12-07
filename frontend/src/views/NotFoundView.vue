<template>
  <section class="not-found-page">
    <h1>Siden findes ikke</h1>
    <p>Prøv at gå tilbage til forsiden.</p>
    <router-link to="/" class="home-link">Gå til forsiden</router-link>
  </section>
</template>

<script>
export default {
  name: 'NotFoundView',
}
</script>

<style scoped>
.not-found-page {
  padding-top: 40px;
  text-align: center;
}

.home-link {
  display: inline-block;
  margin-top: 16px;
  padding: 12px 20px;
  background: var(--color-navy);
  color: #fff;
  font-weight: 700;
  text-decoration: none;
}
</style>
