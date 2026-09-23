<template>
  <div>
    <InlineAddressBlock
      :model-value="addressInfo"
      :record-id="recordId"
      @refresh="$emit('refresh')"
    />

    <div class="q-mt-lg">
      <label class="block text-caption text-grey-7">Current Address</label>
      <p class="q-mt-sm text-weight-medium">{{ addressInfo.address }}</p>
    </div>
  </div>
</template>

<script setup>
import InlineAddressBlock from '@/components/common/InlineAddressBlock.vue'

defineProps({
  addressInfo: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})
</script>
