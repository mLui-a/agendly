# AGENDLy — modelo de dados e segurança (rascunho para revisão)

**Atualizado em:** 20/11/2026
**Status:** proposta conceitual; ainda não é migration SQL. Revisar as relações, regras e RLS com a equipe antes de implementar.

## 1. Decisões de produto já refletidas neste modelo

- No MVP, cada conta fica vinculada a um único negócio; a arquitetura pode evoluir para múltiplos negócios por conta. Os dados são isolados por negócio.
- O cadastro operacional do funcionário é separado da conta. Pode existir sem login e pode ser vinculado a uma associação ativa do mesmo negócio.
- Um atendimento contém vários serviços; cada item guarda funcionário, horário e preço histórico próprios. Serviços de funcionários diferentes podem ocorrer simultaneamente.
- Cancelamentos e estados são registrados por serviço, preservando o histórico.
- Só funcionário vinculado a uma conta ativa e autorizada pode solicitar horas extras/indisponibilidade; pedidos pendentes não mudam a agenda.
- Pedido público manual segura o horário por 15 minutos. A operação verifica expiração e libera horários vencidos mesmo se a limpeza periódica estiver atrasada.
- Cancelamento/remarcação tem padrão de 24 horas, configurável por negócio; pedidos de disponibilidade expiram após 7 dias.
- O Owner cria funções personalizadas com permissões explícitas por área/ação; é protegido e mantém controle total.
- Reservas devem ser gravadas atomicamente e conflitos simultâneos recusados.
- A auditoria registra autor e data em mudanças de equipe/permissões, disponibilidade, agendamentos, pagamentos e devoluções.
- Notificações do MVP: e-mail e WhatsApp, conforme preferência/consentimento. Pagamentos/devoluções são manuais, em centavos inteiros, com moeda por negócio e BRL como padrão.

## 2. Entidades e relações propostas

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : has
  PROFILES ||--o| BUSINESS_MEMBERS : joins_in_mvp
  BUSINESSES ||--o{ BUSINESS_MEMBERS : has
  BUSINESSES ||--o{ EMPLOYEES : schedules
  BUSINESS_MEMBERS o|--o| EMPLOYEES : optional_account_link
  BUSINESSES ||--o{ ROLES : defines
  ROLES ||--o{ ROLE_PERMISSIONS : grants
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : maps
  EMPLOYEES ||--o{ EMPLOYEE_SERVICES : qualifies
  SERVICES ||--o{ EMPLOYEE_SERVICES : offered_by
  BUSINESSES ||--o{ CUSTOMERS : serves
  BUSINESSES ||--o{ APPOINTMENTS : books
  CUSTOMERS ||--o{ APPOINTMENTS : requests
  APPOINTMENTS ||--|{ APPOINTMENT_SERVICES : contains
  SERVICES ||--o{ APPOINTMENT_SERVICES : snapshots
  EMPLOYEES ||--o{ APPOINTMENT_SERVICES : performs
  EMPLOYEES ||--o{ AVAILABILITY_RULES : works
  EMPLOYEES ||--o{ AVAILABILITY_EXCEPTIONS : unavailable
  BUSINESS_MEMBERS ||--o{ AVAILABILITY_REQUESTS : submits
  EMPLOYEES ||--o{ AVAILABILITY_REQUESTS : concerns
  APPOINTMENTS ||--o{ APPOINTMENT_PAYMENTS : receives
  APPOINTMENT_PAYMENTS ||--o{ PAYMENT_REFUNDS : refunded_by
  CUSTOMERS ||--o{ CUSTOMER_NOTIFICATION_PREFERENCES : chooses
  APPOINTMENTS ||--o{ NOTIFICATION_DELIVERIES : triggers
  BUSINESSES ||--|| BUSINESS_BOOKING_SETTINGS : configures
  BUSINESSES ||--o{ AUDIT_LOGS : records
```

As entidades abaixo são uma proposta. Nomes e colunas podem mudar na revisão; a regra essencial é que cada registro de negócio pertença a uma empresa e tenha chaves estrangeiras coerentes com ela.

## 3. Tabelas propostas

O catálogo aprovado abrange equipe/funções, clientes, serviços, agendamentos, disponibilidade, financeiro e configurações. Ações incluem visualizar, cadastrar, editar, confirmar/recusar, cancelar, concluir, marcar ausência, aprovar solicitações, registrar pagamentos/devoluções e administrar configurações. Quando aplicável, o escopo pode ser próprio ou toda a equipe. Criar agendamentos é uma permissão independente. Os nomes técnicos das chaves serão padronizados na migration.


### Identidade e empresas

| Tabela | Conteúdo e pontos principais |
|---|---|
| `profiles` | Perfil global ligado 1:1 a `auth.users`; nome e dados básicos. Não guardar senha. |
| `businesses` | Empresa, estado ativo e fuso horário. Configurações de agendamento podem ficar em tabela própria. |
| `business_members` | Associação de uma conta autorizada a um negócio, com estado, função e superior opcional. Cada perfil tem uma associação no MVP; dados profissionais ficam em `employees`. |
| `roles` | Cargos padrão ou personalizados, pertencentes à empresa quando personalizados. Papel não substitui a verificação de permissões. |
| `permissions` | Catálogo de chaves como agenda, equipe, financeiro e aprovações. |
| `role_permissions` | Permissões associadas a cada função. O Owner é protegido e mantém controle total. |
| `employees` | Cadastro operacional do funcionário, com nome/telefone, estado e dados de agenda; pode existir sem login e ter vínculo opcional a conta do mesmo negócio. |
| `business_invitations` | Convites de equipe, empresa, papel inicial, validade, estado e autor do convite. Tokens guardados como hash. |

### Catálogo, clientes e disponibilidade

| Tabela | Conteúdo e pontos principais |
|---|---|
| `services` | Empresa, nome, descrição, duração em minutos, preço atual, estado ativo e metadados. |
| `employee_services` | Associação entre funcionário e serviço, ativa/inativa; preservar histórico ao bloquear novas reservas. |
| `customers` | Registro do cliente dentro de uma empresa, contatos, observações e estado. Preferências permanecem por empresa. |
| `availability_rules` | Funcionário, dia, períodos locais, fuso do negócio e validade; várias linhas permitem pausas. |
| `availability_exceptions` | Indisponibilidade aprovada ou bloqueio administrativo do funcionário, com intervalo, motivo, autor e estado. |
| `availability_requests` | Funcionário afetado, conta solicitante, intervalo, motivo, estado, decisão, auditoria e expiração em 7 dias. Só conta ativa vinculada solicita; pendente não muda a agenda. |
| `business_booking_settings` | Uma configuração por negócio: confirmação, prazos configuráveis (padrão 24h), reserva pendente (15 min) e fuso. |

### Agendamentos e disponibilidade concorrente

| Tabela | Conteúdo e pontos principais |
|---|---|
| `appointments` | Atendimento agregado: empresa, cliente, origem, estado do atendimento, estado de confirmação, intervalo total ocupado pelo cliente, autor e timestamps. Para pedidos manuais, `hold_expires_at` define o limite de 15 minutos. |
| `appointment_services` | Um serviço por linha, funcionário responsável, serviço original, snapshots de nome/duração/preço, horário, estado e histórico. |
| `appointment_events` | Histórico específico de mudanças do atendimento/itens, se separado do log geral de auditoria; guarda transições e seus autores. |
| `customer_booking_tokens` | Tokens de gestão de reserva para clientes sem conta. Guardar hash, validade, escopo mínimo e possibilidade de revogação; nunca expor token em tabelas públicas. |

**Estados:** confirmação `not_required`, `pending`, `confirmed`, `rejected` ou `expired`; atendimento `scheduled`, `in_progress`, `completed`, `cancelled`, `partially_cancelled` ou `no_show`; item de serviço `scheduled`, `in_progress`, `completed`, `cancelled` ou `no_show`.

**Validação de agenda:** criar reserva por operação transacional no servidor/banco. Validar empresa, serviço, membro ativo e habilitado, disponibilidade, exceções, prazo de cancelamento e conflitos. Bloquear sobreposição do profissional entre itens ativos; bloquear sobreposição do cliente entre atendimentos independentes. Dentro do mesmo atendimento, permitir períodos simultâneos de profissionais distintos. Ao cancelar um item, liberar somente aquele profissional/intervalo.

**Expiração de 15 minutos:** a confirmação manual pendente precisa de `hold_expires_at`; uma operação segura de criação/confirmação deve expirar reservas vencidas antes de buscar horários. A transição para `expired` deve ocorrer de forma idempotente e deixar evento/auditoria. Não tentar usar `NOW()` em predicado de índice parcial; o estado vencido precisa ser atualizado por operação/rotina segura.

### Financeiro, notificações e auditoria

| Tabela | Conteúdo e pontos principais |
|---|---|
| `appointment_payments` | Pagamentos registrados manualmente: atendimento, empresa, valor, moeda, método, data, autor e observações. Vários pagamentos podem cobrir o mesmo atendimento. |
| `payment_refunds` | Devoluções manuais ligadas ao pagamento original, valor, motivo, data e responsável. Não alterar nem apagar o pagamento de origem. |
| `customer_notification_preferences` | Empresa, cliente, evento, canal (`email`/`whatsapp`), habilitado, consentimento e datas. Restrição única por cliente/empresa/evento/canal. |
| `notification_deliveries` | Evento, atendimento, cliente, canal, destinatário mascarado quando possível, estado, tentativas, datas e código de erro sem guardar segredos desnecessários. |
| `customer_restrictions` | Restrição manual de novos agendamentos por empresa, cliente, motivo, início/fim, autor e remoção. Não automatizar bloqueios progressivos no MVP. |
| `audit_logs` | Empresa, ator, ação, entidade, identificador, momento e metadados mínimos. Imutável para usuários comuns; evitar dados sensíveis desnecessários no payload. |

## 4. Regras de integridade a levar para o desenho SQL

- Usar UUIDs, timestamps com fuso (`timestamptz`) e valores monetários em centavos inteiros (`BIGINT`); moeda por negócio, BRL como padrão inicial.
- Criar índices/constraints únicos para e-mail ou identificadores de cliente por empresa, nomes de permissões e vínculos que não podem duplicar.
- Todo relacionamento entre registros de negócio deve impedir vínculos cruzados entre empresas, inclusive serviço de uma empresa em agendamento de outra. Preferir chaves únicas compostas por `(business_id, id)` e FKs compostas onde necessário.
- Horário inicial deve ser anterior ao final; duração e preço históricos não podem ser negativos.
- Estados obedecem transições válidas. Serviço concluído não é cancelado pelo fluxo normal; estado agregado é derivado/atualizado sem apagar itens.
- Fuso horário da empresa é explícito; guardar instantes como `timestamptz` e horários semanais locais junto ao fuso usado no cálculo.
- A validação de conflito precisa resistir a duas reservas simultâneas. Revisar constraints de exclusão por intervalo e/ou locks/RPC transacional no PostgreSQL antes de implementar.
- Reservas pendentes contam como ocupadas até confirmação, rejeição ou expiração. Expirar deve liberar o horário e notificar apenas segundo a preferência/canal configurado.

## 5. Estratégia de RLS e acesso

### Cliente autenticado

- Tabelas globais de perfil: somente o próprio perfil e ações administrativas específicas.
- Tabelas de empresa: exigir vínculo ativo em `business_members` para aquela empresa.
- Leitura/escrita também deve exigir a permissão adequada, não apenas o vínculo.
- Funções auxiliares para `is_business_member` e `has_business_permission` devem evitar recursão de políticas e definir cuidadosamente `SECURITY DEFINER`, `search_path` e privilégios.
- Membros profissionais veem sua agenda e dados necessários ao atendimento; acesso financeiro exige permissões próprias.

### Cliente final e acesso público

- Preferir RPC/Edge Function para consultar/criar horários e gerenciar reserva pública, fazendo validações transacionais e devolvendo somente campos necessários.
- Não permitir que `anon` faça `SELECT` irrestrito em clientes, agendamentos ou dados da empresa.
- Tokens de gerenciamento são aleatórios, de alta entropia, armazenados como hash, limitados ao atendimento e revogáveis.
- Validar consentimento/preferências antes de enviar e-mail ou WhatsApp; registrar a entrega sem incluir segredos de provedor.

### Serviço privilegiado e auditoria

- Nunca incluir chave `service_role` no frontend ou em contexto compartilhado com agentes.
- Funções privilegiadas aplicam validação de empresa, usuário e permissão mesmo quando chamadas por Edge Function.
- Impedir alteração/exclusão dos logs e preservar o autor de aprovações, cancelamentos, pagamentos e devoluções.

## 6. Campos, tipos e constraints recomendados (ainda sem SQL)

### Convenções gerais

- Chaves primárias UUID; `created_at` e `updated_at` em `timestamptz`.
- Tabelas de negócio têm `business_id` obrigatório e índice para consultas por empresa.
- Criar `UNIQUE (business_id, id)` nas tabelas referenciadas e usar FKs compostas `(business_id, foreign_id)` quando aplicável. Isso evita associar registros de empresas diferentes.
- Usar `CHECK` para intervalos e valores (`starts_at < ends_at`, duração > 0, preço >= 0). Estados pequenos podem ser `TEXT` com `CHECK` para facilitar mudanças futuras.
- Preferir desativação lógica (`is_active`/`status`) a apagar registros já referenciados.

### Colunas essenciais propostas

| Tabela | Campos essenciais |
|---|---|
| `profiles` | `id UUID PRIMARY KEY REFERENCES auth.users(id)`, `full_name`, `phone`, timestamps. |
| `businesses` | `id`, `name`, `slug`, `timezone` IANA (padrão `America/Sao_Paulo`), `status`, `created_by_profile_id` e timestamps. Preferências de agendamento ficam em tabela própria. |
| `business_members` | `id`, `business_id`, `profile_id`, `role_id`, `reports_to_member_id` e `status`. `UNIQUE(profile_id)` no MVP; superior deve ser do mesmo negócio. |
| `employees` | `id`, `business_id`, `full_name`, `phone`, `status` e `business_member_id` opcional/único; vínculo de conta deve pertencer ao mesmo negócio. |
| `roles` | `id`, `business_id` (nulo apenas para papel de sistema), `name`, `slug`, `is_system`, timestamps. Slug único no escopo da empresa. |
| `permissions` | `key PRIMARY KEY`, `description`, `category`; catálogo controlado por migration. |
| `role_permissions` | `role_id`, `permission_key`; chave primária composta para não duplicar concessões. |
| `services` | `id`, `business_id`, `name`, `description`, `duration_minutes`, `price_cents BIGINT`, `currency CHAR(3)` (padrão `BRL`), `status`, timestamps. |
| `employee_services` | `id`, `business_id`, `employee_id`, `service_id`, `is_active` e timestamps; único por funcionário/serviço. |
| `customers` | `id`, `business_id`, `full_name`, `email`, `phone`, `status`, timestamps. Índices por empresa e contatos normalizados. |
| `availability_rules` | `id`, `business_id`, `employee_id`, `weekday`, `starts_local`, `ends_local`, validade e timestamps; validar dia e início < fim. |
| `availability_exceptions` | `id`, `business_id`, `employee_id`, `starts_at`, `ends_at`, tipo, estado, motivo, autor e timestamps. |
| `availability_requests` | `id`, `business_id`, `employee_id`, `requested_by_member_id`, tipo, intervalo, estado, `expires_at`, `reviewed_by_member_id`, decisão e timestamps. Apenas conta vinculada solicita; expira em 7 dias. |
| `business_booking_settings` | `business_id PRIMARY KEY`, `confirmation_mode`, prazos de cancelamento/remarcação (padrão 1.440 minutos), `pending_hold_minutes` (15), `timezone`, `currency CHAR(3)` (padrão `BRL`) e `updated_at`. |
| `appointments` | `id`, `business_id`, `customer_id`, `appointment_status`, `confirmation_status`, intervalo total `starts_at/ends_at`, `hold_expires_at`, `creation_source`, autor, snapshots da política, timestamps. |
| `appointment_services` | `id`, `business_id`, `appointment_id`, `service_id`, `employee_id`, snapshots de nome/duração/preço/moeda, `starts_at`, `ends_at`, estado e histórico. |
| `appointment_events` | `id`, `business_id`, `appointment_id`, `appointment_service_id` opcional, `actor_member_id`, `event_type`, estado anterior/novo, `created_at`; inserção sem edição por usuário comum. |
| `appointment_payments` | `id`, `business_id`, `appointment_id`, `amount_cents BIGINT CHECK > 0`, `currency CHAR(3)`, `method`, `paid_at`, `recorded_by_member_id`, `notes`, timestamps. |
| `payment_refunds` | `id`, `business_id`, `payment_id`, `amount_cents BIGINT CHECK > 0`, `currency CHAR(3)`, `refunded_at`, `reason`, `recorded_by_member_id`, timestamps. Total devolvido não pode exceder o pagamento original. |
| `customer_notification_preferences` | `id`, `business_id`, `customer_id`, `event_key`, `channel` (`email`/`whatsapp`), `is_enabled`, `consented_at`, `updated_at`; único por cliente/empresa/evento/canal. |
| `notification_deliveries` | `id`, `business_id`, `appointment_id`, `customer_id`, `event_key`, `channel`, `status`, `attempt_count`, `provider_message_id`, `last_error_code`, `sent_at`, timestamps. |
| `customer_restrictions` | `id`, `business_id`, `customer_id`, `reason`, início/fim, autor, removedor/data de remoção e timestamps. |
| `customer_booking_tokens` | `id`, `business_id`, `customer_id`, `appointment_id`, `token_hash`, `expires_at`, `revoked_at`, `created_at`; nunca guardar o token original. |
| `audit_logs` | `id`, `business_id`, ator, `action`, `entity_type`, `entity_id`, metadados JSONB mínimos e `created_at`; escrita controlada e sem edição comum. |

### Integridade, concorrência e valores

- FKs de registros de negócio devem incluir `business_id` em ambos os lados quando aplicável.
- Funcionário e associação de conta são entidades separadas; o vínculo opcional deve ser do mesmo negócio.
- `appointment_services` aponta para serviço e funcionário ativos do mesmo negócio, habilitado para aquele serviço.
- O intervalo da linha `appointments` representa o tempo total em que o cliente fica ocupado; itens internos podem se sobrepor quando pertencem a profissionais diferentes.
- A regra aprovada é criar atendimento e itens numa operação atômica que valida disponibilidade e recusa conflitos concorrentes. O mecanismo PostgreSQL concreto (RPC/transação, locks e/ou constraints) será escolhido e testado.
- A consulta/reserva verifica `hold_expires_at` e libera pedido público vencido imediatamente; rotina de limpeza pode atualizar o estado depois.
- A política de cancelamento é copiada para o atendimento na reserva, para que mudanças futuras de configuração não alterem compromissos existentes.
- Valores são centavos inteiros em `BIGINT`; moeda padrão `BRL`. Devoluções ficam ligadas ao pagamento original e são limitadas em transação ao saldo ainda não devolvido.

### Matriz inicial de RLS

| Dados | Cliente/anon | Profissional | Recepção/gerência | Admin/proprietário |
|---|---|---|---|---|
| Catálogo e horários | Campos mínimos por endpoint público | Leitura conforme vínculo | Gestão conforme permissão | Gestão |
| Clientes | Próprios dados por reserva/token; sem leitura geral | Dados necessários aos próprios atendimentos | Consulta/edição conforme permissão | Conforme permissão |
| Agenda | Reserva própria por token seguro | Próprios itens | Agenda da empresa conforme permissão | Conforme permissão |
| Disponibilidade | Sem acesso direto | Própria disponibilidade e pedidos | Aprovar se tiver `availability.approve` | Conforme permissão |
| Pagamentos/devoluções | Sem acesso direto | Sem acesso por padrão | Apenas com permissão financeira | Apenas com permissão financeira |
| Equipe/papéis | Sem acesso | Sem acesso geral | Conforme permissão; não concede poder que não possui | Gerencia dentro dos limites de propriedade |
| Auditoria | Sem acesso | Sem acesso geral | Leitura restrita | Consulta; sem edição/exclusão comum |

Usuários anônimos não recebem `SELECT` irrestrito em tabelas de clientes/agendamentos. Criar reservas públicas e gerir links de reserva por RPC/Edge Function com validação transacional e resposta limitada. Funções `SECURITY DEFINER` precisam de `search_path` fixo, privilégios mínimos e testes para evitar recursão de RLS.

## 7. Pontos para revisão da equipe antes de escrever migrations

- [x] Decisões: um negócio por conta no MVP; funcionário separado com conta opcional; configurações em tabela própria; valores em centavos/moeda por negócio; reserva atômica; expiração validada ao consultar/reservar; auditoria das áreas sensíveis.
- [x] Catálogo de permissões personalizadas aprovado, com escopo próprio/todos quando aplicável e Owner protegido.
- [ ] Revisar com a outra integrante tabelas, colunas, estados, relações e diagrama ER completo.
- [ ] Decidir se `appointment_events` complementa `audit_logs` para transições detalhadas.
- [ ] Escolher e testar o mecanismo PostgreSQL concreto para operação atômica e expiração.
- [ ] Fechar funções/RPC/Edge Functions do agendamento público e acesso seguro do cliente sem conta.
- [ ] Especificar e testar políticas RLS, incluindo isolamento entre negócios e permissões por função.

## 8. Próximo passo

Revisar este rascunho atualizado com a outra integrante, fechar os detalhes técnicos pendentes e aprovar relações, estados, concorrência e RLS. Só então produzir migrations pequenas e revisáveis. Nenhuma alteração foi aplicada ao Supabase.
