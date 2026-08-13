export const userData = {
  firstname: 'John',
  lastname: 'Doe',
  role: 'Administrator',
  email: 'johndoe@gmail.com',
  photo:
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQn5zYYE_rkc6-77RoZHuMI0EeleP-j4VfQPYm14fZiZn3xUPozytx0dUc&s=10',
  //   photo: '',
}

export function getUserFullName() {
  return userData.firstname + ' ' + userData.lastname
}
