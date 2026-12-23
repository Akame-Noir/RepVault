# RepVault

Aplicativo web-mobile (Mobile-First / PWA) para montagem de rotinas de treino 100% flexíveis, execução de treino ativo na academia e progressão de carga.

## Stack

- **Front-end:** React 18 + Vite + TypeScript + Tailwind CSS + Lucide Icons
- **Back-end (próxima etapa):** Supabase (PostgreSQL + Auth + Row Level Security)
- **Hospedagem planejada:** Cloudflare Pages

## Roadmap de Sprints

- [x] **Sprint 1 (v0.1.0):** Base do projeto, catálogo de exercícios, rotinas 100% flexíveis, templates prontos (PPL + Upper/Lower 5x, ABC 3x, Upper/Lower 4x), prévia da aba Hoje, perfil e backup JSON.
- [ ] **Sprint 2:** Modo Treino Ativo (registro de séries, última carga, botões +/- e resumo da sessão).
- [ ] **Sprint 3:** Cronômetro automático de descanso com vibração + troca rápida de aparelho ocupado.
- [ ] **Sprint 4:** PWA instalável, modo offline (IndexedDB), integração Supabase (PostgreSQL + Auth) e deploy na Cloudflare.

## Como rodar localmente no VS Code

```bash
npm install
npm run dev
```
