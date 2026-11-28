import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // يقرأ المتغيرات من ملف .env ومن بيئة النظام
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],

    // مهم: المسار المطلق "/" مطلوب مع BrowserRouter.
    // المسار النسبي "./" يكسر الروابط العميقة مثل /watch/12 (تُطلب الملفات من /watch/assets/...)
    base: '/',

    server: {
      host: true, // يتيح فتح الموقع من هاتفك على نفس الشبكة أثناء التطوير
      port: 5173,
    },
    preview: {
      host: true,
    },

    build: {
      outDir: 'dist',
      emptyOutDir: true,
      target: 'es2020',
      sourcemap: false,
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          // تقسيم الحزم لتسريع أول فتح على الهاتف وتحسين التخزين المؤقت
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return;
            if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react';
            if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'motion';
            if (/node_modules\/(three|@react-three)\//.test(id)) return 'three';
            if (/node_modules\/hls\.js\//.test(id)) return 'hls';
            if (/node_modules\/@google\/genai\//.test(id)) return 'genai';
          },
        },
      },
    },

    // تحذير أمني: هذا السطر يضع المفتاح داخل ملفات الموقع ويراه أي زائر.
    // الأفضل نقل استدعاءات Gemini إلى خادم صغير. وحتى ذلك الحين قيّد المفتاح
    // في لوحة Google بنطاق موقعك فقط (HTTP referrer) وضع عليه حداً للاستهلاك.
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY ?? ''),
    },
  };
});
