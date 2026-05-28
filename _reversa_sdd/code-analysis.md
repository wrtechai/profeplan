# Code Analysis — PROFEPLAN

Resumo consolidado gerado pelo Arqueólogo (fase de escavação).

## Módulos analisados

- `apps/web` (frontend web)
  - Linguagens: TypeScript/JavaScript
  - Entry points: workspace `apps/web` (ver `package.json` no workspace)
  - Observações: monorepo com workspaces; front-end separado em `apps/web`.
  - Confiança: 🟡 INFERIDO (estrutura observada a partir do monorepo)

- `packages/*` (bibliotecas internas)
  - Pacotes detectados: `graphics-profeplan`, `industry-curriculum`, `industry-pnld`
  - Linguagens: TypeScript/JavaScript
  - Observações: bibliotecas compartilhadas entre apps.
  - Confiança: 🟡 INFERIDO

- `api/` (handlers TS)
  - Arquivos principais: `api/ai.ts`, `api/freeday.ts`
  - Linguagem: TypeScript
  - Confiança: 🟢 CONFIRMADO

- `infra/supabase` (migrations e funções)
  - Migrations SQL com tabelas: `curriculos_mg`, `pnld_livros`, `schools`, `pdi_documents`, `user_memories`, `pdi_logs`, entre outras.
  - Observação: base de dados extensa com muitos patches e correções históricas — prioridade para `reversa-data-master`.
  - Confiança: 🟢 CONFIRMADO (arquivo SQL explícito)

- `android/app` (mobile)
  - Build via Gradle (`gradlew`, `build.gradle`), Capacitor presente
  - Confiança: 🟡 INFERIDO


## Principais algoritmos e lógica notada (resumo)
- Busca e indexação de currículos (múltiplas funções de `search_curriculum_rag` em SQL) — lógica de RAG/recuperação.
- Regras de transformação de currículos e mapping (diversos scripts de importação e normalização: `import_schools_mg` etc.).
- Fluxo de onboarding e gestão de perfis (patches em `profiles`, `pending_teachers`, `user_memories`).

## Estruturas de dados (nível alto)
- Tabelas principais detectadas nas migrations: `schools`, `curriculos_mg`, `pnld_livros`, `pdi_documents`, `user_memories`, `pending_teachers`, `referrals`, `subject_aliases`.
- Observação: muitos campos e RLS (row-level security) presentes — `reversa-data-master` precisará extrair o esquema completo.

## Artefatos gerados
- `.reversa/context/modules.json` — metadados por módulo (gerado)
- `_reversa_sdd/data-dictionary.md` — dicionário inicial de dados (gerado)
- `_reversa_sdd/flowcharts/` — fluxogramas em Mermaid por módulo (gerado)

## Próximas recomendações
- Executar `reversa-archaeologist` com foco em `infra/supabase` + `api` para extrair dicionário de dados detalhado e funções SQL importantes.
- Rodar `reversa-data-master` para análise completa do banco de dados.
