import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// El CSS principal va dentro del HTML para no bloquear el primer pintado con otro pedido.
const inlineCss = (): Plugin => ({
  name: "inline-css",
  apply: "build",
  enforce: "post",
  generateBundle(_options, bundle) {
    const html = bundle["index.html"];
    if (html?.type !== "asset") return;
    let source = String(html.source);
    for (const [name, file] of Object.entries(bundle)) {
      const link = new RegExp(`<link rel="stylesheet"[^>]*href="/${name}">`);
      if (file.type === "asset" && name.endsWith(".css") && link.test(source)) {
        source = source.replace(link, () => `<style>${String(file.source)}</style>`);
      }
    }
    html.source = source;
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    inlineCss(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Generar hashes únicos para los archivos para evitar caché
    rollupOptions: {
      output: {
        // Asegurar que cada build tenga nombres únicos
        entryFileNames: `assets/[name].[hash].js`,
        chunkFileNames: `assets/[name].[hash].js`,
        assetFileNames: `assets/[name].[hash].[ext]`
      }
    },
    // Asegurar que el contenido se regenere correctamente
    sourcemap: false,
    minify: true
  },
  define: {
    // Agregar timestamp de build para forzar actualizaciones
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  }
}));
