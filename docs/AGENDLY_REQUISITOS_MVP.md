# AGENDLy — requisitos consolidados do MVP

**Atualizado em:** 20/11/2026
**Origem:** decisões registradas nos chats do projeto e confirmadas pela equipe.
**Status do documento:** especificação de produto; os itens abaixo ainda precisam ser implementados, salvo quando indicados como feitos.

## 1. Objetivo do produto

AGENDLy é um mini SaaS web para pequenos negócios que atendem com horário marcado. Deve facilitar a gestão de empresa, equipe, serviços, disponibilidade, clientes e agendamentos, com uma interface clara, confiável e leve. O MVP deve demonstrar um fluxo útil de ponta a ponta sem tentar cobrir todas as necessidades de um sistema comercial completo.

## 2. Direção visual

- Interface limpa, direta, agradável e responsiva.
- Aparência sofisticada e própria, sem parecer infantil, exagerada ou igual a uma agenda SaaS genérica.
- Evitar verde como cor central e evitar a combinação visual padrão de azul/verde e cartões genéricos.
- Paleta explorada: ameixa, açafrão/dourado, marfim e tons auxiliares suaves. Consolidar tokens finais em um design system.
- Fontes e logo foram exploradas; a família tipográfica, o logo vetorial final e suas aplicações ainda precisam ser aprovados e documentados.

## 3. Perfis, empresas e permissões

- No MVP, cada conta pode estar vinculada a um único negócio; a arquitetura poderá evoluir para múltiplos negócios por conta. Dados são isolados por negócio.
- O funcionário é um cadastro operacional separado da conta. Pode ser incluído na agenda sem login e receber vínculo opcional a uma associação ativa do mesmo negócio.
- Modelos iniciais editáveis: Owner, Administrador, Gerente, Recepção e Profissional; cada negócio pode criar outras funções. O Owner é protegido, mantém controle total e não pode perder poderes por edição comum.
- O catálogo cobre equipe/funções, clientes, serviços, agendamentos, disponibilidade, financeiro e configurações. Quando aplicável, o acesso é próprio ou de toda a equipe; criar agendamentos é uma permissão independente.
- Permissões são verificadas no servidor/banco e nas políticas RLS, não somente ocultadas na interface.

## 4. Cadastros e serviços

- Cliente: nome e telefone obrigatórios; e-mail e observações opcionais. Validar telefone e alertar possível duplicidade por telefone no negócio.
- Funcionários são cadastrados separadamente das contas; podem ser vinculados a serviços e aparecer na agenda mesmo sem login.
- A empresa cadastra seus serviços, duração, preço e estado ativo/inativo.
- A empresa vincula profissionais aos serviços que podem realizar.
- Desativar um serviço ou vínculo profissional-serviço bloqueia novas reservas daquela combinação, mas preserva agendamentos futuros e histórico.
- Alterações no preço do catálogo não mudam o preço histórico de um serviço já agendado.

## 5. Disponibilidade e aprovações

- A disponibilidade é definida por profissional e dia da semana.
- Pode haver vários períodos no mesmo dia, permitindo pausas, por exemplo 08h–12h e 13h–18h.
- Horário inicial deve ser anterior ao final; períodos do mesmo profissional não podem se sobrepor.
- Exceções e indisponibilidades devem ser registradas sem apagar atendimentos existentes.
- Funcionários podem existir sem conta. Somente funcionário vinculado a conta ativa do negócio pode solicitar horas extras ou indisponibilidades para si.
- A solicitação fica pendente e não altera a agenda antes da aprovação.
- Um responsável com permissão apropriada pode aprovar ou rejeitar, adicionar observação e analisar conflitos com agendamentos já existentes.
- Manter histórico de solicitações aprovadas, rejeitadas e canceladas.
- Solicitações de disponibilidade pendentes expiram após 7 dias, salvo decisão anterior.
- Indisponibilidades que conflitam com reservas devem expor os atendimentos afetados para decisão explícita do responsável.

## 6. Agendamentos e serviços

### 6.1 Estrutura e horários

- Um atendimento pode conter um ou vários serviços.
- Cada serviço pode ter profissional, duração, preço e horário próprios.
- Serviços podem ocorrer em sequência ou simultaneamente se forem realizados por profissionais diferentes e todos estiverem disponíveis.
- Dentro do mesmo atendimento, sobreposição entre profissionais diferentes é permitida.
- Cada profissional é validado individualmente para conflito de horário.
- Para impedir reserva independente simultânea, o cliente é considerado ocupado durante o intervalo total do atendimento.
- A validação final ocorre no servidor/banco. Atendimento e itens são gravados como operação atômica; conflitos concorrentes são recusados.

### 6.2 Estados

Manter estados de confirmação separados dos estados do atendimento.

**Confirmação do estabelecimento:**

- `not_required`: não exige aprovação.
- `pending`: aguardando aprovação.
- `confirmed`: confirmado.
- `rejected`: recusado.
- `expired`: prazo de confirmação expirou.

**Estado do atendimento:**

- `scheduled`: reservado para o futuro.
- `in_progress`: em andamento.
- `completed`: finalizado.
- `cancelled`: cancelado integralmente.
- `partially_cancelled`: parte dos serviços foi cancelada.
- `no_show`: cliente não compareceu a todos os serviços ativos.

**Estado individual do serviço:**

- `scheduled`, `in_progress`, `completed`, `cancelled` ou `no_show`.

### 6.3 Regras de alteração e cancelamento

- Cancelar um serviço não cancela os demais serviços do mesmo atendimento.
- Serviços cancelados, concluídos ou marcados como ausência não são apagados.
- Um serviço concluído não pode ser cancelado por fluxo comum; correções precisam de fluxo especial e auditado.
- Cancelamento parcial preserva os serviços concluídos e os ainda ativos, recalcula o total ativo e libera somente o intervalo do serviço cancelado.
- Não alterar automaticamente outros horários ou profissionais por causa de um cancelamento.
- Mudanças de preço no catálogo não alteram preços já registrados no atendimento.

### 6.4 Criação interna e pública

- Agendamentos internos podem ser confirmados automaticamente após validação.
- O fluxo público pode operar com confirmação automática ou aprovação manual pela empresa.
- No fluxo manual, a solicitação deve permanecer pendente até decisão da empresa e não pode ser tratada como confirmação concluída.
- Pedido público em confirmação manual segura o horário por 15 minutos; depois expira e libera o horário. A reserva verifica expiração ao consultar ou reservar; a limpeza pode atualizar o estado posteriormente.
- Guardar o horário de expiração e liberar horários vencidos mesmo se a limpeza estiver atrasada.
- Padrão de cancelamento/remarcação: até 24 horas antes; cada empresa pode configurar o próprio prazo.

## 7. Faltas, notificações e restrições

- A ausência pode ser marcada individualmente por serviço, por pessoa autorizada.
- Registrar quem marcou e quando.
- A empresa pode aplicar ou remover restrições manualmente para novos agendamentos do cliente; a restrição é específica daquela empresa.
- Manter histórico de faltas e restrições.
- Não aplicar bloqueios automáticos progressivos no MVP.
- Notificações devem respeitar a escolha e o consentimento do cliente.
- O cliente poderá escolher se recebe atualizações e por quais canais; preferências são por empresa e ficam alteráveis por um link seguro de gerenciamento da reserva.
- Eventos previstos: solicitação, confirmação, recusa, lembrete, remarcação, cancelamento e registro de ausência.
- Registrar tentativas/entregas, canal, estado e agendamento relacionado.
- Canais confirmados para o MVP: e-mail e WhatsApp. SMS fica para versão futura.

## 8. Financeiro

- O MVP registra pagamentos manualmente; AGENDLy não processa pagamentos em banco/cartão nesta fase.
- Um atendimento pode ter vários pagamentos, incluindo pagamentos parciais ou por serviço.
- Pagamentos e devoluções são registros separados para preservar o histórico; não sobrescrever o pagamento original.
- **Decisão confirmada:** registrar devoluções/estornos manualmente no MVP, sem integração bancária ou com cartão.
- O estado financeiro é independente do atendimento. Valores são registrados em centavos inteiros; cada negócio guarda sua moeda, com BRL como padrão inicial.
- Funcionários consultam agenda conforme permissão; vínculo não concede acesso financeiro automaticamente.
- Sem pagamento antecipado obrigatório, multa automática ou cobrança automática por cancelamento/ausência no MVP.

## 9. Segurança, integridade e auditoria

- Isolar todos os dados por empresa com chaves e políticas RLS.
- Um usuário não pode ler ou alterar informações de outra empresa sem vínculo e permissão.
- Validar permissões e regras críticas no servidor/banco, não confiar somente na interface.
- Bloquear agendamentos de empresa inativa, serviço inativo, profissional inativo ou profissional não habilitado para o serviço.
- Bloquear sobreposição independente para o mesmo profissional e para o cliente conforme as regras de atendimento.
- Preservar preços, estados e históricos relevantes no momento da reserva.
- Registrar autor e data de mudanças de equipe/permissões, disponibilidade, agendamentos, aprovações/recusas, pagamentos e devoluções.
- O log de auditoria não deve ser editável ou apagável por usuários operacionais comuns.

## 10. Fluxos mínimos demonstráveis

1. Criar conta e entrar.
2. Recuperar senha e manter sessão ao atualizar a página.
3. Criar/configurar empresa e adicionar equipe com permissões.
4. Cadastrar serviço, profissional e vínculo de serviço.
5. Definir disponibilidade semanal e exceções.
6. Consultar horários válidos e criar atendimento com um ou mais serviços.
7. Confirmar ou aprovar a solicitação, conforme configuração da empresa.
8. Atualizar cada serviço para concluído, cancelado ou ausência; preservar histórico.
9. Registrar pagamentos e devoluções manualmente.
10. Consultar histórico e notificar o cliente conforme suas preferências.

## 11. Critérios de aceite essenciais

- Usuário não autenticado é redirecionado para login ao acessar páginas internas.
- Após entrar, a pessoa chega ao dashboard ou retorna à rota que tentou abrir.
- Sessão permanece ao atualizar a página; sair encerra a sessão e bloqueia novamente as páginas internas.
- Um funcionário não pode receber duas reservas conflitantes independentes, mesmo se as tentativas ocorrerem simultaneamente.
- Serviços simultâneos de profissionais distintos podem fazer parte do mesmo atendimento.
- Cancelar um serviço mantém os outros serviços e não apaga o histórico.
- Agendamento não pode ser reservado por usuário sem acesso à empresa.
- Pagamento e devolução são preservados separadamente; a devolução não apaga o pagamento original.
- Notificações não são enviadas contra a preferência registrada do cliente.

## 12. Situação da implementação

| Área | Situação |
|---|---|
| Base React, TypeScript, Vite, Tailwind e shadcn/ui | Criada nos arquivos locais; alterações ainda não commitadas |
| Supabase | Projeto e conexão relatados como configurados nos chats |
| Login/cadastro | Tela existente; agora integrada à sessão e às rotas |
| Sessão, proteção de páginas e redirecionamentos | Implementados; build de produção passou, falta validação manual com Supabase |
| Recuperação e redefinição de senha | Implementadas; falta validar o link e permitir o retorno no painel Supabase |
| Dashboard do negócio | Ainda não implementado; existe somente tela inicial protegida |
| Esquema final do banco e migrations | Ainda não implementados |
| RLS, reservas concorrentes e auditoria | Definidos como requisitos; ainda não implementados |
| Serviços, equipe, disponibilidade e agenda | Ainda não implementados |
| Notificações e financeiro | Regras especificadas; ainda não implementados |
| Orca e fluxo de colaboração | Ainda não configurados |

## 13. Decisões e revisões pendentes

- [x] Decisões de produto: um negócio por conta no MVP; funcionário separado com conta opcional; funções personalizadas; configurações em tabela própria; reserva atômica sem conflitos; auditoria; valores em centavos e moeda por negócio; expiração validada ao consultar/reservar.
- [x] Cancelamento/remarcação configurável com padrão de 24 horas; pedido público manual segura horário por 15 minutos; pedidos de disponibilidade expiram após 7 dias; canais do MVP: e-mail e WhatsApp.
- [ ] Escolher relatórios financeiros necessários na primeira entrega.
- [ ] Aprovar design system, tipografia e logo vetorial.
- [ ] Revisar o modelo ER e requisitos com a outra integrante antes das migrations.
- [ ] Escolher e testar os detalhes técnicos da operação transacional, políticas RLS e log detalhado de eventos/auditoria.

## 14. Próximas etapas técnicas

1. Validar manualmente cadastro, confirmação de e-mail, login, persistência de sessão, logout e redefinição de senha.
2. Confirmar a URL `http://localhost:5173/reset-password` na lista de redirecionamentos permitidos do Supabase.
3. Preparar no Orca a divisão das frentes e a integração segura pelo GitHub.
4. Desenhar e revisar o modelo entidade-relacionamento, permissões e RLS.
5. Implementar migrations e políticas de segurança somente após a revisão do modelo.
6. Implementar em fatias: empresa/equipe → serviços/profissionais → disponibilidade → agendamentos → notificações/financeiro.
