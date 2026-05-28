# Dependencies — PROFEPLAN

Resumo das dependências detectadas a partir de manifestos e arquivos-chave.

## Node / JS
- `package.json` (raiz) — dependências principais:
  - `@azure/search-documents` ^12.2.0
  - `csv-parser` ^3.2.0
  - `dotenv` ^17.3.1
  - `openai` ^4.77.0

## Python
- Não foi encontrado um `requirements.txt` na raiz, mas há scripts Python (`*.py`) — dependências podem estar vendidas ou não listadas.

## Android / JVM
- `build.gradle`, `gradle.properties` — gerenciamento via Gradle (Android).

## Deno / Supabase
- `infra/supabase/functions` contém `deno.lock` e handlers (Dependências Deno estão no lockfile).

## Observações
- Dependências adicionais podem existir dentro de `apps/*` e `packages/*` (cada workspace tem seu próprio `package.json`). Recomendo executar uma varredura por workspace para compilar a lista completa.
