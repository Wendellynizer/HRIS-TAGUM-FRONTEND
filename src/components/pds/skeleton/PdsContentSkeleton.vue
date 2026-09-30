<template>
  <div class="q-pa-lg">
    <div class="row items-center q-gutter-sm q-mb-md">
      <q-skeleton type="QAvatar" size="24px" animation="wave" />
      <q-skeleton type="text" width="180px" height="24px" animation="wave" />
    </div>
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-md-4" v-for="n in 6" :key="`skel-field-${n}`">
        <q-skeleton type="text" width="70px" height="14px" class="q-mb-xs" animation="wave" />
        <q-skeleton type="rect" height="28px" animation="wave" />
      </div>
    </div>
    <q-separator class="q-my-md divider-soft" />
    <div class="row items-center q-gutter-sm q-mb-md">
      <q-skeleton type="QAvatar" size="24px" animation="wave" />
      <q-skeleton type="text" width="140px" height="24px" animation="wave" />
    </div>
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-3" v-for="m in 4" :key="`skel-field-sec-${m}`">
        <q-skeleton type="text" width="60px" height="14px" class="q-mb-xs" animation="wave" />
        <q-skeleton type="rect" height="28px" animation="wave" />
      </div>
    </div>
  </div>
</template>

<script setup>
// Skeleton content panel
</script>

<style scoped>
.divider-soft {
  background-color: #e5e7eb;
}
</style>
