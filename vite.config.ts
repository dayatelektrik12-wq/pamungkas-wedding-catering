import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Membuat hasil build kompatibel baik saat dijalankan melalui HTTP/Local Server
 * maupun saat file index.html dibuka langsung lewat protokol file:// di desktop:
 * - Menghapus blok redirect dev-only di dist/index.html
 * - Menghapus atribut crossorigin yang diblokir CORS pada protokol file://
 * - Mengubah tag <script type="module"> menjadi classic <script defer> (format IIFE)
 */
function fileProtocolCompatPlugin(): Plugin {
  return {
    name: 'file-protocol-compat',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(
          /<!-- DEV_FILE_REDIRECT_START -->[\s\S]*?<!-- DEV_FILE_REDIRECT_END -->\s*/g,
          ''
        )
        .replace(/\s+crossorigin(?:="[^"]*")?/g, '')
        .replace(
          /<script\s+type="module"\s+src="([^"]+)">\s*<\/script>/g,
          '<script defer src="$1"></script>'
        );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), fileProtocolCompatPlugin()],
  build: {
    modulePreload: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/app-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
