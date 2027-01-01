# Demo — Better Auth + GitHub + SQLite

Demo local com Next.js App Router, autenticação GitHub via Better Auth e SQLite persistido no arquivo `better-auth.sqlite`.

## Pré-requisitos

- Node.js 22.13+ e npm
- Crie uma [GitHub OAuth App](https://github.com/settings/applications/new) com Homepage URL `http://localhost:3000` e callback `http://localhost:3000/api/auth/callback/github`.

## Configuração

1. Copie `.env.example` para `.env.local`.
2. Defina `BETTER_AUTH_SECRET` com um segredo aleatório (mínimo 32 caracteres) e preencha `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET` com os valores da OAuth App.
3. Mantenha `BETTER_AUTH_URL` e `NEXT_PUBLIC_APP_URL` como `http://localhost:3000` para executar localmente.

## Executar

```bash
./run.sh
```

O script valida Node.js, variáveis de ambiente, disponibilidade da porta e ausência de outra instância Next.js, instala/verifica dependências, aplica a migração e confere as tabelas SQLite antes de iniciar o servidor. Abra http://localhost:3000. O login GitHub persiste usuário e sessão em `better-auth.sqlite`; use **Sair** para encerrar a sessão.

> Se `.env.local` não existir, o script o cria a partir de `.env.example` e para para você preencher as credenciais. O OAuth só funciona depois de configurar a GitHub OAuth App.
