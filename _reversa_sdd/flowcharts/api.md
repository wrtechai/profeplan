## Flowchart — api

```mermaid
flowchart TD
  Frontend --> API[api/*.ts]
  API --> Supabase[infra/supabase RPC + DB]
  API --> Packages[packages/*]
```

Descrição: handlers TypeScript expõem endpoints/funcionalidades consumidas pelo frontend e mobile.
