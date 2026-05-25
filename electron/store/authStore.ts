import Store from 'electron-store'

const store = new Store({
  name: 'auth',
})

export interface User {
  id?: string
  email?: string
  name?: string
}

export const authStore = {
  getUser: (): User | null => {
    return store.get('user', null) as User | null
  },
  
  setUser: (user: User): void => {
    store.set('user', user)
  },
  
  clearUser: (): void => {
    store.delete('user')
  },
  
  isAuthenticated: (): boolean => {
    return store.has('user')
  },
}
