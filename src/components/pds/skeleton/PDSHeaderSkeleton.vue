<template>
  <div class="row items-center justify-between full-width">
    <div class="row items-center q-gutter-md">
      <q-skeleton type="QAvatar" size="58px" animation="wave" />
      <div style="min-width: 280px">
        <q-skeleton type="text" width="220px" height="28px" animation="wave" />
        <div class="row items-center q-gutter-x-md q-mt-xs">
          <q-skeleton type="text" width="110px" animation="wave" />
          <q-skeleton type="text" width="140px" animation="wave" />
          <q-skeleton type="text" width="100px" animation="wave" />
        </div>
      </div>
    </div>

    <!-- Header action buttons skeleton -->
    <div class="row items-center q-gutter-sm">
      <q-skeleton type="QBtn" width="96px" height="28px" animation="wave" />
      <q-skeleton type="QBtn" width="96px" height="28px" animation="wave" />
      <q-skeleton type="QBtn" width="96px" height="28px" animation="wave" />
      <q-skeleton type="QBtn" width="68px" height="28px" animation="wave" />
    </div>
  </div>
</template>

<script setup>
// Skeleton header
</script>
