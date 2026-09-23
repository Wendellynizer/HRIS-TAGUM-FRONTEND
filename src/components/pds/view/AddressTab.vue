<template>
  <div class="address-tab">
    <!-- Residential Address -->
    <div class="section-block q-mb-lg">
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="home" size="18px" color="primary" />
        <div class="section-title">Residential Address</div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">REGION</span>
            <p class="field-value">{{ addressInfo.rregion || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">PROVINCE</span>
            <p class="field-value">{{ addressInfo.rprovince || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">CITY / MUNICIPALITY</span>
            <p class="field-value">{{ addressInfo.rcity || '-' }}</p>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">BARANGAY</span>
            <p class="field-value">{{ addressInfo.rbarangay || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">SUBDIVISION / VILLAGE</span>
            <p class="field-value">{{ addressInfo.rsubdivision || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">STREET / PUROK</span>
            <p class="field-value">{{ addressInfo.rstreet || '-' }}</p>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">HOUSE / BLOCK / LOT NO.</span>
            <p class="field-value">{{ addressInfo.rhouse || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">ZIP CODE</span>
            <p class="field-value font-mono">{{ addressInfo.rzip || '-' }}</p>
          </div>
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Permanent Address -->
    <div class="section-block">
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="location_city" size="18px" color="primary" />
        <div class="section-title">Permanent Address</div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">REGION</span>
            <p class="field-value">{{ addressInfo.pregion || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">PROVINCE</span>
            <p class="field-value">{{ addressInfo.pprovince || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">CITY / MUNICIPALITY</span>
            <p class="field-value">{{ addressInfo.pcity || '-' }}</p>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">BARANGAY</span>
            <p class="field-value">{{ addressInfo.pbarangay || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">SUBDIVISION / VILLAGE</span>
            <p class="field-value">{{ addressInfo.psubdivision || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">STREET / PUROK</span>
            <p class="field-value">{{ addressInfo.pstreet || '-' }}</p>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">HOUSE / BLOCK / LOT NO.</span>
            <p class="field-value">{{ addressInfo.phouse || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">ZIP CODE</span>
            <p class="field-value font-mono">{{ addressInfo.pzip || '-' }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  addressInfo: {
    type: Object,
    required: true,
  },
})
</script>

<style scoped>
/* Section Headings */
.section-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #176b2c;
}

.divider-soft {
  background-color: #e5e7eb;
}

/* Plain Text Data Fields (No Box / No Background) */
.data-field {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  min-height: auto;
  display: flex;
  flex-direction: column;
}

.field-label {
  font-size: 10px;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #64748b;
  margin-bottom: 3px;
}

.field-value {
  font-size: 14.5px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}
</style>
