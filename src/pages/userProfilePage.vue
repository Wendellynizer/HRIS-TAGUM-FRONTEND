<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">User Profile</div>
        <div class="text-caption text-grey-7">Manage your account details and contact profile.</div>
      </div>
      <q-btn
        unelevated
        color="primary"
        :icon="isEditing ? 'close' : 'edit'"
        :label="isEditing ? 'Cancel' : 'Edit Profile'"
        class="profile-action-btn"
        @click="toggleEditing"
      />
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

          <div class="text-h6 text-weight-bold text-dark">{{ fullName }}</div>
          <div class="text-body2 text-grey-7">{{ role }}</div>
          <q-badge color="positive" label="Active" rounded class="q-mt-sm q-px-md" />

          <div v-if="isEditing" class="photo-actions row items-center q-gutter-sm q-mb-sm q-mt-md">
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

      <q-card class="profile-details card">
        <q-form @submit.prevent="saveProfile">
          <q-card-section>
            <div class="form-grid">
              <q-input
                v-model.trim="profileForm.firstname"
                outlined
                dense
                label="First Name"
                :readonly="!isEditing"
                :rules="[(val) => !!val || 'First name is required']"
              />
              <q-input
                v-model.trim="profileForm.lastname"
                outlined
                dense
                label="Last Name"
                :readonly="!isEditing"
                :rules="[(val) => !!val || 'Last name is required']"
              />
              <q-input
                v-model.trim="profileForm.username"
                outlined
                dense
                label="Username"
                :readonly="!isEditing"
                :rules="[(val) => !!val || 'Username is required']"
              />
              <q-input
                v-model.trim="profileForm.contactNo"
                outlined
                dense
                label="Contact No."
                :readonly="!isEditing"
              />
              <q-input
                v-model.trim="profileForm.department"
                outlined
                dense
                label="Department"
                :readonly="!isEditing"
                class="span-2"
              />

              <!-- <div v-if="isEditing" class="photo-actions row items-center q-gutter-sm">
                <q-btn
                  outline
                  color="primary"
                  icon="upload"
                  label="Upload Image"
                  @click="openPhotoPicker"
                />
                <q-btn flat color="grey-8" icon="person" label="Use Initials" @click="clearPhoto" />
              </div> -->
            </div>
          </q-card-section>

          <q-card-actions v-if="isEditing" class="row justify-end q-pa-md profile-actions">
            <q-btn flat color="grey-8" label="Reset" @click="resetForm" />
            <q-btn unelevated color="primary" icon="save" label="Save Changes" type="submit" />
          </q-card-actions>
        </q-form>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useActivityLogsStore } from '@/stores/activityLogsStore'
import { useUserStore } from '@/stores/userStore.js'

const userStore = useUserStore()
const activityLogsStore = useActivityLogsStore()
const { fullName, role } = storeToRefs(userStore)
const isEditing = ref(false)
const profileForm = reactive(createProfileForm())
const photoInputRef = ref(null)

const displayPhoto = computed(() => profileForm.photo)

const userInitials = computed(() => {
  const firstInitial = userStore.firstname?.charAt(0) || ''
  const lastInitial = userStore.lastname?.charAt(0) || ''
  return `${firstInitial}${lastInitial}`.toUpperCase()
})

function createProfileForm() {
  return {
    firstname: userStore.firstname,
    lastname: userStore.lastname,
    username: userStore.username,
    email: userStore.email,
    department: userStore.department,
    contactNo: userStore.contactNo,
    photo: userStore.photo,
  }
}

function resetForm() {
  Object.assign(profileForm, createProfileForm())
  resetPhotoInput()
}

function toggleEditing() {
  if (isEditing.value) {
    resetForm()
  }
  isEditing.value = !isEditing.value
}

function saveProfile() {
  userStore.updateProfile(profileForm)
  activityLogsStore.addLog('Profile Updated', `${userStore.fullName} updated their profile.`)
  isEditing.value = false
  resetPhotoInput()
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

.profile-action-btn {
  border-radius: 4px;
  font-weight: 600;
  padding: 8px 16px;
}

.profile-summary,
.profile-details {
  border-radius: 8px;
}

.profile-avatar {
  background: #eaf6ed;
  color: #176b2c;
  font-size: 30px;
  font-weight: 700;
  border: 1px solid #d5ead9;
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

.photo-edit-btn {
  position: absolute;
  right: 2px;
  bottom: 8px;
  width: 30px;
  height: 30px;
  min-height: 30px;
  min-width: 30px;
  box-shadow: 0 3px 8px rgba(23, 107, 44, 0.25);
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
