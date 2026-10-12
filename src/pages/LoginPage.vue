<template>
  <div class="login-page">
    <div class="page-decoration page-decoration--dots" aria-hidden="true"></div>
    <div class="page-decoration page-decoration--ring" aria-hidden="true"></div>
    <div class="page-decoration page-decoration--arc" aria-hidden="true"></div>

    <section class="login-shell">
      <div class="login-panel">
        <div class="form-content">
          <div class="brand-lockup">
            <div class="brand-mark" aria-label="City of Tagum seal">
              <img src="~@/assets/tagumlogo.png" alt="City of Tagum seal" />
            </div>
            <!-- <p>HRIS PORTAL</p> -->
          </div>

          <div class="form-heading">
            <!-- <p class="eyebrow">HRIS PORTAL</p> -->
            <h1>Welcome Back</h1>
            <p class="form-subtitle">Please sign in to continue.</p>
          </div>

          <q-banner v-if="idleMessage" class="bg-orange-1 text-orange-10 login-error" rounded dense>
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

            <!-- <div class="form-options">
              <q-checkbox v-model="rememberMe" dense label="Remember me" />
              <q-btn flat no-caps label="Forgot password?" class="forgot-button" />
            </div> -->

            <q-btn
              unelevated
              no-caps
              color="primary"
              label="Login"
              type="submit"
              class="login-button"
              :loading="loading"
            />
          </q-form>
        </div>

        <p class="panel-footer">© 2026 City Government of Tagum. All Rights Reserved.</p>
      </div>

      <div class="image-panel" aria-hidden="true">
        <div class="image-accent image-accent--ring"></div>
        <div class="image-accent image-accent--dots"></div>
        <div class="image-accent image-accent--line"></div>

        <div class="image-copy">
          <p>City Government of Tagum</p>
          <h2>Human Resources<br />Information System</h2>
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
    ? 'You were logged out after 30 minutes of inactivity. Please sign in again.'
    : '',
)

function resolvePostLoginPath() {
  const fromQuery = safeInternalPath(route.query.redirect)
  if (fromQuery !== '/') return fromQuery

  const rememberedRoute = safeInternalPath(authStore.consumeRememberedRoute())
  return rememberedRoute === '/' ? '/dashboard' : rememberedRoute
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
  position: relative;
  display: grid;
  min-height: 100svh;
  overflow: hidden;
  place-items: center;
  padding: clamp(18px, 4vw, 54px);
  background:
    radial-gradient(circle at 94% 89%, rgba(84, 170, 255, 0.32) 0 12%, transparent 13%),
    radial-gradient(circle at 6% 95%, rgba(57, 204, 224, 0.25) 0 18%, transparent 19%),
    linear-gradient(135deg, #e6f2ff 0%, #b9d5ff 42%, #7fb5f8 100%);
}

.login-page::before,
.login-page::after {
  position: absolute;
  content: '';
  pointer-events: none;
}

.login-page::before {
  inset: auto auto -18vw -12vw;
  width: 48vw;
  height: 48vw;
  border: 48px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
}

.login-page::after {
  inset: -18% auto auto -10%;
  width: 54%;
  height: 78%;
  border-radius: 0 0 70% 0;
  background: linear-gradient(140deg, rgba(255, 255, 255, 0.32), rgba(82, 176, 249, 0.18));
  transform: rotate(3deg);
}

.page-decoration {
  position: absolute;
  z-index: 0;
  pointer-events: none;
}

.page-decoration--dots {
  top: 7%;
  left: 7%;
  width: 112px;
  height: 112px;
  background-image: radial-gradient(rgba(255, 255, 255, 0.65) 2.5px, transparent 3px);
  background-size: 18px 18px;
}

.page-decoration--ring {
  top: 11%;
  right: 8%;
  width: 78px;
  height: 78px;
  border: 13px solid rgba(25, 118, 210, 0.54);
  border-radius: 50%;
  box-shadow: inset 0 0 0 14px rgba(255, 255, 255, 0.28);
}

.page-decoration--arc {
  right: -8%;
  bottom: -18%;
  width: 34vw;
  min-width: 310px;
  aspect-ratio: 1;
  border: 54px solid rgba(255, 255, 255, 0.18);
  border-radius: 50%;
}

.login-shell {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(310px, 0.86fr) minmax(390px, 1.14fr);
  width: min(100%, 960px);
  min-height: min(650px, calc(100svh - 72px));
  overflow: hidden;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 28px 80px rgba(22, 72, 135, 0.25);
}

.login-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: clamp(26px, 4vw, 52px) clamp(24px, 5vw, 58px) 22px;
  background: #ffffff;
}

.form-content {
  display: flex;
  width: min(100%, 360px);
  flex: 1;
  flex-direction: column;
  justify-content: center;
  margin: 0 auto;
}

.brand-lockup {
  display: grid;
  justify-items: center;
  margin-bottom: clamp(26px, 5vh, 46px);
  color: #2372d9;
  font-size: 14px;
  font-weight: 700;
  text-align: center;
}

.brand-lockup p {
  margin: 12px 0 0;
}

.brand-mark {
  display: grid;
  width: 56px;
  height: 56px;
  place-items: center;
  border-radius: 14px;
  background: linear-gradient(180deg, #edf7ff, #d3e8ff);
  box-shadow: 0 8px 22px rgba(35, 114, 217, 0.2);
}

.brand-mark img {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

.form-heading {
  margin-bottom: 22px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #7d8da5;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.12em;
}

h1 {
  margin: 0;
  color: #2f3142;
  font-size: clamp(18px, 2vw, 28px);
  font-weight: 800;
  line-height: 1.15;
}

.form-subtitle {
  margin: 8px 0 0;
  color: #8b96aa;
  font-size: 13px;
}

.login-error {
  margin-bottom: 14px;
}

.login-form {
  display: grid;
  gap: 14px;
}

.login-form :deep(.q-field__control) {
  min-height: 44px;
  border-radius: 4px;
  background: #fbfdff;
}

.login-form :deep(.q-field--outlined .q-field__control:before) {
  border-color: #d6deea;
}

.login-form :deep(.q-field--focused .q-field__control:after) {
  border-width: 1px;
  border-color: #2d7de8;
}

.login-form :deep(.q-field__label),
.login-form :deep(.q-icon) {
  color: #9aa6b8;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: -4px;
  color: #7c8799;
  font-size: 12px;
}

.form-options :deep(.q-checkbox__label) {
  padding-left: 4px;
  white-space: nowrap;
}

.forgot-button {
  min-height: 24px;
  padding: 0;
  color: #2d7de8;
  font-size: 12px;
}

.login-button {
  min-height: 46px;
  margin-top: 4px;
  border-radius: 4px;
  background: linear-gradient(180deg, #3188f5, #1f66d4) !important;
  box-shadow: 0 12px 24px rgba(31, 102, 212, 0.25);
  font-weight: 700;
}

.panel-footer {
  margin: 24px 0 0;
  color: #a9b3c1;
  font-size: 10px;
  text-align: center;
}

.image-panel {
  position: relative;
  display: flex;
  min-height: 100%;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  padding: clamp(32px, 6vw, 70px);
  background:
    linear-gradient(135deg, rgba(35, 134, 245, 0.88), rgba(8, 62, 168, 0.72)),
    url('@/assets/City-Hall-of-Tagum.webp') center / cover;
}

.image-panel::before,
.image-panel::after {
  position: absolute;
  content: '';
  pointer-events: none;
}

.image-panel::before {
  top: -18%;
  left: -16%;
  width: 82%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
}

.image-panel::after {
  inset: 0;
  background:
    linear-gradient(180deg, rgba(8, 45, 129, 0.08), rgba(4, 35, 102, 0.72)),
    radial-gradient(circle at 82% 28%, rgba(85, 198, 255, 0.42), transparent 28%);
}

.image-accent {
  position: absolute;
  z-index: 1;
  pointer-events: none;
}

.image-accent--ring {
  top: 12%;
  right: 12%;
  width: 82px;
  height: 82px;
  border: 14px solid rgba(150, 213, 255, 0.62);
  border-radius: 50%;
  box-shadow: inset 0 0 0 16px rgba(255, 255, 255, 0.2);
}

.image-accent--dots {
  top: 11%;
  left: 12%;
  width: 112px;
  height: 112px;
  background-image: radial-gradient(rgba(255, 255, 255, 0.55) 2.5px, transparent 3px);
  background-size: 18px 18px;
}

.image-accent--line {
  right: -60px;
  bottom: -70px;
  width: 250px;
  aspect-ratio: 1;
  border: 44px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
}

.image-copy {
  position: relative;
  z-index: 2;
  max-width: 420px;
  color: #ffffff;
}

.image-copy p {
  margin: 0 0 12px;
  color: #bfe8ff;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.image-copy h2 {
  margin: 0;
  font-size: clamp(30px, 4vw, 50px);
  font-weight: 800;
  line-height: 1.04;
  text-shadow: 0 16px 36px rgba(0, 0, 0, 0.32);
}

@media (max-width: 920px) {
  .login-shell {
    grid-template-columns: minmax(300px, 0.92fr) minmax(300px, 1.08fr);
    width: min(100%, 830px);
  }

  .image-panel {
    padding: 36px;
  }
}

@media (max-width: 720px) {
  .login-page {
    align-items: start;
    min-height: 100svh;
    padding: 18px;
  }

  .page-decoration--ring {
    top: 28px;
    right: 26px;
    width: 58px;
    height: 58px;
    border-width: 10px;
  }

  .login-shell {
    display: flex;
    min-height: auto;
    flex-direction: column-reverse;
  }

  .login-panel {
    min-height: auto;
    padding: 30px 22px 20px;
  }

  .form-content {
    width: 100%;
  }

  .brand-lockup {
    margin-bottom: 24px;
  }

  .image-panel {
    min-height: 210px;
    padding: 24px;
    background-position: center 42%;
  }

  .image-copy h2 {
    font-size: 28px;
  }

  .image-accent--ring {
    width: 54px;
    height: 54px;
    border-width: 9px;
  }

  .image-accent--dots {
    display: none;
  }
}

@media (max-width: 420px) {
  .login-page {
    padding: 0;
    background: #ffffff;
  }

  .page-decoration {
    display: none;
  }

  .login-shell {
    width: 100%;
    min-height: 100svh;
    border-radius: 0;
    box-shadow: none;
  }

  .image-panel {
    min-height: 178px;
  }

  .login-panel {
    flex: 1;
    padding: 28px 20px 18px;
  }

  .form-options {
    align-items: flex-start;
    flex-direction: column;
  }

  .image-copy p {
    margin-bottom: 8px;
    font-size: 10px;
  }

  .image-copy h2 {
    font-size: 23px;
  }
}
</style>
