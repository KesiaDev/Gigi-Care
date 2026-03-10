# GigiCare – Relatório de Resumo do Projeto

**Data:** Março 2025  
**Objetivo:** Documento para contexto do ChatGPT e equipe – funcionalidades implementadas e pendências.

---

## 1. Visão Geral

**GigiCare** é uma plataforma SaaS multi-tenant para pet sitters, com portal do tutor, painel admin e app Android (Capacitor).

- **Stack:** React + Vite + TypeScript + Tailwind + Supabase + Capacitor
- **App ID:** `com.gigicare.petsitter`
- **Nome:** Gigi Care Pet Sitter
- **Configuração:** `src/config/sitter.ts` (personalizável por petsitter)

---

## 2. Funcionalidades Implementadas

### 2.1 Core (Base)

| Funcionalidade | Status | Descrição |
|----------------|--------|-----------|
| **Multi-tenant** | ✅ | `petsitter_id` em todas as tabelas, RLS por petsitter |
| **Pets** | ✅ | CRUD, foto, espécie, raça, idade, peso, tutor_email, medicações, alergias |
| **Visitas** | ✅ | Registro por pet, data, duração, status (alimentação, água, comportamento) |
| **Cartão digital do pet** | ✅ | Rota `/pet/:id` pública com QR Code |
| **Onboarding petsitter** | ✅ | Cadastro + perfil, slug único |
| **Perfil público** | ✅ | `/petsitter/:slug` com bio, avaliações, botão agendar |
| **Agendamento** | ✅ | Tutor agenda visita, petsitter confirma/cancela |
| **Avaliações** | ✅ | Tutor avalia visita concluída (estrelas + comentário) |
| **Busca de pet sitters** | ✅ | Filtro por cidade, ordenação (avaliação, perto de mim) |
| **Pagamentos (estrutura)** | ✅ | Tabela `payments`, serviço pronto – **sem integração Stripe/PIX** |

### 2.2 Visita Premium

| Funcionalidade | Status | Descrição |
|----------------|--------|-----------|
| **Check-in/Check-out GPS** | ✅ | `visit_sessions` com lat/lng, status ao vivo |
| **Timeline de eventos** | ✅ | checkin, photo, feeding, walk, note, checkout |
| **Fotos da visita** | ✅ | Upload, exibição no portal do tutor |
| **Mapa da caminhada** | ✅ | `walk_tracks` + Leaflet, trajeto no mapa |
| **WalkTracker** | ✅ | Pet sitter inicia/finaliza passeio, grava pontos GPS |
| **Relatório manual** | ✅ | Alimentação, comportamento, passeio, observações |
| **Relatório com IA** | ✅ | Botão "Gerar relatório com IA", OpenAI (Edge Function), edição antes de salvar |
| **Notificação ao tutor** | ✅ | E-mail + in-app quando relatório é publicado |

### 2.3 Pet Story (Resumo Visual)

| Funcionalidade | Status | Descrição |
|----------------|--------|-----------|
| **Tabela pet_stories** | ✅ | visit_id, story_data (JSON), share_token |
| **Geração automática** | ✅ | Ao salvar relatório da visita |
| **PetStoryViewer** | ✅ | Slides: pet, fotos, mapa, resumo IA, mensagem final |
| **Portal tutor** | ✅ | Seção "Histórias do seu pet", lista com foto e data |
| **Link público** | ✅ | `/story/:token` – compartilhar com família |
| **RPC pública** | ✅ | `get_pet_story_by_share_token` para anon |

### 2.4 Certificado de Passeio

| Funcionalidade | Status | Descrição |
|----------------|--------|-----------|
| **Tabela pet_walk_certificates** | ✅ | visit_id, pet_name, walk_distance, walk_duration, certificate_image_url, share_token |
| **Geração automática** | ✅ | Ao salvar relatório **quando há caminhada** (≥2 pontos) |
| **Imagem do certificado** | ✅ | html2canvas, upload Supabase Storage |
| **Portal tutor** | ✅ | Seção "Certificado do passeio", imagem, botões Baixar/Compartilhar |
| **Link público** | ✅ | `/certificate/:token` |
| **Compartilhar WhatsApp** | ✅ | Botão na página pública |

### 2.5 Portal do Tutor

| Funcionalidade | Status | Descrição |
|----------------|--------|-----------|
| **Login** | ✅ | E-mail (tutor_email do pet) |
| **Dashboard** | ✅ | Pets, visitas, peso, vacinas, medicações, cartão fidelidade |
| **Status ao vivo** | ✅ | "A caminho", "Chegou" com notificação |
| **Fotos da visita** | ✅ | Grid de fotos |
| **Mapa da caminhada** | ✅ | WalkMap por visita |
| **Relatório em destaque** | ✅ | Badge "✨ Relatório da visita" quando IA |
| **Avaliar visita** | ✅ | Estrelas + comentário |
| **Chat** | ✅ | PetChat tutor ↔ admin |
| **Notificações** | ✅ | Lista, marcar como lidas, push local |
| **Realtime** | ✅ | Supabase channels para visitas, fotos, relatórios, chat |

### 2.6 App Android (Capacitor)

| Funcionalidade | Status | Descrição |
|----------------|--------|-----------|
| **Projeto Android** | ✅ | `android/` com MainActivity |
| **Splash screen** | ✅ | Configurado no capacitor.config |
| **Geolocalização** | ✅ | Plugin @capacitor/geolocation |
| **Build + Sync** | ✅ | `npm run build` + `npx cap sync` + `npx cap open android` |
| **Ícone** | ✅ | ic_launcher padrão |

---

## 3. Rotas

| Rota | Acesso | Descrição |
|------|--------|-----------|
| `/` | Público | Landing (ou redirect no app) |
| `/pet/:id` | Público | Cartão digital do pet |
| `/story/:token` | Público | Pet Story compartilhado |
| `/certificate/:token` | Público | Certificado compartilhado |
| `/onboarding` | Público | Cadastro petsitter |
| `/petsitters` | Público | Busca de pet sitters |
| `/petsitter/:slug` | Público | Perfil público |
| `/petsitter/:slug/agendar` | Tutor | Agendar visita |
| `/tutor` | Tutor | Portal do tutor |
| `/tutor/login` | Público | Login tutor |
| `/admin/*` | Admin | Painel admin (login separado) |

---

## 4. Tabelas Supabase (principais)

- `petsitters`, `tutors`, `pets`, `visits`, `bookings`, `payments`, `reviews`
- `visit_sessions`, `visit_events`, `visit_photos`, `visit_reports`, `walk_tracks`
- `pet_stories`, `pet_walk_certificates`
- `notifications`, `messages`, `vaccines`, `weight_history`, `documents`, `visit_ratings`

---

## 5. O Que Ainda Falta

### 5.1 Pagamentos
- [ ] Integração Stripe, Mercado Pago ou PIX
- [ ] Fluxo de pagamento no agendamento
- [ ] Histórico de pagamentos no admin

### 5.2 Melhorias de UX/App
- [ ] Ícone personalizado do app (substituir ic_launcher padrão)
- [ ] Splash screen customizada (imagem da marca)
- [ ] Deep linking (abrir telas específicas via link)
- [ ] Status bar / tema no Android (cores da marca)

### 5.3 Funcionalidades Opcionais
- [ ] Push notifications nativas (Firebase) – hoje só local
- [ ] Modo offline básico
- [ ] Assinatura/assinaturas recorrentes
- [ ] Relatórios financeiros para petsitter
- [ ] Exportar dados (PDF, Excel)

### 5.4 Deploy/Produção
- [ ] Configurar `OPENAI_API_KEY` no Supabase (Edge Function)
- [ ] Rodar migrations: `npx supabase db push`
- [ ] Deploy Edge Function `generate-visit-report`
- [ ] Habilitar Realtime para `visit_reports` (se necessário)
- [ ] Bucket `pet-photos` com pasta `certificates/` para certificados
- [ ] Build de produção Android (gerar APK/AAB para Play Store)

---

## 6. Comandos Úteis

```bash
# Desenvolvimento web
npm run dev

# Build para produção
npm run build

# Sincronizar com Android
npx cap sync
npx cap open android

# Migrations Supabase
npx supabase db push

# Deploy Edge Function
npx supabase functions deploy generate-visit-report
npx supabase secrets set OPENAI_API_KEY=sk-...
```

---

## 7. Arquivos-Chave para Manutenção

| Arquivo | Função |
|---------|--------|
| `src/config/sitter.ts` | Configuração da marca (nome, WhatsApp, Instagram) |
| `capacitor.config.ts` | Config do app (appId, splash, etc.) |
| `src/App.tsx` | Rotas |
| `src/services/supabaseService.ts` | Serviços Supabase |
| `src/services/aiVisitReportService.ts` | Relatório com IA |
| `src/services/petStoryService.ts` | Pet Story |
| `src/services/certificateService.ts` | Certificado de passeio |
| `supabase/functions/generate-visit-report/` | Edge Function OpenAI |

---

## 8. Notas para o ChatGPT

1. **Design system:** Não alterar cores, tipografia ou layout geral. Usar componentes existentes (Button, Card, etc.).
2. **Multi-tenant:** Sempre filtrar por `petsitter_id` nas queries.
3. **RLS:** Todas as tabelas têm políticas RLS. Testar com usuário autenticado.
4. **Capacitor:** `isNativeApp()` em `src/utils/platform.ts` detecta se está no app. Usar para comportamentos específicos (ex: splash screen).
5. **Certificado:** Geração usa html2canvas no cliente. Requer navegador (não funciona em Edge Function).
6. **Pet Story e Certificado:** Gerados automaticamente ao salvar o relatório da visita no AdminPetDetail. Certificado só quando há `walk_tracks` com ≥2 pontos.

---

*Documento gerado para contexto do desenvolvimento. Atualizar conforme novas funcionalidades forem implementadas.*
