# BLUEPRINT DO PROJETO PROFEPLAN

## Visão Geral da Estrutura

Este documento representa o "mapa completo" das dependências e estrutura do projeto PROFEPLAN, gerado através de análise automatizada.

## Análise de Dependências JavaScript/TypeScript

### Arquivos Analisados
- Total: 158 arquivos processados
- Dependências encontradas principalmente em builds compilados (Android app)

### Dependências Externas Detectadas
- `@vercel/node` - Framework para funções serverless Vercel
- `openai` - Cliente OpenAI para IA
- `react` - Framework React para interfaces
- Serviços customizados: ai, exportService, feedbackService, etc.

### Estrutura de Dependências
Os arquivos principais mostram dependências em módulos compilados/bundled:
- AdminPanel.js depende de: ai, exportService, feedbackService, react
- AssessmentManager.js depende de: ai, exportService, localStorageService, questionService, react, supabaseService
- ClassManager.js inclui dependências similares

## Análise de Dependências Python

### Status
- Python 3.12.10 instalado
- Arquivos Python encontrados mas sem dependências inter-módulo detectadas
- Scripts isolados: gerador_memorial_descritivo.py, gerar_hash_inpi.py, etc.

### Avisos
- Módulos com nomes inválidos detectados (caminhos absolutos)
- Nenhuma dependência interna identificada

## Estrutura de Diretórios Principais

```
PROFEPLAN/
├── api/           # APIs TypeScript (ai.ts, freeday.ts)
├── android/       # App Android com Cordova/Capacitor
├── apps/web/      # Aplicação web
├── database/      # Scripts de banco
├── docs/          # Documentação completa
├── infra/         # Infraestrutura (Supabase)
├── packages/      # Pacotes adicionais
├── scripts/       # Scripts utilitários
├── src/           # Código fonte (SQL principalmente)
└── _bmad/         # Sistema BMAD para gestão
```

## Tecnologias Identificadas

### Frontend/Mobile
- React
- Capacitor (para mobile)
- TypeScript

### Backend
- Vercel (serverless)
- Supabase (banco)
- Azure OpenAI

### Outros
- Python scripts
- Markdown documentation
- SQL schemas

## Limitações da Análise

- Graphviz não disponível (permissões Windows)
- Análise visual não gerada
- Dependências Python limitadas a scripts isolados
- Foco em dependências estáticas

## Recomendações para Próximas Etapas

1. Instalar Graphviz para geração de gráficos visuais
2. Analisar dependências runtime adicionais
3. Mapear APIs e integrações externas
4. Documentar arquitetura de dados
5. Identificar pontos de entrada principais

---

*Gerado em: 05/05/2026*
*Ferramentas: Madge (JS/TS), PyDeps (Python)*