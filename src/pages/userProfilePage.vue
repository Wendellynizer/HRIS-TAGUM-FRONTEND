<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">User Profile</div>
        <div class="text-caption text-grey-7">
          Review your signed-in account details and update your contact profile. (TEMP)
        </div>
      </div>
    </div>

    <div class="profile-layout">
      <q-card class="profile-summary card" style="padding-top: 28px">
        <q-card-section class="column items-center text-center">
          <div class="profile-photo-wrap q-mb-md">
            <q-avatar size="125px" class="profile-avatar">
              <img v-if="displayPhoto" :src="displayPhoto" :alt="fullName" class="object-fit" />
              <span v-else>{{ userInitials }}</span>
            </q-avatar>
            <input
              ref="photoInputRef"
              type="file"
              accept="image/*"
              class="hidden-photo-input"
              @change="handlePhotoInputChange"
            />
          </div>

          <div class="text-h6 text-weight-bold text-dark">{{ fullName || username || 'User' }}</div>
          <div class="text-body2 text-grey-7">{{ role || 'No role assigned' }}</div>
          <q-badge :color="statusColor" :label="statusLabel" rounded class="q-mt-sm q-px-md" />

          <div class="photo-actions row items-center q-gutter-sm q-mb-sm q-mt-md">
            <q-btn
              outline
              dense
              no-caps
              color="primary"
              icon="upload"
              label="Upload Photo"
              class="q-px-sm"
              @click="openPhotoPicker"
            />
            <q-btn
              outline
              dense
              no-caps
              color="grey-8"
              icon="close"
              label="Clear"
              class="q-px-md"
              :disable="!displayPhoto"
              @click="clearPhoto"
            />
          </div>
        </q-card-section>
      </q-card>

      <div class="profile-details-stack">
        <q-card class="profile-details card">
          <q-form @submit.prevent="saveProfile">
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold q-mb-sm">Account details</div>
              <div class="form-grid">
                <q-input
                  v-model.trim="profileForm.firstname"
                  outlined
                  dense
                  label="First Name"
                  :rules="[(val) => !!val || 'First name is required']"
                />
                <q-input
                  v-model.trim="profileForm.lastname"
                  outlined
                  dense
                  label="Last Name"
                  :rules="[(val) => !!val || 'Last name is required']"
                />
                <q-input
                  v-model.trim="profileForm.username"
                  outlined
                  dense
                  label="Username"
                  readonly
                />
                <q-input v-model.trim="profileForm.role" outlined dense label="Role" readonly />
                <!-- <q-input
                  v-model.trim="profileForm.email"
                  outlined
                  dense
                  label="Email"
                />
                <q-input
                  v-model.trim="profileForm.contactNo"
                  outlined
                  dense
                  label="Contact No."
                /> -->
                <!-- <q-input
                  v-model.trim="profileForm.department"
                  outlined
                  dense
                  label="Department"
                  class="span-2"
                /> -->
              </div>
            </q-card-section>

            <q-card-actions class="row justify-end q-pa-md profile-actions">
              <q-btn flat color="grey-8" label="Reset" :disable="saving" @click="resetForm" />
              <q-btn
                unelevated
                color="primary"
                icon="save"
                label="Save Changes"
                type="submit"
                :loading="saving"
              />
            </q-card-actions>
          </q-form>
        </q-card>

        <q-card class="profile-details card">
          <q-form @submit.prevent="savePassword">
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold q-mb-sm">Change password</div>
              <div class="form-grid">
                <q-input
                  v-model="passwordForm.currentPassword"
                  outlined
                  dense
                  :type="showCurrentPassword ? 'text' : 'password'"
                  label="Current Password"
                  autocomplete="current-password"
                  class="span-2"
                  :rules="[(val) => !!val || 'Current password is required']"
                >
                  <template #append>
                    <q-btn
                      flat
                      round
                      dense
                      :icon="showCurrentPassword ? 'visibility_off' : 'visibility'"
                      @click="showCurrentPassword = !showCurrentPassword"
                    />
                  </template>
                </q-input>
                <q-input
                  v-model="passwordForm.password"
                  outlined
                  dense
                  :type="showNewPassword ? 'text' : 'password'"
                  label="New Password"
                  autocomplete="new-password"
                  :rules="[
                    (val) => !!val || 'New password is required',
                    (val) => val.length >= 8 || 'Use at least 8 characters',
                  ]"
                >
                  <template #append>
                    <q-btn
                      flat
                      round
                      dense
                      :icon="showNewPassword ? 'visibility_off' : 'visibility'"
                      @click="showNewPassword = !showNewPassword"
                    />
                  </template>
                </q-input>
                <q-input
                  v-model="passwordForm.confirmPassword"
                  outlined
                  dense
                  :type="showConfirmPassword ? 'text' : 'password'"
                  label="Confirm New Password"
                  autocomplete="new-password"
                  :rules="[
                    (val) => !!val || 'Confirm password is required',
                    (val) => val === passwordForm.password || 'Passwords do not match',
                  ]"
                >
                  <template #append>
                    <q-btn
                      flat
                      round
                      dense
                      :icon="showConfirmPassword ? 'visibility_off' : 'visibility'"
                      @click="showConfirmPassword = !showConfirmPassword"
                    />
                  </template>
                </q-input>
              </div>
            </q-card-section>

            <q-card-actions class="row justify-end q-pa-md profile-actions">
              <q-btn
                unelevated
                color="primary"
                icon="lock_reset"
                label="Update Password"
                type="submit"
                :loading="savingPassword"
              />
            </q-card-actions>
          </q-form>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { Notify } from 'quasar'
import { useActivityLogsStore } from '@/stores/activityLogsStore'
import { useAuthStore } from '@/stores/authStore'
import { useUserStore } from '@/stores/userStore.js'

const userStore = useUserStore()
const authStore = useAuthStore()
const activityLogsStore = useActivityLogsStore()
const { fullName, role, username } = storeToRefs(userStore)
const isEditing = ref(false)
const saving = ref(false)
const savingPassword = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const profileForm = reactive(createProfileForm())
const passwordForm = reactive(createPasswordForm())
const photoInputRef = ref(null)

const displayPhoto = computed(() => profileForm.photo)

const userInitials = computed(() => {
  const firstInitial = profileForm.firstname?.charAt(0) || ''
  const lastInitial = profileForm.lastname?.charAt(0) || ''
  return `${firstInitial}${lastInitial}`.toUpperCase() || 'U'
})

const statusLabel = computed(() => profileForm.status || 'Active')
const statusColor = computed(() =>
  String(statusLabel.value).toLowerCase() === 'active' ? 'positive' : 'grey-7',
)

watch(
  () => authStore.user,
  () => {
    if (!isEditing.value) {
      resetForm()
    }
  },
)

function createProfileForm() {
  return {
    firstname: userStore.firstname,
    lastname: userStore.lastname,
    username: userStore.username,
    email: userStore.email,
    role: userStore.role,
    department: userStore.department,
    contactNo: userStore.contactNo,
    photo: userStore.photo,
    status: userStore.status,
  }
}

function createPasswordForm() {
  return {
    currentPassword: '',
    password: '',
    confirmPassword: '',
  }
}

function resetForm() {
  Object.assign(profileForm, createProfileForm())
  resetPhotoInput()
}

function resetPasswordForm() {
  Object.assign(passwordForm, createPasswordForm())
  showCurrentPassword.value = false
  showNewPassword.value = false
  showConfirmPassword.value = false
}

async function saveProfile() {
  saving.value = true

  try {
    try {
      await authStore.updateProfile({
        firstname: profileForm.firstname,
        lastname: profileForm.lastname,
        email: profileForm.email,
        contact_no: profileForm.contactNo,
        department: profileForm.department,
        photo: profileForm.photo,
      })
    } catch (err) {
      const status = err.response?.status
      if (![404, 405, 501].includes(status)) {
        throw err
      }

      userStore.updateProfile(profileForm)
    }

    activityLogsStore.addLog('Profile Updated', `${userStore.fullName} updated their profile.`)
    isEditing.value = false
    resetForm()
    Notify.create({ type: 'positive', message: 'Profile updated.' })
  } catch (err) {
    Notify.create({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to update profile. Please try again.',
    })
  } finally {
    saving.value = false
    resetPhotoInput()
  }
}

async function savePassword() {
  savingPassword.value = true

  try {
    await authStore.changePassword({
      current_password: passwordForm.currentPassword,
      password: passwordForm.password,
      password_confirmation: passwordForm.confirmPassword,
    })

    resetPasswordForm()
    activityLogsStore.addLog('Password Updated', `${userStore.fullName} changed their password.`)
    Notify.create({ type: 'positive', message: 'Password updated.' })
  } catch (err) {
    if (err.response?.status === 401) {
      Notify.create({ type: 'negative', message: 'Current password is incorrect.' })
    } else if (err.response?.status === 422) {
      const errors = err.response.data?.errors || {}
      Notify.create({
        type: 'negative',
        message: Object.values(errors).flat().join(' ') || 'Please check your password details.',
      })
    } else {
      Notify.create({
        type: 'negative',
        message: err.response?.data?.message || 'Unable to update password. Please try again.',
      })
    }
  } finally {
    savingPassword.value = false
  }
}

function openPhotoPicker() {
  photoInputRef.value?.click()
}

function clearPhoto() {
  profileForm.photo = ''
  resetPhotoInput()
}

function handlePhotoInputChange(event) {
  const [file] = event.target.files || []
  if (!file) return

  if (!isEditing.value) {
    isEditing.value = true
  }

  const reader = new FileReader()
  reader.onload = () => {
    profileForm.photo = reader.result
  }
  reader.readAsDataURL(file)
}

function resetPhotoInput() {
  if (photoInputRef.value) {
    photoInputRef.value.value = ''
  }
}
</script>

<style scoped>
.profile-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 16px;
}

.profile-details-stack {
  display: grid;
  gap: 16px;
}

.profile-summary,
.profile-details {
  border-radius: 8px;
}

.profile-avatar {
  background: #e3f2fd;
  color: #1565c0;
  font-size: 30px;
  font-weight: 700;
  border: 1px solid #bbdefb;
}

.profile-avatar img.object-fit {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.profile-photo-wrap {
  position: relative;
  width: 112px;
  height: 112px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.profile-photo-wrap .profile-avatar {
  box-shadow: 0 0 0 4px #ffffff;
}

.hidden-photo-input {
  display: none;
}

.photo-actions {
  min-height: 40px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  padding: 12px;
}

.span-2 {
  grid-column: span 2;
}

.profile-actions {
  border-top: 1px solid #e5e7eb;
}

@media (max-width: 799px) {
  .profile-layout,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
