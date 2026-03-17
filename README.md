# 📺 PlimPlimPackager (P3)

> **"Vale a pena migrar de novo!"**

O **PlimPlimPackager** é uma ferramenta de produtividade desenvolvida para o time técnico de **Preços da Globo**. Ele automatiza a criação de arquivos `package.xml` para migrações via Metadata API, filtrando alterações específicas por **usuário** e **período de tempo**.

---

## 🚀 O Problema

Gerar um `package.xml` manualmente após uma sprint de desenvolvimento é um processo lento e suscetível a erros. O desenvolvedor precisa lembrar de cada campo, classe ou layout que alterou para garantir que nada fique de fora do pacote de deploy.

## ✨ A Solução

O PlimPlimPackager se conecta à sua Org Salesforce, varre os metadados e identifica automaticamente o que foi modificado com base em:

1. **Nome do Desenvolvedor** (Last Modified By)
2. **Intervalo de Datas** (Data de Início e Fim)
3. **Tipos de Metadados selecionados** (ApexClass, CustomField, Layout, etc.)

O resultado é um arquivo `package.xml` pronto para ser usado com **Salesforce CLI**, **Ant Migration Tool** ou **Workbench**.

---

## 🛠️ Tecnologias Utilizadas

- **Node.js** (Runtime)
- **JSforce** (Interface com Salesforce APIs)
- **Express** (Servidor Web)
- **Metadata API** (Core da solução)
- **OAuth 2.0** (Autenticação segura via Connected App)

---

## 📋 Como Funciona (Arquitetura)

A ferramenta utiliza o método `listMetadata()` da **Salesforce Metadata API** para recuperar as propriedades dos arquivos (`FileProperties`). Ao contrário do _Setup Audit Trail_, que é baseado em logs de texto, o PlimPlimPackager lê o estado real dos componentes na Org, garantindo que os **API Names** estejam 100% corretos.

---

## ⚙️ Configuração Local

### Pré-requisitos

- Node.js v18+
- Um **Connected App** criado no Salesforce com as devidas permissões de API.

### Instalação

1. Clone o repositório:

```bash
git clone https://github.com/seu-usuario/PlimPlimPackager.git

```

2. Instale as dependências:

```bash
npm install

```

3. Configure as variáveis de ambiente (`.env`):

```env
SESSION_SECRET=Gm2kQ1wNf8rT4xPz9mVh7cLb3sYd6JqA5uEe0nKiR
SF_CLIENT_ID=seu_client_id
SF_CLIENT_SECRET=seu_client_secret
SF_REDIRECT_URI=http://localhost:3000/oauth2/callback

```

> 🔐 **Segurança:** Use um `SESSION_SECRET` forte (32+ caracteres aleatórios), diferente por ambiente, e faça rotação periódica (ex.: a cada 90 dias ou imediatamente em caso de suspeita de vazamento).

4. Inicie a aplicação:

```bash
npm start

```

---

## 🛡️ Segurança

- **Zero Persistência:** Não armazenamos metadados ou credenciais em bancos de dados. Todo o processamento é feito em memória durante a sessão do usuário.
- **OAuth 2.0:** A autenticação é feita diretamente nos servidores do Salesforce, seguindo as melhores práticas de segurança da plataforma.

---

## 👨‍💻 Autor

Desenvolvido com ☕ e 🍿 por **Pedro Tavares** - Time de Preços @ Globo.
