## Flowchart — apps/web

```mermaid
flowchart TD
  User[Usuário] --> Web[apps/web Frontend]
  Web --> API[API / backend]
  API --> DB[Supabase]
  Web -->|Assets| Packages[packages/*]
```

Descrição: fluxo alto do frontend -> API -> banco. Detalhar por função na próxima iteração.
