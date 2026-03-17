# Client (frontend)

Frontend React/Vite do PlimPlimPackager.

## Papel no monorepo

- Renderiza a interface de autenticação, filtros, tabela de resultados e geração de XML.
- Em desenvolvimento, usa proxy do Vite para encaminhar chamadas para o backend:
  - `/api/*` → `http://localhost:3001/api/*`
  - `/auth/*` → `http://localhost:3001/auth/*`

## Comandos corretos

> Execute os comandos a partir da **raiz do monorepo**.

```bash
npm run dev            # sobe client + server em paralelo
npm run dev:client     # sobe apenas frontend (porta 8080)
npm run dev:server     # sobe apenas backend (porta 3001)
npm run build          # build de client + server
npm start              # inicia backend compilado
```

## Comandos locais do pacote `client/`

Se necessário, você também pode rodar comandos diretamente neste pacote:

```bash
npm --prefix client run dev
npm --prefix client run build
npm --prefix client run test
npm --prefix client run lint
```

## Dependências de runtime

O frontend depende do backend para:

- `GET /api/session`
- `POST /api/scan`
- `POST /api/generate-xml`
- `GET /auth/login`

Sem backend ativo e sessão válida, a UI entra em estado desconectado.
