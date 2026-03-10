# Troubleshooting – Erros comuns

## Erros identificados e soluções

### 1. 401 Unauthorized (REST + Edge Functions)

**Sintoma:** Requisições para `user_roles`, `petsitters`, `pets`, `generate-visit-report` retornam 401.

**Causas prováveis:**
1. **URL e chave incompatíveis** – Usar chave do Supabase Cloud com URL local (ou vice-versa)
2. **Sessão inexistente ou expirada** – Usuário deslogado ou token expirado
3. **Edge Functions não rodando** – Com Supabase local, é preciso `supabase functions serve`

**O que fazer:**
- **Supabase local:** use no `.env` as chaves mostradas em `supabase start`:
  ```
  VITE_SUPABASE_URL=http://127.0.0.1:54321
  VITE_SUPABASE_PUBLISHABLE_KEY=<anon key do supabase start>
  ```
- **Supabase Cloud:** use as chaves do projeto no Dashboard (Settings → API)
- Confirme que você está logado antes de gerar relatório
- Com Supabase local, inicie as funções: `supabase functions serve`

---

### 2. 500 – "AI generation unavailable / Edge Function returned non-2xx"

**Sintoma:** "Gerar relatório com IA" falha com 500 ou mensagem de função não disponível.

**Causas:**
1. **`OPENAI_API_KEY` ausente** – A função exige esse secret
2. **Edge Function não publicada/rodando** – Local: `supabase functions serve`; Cloud: `npx supabase functions deploy generate-visit-report`
3. **401 não tratado** – Se a função retorna 401, o cliente pode propagar como erro genérico

**O que fazer:**
- Configure a chave OpenAI:
  - Cloud: `npx supabase secrets set OPENAI_API_KEY=sk-sua-chave`
  - Local: crie `supabase/functions/.env` com `OPENAI_API_KEY=sk-...`
- Inicie as funções localmente: `supabase functions serve`
- Em produção: `npx supabase functions deploy generate-visit-report`

---

### 3. 500 – send-notification-email

**Sintoma:** Erro ao enviar emails (ex.: "A pet sitter está a caminho").

**Causa:** `RESEND_API_KEY` não configurada. A função usa Resend para envio de emails.

**O que fazer:**
- Criar conta em [resend.com](https://resend.com) e gerar uma API key
- Cloud: `npx supabase secrets set RESEND_API_KEY=re_xxx`
- Local: adicionar em `supabase/functions/.env`: `RESEND_API_KEY=re_xxx`
- **Alternativa:** Se não for usar email, a função retorna erro; o app pode continuar sem essa notificação

---

### 4. 403 – Google Location Provider

**Sintoma:** "Network location provider at https://www.googleapis.com/ Returned error code 403"

**Causa:** O navegador usa serviços de localização do Google; em localhost ou sem API key, pode retornar 403.

**O que fazer:**
- Em dispositivo físico com GPS, costuma funcionar normalmente
- O app usa **Nominatim (OpenStreetMap)** para geocoding; o 403 vem do próprio navegador
- Se necessário, teste em um celular real ou emulador Android com Google Play Services

---

## Checklist para dev local

- [ ] `supabase start` (banco + Auth locais)
- [ ] `supabase functions serve` (Edge Functions locais – **obrigatório** para "Gerar relatório com IA")
- [ ] `.env` com `VITE_SUPABASE_URL=http://127.0.0.1:54321` e anon key do `supabase start`
- [ ] `supabase/functions/.env` com `OPENAI_API_KEY=sk-...` (obrigatório para IA) e, se quiser email, `RESEND_API_KEY=re_...`
- [ ] `npx supabase db push` (migrations aplicadas)

### Criar `supabase/functions/.env` para dev local

```bash
# Na pasta do projeto, crie:
echo OPENAI_API_KEY=sk-sua-chave-aqui > supabase/functions/.env
# Opcional para emails:
echo RESEND_API_KEY=re_sua-chave >> supabase/functions/.env
```

O arquivo `.env` em `supabase/functions/` é lido automaticamente pelo `supabase functions serve`.
