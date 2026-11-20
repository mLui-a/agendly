# AGENDLy

Aplicação web do AGENDLy, feita com React, TypeScript e Vite. A versão atual implementa cadastro, login, recuperacao de senha e uma tela inicial autenticada com Supabase.

## Requisitos

- Node.js `^20.19.0` ou `>=22.12.0` (requisito do Vite instalado no projeto).
- npm, incluído na instalação do Node.js.
- Acesso ao projeto Supabase usado pelo ambiente.

## Configuração inicial no Windows

1. Clone o repositório do GitHub e abra a pasta do projeto no terminal ou editor.
2. Instale as dependências travadas pelo projeto:

   ```powershell
   npm ci
   ```

3. Crie seu arquivo local de ambiente a partir do modelo:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os valores do projeto Supabase. Cada participante configura seu próprio `.env.local`; nunca envie esse arquivo ao GitHub nem por mensagens.
5. Inicie o servidor local:

   ```powershell
   npm run dev
   ```

   Abra no navegador o endereço local informado pelo Vite.

## Comandos disponíveis

- `npm run dev`: inicia o servidor de desenvolvimento.
- `npm run build`: verifica os tipos TypeScript e gera a versão de produção em `dist`.
- `npm run lint`: executa o Oxlint.
- `npm run preview`: serve localmente a versão de produção gerada.

## Trabalho em dupla

- As duas participantes devem ter acesso ao repositório `mLui-a/agendly` no GitHub.
- Antes de iniciar uma tarefa, atualize sua branch a partir da `main` e confirme que não ha alterações locais que possam ser sobrescritas.
- Para cada tarefa, use uma branch própria, faça commits pequenos e abra um pull request para revisao antes de integrar na `main`.
- Nao compartilhe a pasta `node_modules`, `dist` ou `.env.local`. O arquivo `package-lock.json` permite reinstalar as mesmas dependências com `npm ci`.
- Combine a revisao do pull request antes de publicar mudancas que afetem dados ou configurações do Supabase.

## Estrutura principal

- `src/auth/`: estado de autenticacao e protecao de rotas.
- `src/pages/`: telas de login, recuperacao de senha, redefinicao de senha e dashboard.
- `src/lib/supabase.ts`: cliente Supabase.
- `public/`: arquivos estaticos servidos diretamente.

O projeto usa Tailwind CSS 4 e componentes da família shadcn/ui. As dependências e versoes exatas estao descritas em `package.json` e `package-lock.json`.
