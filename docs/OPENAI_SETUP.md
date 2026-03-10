# Como configurar a OpenAI no GigiCare

O GigiCare usa a API da OpenAI para:
- **Relatório de visita com IA** – gera automaticamente o texto do relatório a partir dos eventos da visita (Gold/Black)
- **Pet Story** – cria o resumo criativo (legenda estilo story) para compartilhar com o tutor

## Passo 1: Criar conta na OpenAI

1. Acesse [platform.openai.com](https://platform.openai.com)
2. Clique em **Sign up** (ou **Log in** se já tiver conta)
3. Complete o cadastro com e-mail e verificação

## Passo 2: Adicionar créditos (billing)

1. No painel da OpenAI, vá em **Settings** → **Billing**
2. Adicione um método de pagamento (cartão de crédito)
3. Adicione créditos iniciais (ex: US$ 5–10 para testes)
4. O modelo `gpt-4o-mini` é econômico (~US$ 0,15 / 1M tokens de entrada)

## Passo 3: Gerar a chave da API

1. Acesse [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Clique em **Create new secret key**
3. Dê um nome (ex: "GigiCare produção")
4. **Copie a chave** – ela começa com `sk-` e **só é exibida uma vez**
5. Guarde em local seguro (nunca commite no Git)

## Passo 4: Configurar no Supabase

A chave da OpenAI deve ser armazenada como **Secret** nas Edge Functions do Supabase.

### Opção A: Pelo dashboard do Supabase

1. Acesse [supabase.com/dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto (GigiCare)
3. Vá em **Project Settings** (ícone de engrenagem) → **Edge Functions**
4. Na seção **Secrets**, clique em **Add new secret**
5. Nome: `OPENAI_API_KEY`
6. Valor: cole sua chave `sk-...`
7. Salve

### Opção B: Pelo terminal (Supabase CLI)

```bash
# Certifique-se de estar logado
npx supabase login

# Vincule ao projeto (se ainda não fez)
npx supabase link --project-ref SEU_PROJECT_REF

# Defina o secret
npx supabase secrets set OPENAI_API_KEY=sk-sua-chave-aqui
```

Substitua `sk-sua-chave-aqui` pela chave real.

## Passo 5: Fazer deploy das Edge Functions

As funções que usam a OpenAI precisam estar publicadas:

```bash
# Deploy das funções
npx supabase functions deploy generate-visit-report
npx supabase functions deploy generate-pet-story
```

## Passo 6: Testar

1. No app, finalize uma visita (check-out)
2. O formulário de relatório deve aparecer com o texto gerado automaticamente pela IA
3. Se aparecer "Aguardando localização..." ou erro, verifique:
   - Se o secret `OPENAI_API_KEY` está configurado
   - Se as Edge Functions foram deployadas
   - Logs: no Supabase Dashboard → **Edge Functions** → selecione a função → **Logs**

## Solução de problemas

| Problema | Possível causa | Solução |
|----------|----------------|---------|
| "OPENAI_API_KEY não configurada" | Secret não definido | Configure o secret no Supabase |
| "Erro ao gerar relatório" | Chave inválida ou sem créditos | Verifique billing e chave na OpenAI |
| 401/403 da OpenAI | Chave expirada ou incorreta | Gere nova chave em platform.openai.com/api-keys |
| Funciona no dev, falha em produção | Secret diferente por ambiente | Configure o secret no projeto de produção |

## Custos (referência)

- **gpt-4o-mini**: ~US$ 0,15 / 1M tokens entrada, ~US$ 0,60 / 1M tokens saída
- Um relatório típico usa ~500–1000 tokens → custo por relatório < US$ 0,01
- Pet Story usa ~300 tokens → custo < US$ 0,005 por história

## Segurança

- ✅ A chave **nunca** vai para o frontend
- ✅ Só as Edge Functions (servidor) usam a chave
- ✅ Secrets do Supabase são criptografados
- ❌ Não coloque a chave em `.env` do projeto (isso iria para o build do cliente)
