# Data Dictionary — PROFEPLAN (inicial)

Esse dicionário é um resumo inicial extraído das migrations encontradas em `infra/supabase/migrations/`.

## Tabelas identificadas (resumo)
- `schools` — informação de instituições (provavelmente campos de identificação, endereço, código)
- `curriculos_mg` — currículos do estado de MG (conteúdo curricular e metadados)
- `pnld_livros` / `pnld_livros_conteudo` — acervo/metadata de livros (PNLD)
- `pdi_documents` — documentos PDI por aluno/curso
- `user_memories` — memórias/registro de usuários (provavelmente usado por AI/assistente)
- `pending_teachers` — professores pendentes (workflow de aprovação)
- `pdi_logs` — logs de PDI
- `subject_aliases` — aliases de disciplinas para mapeamento
- `referrals` — registro de encaminhamentos

Observação: este é um dicionário inicial — para cada tabela o `reversa-data-master` deverá extrair colunas, tipos, constraints, chaves estrangeiras, índices e regras RLS.
