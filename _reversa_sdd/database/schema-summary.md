# Database Schema Summary — PROFEPLAN

Fonte: `infra/supabase/migrations/` (varredura inicial)

## Tabelas detectadas (resumo)
- `subject_aliases` — mapeamento de aliases de disciplinas
- `pnld_livros` — metadados do acervo PNLD
- `pnld_livros_conteudo` — conteúdo associado aos livros PNLD
- `pending_teachers` — professores pendentes (fluxo de aprovação)
- `schools` — cadastro de instituições
- `pdi_documents` — documentos PDI
- `referrals` — registros de encaminhamentos
- `curriculos_mg` — currículos do estado MG
- `user_memories` — memórias/registro de usuários
- `pdi_logs` — logs relacionados a PDI

## Observações
- As migrations contêm múltiplas alterações históricas (fixes, patches, RLS, funções RPC). Recomenda-se um passo adicional que parseie colunas e constraints de cada `CREATE TABLE` para gerar `data-dictionary` completo.
- Para extrair colunas, PK/FK e índices com precisão, rodar o parser DDL ou conectar em um dump do banco (somente leitura).

## Arquivos de origem relevantes

Listagem parcial de migrations:

- `01_add_student_pdi_fields.sql`
- `02_create_pdi_logs_table.sql`
- `20260118_create_curriculos_mg_table.sql`
- `20260124_create_pdi_documents.sql`
- `20260124_ensure_schools_structure.sql`
- `20260203_create_pnld_livros_table.sql`
- `20260209_create_subject_aliases.sql`
- `20260124_pending_teachers.sql`
- `20260117_user_memories.sql`

## Próximo passo sugerido
- Rodar parser DDL que extraia colunas/tipos/nullable/defaults e gere `_reversa_sdd/database/data-dictionary-full.md`.
- Opcionalmente, gerar ERD parcial para o domínio `curriculos/pnld/schools` inicialmente.
