import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  build: {
    // two pages: participants and admin
    rolldownOptions: {
      input: { main: 'index.html', admin: 'admin.html' },
    },
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
})
