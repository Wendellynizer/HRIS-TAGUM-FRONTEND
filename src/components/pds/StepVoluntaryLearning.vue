<template>
  <div class="step-voluntary-learning q-gutter-y-lg">
    <!-- Voluntary Work -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Voluntary Work</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          icon="add"
          label="ADD"
          class="q-px-sm"
          @click="showAddVolDialog = true"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.voluntaryWork || []"
        :columns="volColumns"
        row-key="id"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <q-icon size="2em" name="warning" color="warning" />
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="removeVol(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Learning & Development -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">
          Learning and Development (L&D) Interventions
        </div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          icon="add"
          label="ADD"
          class="q-px-sm"
          @click="showAddLdDialog = true"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.learningDevelopment || []"
        :columns="ldColumns"
        row-key="id"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <q-icon size="2em" name="warning" color="warning" />
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="removeLd(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Add Voluntary Dialog -->
    <q-dialog v-model="showAddVolDialog">
      <q-card style="min-width: 450px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Voluntary Work</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section class="q-gutter-y-sm">
          <q-input v-model="newVol.orgName" label="Name & Address of Organization" outlined dense />
          <div class="row q-col-gutter-sm">
            <div class="col-6"><q-input v-model="newVol.from" label="From" outlined dense /></div>
            <div class="col-6"><q-input v-model="newVol.to" label="To" outlined dense /></div>
          </div>
          <q-input v-model="newVol.hours" label="Number of Hours" outlined dense />
          <q-input v-model="newVol.position" label="Position / Nature of Work" outlined dense />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addVol" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Add L&D Dialog -->
    <q-dialog v-model="showAddLdDialog">
      <q-card style="min-width: 450px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Learning & Development</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section class="q-gutter-y-sm">
          <q-input
            v-model="newLd.title"
            label="Title of Learning / Training Program"
            outlined
            dense
          />
          <div class="row q-col-gutter-sm">
            <div class="col-6"><q-input v-model="newLd.from" label="From" outlined dense /></div>
            <div class="col-6"><q-input v-model="newLd.to" label="To" outlined dense /></div>
          </div>
          <q-input v-model="newLd.hours" label="Number of Hours" outlined dense />
          <q-input
            v-model="newLd.type"
            label="Type of LD (Managerial/Supervisory/Technical/etc)"
            outlined
            dense
          />
          <q-input v-model="newLd.conductedBy" label="Conducted / Sponsored By" outlined dense />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addLd" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

const showAddVolDialog = ref(false)
const showAddLdDialog = ref(false)

const newVol = ref({ orgName: '', from: '', to: '', hours: '', position: '' })
const newLd = ref({ title: '', from: '', to: '', hours: '', type: '', conductedBy: '' })

const volColumns = [
  { name: 'orgName', label: 'NAME & ADDRESS OF ORGANIZATION', align: 'left', field: 'orgName' },
  { name: 'from', label: 'FROM', align: 'left', field: 'from' },
  { name: 'to', label: 'TO', align: 'left', field: 'to' },
  { name: 'hours', label: 'NUMBER OF HOURS', align: 'left', field: 'hours' },
  { name: 'position', label: 'POSITION', align: 'left', field: 'position' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

const ldColumns = [
  { name: 'title', label: 'TITLE', align: 'left', field: 'title' },
  { name: 'from', label: 'FROM', align: 'left', field: 'from' },
  { name: 'to', label: 'TO', align: 'left', field: 'to' },
  { name: 'hours', label: 'NUMBER OF HOURS', align: 'left', field: 'hours' },
  { name: 'type', label: 'TYPE', align: 'left', field: 'type' },
  { name: 'conductedBy', label: 'CONDUCTED / SPONSORED BY', align: 'left', field: 'conductedBy' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

function addVol() {
  if (!props.modelValue.voluntaryWork) props.modelValue.voluntaryWork = []
  props.modelValue.voluntaryWork.push({ ...newVol.value, id: Date.now() })
  newVol.value = { orgName: '', from: '', to: '', hours: '', position: '' }
  showAddVolDialog.value = false
}

function removeVol(index) {
  props.modelValue.voluntaryWork.splice(index, 1)
}

function addLd() {
  if (!props.modelValue.learningDevelopment) props.modelValue.learningDevelopment = []
  props.modelValue.learningDevelopment.push({ ...newLd.value, id: Date.now() })
  newLd.value = { title: '', from: '', to: '', hours: '', type: '', conductedBy: '' }
  showAddLdDialog.value = false
}

function removeLd(index) {
  props.modelValue.learningDevelopment.splice(index, 1)
}
</script>
