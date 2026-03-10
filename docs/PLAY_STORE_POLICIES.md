# GigiCare – Políticas do Google Play Store

Checklist para publicação e conformidade com as políticas atuais do Play Store (2024–2025).

---

## ✅ O que já está implementado

| Requisito | Status | Onde |
|-----------|--------|------|
| **Política de Privacidade** | ✅ | Página `/privacy` pública |
| **Exclusão de conta in-app (pet sitter)** | ✅ | Admin → Configurações → Excluir conta |
| **Exclusão de conta in-app (tutor)** | ✅ | Portal tutor → Excluir conta |
| **Link web para exclusão** | ✅ | Página `/delete-account` |
| **Justificativa de permissões** | ✅ | Localização e câmera explicadas antes do uso |
| **targetSdk 34+** | ✅ | targetSdk 36 (variables.gradle) |
| **Permissões declaradas** | ✅ | INTERNET, ACCESS_FINE_LOCATION, CAMERA |
| **Uso de fotos vinculado à funcionalidade** | ✅ | Fotos apenas para pets durante visitas |

---

## 📋 Formulário Data Safety (Play Console)

Preencha no **Play Console** → **Política** → **Segurança dos dados** com:

### Dados coletados

| Tipo de dado | Coletado? | Uso | Obrigatório? |
|--------------|-----------|-----|--------------|
| **E-mail** | Sim | Conta, login, notificações | Sim (para conta) |
| **Fotos** | Sim | Fotos de pets e visitas | Sim (funcionalidade core) |
| **Localização aproximada** | Sim | Rotas de passeio durante visitas | Não (opcional) |
| **Localização precisa** | Sim | Check-in GPS, mapa ao vivo | Não (opcional) |
| **Informações do pet** | Sim | Nome, raça, saúde, rotina | Sim |
| **Mensagens** | Sim | Chat tutor ↔ pet sitter | Sim |

### Compartilhamento

- **Supabase** (hospedagem): dados armazenados com criptografia
- **OpenAI** (relatórios com IA): apenas texto de relatório, processado de forma efêmera
- **Não vendemos dados** a terceiros

### Práticas de segurança

- Dados em trânsito: HTTPS/TLS
- Dados em repouso: criptografia (Supabase)
- Controle de acesso: RLS por tenant

---

## ⚠️ O que verificar antes de publicar

1. **URL da Política de Privacidade**  
   No Play Console, informe a URL pública: `https://SEU-DOMINIO.com/privacy`

2. **URL de exclusão de conta**  
   Informe: `https://SEU-DOMINIO.com/delete-account`

3. **Declaração de permissões (Android)**  
   - Localização: "Registrar rotas de passeio durante visitas"
   - Câmera: "Tirar fotos dos pets durante as visitas"

4. **Ícone e splash**  
   - Substitua `ic_launcher` padrão se quiser identidade visual própria  
   - Splash configurado em `capacitor.config.ts`

---

## 🔗 Referências

- [Data Safety – Guia do Google](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Exclusão de conta – Política](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Declaração de uso de dados](https://developer.android.com/privacy-and-security/declare-data-use)
