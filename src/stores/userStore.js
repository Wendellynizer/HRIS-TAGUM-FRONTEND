import { defineStore } from 'pinia'

const STORAGE_KEY = 'hris_current_user'
const LEGACY_DEFAULT_PHOTO =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQn5zYYE_rkc6-77RoZHuMI0EeleP-j4VfQPYm14fZiZn3xUPozytx0dUc&s=10'
const defaultUser = {
  firstname: 'John',
  lastname: 'Doe',
  role: 'Administrator',
  // email: 'johndoe@gmail.com',
  username: 'johndoe',
  department: 'Human Resource Management Office',
  contactNo: '',
  photo: '',
}

function readStoredUser() {
  if (typeof localStorage === 'undefined') return defaultUser

  try {
    const storedUser = {
      ...defaultUser,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'),
    }

    if (storedUser.photo === LEGACY_DEFAULT_PHOTO) {
      storedUser.photo = ''
    }

    return storedUser
  } catch {
    return defaultUser
  }
}

function persistUser(user) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export const useUserStore = defineStore('user', {
  state: () => readStoredUser(),
  getters: {
    fullName: (state) => `${state.firstname} ${state.lastname}`,
  },
  actions: {
    updateProfile(payload) {
      Object.assign(this, payload)
      persistUser({
        firstname: this.firstname,
        lastname: this.lastname,
        role: this.role,
        // email: this.email,
        username: this.username,
        department: this.department,
        contactNo: this.contactNo,
        photo: this.photo,
      })
    },
  },
})
