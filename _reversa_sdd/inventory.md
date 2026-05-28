# Inventory — PROFEPLAN

Resumo rápido do inventário inicial gerado pelo Scout.

## Projeto
- Nome: PROFEPLAN
- Tipo: monorepo (workspaces: `apps/*`, `packages/*`)

## Principais pastas detectadas
- `apps/` — aplicações (ex.: `apps/web`)
- `packages/` — pacotes compartilhados
- `app/`, `src/` — código fonte principal
- `android/`, `app/` (Android native/Capacitor)
- `infra/supabase/` — migrations e funções (SQL / deno)
- `docs/` — documentação do projeto
- `.reversa/` — artefatos Reversa (instalados)

## Linguagens observadas (superficial)
- TypeScript / JavaScript — `package.json` presente (monorepo)
- Python — scripts e utilitários (`*.py`, `infra` scripts)
- SQL — migrations em `infra/supabase/migrations/`
- Java / Kotlin / Groovy — arquivos `build.gradle`, `gradlew`, Android
- Shell / PowerShell — scripts em `.reversa/scripts/` e `scripts/`

## Pontos de entrada & configs
- `package.json` (raiz) — monorepo workspaces
- `apps/web` — app web (ver `apps/`)
- `gradlew` / `build.gradle` — Android build
- `local.properties`, `capacitor.settings.gradle` — mobile config
- `infra/supabase/migrations/` — DDL e SQL
- `vercel.json`, CI templates na pasta `.github/` (se existir)

## Testes
- Há arquivos e referências a testes no repositório (padrões `*.test.*`, `*.spec.*` aparecem em templates e workflows). Cobertura exata requer contagem dedicada.

## Observações iniciais
- Projeto é um mono-repo com foco em web + mobile (Capacitor/Android) e infra Supabase — organização por módulos/partes parece natural.
- Próximo artefato recomendável: `_reversa_sdd/dependencies.md` e `.reversa/context/surface.json` (gerados).
