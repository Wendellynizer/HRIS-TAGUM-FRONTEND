<template>
  <div class="profile-page">
    <header class="page-head">
      <h1 class="page-title">Your profile</h1>
      <p class="page-sub">Account details you can update, and the ones managed by your admin.</p>
    </header>

    <div class="profile-layout">
      <!-- Summary -->
      <q-card flat class="panel panel--summary">
        <div class="summary-top">
          <div class="avatar-wrap">
            <q-avatar size="104px" class="profile-avatar">
              <img v-if="displayPhoto" :src="displayPhoto" :alt="fullName" class="object-fit" />
              <span v-else>{{ userInitials }}</span>
            </q-avatar>

            <q-btn
              round
              unelevated
              dense
              class="avatar-edit"
              icon="photo_camera"
              aria-label="Change photo"
              @click="openPhotoPicker"
            >
              <q-tooltip anchor="bottom middle" self="top middle">Change photo</q-tooltip>
            </q-btn>

            <input
              ref="photoInputRef"
              type="file"
              accept="image/*"
              class="hidden-photo-input"
              @change="handlePhotoInputChange"
            />
          </div>

          <div class="summary-name">{{ fullName || username || 'User' }}</div>
          <div class="summary-role">{{ role || 'No role assigned' }}</div>

          <span class="status-pill" :class="isActive ? 'is-active' : 'is-muted'">
            <span class="status-dot" />
            {{ statusLabel }}
          </span>

          <q-btn
            v-if="displayPhoto"
            flat
            dense
            no-caps
            class="photo-clear"
            label="Remove photo"
            @click="clearPhoto"
          />
        </div>

        <dl class="summary-meta">
          <div class="meta-row">
            <dt>Username</dt>
            <dd>{{ username || '—' }}</dd>
          </div>
          <div class="meta-row">
            <dt>Role</dt>
            <dd>{{ role || '—' }}</dd>
          </div>
        </dl>
      </q-card>

      <div class="profile-details-stack">
        <!-- Account details -->
        <q-card flat class="panel">
          <q-form @submit.prevent="saveProfile">
            <div class="panel-head">
              <h2 class="panel-title">Account details</h2>
              <p class="panel-sub">
                Your name is shown across the app. Username and role are set by an admin.
              </p>
            </div>

            <div class="panel-body form-grid">
              <q-input
                v-model.trim="profileForm.firstname"
                outlined
                dense
                label="First name"
                :rules="[(val) => !!val || 'First name is required']"
              />
              <q-input
                v-model.trim="profileForm.lastname"
                outlined
                dense
                label="Last name"
                :rules="[(val) => !!val || 'Last name is required']"
              />
              <q-input
                v-model.trim="profileForm.username"
                outlined
                dense
                readonly
                label="Username"
                class="field--locked"
              >
                <template #append>
                  <q-icon name="lock_outline" size="18px" />
                </template>
              </q-input>
              <q-input
                v-model.trim="profileForm.role"
                outlined
                dense
                readonly
                label="Role"
                class="field--locked"
              >
                <template #append>
                  <q-icon name="lock_outline" size="18px" />
                </template>
              </q-input>
            </div>

            <div class="panel-foot">
              <q-btn
                flat
                no-caps
                class="btn-quiet"
                label="Reset"
                :disable="saving"
                @click="resetForm"
              />
              <q-btn
                unelevated
                no-caps
                color="primary"
                label="Save changes"
                type="submit"
                class="btn-primary"
                :loading="saving"
              />
            </div>
          </q-form>
        </q-card>

        <!-- Password -->
        <q-card flat class="panel">
          <q-form @submit.prevent="savePassword">
            <div class="panel-head">
              <h2 class="panel-title">Password</h2>
              <p class="panel-sub">You'll stay signed in after changing it.</p>
            </div>

            <div class="panel-body form-grid">
              <q-input
                v-model="passwordForm.currentPassword"
                outlined
                dense
                :type="showCurrentPassword ? 'text' : 'password'"
                label="Current password"
                autocomplete="current-password"
                class="span-2"
                :rules="[(val) => !!val || 'Current password is required']"
              >
                <template #append>
                  <q-btn
                    flat
                    round
                    dense
                    size="sm"
                    :icon="showCurrentPassword ? 'visibility_off' : 'visibility'"
                    :aria-label="showCurrentPassword ? 'Hide password' : 'Show password'"
                    @click="showCurrentPassword = !showCurrentPassword"
                  />
                </template>
              </q-input>

              <q-input
                v-model="passwordForm.password"
                outlined
                dense
                :type="showNewPassword ? 'text' : 'password'"
                label="New password"
                autocomplete="new-password"
                :rules="[(val) => !!val || 'New password is required']"
              >
                <template #append>
                  <q-btn
                    flat
                    round
                    dense
                    size="sm"
                    :icon="showNewPassword ? 'visibility_off' : 'visibility'"
                    :aria-label="showNewPassword ? 'Hide password' : 'Show password'"
                    @click="showNewPassword = !showNewPassword"
                  />
                </template>
              </q-input>

              <q-input
                v-model="passwordForm.confirmPassword"
                outlined
                dense
                :type="showConfirmPassword ? 'text' : 'password'"
                label="Confirm new password"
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
                    size="sm"
                    :icon="showConfirmPassword ? 'visibility_off' : 'visibility'"
                    :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                    @click="showConfirmPassword = !showConfirmPassword"
                  />
                </template>
              </q-input>
            </div>

            <div class="panel-foot">
              <q-btn
                unelevated
                no-caps
                color="primary"
                label="Update password"
                type="submit"
                class="btn-primary"
                :loading="savingPassword"
              />
            </div>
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
const isActive = computed(() => String(statusLabel.value).toLowerCase() === 'active')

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
    }

    userStore.updateProfile(profileForm)

    activityLogsStore.addLog('Profile Updated', `${userStore.fullName} updated their profile.`)
    isEditing.value = false
    resetForm()
    Notify.create({ type: 'positive', message: 'Profile saved.' })
  } catch (err) {
    Notify.create({
      type: 'negative',
      message:
        err.response?.data?.message || 'Profile not saved. Check your connection and try again.',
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
      old_password: passwordForm.currentPassword,
      new_password: passwordForm.password,
      new_password_confirmation: passwordForm.confirmPassword,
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
        message: Object.values(errors).flat().join(' ') || 'Check your password details.',
      })
    } else {
      Notify.create({
        type: 'negative',
        message: err.response?.data?.message || 'Password not updated. Try again.',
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
.profile-page {
  --ink: #16202e;
  --ink-soft: #5b6b7f;
  --ink-faint: #8a97a8;
  --line: #e4e9f0;
  --surface: #ffffff;
  --canvas: #f6f8fb;
  --accent: #2f5bd6;

  min-height: 100%;
  padding: 28px 24px 40px;
  background: var(--canvas);
  color: var(--ink);
}

/* Page heading */
.page-head {
  margin: 0 auto 22px;
}

.page-title {
  margin: 0;
  font-size: 22px;
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -0.015em;
}

.page-sub {
  margin: 6px 0 0;
  max-width: 60ch;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

/* Layout */
.profile-layout {
  margin: 0 auto;
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  align-items: start;
  gap: 20px;
}

.profile-details-stack {
  display: grid;
  gap: 20px;
}

/* Panels */
.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
}

.panel-head {
  padding: 20px 22px 16px;
}

.panel-title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.panel-sub {
  margin: 4px 0 0;
  max-width: 62ch;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.panel-body {
  padding: 0 22px 4px;
}

.panel-foot {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  padding: 14px 22px;
  background: #fafbfd;
  border-top: 1px solid var(--line);
}

/* Summary panel */
.panel--summary {
  position: sticky;
  top: 20px;
}

.summary-top {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 30px 22px 22px;
}

.avatar-wrap {
  position: relative;
  margin-bottom: 16px;
}

.profile-avatar {
  background: #eef2fb;
  color: var(--accent);
  font-size: 30px;
  font-weight: 600;
  letter-spacing: 0.02em;
  box-shadow: 0 0 0 1px var(--line);
}

.profile-avatar img.object-fit {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.avatar-edit {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 32px;
  height: 32px;
  min-height: 32px;
  color: var(--ink);
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--line);
}

.avatar-edit :deep(.q-icon) {
  font-size: 17px;
}

.hidden-photo-input {
  display: none;
}

.summary-name {
  font-size: 16.5px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.summary-role {
  margin-top: 2px;
  font-size: 13px;
  color: var(--ink-soft);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 14px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 550;
  border: 1px solid var(--line);
  color: var(--ink-soft);
}

.status-pill.is-active {
  color: #1c6b46;
  background: #edf8f2;
  border-color: #cdeadc;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.photo-clear {
  margin-top: 12px;
  font-size: 12.5px;
  color: var(--ink-faint);
}

/* Summary meta list */
.summary-meta {
  margin: 0;
  padding: 4px 22px 18px;
  border-top: 1px solid var(--line);
}

.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding: 9px 0;
}

.meta-row + .meta-row {
  border-top: 1px solid #f0f3f7;
}

.meta-row dt {
  font-size: 12.5px;
  color: var(--ink-faint);
}

.meta-row dd {
  margin: 0;
  font-size: 13px;
  font-weight: 550;
  text-align: right;
  overflow-wrap: anywhere;
}

/* Form */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 16px;
}

.span-2 {
  grid-column: span 2;
}

.form-grid :deep(.q-field--outlined .q-field__control) {
  border-radius: 9px;
  background: #fff;
}

.form-grid :deep(.q-field--outlined .q-field__control:before) {
  border-color: #dbe2ec;
}

.field--locked :deep(.q-field__control) {
  background: #f7f9fc;
}

.field--locked :deep(.q-field__native),
.field--locked :deep(.q-icon) {
  color: var(--ink-faint);
}

/* Buttons */
.btn-primary {
  border-radius: 9px;
  padding: 0 18px;
  font-weight: 550;
}

.btn-quiet {
  border-radius: 9px;
  padding: 0 14px;
  color: var(--ink-soft);
  font-weight: 500;
}

/* Responsive */
@media (max-width: 1023px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }

  .panel--summary {
    position: static;
  }
}

@media (max-width: 599px) {
  .profile-page {
    padding: 20px 14px 32px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }

  .panel-head,
  .panel-body,
  .panel-foot,
  .summary-meta {
    padding-left: 16px;
    padding-right: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
</style>
