## Flowchart — packages/*

```mermaid
flowchart TD
  App[apps/web] --> Package[packages/*]
  Package --> Shared[Shared Logic / Utils]
```

Descrição: bibliotecas compartilhadas usadas pelo frontend e possíveis outras aplicações.
