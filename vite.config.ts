import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  resolve: {
    alias: {
      $lib: path.resolve('./src/lib')
    }
  },
  server: {
    host: true,       // allows access via LAN IP (0.0.0.0)
    port: 5173,       // default Vite port, you can change if needed
    strictPort: false, // if port is taken, Vite will try next one
    open: true,       // auto-open browser when dev server starts
  }
})
