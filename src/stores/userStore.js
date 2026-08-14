import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    firstname: 'John',
    lastname: 'Doe',
    role: 'Administrator',
    email: 'johndoe@gmail.com',
    photo:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQn5zYYE_rkc6-77RoZHuMI0EeleP-j4VfQPYm14fZiZn3xUPozytx0dUc&s=10',
  }),
  getters: {
    fullName: (state) => `${state.firstname} ${state.lastname}`,
  },
})
