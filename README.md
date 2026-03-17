# 📺 PlimPlimPackager (P3)

> **"Vale a pena migrar de novo!"**

Ferramenta web para montar `package.xml` de deploy Salesforce com base em alterações recentes de metadados por tipo, usuário e período.

---

## 🧱 Arquitetura real (monorepo)

O projeto é dividido em **frontend + backend + proxy local do Vite**:

```text
[ Browser ]
    |
    | http://localhost:8080
    v
[ Vite Dev Server (client) ]
    |  \
    |   \-- serve SPA React
    |
    +--> proxy /api  ----> http://localhost:3001/api
    +--> proxy /auth ----> http://localhost:3001/auth

[ Express API (server) ]
    |- sessão (express-session)
    |- OAuth Salesforce (jsforce)
    |- scan Metadata API (presentation route -> service)
    '- geração de package.xml
```

### Componentes

- **`client/` (React + Vite + TypeScript)**
  - UI para autenticar, filtrar, escanear e gerar XML.
  - Chama `fetch("/api/*")` e `window.location.href = "/auth/login"`.
- **`server/` (Express + TypeScript + jsforce)**
  - Mantém sessão OAuth em cookie HttpOnly.
  - Expõe rotas de autenticação e API de negócio.
- **Proxy do Vite (`client/vite.config.ts`)**
  - Redireciona `/api` e `/auth` para `http://localhost:3001`, evitando CORS no fluxo local.

---

## 🚀 Como rodar localmente

### Pré-requisitos

- Node.js 18+
- Connected App no Salesforce com OAuth habilitado

### Instalação

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### Configuração de ambiente

Copie `server/.env.example` para `server/.env` e ajuste os valores.

```env
PORT=3001
SESSION_SECRET=<segredo_longo_e_aleatorio>
SF_CLIENT_ID=<consumer_key_connected_app>
SF_CLIENT_SECRET=<consumer_secret_connected_app>
SF_REDIRECT_URI=http://localhost:3001/auth/callback
SF_LOGIN_URL=https://login.salesforce.com
SF_API_VERSION=58.0
CORS_ORIGIN=http://localhost:8080
NODE_ENV=development
LOG_LEVEL=info
SERVICE_NAME=plimplimpackager-server
REQUEST_ID_HEADER=x-request-id
MAX_DATE_RANGE_DAYS=90
```

> `SESSION_SECRET`, `SF_CLIENT_ID`, `SF_CLIENT_SECRET` e `SF_REDIRECT_URI` são obrigatórias para subir o backend.

### Comandos principais

```bash
npm run dev     # sobe client + server juntos
npm run build   # build dos dois pacotes
npm start       # inicia backend compilado
```

---

## 🔐 OAuth Salesforce (fluxo fim-a-fim)

1. Usuário clica em **Conectar** na UI.
2. Frontend redireciona para **`GET /auth/login`**.
3. Backend gera URL OAuth do Salesforce (`scope: api refresh_token`) e redireciona para login/consentimento.
4. Salesforce redireciona para **`GET /auth/callback?code=...`**.
5. Backend troca `code` por token via jsforce e salva em sessão (`accessToken`, `instanceUrl`, `refreshToken`).
6. Backend redireciona para `http://localhost:8080/?login=success`.
7. Frontend valida sessão em **`GET /api/session`**.
8. Com sessão válida, frontend chama:
   - **`POST /api/scan`** para listar metadados filtrados (via `presentation/routes/scan/post.ts` + `services/metadataScanner.ts`).
   - **`POST /api/generate-xml`** para gerar e baixar `package.xml`.
9. Logout: **`POST /auth/logout`** destrói a sessão atual.

---

### Decisão arquitetural do scan

- Caminho oficial do scan: **rota de apresentação (`presentation/routes/scan/post.ts`) + serviço de infraestrutura (`services/metadataScanner.ts`)**.
- O fluxo de scan **não** usa camada de use case/ports neste momento.
- Módulos legados de `application/use-cases/scan-metadata`, `application/dto/scan-metadata.dto.ts` e ports relacionados foram removidos por não uso.

## 📌 Status atual

### ✅ Funcionalidades estáveis

- Login OAuth com Salesforce e persistência de sessão no backend.
- Verificação de sessão no carregamento da SPA.
- Scan de metadados por tipos selecionados.
- Filtro por nome de desenvolvedor (created/last modified by).
- Filtro por período e validação de range no frontend.
- Geração e download de `package.xml` com agrupamento por tipo e ordenação.

### 🟡 Funcionalidades parciais

- Limite de período: frontend aplica 90 dias; backend expõe `MAX_DATE_RANGE_DAYS`, mas ainda não valida esse limite na rota de scan.
- Callback OAuth redireciona para URL fixa de frontend (`http://localhost:8080`), sem variável dedicada para múltiplos ambientes.

### ⏳ Pendentes / melhorias recomendadas

- Cobertura de testes automatizados (backend e frontend).
- Estratégia de armazenamento de sessão para produção (ex.: Redis) em vez de memória padrão.
- Endpoint/ação de logout integrado na interface.
- Hardening de produção: cookies `secure`, domínio HTTPS e configuração de reverse proxy.

---

## 🛡️ Segurança

- Tokens OAuth ficam na sessão de servidor (não em localStorage).
- Cookie de sessão é `httpOnly`.
- Validação de segredo fraco para `SESSION_SECRET` no bootstrap do backend.

---

## 👨‍💻 Autor

Desenvolvido com ☕ e 🍿 por **Pedro Tavares** - Time de Preços @ Globo.
