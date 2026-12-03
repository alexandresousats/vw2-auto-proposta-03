# Deploy na Hostinger (hospedagem compartilhada, sem SSH)

O site e o CMS ficam no mesmo domínio:

| Endereço | O que é |
|---|---|
| `https://seudominio.com.br` | Site React |
| `https://seudominio.com.br/cms/admin` | Painel do CMS |
| `https://seudominio.com.br/cms/api/...` | API que o site lê |

No servidor, a estrutura fica assim:

```
domains/seudominio.com.br/
├── public_html/          ← pasta pública (a Hostinger serve esta)
│   ├── index.html        site React
│   ├── assets/
│   ├── .htaccess         rotas do React; /cms vai para o Laravel
│   └── cms/              pasta pública do Laravel (index.php, build/, storage/ com os uploads)
└── cms-app/              resto do Laravel: código, vendor/, .env (fora do alcance da web)
```

## Antes de começar

- **PHP 8.4 ou mais novo.** As dependências exigem PHP 8.4.1+. No hPanel: **Avançado → Configuração do PHP → Versão do PHP**, escolha 8.4 (ou mais nova) e salve.
- **SSL ativo.** No hPanel: **Segurança → SSL**, instale o certificado gratuito e ative **Forçar HTTPS**. O login do painel só funciona em HTTPS.

## Primeiro deploy

### 1. Gerar o pacote (no seu computador)

Na raiz do projeto:

```bash
npm run package:hostinger -- https://seudominio.com.br
```

O script compila o site e o tema do admin, instala as dependências do Laravel sem as de desenvolvimento, gera um `.env` de produção (com `APP_KEY`, token de deploy e senha das propostas) e cria **`deploy/vw2-hostinger.zip`**.

Ele mostra no final o **link de deploy** (`…/cms/deploy/<token>`). Guarde esse link.

### 2. Criar o banco MySQL

No hPanel: **Bancos de dados → Gerenciamento**. Crie um banco e um usuário e anote o **nome do banco**, o **usuário** e a **senha** (a Hostinger coloca um prefixo como `u123456789_` nos nomes).

### 3. Enviar os arquivos

1. No hPanel, abra o **Gerenciador de arquivos** e entre em `domains/seudominio.com.br/`.
2. Apague o conteúdo padrão de `public_html/` (o `default.php`).
3. Envie o `vw2-hostinger.zip` para `domains/seudominio.com.br/`, **ao lado** de `public_html`, e não dentro dela.
4. Clique com o botão direito no ZIP → **Extrair**, na mesma pasta. As pastas `public_html/` e `cms-app/` são preenchidas.
5. Apague o ZIP do servidor.

> Se a sua conta não tiver a pasta `domains/` (planos antigos com `public_html` direto na raiz), extraia na pasta que contém `public_html`. O resultado é o mesmo: `cms-app` ao lado de `public_html`.

### 4. Preencher o `.env`

Abra `cms-app/.env` no Gerenciador de arquivos (ative **mostrar arquivos ocultos** se não aparecer) e troque cada `PREENCHA`:

| Variável | Valor |
|---|---|
| `DB_DATABASE` | nome do banco do passo 2 |
| `DB_USERNAME` | usuário do banco |
| `DB_PASSWORD` | senha do banco |
| `ADMIN_EMAIL` | seu e-mail de login no painel |
| `ADMIN_PASSWORD` | uma senha forte para o painel |

### 5. Rodar a instalação

Abra no navegador o link de deploy que o script mostrou:

```
https://seudominio.com.br/cms/deploy/<token>
```

Ele cria as tabelas, o usuário admin e o conteúdo inicial, e limpa os caches. A página termina com **"Deploy concluído"**.

### 6. Fechar a porta

Volte em `cms-app/.env` e **apague a linha `DEPLOY_TOKEN=…`**. Sem ela, a rota de deploy deixa de existir. Apague também `ADMIN_PASSWORD` (o usuário já foi criado).

### 7. Conferir

- `https://seudominio.com.br`: o site carrega com o conteúdo do CMS.
- `https://seudominio.com.br/cms/admin`: o login funciona com o e-mail e a senha do passo 4.
- Abra um projeto no site e recarregue a página (F5): a página continua abrindo, sem erro 404.

## Atualizar depois

1. Gere o pacote de atualização (ele **não** traz `.env`, então o do servidor continua valendo):

   ```bash
   npm run package:hostinger -- https://seudominio.com.br --update
   ```

2. Envie o ZIP para `domains/seudominio.com.br/` e extraia **por cima**, substituindo os arquivos. Não apague `cms-app/.env` nem `public_html/cms/storage/` (são os uploads).
3. Se a atualização trouxe mudanças no banco (novas migrations), coloque um `DEPLOY_TOKEN` novo no `.env` (32+ caracteres; `openssl rand -hex 24` gera um), abra `/cms/deploy/<token>` e apague a linha de novo.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| Página branca ou erro 500 em `/cms` | Versão do PHP abaixo de 8.4, ou dados do banco errados no `.env`. Para ver o erro, ligue `APP_DEBUG=true` temporariamente e desligue depois. Os logs ficam em `cms-app/storage/logs/laravel.log`. |
| `/cms/deploy/...` dá 404 | Não há `DEPLOY_TOKEN` no `.env`, o token tem menos de 32 caracteres ou o link está diferente do token. |
| O login do painel volta para a tela de login | O site está sem HTTPS. Ative o SSL e o **Forçar HTTPS** (o cookie de sessão é só HTTPS). |
| O site abre sem conteúdo | O pacote foi gerado com outra URL. Gere de novo com o domínio exato (com ou sem `www`, como o site abre). |
| Recarregar uma página do site dá 404 | Falta o `public_html/.htaccess` (arquivo oculto). Confira se ele foi extraído. |
