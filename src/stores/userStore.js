import { defineStore } from 'pinia'

const STORAGE_KEY = 'hris_current_user'

const emptyUser = {
  firstname: '',
  lastname: '',
  role: '',
  username: '',
  email: '',
  department: '',
  contactNo: '',
  photo: '',
  status: '',
}

function readStoredUser() {
  if (typeof localStorage === 'undefined') return { ...emptyUser }

  try {
    const storedUser = {
      ...emptyUser,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'),
    }

    storedUser.photo = ''

    return storedUser
  } catch {
    return { ...emptyUser }
  }
}

function persistUser(user) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export const useUserStore = defineStore('user', {
  state: () => readStoredUser(),
  getters: {
    fullName: (state) => [state.firstname, state.lastname].filter(Boolean).join(' '),
  },
  actions: {
    updateProfile(payload) {
      Object.assign(this, payload)
      persistUser({
        firstname: this.firstname,
        lastname: this.lastname,
        role: this.role,
        username: this.username,
        // email: this.email,
        // department: this.department,
        // contact  No: this.contactNo,
        status: this.status,
      })
    },
    resetProfile() {
      Object.assign(this, emptyUser)
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY)
      }
    },
  },
})
