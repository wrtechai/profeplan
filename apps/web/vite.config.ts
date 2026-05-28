import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';
import type { IncomingMessage, ServerResponse } from 'http';

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

const readJsonBody = async (req: IncomingMessage): Promise<any> => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf-8');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

const sendJson = (res: ServerResponse, statusCode: number, payload: unknown) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
};

const devAiProxyPlugin = (env: Record<string, string>) => ({
  name: 'dev-ai-proxy',
  configureServer(server: any) {
    server.middlewares.use('/api/ai', async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
      }

      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'Method Not Allowed' });
        return;
      }

      const endpoint = env.AZURE_OPENAI_ENDPOINT || env.VITE_AZURE_OPENAI_ENDPOINT;
      const apiKey = env.AZURE_OPENAI_API_KEY || env.VITE_AZURE_OPENAI_API_KEY;
      const deployment =
        env.AZURE_OPENAI_DEPLOYMENT ||
        env.AZURE_OPENAI_DEPLOYMENT_NAME ||
        env.VITE_AZURE_OPENAI_DEPLOYMENT ||
        'gpt-4o';

      if (!endpoint || !apiKey) {
        sendJson(res, 500, {
          error: 'Configuração Azure ausente no dev server (AZURE_OPENAI_ENDPOINT / AZURE_OPENAI_API_KEY).',
        });
        return;
      }

      const body = await readJsonBody(req);
      const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
      if (!messages.length) {
        sendJson(res, 400, { error: 'messages é obrigatório' });
        return;
      }

      const apiVersion = '2024-02-15-preview';
      const normalizedEndpoint = endpoint.replace(/\/+$/, '');
      const url = `${normalizedEndpoint}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-key': apiKey,
          },
          body: JSON.stringify({
            messages,
            temperature: typeof body?.temperature === 'number' ? body.temperature : 0.7,
            max_tokens: typeof body?.max_tokens === 'number' ? body.max_tokens : undefined,
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          sendJson(res, response.status, {
            error: data?.error?.message || data?.message || `Azure OpenAI HTTP ${response.status}`,
          });
          return;
        }

        const text = data?.choices?.[0]?.message?.content || '';
        sendJson(res, 200, { text });
      } catch (error: any) {
        sendJson(res, 500, { error: error?.message || 'Falha no proxy local de IA' });
      }
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: 'https://profeplan.vercel.app',
          changeOrigin: true,
          secure: true,
        },
      },
    },
    plugins: [
      devAiProxyPlugin(env),
      tailwindcss(),
      react(),
      VitePWA({
        strategies: 'generateSW',
        registerType: 'autoUpdate',
        injectRegister: false,
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        },
        manifest: {
          name: 'Profeplan',
          short_name: 'Profeplan',
          description: 'Planejamento Pedagógico Inteligente com IA',
          theme_color: '#ffffff', // User requested Blue and White theme, assuming white background is safer for general UI, but header is blue.
          background_color: '#ffffff',
          display: 'standalone',
          orientation: 'portrait',
          icons: [
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ]
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      }
    },
    build: {
      chunkSizeWarningLimit: 750,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            supabase: ['@supabase/supabase-js'],
            pdf: ['jspdf', 'pdf-parse', 'pdfjs-dist'],
            ui: ['lucide-react', 'react-hook-form']
          }
        }
      }
    }
  };
});
