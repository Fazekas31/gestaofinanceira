# Gestão Financeira Corporativa

Plataforma interna para registro, categorização e acompanhamento de movimentações financeiras corporativas, construída com **NestJS**, **Prisma**, **PostgreSQL** e **React + TypeScript**.

- **Repositório:** https://github.com/Fazekas31/gestaofinanceira
- **Deploy Público (Frontend — Netlify):** https://stately-valkyrie-63d524.netlify.app
- **Deploy Público (API — Render):** https://gestao-financeira-api-ubnn.onrender.com (healthcheck: `GET /health`)

---

## Decisões Técnicas

### Backend (NestJS + Prisma + PostgreSQL)
- **Organização modular direta:** `AuthModule`, `UsersModule`, `CategoriesModule` e `TransactionsModule` (onde residem transações e o `DashboardService`/`DashboardController`), além de `PrismaModule` e `common/` (pipe global de validação, interceptor de resposta `{ data }` / `{ data, meta }` e filtro global de exceções). Evitou-se propositalmente DDD tático, CQRS, Event Sourcing ou microsserviços por não agregarem valor ao escopo do MVP.
- **TypeScript `strict: true`:** DTOs tipados com `class-validator` e `class-transformer` (`whitelist: true`, `forbidNonWhitelisted: true`), interfaces e utility types (`Pick`, `Partial`) e zero uso de `any`.
- **Precisão monetária e isolamento:** Valores armazenados como `Decimal(12, 2)` no PostgreSQL, convertidos para número na fronteira de serialização. Todas as rotas protegidas utilizam `JwtAuthGuard` e filtram estritamente pelo `userId` do token.
- **Dashboard agregado no banco:** Saldo (`totalIncome - totalExpense`), totais de entrada/saída e top 3 categorias de saída no período são calculados diretamente no PostgreSQL via Prisma (`aggregate` e `groupBy`).

### Frontend (React 18 + Vite + TypeScript)
- **Functional Components e Hooks:** Componentes enxutos (< 150 linhas cada), roteamento com `react-router-dom` e cliente HTTP centralizado em Axios com interceptor Bearer e extração padronizada de mensagens de erro.
- **Gerenciamento de Estado — TanStack Query + Auth Context:**
  - **TanStack Query (React Query)** gerencia todo o *server state* (listagem paginada e filtrada de transações, categorias e indicadores do dashboard), eliminando código manual de loading/cache/refetch e garantindo invalidação automática do dashboard após qualquer criação, edição ou exclusão.
  - **Context API** (`AuthContext` e `ToastContext`) permanece restrita a estado global genuíno de cliente (sessão JWT e notificações visuais), evitando a complexidade desnecessária de Redux para um MVP orientado a dados da API.

---

## Pré-requisitos

- **Node.js** `22+` e **npm** `10+`
- **PostgreSQL** `16+` (local ou via `docker compose up -d`)

---

## Instalação e Configuração Local

### 1. Clonar o repositório
```bash
git clone https://github.com/Fazekas31/gestaofinanceira.git
cd gestaofinanceira
```

### 2. Subir o PostgreSQL (opcional via Docker)
```bash
docker compose up -d
```
*(Caso utilize PostgreSQL local instalado na máquina, garanta que os bancos `gestaofinanceira` e `gestaofinanceira_test` existam.)*

### 3. Configurar o Backend
```bash
cd backend
npm install
```

Crie o arquivo `backend/.env` a partir do exemplo:
```bash
cp .env.example .env
```
Variáveis esperadas em `backend/.env`:
```env
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/gestaofinanceira?schema=public"
JWT_SECRET="change-me-in-production-super-secret-key"
JWT_EXPIRES_IN="1d"
CORS_ORIGIN="http://localhost:5173"
```

### 4. Rodar as Migrations e o Seed
Ainda dentro de `backend/`:
```bash
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
```

#### Credenciais do Usuário Seed
- **E-mail:** `demo@tecksolucoes.com.br`
- **Senha:** `Senha@123`

### 5. Configurar o Frontend
Em outro terminal, a partir da raiz do projeto:
```bash
cd frontend
npm install
cp .env.example .env
```
Variável em `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000
```

---

## Executando a Aplicação

1. **Iniciar o Backend** (em `backend/`):
   ```bash
   npm run start:dev
   ```
   API disponível em `http://localhost:3000` (healthcheck em `GET /health`).

2. **Iniciar o Frontend** (em `frontend/`):
   ```bash
   npm run dev
   ```
   Interface disponível em `http://localhost:5173`.

---

## Testes e Verificações

- **Backend (E2E contra PostgreSQL real de teste `backend/.env.test`, Typecheck, Lint e Build):**
  ```bash
  cd backend
  npm run typecheck
  npm run lint
  npm run build
  npm run test:e2e
  ```
- **Frontend (Typecheck, Vitest + Testing Library e Build):**
  ```bash
  cd frontend
  npm run typecheck
  npm test
  npm run build
  ```

---

## Deploy

A aplicação está publicada em produção:
- **Frontend (Netlify):** https://stately-valkyrie-63d524.netlify.app — configurado com [frontend/netlify.toml](./frontend/netlify.toml) e [frontend/public/_redirects](./frontend/public/_redirects) (`Base directory: frontend`, `Build command: npm run build`, `Publish directory: frontend/dist`, variável `VITE_API_URL=https://gestao-financeira-api-ubnn.onrender.com`).
- **Backend + PostgreSQL (Render):** https://gestao-financeira-api-ubnn.onrender.com — provisionado via Blueprint [render.yaml](./render.yaml) (PostgreSQL gerenciado + serviço Node com migrations e seed idempotente automáticos no start, e `CORS_ORIGIN=https://stately-valkyrie-63d524.netlify.app`).
- **Alternativa (Vercel):** [frontend/vercel.json](./frontend/vercel.json) também está incluído caso deseje publicar o frontend na Vercel.

> *Nota sobre o plano gratuito do Render:* após períodos de inatividade, a primeira requisição à API pode levar ~30–50 segundos para acordar o container.
