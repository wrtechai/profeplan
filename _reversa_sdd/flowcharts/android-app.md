## Flowchart — android/app

```mermaid
flowchart TD
  MobileUser --> AndroidApp[Android (Capacitor)]
  AndroidApp --> API[API / Backend]
  AndroidApp -->|Local Storage| DB
```

Descrição: fluxo alto para o app Android/Capacitor.
