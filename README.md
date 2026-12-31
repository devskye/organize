# Organize

Painel pessoal com visual inspirado em *Meu Amigo Totoro*, com versão de dia e de noite.

Tarefas, hábitos, agenda, financeiro e segundo cérebro. React, TypeScript e Vite nas telas; Node, TypeScript, Express e Prisma (SQLite) na API.

    npm install
    npm run dev -- --port 5210

Abre em http://localhost:5210. A API roda junto, na mesma porta. Precisa do Node 22.18 ou mais novo.

## Pastas

- `web/`: as telas. `index.html`, `public/` (imagens) e `src/` (código)
- `server/`: a API e o banco. As tabelas ficam em `server/prisma/`
- Na raiz ficam só as configurações, que valem para as duas

## API (`server/`)

| Rota | O que faz |
| --- | --- |
| `GET /api/me` | quem está logado |
| `POST /api/criar` | cria conta (`name`, `email`, `password`) |
| `POST /api/entrar` | entra (`email`, `password`) |
| `POST /api/sair` | sai |
| `GET /api/dados` | todos os dados da conta |
| `GET /api/financeiro/mes` | saldo, gráfico, últimos lançamentos, categorias e faturas do mês |
| `GET /api/financeiro/fatura` | a fatura de um cartão |
| `GET /api/financeiro/vencimento` | em que fatura cai uma compra |
| `GET /api/financeiro/busca` | busca e filtros nos lançamentos |
| `GET /api/financeiro/inicio` | os números do Financeiro que aparecem na Início |
| `PATCH /api/dados` | grava só o que mudou, tudo de uma vez |

Caminho de um pedido: `routes/` → `middlewares/` → `controllers/` → `services/` (só no Financeiro) → `repositories/` → banco.

- `routes/`: os endereços e quais middlewares cada um usa
- `middlewares/`: `validate.ts` (Zod), `auth.ts` (exige login e confere se é a mesma conta), `rate-limit.ts`, `security.ts` e `error-handler.ts`
- `controllers/`: recebem o pedido e respondem
- `services/`: as contas do Financeiro. `finance.rules.ts` calcula, `finance.service.ts` monta a resposta de cada tela
- `repositories/`: as únicas funções que usam o Prisma
- `schemas/`: formatos do Zod. `auth/`: senha e login aberto. `database/`: conexão. `app.ts` junta tudo
- Uma tabela para cada coisa (`tasks`, `habits`, `entries`, `cards`...) e uma para as partes (`checklist_items`, `habit_checks`, `event_skips`, `entry_payments`). `list.repository.ts` tem o que é igual em todas; `data.repository.ts` junta tudo
- Campo novo: `server/prisma/schema.prisma`, o formato em `schemas/data.schema.ts`, o repository da tabela e `web/src/types.ts`
- As tabelas ficam em `server/prisma/schema.prisma`. Depois de mudar: `npm run db:change -- --name o-que-mudou`. Para ver os dados: `npm run db:view`
- `server/generated/` é criado pelo Prisma: não edite
- Banco: `.organize-floresta/floresta.db` na pasta do usuário (mude com `ORGANIZE_FLORESTA_DB`). Faça cópia desse arquivo.

## Telas (`web/src/`)

Uma pasta por assunto: `tasks/`, `habits/`, `calendar/`, `notes/`, `finance/`, `home/`, `search/` (busca do topo, também com Ctrl + K) e `login/`. Em cada uma:

- a tela e suas janelas (`.tsx`): só o visual
- `use....ts` (ex.: `useTasks.ts`): os dados do assunto e as ações de salvar, excluir e mudar
- `rules.ts`: contas e opções, sem React (no Financeiro as contas são do backend; a tela pede por `finance/calc.ts`)

O que serve para todas:

- `api/`: a conversa com o backend. Só `client.ts` chama a API; `useData.ts` guarda os dados na tela e manda cada mudança; `context.ts` entrega as listas aos `use...`
- `components/`: peças reaproveitadas (janela, select, data, scroll, ícones, menu e topo)
- `shared/`: datas, dinheiro e listas
- `styles/`: os CSS, carregados em `main.tsx`
- Nada fica guardado no navegador, só o cookie do login. Tema, visões ficam na conta (`usePreference`); mudança ainda não enviada espera na memória da página
- `types.ts`: os formatos dos dados

`Root.tsx` decide entre login e app; `App.tsx` monta menu, topo e página. Uma tela não chama a API: ela usa o `use...` do assunto.

## Comandos

- `npm test`: testes da API, da sincronização, das datas e das contas do Financeiro. `npm run types`: confere os tipos das telas e do servidor
- `npm start`: monta e serve o site pronto (porta em `PORT`). Para usar na internet, coloque atrás de HTTPS

## Tema Meu Amigo Totoro

Projeto de fã, sem fins comerciais e sem ligação com o Studio Ghibli. Os personagens pertencem ao Studio Ghibli.

- `web/src/styles/forest.css`: cores do dia e da noite, letras e a paisagem do topo. `web/src/styles/home.css`: a Início.
- `web/src/home/`: `Hero` (paisagem, saudação e relógio), `QuickAdd` (botões de adicionar), `Home` (os quadros) e `rules.ts` (saudação e contagem).
- `web/public/art/`: ilustrações originais em SVG, uma de dia e uma de noite: `campo` (Início), `chuva` (login) e uma para cada tela. O Umbu é o guardião: um bicho com manto de musgo e um ipê-amarelo nas costas.
- O quadro Financeiro da Início (`web/src/home/MoneyCard.tsx`) usa `arrozal` no fundo e `gotas.svg` para a chuva que cai.
- `web/src/components/ToolBar.tsx`: barra acima do topo, igual em todas as telas (busca, claro/escuro e notificações).
- `web/src/home/MiniMonth.tsx`: calendário da Início; clicar em um dia abre a Agenda nele.
- `web/src/notices/`: o sininho. Os avisos são calculados na hora com tarefas, hábitos, agenda e contas; nada fica guardado.
- `web/public/banner/`: topo da Início, `dia-animado.webp` e `noite-animado.webp` (os sem `-animado` são os parados, para quem desliga animações). Imagens enviadas pelo dono, só para uso pessoal.
- Ícones das telas: `web/public/icones/`, usados por `web/src/components/PageIcon.tsx`. São arquivos enviados pelo dono, só para uso pessoal.
- `/api/imagens` e a tabela `images`: guardavam a imagem que a pessoa escolhia para a Início. O botão saiu da tela; o servidor continua pronto, sem uso.

## Fontes
Kiwi Maru nos títulos e Zen Maru Gothic nos textos (`web/src/styles/fonts.css`). Para voltar às antigas, tire a linha desse arquivo em `web/src/main.tsx`.
