# AGENDLy — checklist e roteiro de continuidade

**Atualizado em:** 20/11/2026
**Base:** chats vinculados ao projeto AGENDLy. A pasta `sources/` não contém arquivos de referência nesta cópia do projeto; por isso, este registro reflete o histórico dos chats, não uma inspeção do repositório de código.

## Onde paramos

O produto já tem uma proposta e várias regras de negócio discutidas. A base inicial do frontend foi criada no computador da equipe, conectada ao Supabase e validada com build, e o repositório foi enviado ao GitHub. A última sequência dos chats avançou para o ciclo de vida dos agendamentos e suas regras; o modelo definitivo do banco ainda precisa ser consolidado e implementado. O Orca e a divisão prática de trabalho entre as duas integrantes também continuam pendentes.

## Checklist do que já foi feito ou decidido

### Produto e identidade

- [x] Definido como mini SaaS de agendamento e gestão para pequenos negócios.
- [x] Direção visual escolhida: identidade própria, sofisticada, leve, limpa e confiável; evitar o padrão visual genérico de agendas e o verde.
- [x] Exploradas cores e tipografia para a marca; ficaram pendentes a consolidação final no design system e a aplicação consistente nas telas.
- [x] Exploradas propostas de logo com letras A, G e Y ocultas; a proposta final ainda precisa ser escolhida e refinada como vetor/SVG.

### Escopo e regras do MVP

- [x] Agendamentos com vários serviços no mesmo atendimento.
- [x] Cada serviço pode ter profissional próprio; serviços podem ocorrer em sequência ou simultaneamente se forem profissionais diferentes e estiverem disponíveis.
- [x] Cancelamento individual de um serviço sem cancelar os demais; preservar o histórico e recalcular valores/intervalos ativos.
- [x] Separação entre estado do atendimento e estado de confirmação; cada serviço também tem seu próprio estado.
- [x] Registrar conclusão, cancelamento parcial e não comparecimento com responsável e data; multas, cobranças automáticas e bloqueios progressivos ficam para versões futuras.
- [x] Preferências de notificações por cliente, com escolha de receber atualizações e dos canais; respeitar consentimento e registrar entregas.
- [x] Solicitações de horas extras e indisponibilidades por profissionais vinculados à empresa passam por aprovação; solicitações pendentes não mudam a agenda.
- [x] Disponibilidade semanal pode ter vários períodos no mesmo dia; mudanças não apagam agendamentos existentes.
- [x] Modelo inicial de cargos: proprietário, administrador, gerente, recepcionista, profissional e cargos personalizados, com permissões configuráveis.
- [x] Financeiro do MVP planejado para registro manual de pagamentos, sem processamento integrado obrigatório.
- [x] Devoluções/estornos manuais incluídos no MVP, sem integração bancária ou com cartão.
- [x] Um negócio por conta no MVP, com isolamento e possibilidade de expansão futura.
- [x] Funcionário separado da conta, com vínculo opcional para permitir agenda sem login.
- [x] Owner cria funções personalizadas com permissões por área/ação; Owner protegido e com controle total.
- [x] Configurações de agenda em tabela própria por negócio.
- [x] Reserva atômica recusa conflitos simultâneos; mecanismo PostgreSQL ainda precisa ser testado.
- [x] Auditoria registra autor/data para equipe/permissões, disponibilidade, agendamentos, pagamentos e devoluções.
- [x] Valores em centavos inteiros; moeda por negócio e BRL como padrão.
- [x] Expiração pública verificada ao consultar/reservar; limpeza pode atualizar o estado depois.

### Ambiente e desenvolvimento

- [x] React + TypeScript + Vite configurados.
- [x] Tailwind CSS, alias `@/` e shadcn/ui configurados; componente Button presente.
- [x] Servidor de desenvolvimento e build de produção funcionaram nos registros compartilhados nos chats.
- [x] Projeto Supabase criado e conectado; provedor de e-mail e tela inicial de cadastro/login foram relatados como funcionando.
- [x] Repositório AGENDLy enviado ao GitHub, conforme confirmação no chat.
- [x] Dependências principais previstas estão no `package.json` e `node_modules` existe (verificado em 18/11/2026).
- [x] Implementada a base da autenticação: sessão persistente, rotas protegidas, redirecionamento após login, recuperação de senha e tela inicial protegida.
- [x] Build de produção da autenticação concluído em 18/11/2026.
- [x] Conferidas na prévia as telas de login, cadastro e recuperação; `/dashboard` redireciona para login sem sessão.
- [ ] Validar login/cadastro/logout e redefinição de senha reais com o Supabase; confirmar URL permitida de retorno.
- [ ] Confirmar no Supabase que `http://localhost:5173/reset-password` está na lista de URLs de redirecionamento permitidas.
- [ ] Preparar Orca, confirmar branch principal e fluxo de trabalho, configurar agentes em etapas e dividir as frentes com a outra integrante.

## O que falta fazer

### 1. Fechar decisões e especificação

- [x] Decisões fechadas: cancelamento/remarcação configuráveis por empresa com padrão de 24h; solicitação pública pendente segura o horário por 15 minutos; pedidos de disponibilidade pendentes expiram após 7 dias; canais do MVP são e-mail e WhatsApp.
- [x] Consolidar as regras aprovadas em um documento de requisitos, separando decisões de itens pendentes: [AGENDLY_REQUISITOS_MVP.md](AGENDLY_REQUISITOS_MVP.md).
- [ ] Definir o fluxo mínimo demonstrável do TCC: criação de conta, criação/configuração da empresa, cadastro de serviço/profissional, disponibilidade e agendamento completo.

### 2. Fechar o modelo de dados e segurança

- [x] Criar rascunho de diagrama entidade-relacionamento, tabelas, estados, relações e restrições: [AGENDLY_MODELO_DADOS_RASCUNHO.md](AGENDLY_MODELO_DADOS_RASCUNHO.md).
- [x] Detalhar colunas propostas, integridade, concorrência e matriz inicial de RLS no rascunho do modelo.
- [ ] Revisar o modelo com a outra integrante e aprovar tabelas, campos, estados, chaves e restrições.
- [x] Propor a matriz de permissões/RLS por empresa no rascunho.
- [ ] Implementar e validar RLS para garantir que usuários não leem nem alteram dados de outra empresa.
- [x] Regra de concorrência definida: operação atômica e recusa de conflitos; falta escolher/testar o mecanismo PostgreSQL.
- [x] Regra histórica definida: copiar preços, preservar cancelamentos/faltas e auditar ações sensíveis.
- [ ] Escrever e revisar migrations SQL; só então aplicar no Supabase.

### 3. Construir e validar o MVP

- [ ] Completar autenticação e onboarding da empresa.
- [ ] Implementar equipe, cargos/permissões, serviços e disponibilidade.
- [ ] Implementar agenda interna e criação/edição de agendamentos.
- [ ] Implementar fluxo público de agendamento, se mantido no escopo mínimo.
- [ ] Implementar aprovações de disponibilidade e notificações previstas para o MVP.
- [ ] Implementar registro financeiro manual conforme decisões finais.
- [ ] Validar fluxos principais, responsividade e permissões com dados de teste antes de demonstração/entrega.

## Roteiro recomendado a partir de agora

1. **Validar a integração real da autenticação** (login, cadastro, logout e redefinição de senha) e confirmar a URL de retorno no Supabase. O build e as rotas visuais já foram conferidos.
2. **Revisar a especificação única e a proposta detalhada do banco** com a outra integrante.
3. **Aprovar as tabelas, campos, integridade, concorrência e políticas RLS**, incluindo isolamento multiempresa.
4. **Criar migrations pequenas e revisáveis**, somente depois da revisão do modelo.
5. **Preparar o Orca e a colaboração**: confirmar `main`, sincronizar o GitHub, definir branches/worktrees e dividir frontend versus backend com limites de arquivos e contratos claros.
6. **Implementar por fatias verticais**, começando por empresa/equipe → serviços/profissionais → disponibilidade → agendamento; cada fatia deve chegar à interface e ao Supabase.
7. **Fechar notificações e financeiro** conforme o MVP decidido e só então adicionar itens explicitamente adiados para versões futuras.
8. **Fazer uma passada de validação do MVP** nos fluxos completos, segurança por empresa, erros e telas móveis; registrar o resultado para o TCC.

## Próxima ação concreta

O modelo do banco está detalhado em [AGENDLY_MODELO_DADOS_RASCUNHO.md](AGENDLY_MODELO_DADOS_RASCUNHO.md), com requisitos consolidados em [AGENDLY_REQUISITOS_MVP.md](AGENDLY_REQUISITOS_MVP.md). A próxima tarefa é revisar a proposta atualizada com a outra integrante, aprovar a estrutura e fechar os detalhes técnicos de RLS/transação antes das migrations. Em paralelo, continua pendente validar cadastro/login/recuperação com o Supabase e confirmar a URL de retorno.

## Legenda de status

- `[x]` confirmado como feito ou decidido no histórico dos chats; implementação de código pode ainda precisar da validação indicada em item separado.
- `[ ]` pendente, ainda não executado, ou decisão que precisa de confirmação.
- Decisões de produto marcadas como `[x]` significam aprovadas no planejamento; não significam que já estejam programadas.
