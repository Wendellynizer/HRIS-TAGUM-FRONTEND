<template>
  <div class="login-page">
    <section class="login-shell">
      <div class="login-panel">
        <div class="brand-mark" aria-label="City of Tagum seal">
          <img src="~@/assets/tagumlogo.png" alt="City of Tagum seal" />
        </div>

        <div class="form-content">
          <p class="eyebrow">HRIS PORTAL</p>
          <h1>Welcome back</h1>
          <p class="form-subtitle">Sign in to manage your employee records.</p>

          <q-banner
            v-if="idleMessage"
            class="bg-orange-1 text-orange-10 login-error"
            rounded
            dense
          >
            {{ idleMessage }}
          </q-banner>

          <q-banner v-if="errorMessage" class="bg-red-1 text-red-9 login-error" rounded dense>
            {{ errorMessage }}
          </q-banner>

          <q-form class="login-form" @submit.prevent="submitLogin">
            <q-input
              v-model="username"
              outlined
              dense
              label="Username"
              autocomplete="username"
              :rules="[(value) => !!value || 'Username is required']"
            >
              <template #prepend>
                <q-icon name="person_outline" />
              </template>
            </q-input>

            <q-input
              v-model="password"
              outlined
              dense
              label="Password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              :rules="[(value) => !!value || 'Password is required']"
            >
              <template #prepend>
                <q-icon name="lock_outline" />
              </template>
              <template #append>
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  :icon="showPassword ? 'visibility_off' : 'visibility'"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>

            <div class="form-options">
              <q-checkbox v-model="rememberMe" dense label="Remember me" />
              <q-btn flat no-caps label="Forgot password?" class="forgot-button" />
            </div>

            <q-btn
              unelevated
              no-caps
              color="primary"
              label="Sign in"
              type="submit"
              class="login-button"
              :loading="loading"
            />
          </q-form>
        </div>

        <!-- <p class="panel-footer">Authorized personnel only</p> -->
      </div>

      <div class="welcome-panel">
        <div class="welcome-overlay"></div>
        <div class="welcome-content">
          <div class="welcome-rule"></div>
          <p class="welcome-kicker">CITY GOVERNMENT OF TAGUM</p>
          <h4>Human Resources<br />Information System</h4>
          <!-- <p class="welcome-copy">City Human Resource Management Office<br />LGU Tagum</p> -->
        </div>
        <div class="welcome-footer">
          <img src="~@/assets/tagumlogo.png" alt="" />
          <span>People. Service. Progress.</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { safeInternalPath } from '@/utils/authUser'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const username = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

const idleMessage = computed(() =>
  route.query.reason === 'idle'
    ? 'You were logged out after 10 minutes of inactivity. Please sign in again.'
    : '',
)

function resolvePostLoginPath() {
  const fromQuery = safeInternalPath(route.query.redirect)
  if (fromQuery !== '/') return fromQuery

  return safeInternalPath(authStore.consumeRememberedRoute())
}

async function submitLogin() {
  if (!username.value || !password.value) return

  errorMessage.value = ''
  loading.value = true

  try {
    await authStore.login({
      username: username.value,
      password: password.value,
      remember: rememberMe.value,
    })

    router.replace(resolvePostLoginPath())
  } catch (err) {
    if (err.response?.status === 401) {
      errorMessage.value = 'Invalid username or password.'
    } else if (err.response?.status === 403) {
      errorMessage.value = err.response.data?.message || 'Your account is inactive.'
    } else if (err.response?.status === 422) {
      const errors = err.response.data?.errors || {}
      errorMessage.value = Object.values(errors).flat().join(' ') || 'Please check your input.'
    } else {
      errorMessage.value = 'Something went wrong. Please try again.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #e9eee9;
}

.login-shell {
  display: grid;
  grid-template-columns: minmax(360px, 0.9fr) minmax(500px, 1.1fr);
  min-height: 100vh;
}

.login-panel {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 42px clamp(36px, 7vw, 108px) 30px;
  background: #fff;
}

/* .login-panel::before {
  position: absolute;
  top: -20%;
  left: -18%;
  width: 138%;
  height: 72%;
  border: 1px solid rgba(25, 118, 210, 0.12);
  border-radius: 50%;
  box-shadow:
    0 0 0 20px rgba(25, 118, 210, 0.035),
    0 0 0 40px rgba(25, 118, 210, 0.028),
    0 0 0 60px rgba(25, 118, 210, 0.02),
    0 0 0 80px rgba(25, 118, 210, 0.014);
  content: '';
  pointer-events: none;
  transform: rotate(-14deg);
}

.brand-mark,
.form-content,
.panel-footer {
  position: relative;
  z-index: 1;
} */

.brand-mark img {
  width: 58px;
  height: 58px;
  object-fit: contain;
}

.form-content {
  width: min(100%, 450px);
  margin: auto;
}

.eyebrow,
.welcome-kicker {
  margin: 0 0 14px;
  color: #1976d2;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
}

h1,
h4 {
  margin: 0;
  color: #183c42;
  font-family: Georgia, 'Times New Roman', serif;
  font-weight: 700;
}

h1 {
  font-size: clamp(20px, 3vw, 30px);
  line-height: 1.1;
}

.form-subtitle {
  margin: 10px 0 30px;
  color: #718083;
  font-size: 14px;
}

.login-error {
  margin-bottom: 16px;
}

.login-form {
  display: grid;
  gap: 15px;
}

.login-form :deep(.q-field__control) {
  height: 48px;
  border-radius: 5px;
  background: #fbfcfb;
}

.login-form :deep(.q-field--outlined .q-field__control:before) {
  border-color: #d8e0de;
}

.login-form :deep(.q-field__label),
.login-form :deep(.q-icon) {
  color: #81908f;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -2px 0 5px;
  color: #718083;
  font-size: 12px;
}

.form-options :deep(.q-checkbox__label) {
  padding-left: 4px;
}

.forgot-button {
  min-height: 24px;
  padding: 0;
  color: #1976d2;
  font-size: 12px;
}

.login-button {
  min-height: 46px;
  border-radius: 4px;
  background: #1976d2 !important;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.panel-footer {
  margin: 0;
  color: #a0acab;
  font-size: 11px;
  text-align: center;
}

.welcome-panel {
  position: relative;
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  padding: clamp(30px, 7vw, 85px);
  color: #fff;
  background-color: #153f45;
  background-image: url('@/assets/City-Hall-of-Tagum.webp');
  background-position: center;
  background-size: cover;
}

.welcome-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(11, 51, 57, 0.2), rgba(11, 51, 57, 0.85));
}

.welcome-content,
.welcome-footer {
  position: relative;
  z-index: 1;
}

.welcome-rule {
  width: 82px;
  height: 4px;
  margin-bottom: 23px;
  background: #d7a847;
}

.welcome-kicker {
  color: #f0c765;
}

h4 {
  color: #fff;
  font-size: clamp(30px, 4vw, 55px);
  line-height: 1.03;
}

.welcome-copy {
  margin: 22px 0 0;
  color: #e8f0ed;
  font-size: 16px;
  line-height: 1.6;
}

.welcome-footer {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 72px;
  color: #d7e5e1;
  font-size: 12px;
  letter-spacing: 0.05em;
}

.welcome-footer img {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

@media (max-width: 800px) {
  .login-shell {
    display: block;
  }

  .login-panel {
    min-height: 100vh;
    padding: 28px 24px;
  }

  .login-panel::before {
    top: -8%;
    left: -44%;
    width: 188%;
    height: 42%;
  }

  .form-content {
    margin: auto 0;
  }

  .welcome-panel {
    display: none;
  }
}
</style>