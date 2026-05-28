# Deploy & Migração - Profeplan

Este documento descreve os passos necessários para migrar o aplicativo limpo para os destinos indicados: GitHub, Supabase e Vercel.

Passos resumidos
- Criar repositório GitHub e push do código
- Conectar o repositório ao Vercel (import) e configurar variáveis de ambiente
- Linkar projeto Supabase local com o `supabase` CLI e aplicar migrations
- Configurar secrets e testar build localmente

Preparação local
1. Instale Node.js 22.x e `npm` >= 10.
2. Instale Supabase CLI: https://supabase.com/docs/guides/cli
3. Verifique Android SDK apenas se for buildar app Android

Comandos úteis (no workspace root)

```powershell
npm ci
npm run build
npm run dev # roda apps/web localmente (Vite)
```

Criar repositório GitHub
1. No GitHub, crie o repositório `wrtechai/profeplan`.
2. Localmente:

```bash
git remote add origin git@github.com:wrtechai/profeplan.git
git branch -M main
git push -u origin main
```

Conectar ao Vercel
1. No Vercel, importe o repositório `wrtechai/profeplan` (link fornecido pelo usuário).
2. Configure o build command (por padrão): `npm run build` e o output `dist`/conforme `apps/web` (Vite usa `dist`).
3. Adicione variáveis de ambiente conforme `.env.example` (use secrets reais no painel do Vercel):
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, etc.

Configurar Supabase
1. Crie um projeto no Supabase (ou use o painel já fornecido).
2. Instale e configure o `supabase` CLI localmente.
3. Linke o projeto:

```bash
supabase login
supabase link --project-ref <PROJECT_REF>
```

4. Aplicar migrations (após link):

```bash
supabase db push --file infra/supabase/migrations
# ou executar os arquivos SQL diretamente contra o DB
```

Observações de segurança
- Nunca commit `.env` contendo chaves secretas.
- Use `VITE_` apenas para chaves públicas; mantenha `SERVICE_ROLE` no servidor.

CI recomendada
- Um workflow GitHub Actions para `push`/`pull_request` que roda `npm ci`, `npm run build`, `npm test`.

Ajuda adicional
Se quiser, eu posso:
- Executar `npm ci` e `npm run build` aqui para validar a build.
- Gerar o workflow GitHub Actions automaticamente (já preparado).
- Gerar scripts para aplicar migrations com segurança.
