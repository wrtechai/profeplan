## Flowchart — infra/supabase

```mermaid
flowchart LR
  Migrations[Migration SQL] --> Tables[Tabelas (schools, curriculos_mg, pnld_livros...)]
  Functions[RPC / Functions] --> Tables
  API --> Functions
```

Descrição: fluxo de criação/atualização de esquema e funções RPC. Ver `infra/supabase/migrations/` para detalhes.
