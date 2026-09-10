<template>
  <div v-if="modelValue" class="step-voluntary-learning q-gutter-y-lg">
    <!-- Voluntary Work (NGO) -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Voluntary Work</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          label="ADD"
          class="q-px-md"
          @click="volDialog.open"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.ngo || []"
        :columns="volColumns"
        row-key="org_name"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right q-gutter-x-xs">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="edit"
              color="primary"
              @click="volDialog.editItem(cellProps.rowIndex)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="volDialog.removeItem(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Learning & Development (Trainings) -->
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
          label="ADD"
          class="q-px-md"
          @click="ldDialog.open"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.trainings || []"
        :columns="ldColumns"
        row-key="training_name"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right q-gutter-x-xs">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="edit"
              color="primary"
              @click="ldDialog.editItem(cellProps.rowIndex)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="ldDialog.removeItem(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Skills, Distinctions, Memberships Row -->
    <div class="row q-col-gutter-md">
      <!-- Special Skills and Hobbies -->
      <div class="col-12 col-md-4">
        <q-card class="card full-height" flat bordered>
          <q-card-section class="row items-center justify-between q-py-sm">
            <div class="text-subtitle2 text-weight-bold">SPECIAL SKILLS AND HOBBIES</div>
            <q-btn
              v-if="!readonly"
              unelevated
              outline
              dense
              color="primary"
              label="ADD"
              class="q-px-sm"
              @click="skillDialog.open"
            />
          </q-card-section>
          <q-separator />
          <q-table
            flat
            :rows="modelValue.skills_list || []"
            :columns="skillColumns"
            row-key="skill_name"
            hide-pagination
            no-data-label="NO DATA AVAILABLE"
          >
            <template #no-data="{ message }">
              <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
                <span>{{ message }}</span>
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right q-gutter-x-xs">
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="edit"
                  color="primary"
                  @click="skillDialog.editItem(cellProps.rowIndex)"
                />
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="delete"
                  color="negative"
                  @click="skillDialog.removeItem(cellProps.rowIndex)"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>

      <!-- Non-Academic Distinctions -->
      <div class="col-12 col-md-4">
        <q-card class="card full-height" flat bordered>
          <q-card-section class="row items-center justify-between q-py-sm">
            <div class="text-subtitle2 text-weight-bold">NON-ACADEMIC DISTINCTIONS</div>
            <q-btn
              v-if="!readonly"
              unelevated
              outline
              dense
              color="primary"
              label="ADD"
              class="q-px-sm"
              @click="distDialog.open"
            />
          </q-card-section>
          <q-separator />
          <q-table
            flat
            :rows="modelValue.non_academic || []"
            :columns="distColumns"
            row-key="non_academic_name"
            hide-pagination
            no-data-label="NO DATA AVAILABLE"
          >
            <template #no-data="{ message }">
              <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
                <span>{{ message }}</span>
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right q-gutter-x-xs">
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="edit"
                  color="primary"
                  @click="distDialog.editItem(cellProps.rowIndex)"
                />
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="delete"
                  color="negative"
                  @click="distDialog.removeItem(cellProps.rowIndex)"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>

      <!-- Membership in Association -->
      <div class="col-12 col-md-4">
        <q-card class="card full-height" flat bordered>
          <q-card-section class="row items-center justify-between q-py-sm">
            <div class="text-subtitle2 text-weight-bold">MEMBERSHIP IN ASSOCIATION</div>
            <q-btn
              v-if="!readonly"
              unelevated
              outline
              dense
              color="primary"
              label="ADD"
              class="q-px-sm"
              @click="memberDialog.open"
            />
          </q-card-section>
          <q-separator />
          <q-table
            flat
            :rows="modelValue.organization || []"
            :columns="memberColumns"
            row-key="org_name"
            hide-pagination
            no-data-label="NO DATA AVAILABLE"
          >
            <template #no-data="{ message }">
              <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
                <span>{{ message }}</span>
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right q-gutter-x-xs">
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="edit"
                  color="primary"
                  @click="memberDialog.editItem(cellProps.rowIndex)"
                />
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="delete"
                  color="negative"
                  @click="memberDialog.removeItem(cellProps.rowIndex)"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>
    </div>

    <!-- Add / Edit Voluntary Dialog -->
    <q-dialog persistent v-model="volDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-form @submit="volDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{ volDialog.isEditing ? 'Edit Voluntary Work' : 'Add Voluntary Work' }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
              <q-input
                v-model="volDialog.form.org_name"
                label="Name & Address of Organization"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="volDialog.form.date_from"
                type="date"
                label="Date From"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="volDialog.form.date_to"
                type="date"
                label="Date To"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model.number="volDialog.form.no_hours"
                type="number"
                label="Number of Hours"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="volDialog.form.org_position"
                label="Position / Nature of Work"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="volDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Add / Edit L&D Dialog -->
    <q-dialog persistent v-model="ldDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-form @submit="ldDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{
                ldDialog.isEditing ? 'Edit Learning & Development' : 'Add Learning & Development'
              }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
              <q-input
                v-model="ldDialog.form.training_name"
                label="Title of Learning / Training Program"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="ldDialog.form.date_from"
                type="date"
                label="Date From"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="ldDialog.form.date_to"
                type="date"
                label="Date To"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model.number="ldDialog.form.num_hours"
                type="number"
                label="Number of Hours"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="ldDialog.form.type"
                label="Type of LD (Managerial/Supervisory/Technical/etc)"
                outlined
                dense
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="ldDialog.form.conductor"
                label="Conducted / Sponsored By"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="ldDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Add / Edit Skill Dialog -->
    <q-dialog persistent v-model="skillDialog.isOpen">
      <q-card style="min-width: 450px">
        <q-form @submit="skillDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{ skillDialog.isEditing ? 'Edit Skill / Hobby' : 'Add Skill / Hobby' }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
              <q-input
                v-model="skillDialog.form.skill_name"
                label="Skill / Hobby"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="skillDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Add / Edit Dist Dialog -->
    <q-dialog persistent v-model="distDialog.isOpen">
      <q-card style="min-width: 450px">
        <q-form @submit="distDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{ distDialog.isEditing ? 'Edit Distinction' : 'Add Distinction' }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
              <q-input
                v-model="distDialog.form.non_academic_name"
                label="Non-Academic Distinction"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="distDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Add / Edit Member Dialog -->
    <q-dialog persistent v-model="memberDialog.isOpen">
      <q-card style="min-width: 450px">
        <q-form @submit="memberDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{ memberDialog.isEditing ? 'Edit Membership' : 'Add Membership' }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
              <q-input
                v-model="memberDialog.form.org_name"
                label="Membership in Organization"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="memberDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { useFormTableDialog } from '@/composables/useFormTableDialog'
import {
  distColumns,
  ldColumns,
  memberColumns,
  skillColumns,
  volColumns,
} from '@/constants/columns'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'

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

const volDialog = useFormTableDialog(
  () => ({ org_name: '', date_from: '', date_to: '', no_hours: '', org_position: '' }),
  () => (props.modelValue.ngo ||= []),
)

const ldDialog = useFormTableDialog(
  () => ({
    training_name: '',
    date_from: '',
    date_to: '',
    num_hours: '',
    type: '',
    conductor: '',
    dates: '',
  }),
  () => (props.modelValue.trainings ||= []),
)

const skillDialog = useFormTableDialog(
  () => ({ skill_name: '' }),
  () => (props.modelValue.skills_list ||= []),
)

const distDialog = useFormTableDialog(
  () => ({ non_academic_name: '' }),
  () => (props.modelValue.non_academic ||= []),
)

const memberDialog = useFormTableDialog(
  () => ({ org_name: '' }),
  () => (props.modelValue.organization ||= []),
)
</script>
