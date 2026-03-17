# Backend (server)

## Convenção de imports para TypeScript ESM

O backend usa `"type": "module"` e compila TypeScript para `dist/` com ESM.
Para evitar erros de resolução em runtime (`ERR_MODULE_NOT_FOUND`), **todo import relativo entre módulos do `src/` deve usar sufixo `.js`**, mesmo no arquivo `.ts`.

### Regra

- ✅ Correto: `import { apiRouter } from "./presentation/routes/api.js";`
- ❌ Incorreto: `import { apiRouter } from "./presentation/routes/api";`

### Escopo

- Vale para imports relativos (`./` e `../`) entre módulos TypeScript compilados.
- Não se aplica a pacotes externos (`express`, `jsforce`, etc.).

### Validação recomendada

Após alterações em imports/roteamento, valide com:

```bash
npm run build --prefix server
node server/dist/index.js
```

Se houver import relativo sem `.js`, o Node pode falhar na subida do servidor por não resolver o módulo compilado em `dist/`.

## Configuração de ambiente (segurança de sessão)

A variável `SESSION_SECRET` é obrigatória para subir o servidor e deve conter um valor forte e aleatório.

### Exemplo de `.env`

```env
SESSION_SECRET=Gm2kQ1wNf8rT4xPz9mVh7cLb3sYd6JqA5uEe0nKiR
SF_CLIENT_ID=seu_client_id
SF_CLIENT_SECRET=seu_client_secret
SF_REDIRECT_URI=http://localhost:3000/oauth2/callback
```

### Boas práticas

- Use pelo menos 32 caracteres aleatórios.
- Não reutilize o segredo entre ambientes (dev, staging, produção).
- Armazene o valor em um gerenciador de segredos (por exemplo, AWS Secrets Manager, Vault ou equivalente).
- Faça rotação periódica (por exemplo, a cada 90 dias) e após qualquer suspeita de exposição.
- Em rotação, faça deploy coordenado para evitar invalidação inesperada de sessões ativas.


## Caminho oficial do endpoint de scan

O endpoint `POST /api/scan` usa oficialmente o fluxo:

1. `src/presentation/routes/api.ts` (binding da rota)
2. `src/presentation/routes/scan/post.ts` (handler HTTP do scan)
3. `src/services/metadataScanner.ts` (execução do scan via `jsforce`)

Não há, por decisão atual, camada de `use-case`/`ports` para scan.
Módulos órfãos previamente existentes nessa direção foram removidos.
