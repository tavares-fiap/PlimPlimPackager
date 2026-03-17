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
