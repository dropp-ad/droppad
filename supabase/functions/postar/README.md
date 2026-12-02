# Ativar a aba Postar

A função `postar` autentica a conta administradora da Dropp.ad no Supabase.
Ela envia o link e as notas editoriais à API do Gemini para consultar o conteúdo de URLs
públicas e grava em `campaigns.json` somente após aprovação no painel.

No projeto Supabase da Dropp.ad, configure os segredos da função:

- `GEMINI_API_KEY`, criada no [Google AI Studio](https://aistudio.google.com/api-keys)
  em um projeto sem faturamento ativo para usar apenas a franquia gratuita.
  A função usa `gemini-3.1-flash-lite`. `DROPP_GEMINI_MODEL` permite escolher
  outro modelo compatível com URL Context. O rascunho manual dispensa essa chave.
- `DROPP_GITHUB_TOKEN` com acesso de escrita a Contents somente no repositório
  `dropp-ad/droppad`. O token deve permitir o push em `main`.

Com a CLI autenticada no projeto, execute a partir da raiz do repositório:

```sh
supabase functions deploy postar --project-ref lwbqnvmagcplfheabcqp
```

A função verifica o token do usuário com Supabase Auth. O GitHub Pages roda
no push em `main`. Links de mídia devem ser públicos e reproduzíveis na
prévia. Quando uma plataforma só disponibilizar a peça após login, use outra
fonte pública ou um link direto para mídia hospedada.
