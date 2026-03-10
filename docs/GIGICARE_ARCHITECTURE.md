# GigiCare – Global Pet Sitter Platform

## Arquitetura Multi-Tenant Implementada

### 1. Banco de Dados (Supabase)

#### Tabelas
- **petsitters** – Perfil de cada petsitter (nome, email, slug, cidade, país, bio, whatsapp, instagram, logo, lat/long, plano)
- **tutors** – Tutores por petsitter (para agendamentos)
- **bookings** – Agendamentos (petsitter_id, tutor_id, pet_id, date, time, service_type, price, status)
- **payments** – Pagamentos (amount, platform_fee, petsitter_amount, status, payment_method)
- **reviews** – Avaliações públicas (petsitter_id, tutor_id, rating, comment, booking_id)

#### Coluna `petsitter_id` em
- pets, visits, documents, weight_history, notifications
- visit_photos, messages, vaccines, visit_ratings

#### Migrations
- `20260308100000_gigicare_multi_tenant.sql` – Tabelas e migração de dados
- `20260308100001_gigicare_rls.sql` – Políticas RLS multi-tenant
- `20260308100002_gigicare_triggers.sql` – Triggers para preencher `petsitter_id`
- `20260308100003_gigicare_tutor_booking_rls.sql` – RLS para tutores criarem bookings
- `20260308100004_reviews_booking_id.sql` – booking_id em reviews

### 2. Funcionalidades Implementadas

#### 1. Onboarding de Petsitter
- Botão "Quero ser Pet Sitter" na Navbar e landing
- Rota `/onboarding` – fluxo em 2 passos:
  1. Criar conta (email, senha)
  2. Criar perfil (nome, cidade, país, bio, whatsapp, instagram)
- Slug único gerado automaticamente (ex: `/petsitter/maria-silva`)
- Redireciona para painel admin após cadastro

#### 2. Perfil Público
- Rota `/petsitter/:slug`
- Exibe: foto, bio, cidade, país, avaliações, serviços
- Botão "Agendar visita" e links WhatsApp/Instagram

#### 3. Sistema de Agendamento
- Rota `/petsitter/:slug/agendar` (protegida – tutor precisa estar logado)
- Tutor seleciona: pet, data, horário
- Cria booking com status `pending`
- Notificação enviada ao tutor
- Petsitter vê no dashboard admin

#### 4. Dashboard Admin – Agendamentos
- Rota `/admin/agendamentos`
- Lista: pendentes, confirmados, concluídos
- Ações: confirmar, cancelar, marcar como concluído
- Notificações ao tutor em cada ação

#### 5. Avaliações Pós-Visita
- Tutor vê "Avaliar visitas concluídas" no portal
- Formulário: estrelas (1–5) + comentário
- Salvo em `reviews` com `booking_id`
- Exibido no perfil público da petsitter

#### 6. Busca de Pet Sitters
- Rota `/petsitters`
- Filtro por cidade
- Ordenação: avaliação, nome, **perto de mim** (geolocalização)
- Link "Encontrar Pet Sitters" na Navbar

#### 7. Pagamentos (estrutura)
- `paymentsService` em `supabaseService.ts`
- `createForBooking(bookingId, amount, platformFeePercent)`
- Campos: amount, platform_fee, petsitter_amount, status
- Pronto para integração Stripe, Mercado Pago, PIX

### 3. Rotas

| Rota | Descrição |
|------|-----------|
| `/` | Landing |
| `/onboarding` | Cadastro de petsitter |
| `/petsitters` | Busca de pet sitters |
| `/petsitter/:slug` | Perfil público |
| `/petsitter/:slug/agendar` | Agendar visita (tutor logado) |
| `/pet/:id` | Cartão digital do pet |
| `/admin/*` | Painel admin |
| `/tutor` | Portal do tutor |

### 4. Como Aplicar as Migrations

```bash
supabase db push
```

### 5. Compatibilidade

- **Design:** 100% preservado
- **Admin:** Funcionando
- **Portal do tutor:** Funcionando
- **PWA e Android:** Funcionando
