# 🎵 Aura Music

[![CI](https://github.com/vitorkeller/auramusic/actions/workflows/ci.yml/badge.svg)](https://github.com/vitorkeller/auramusic/actions/workflows/ci.yml)

Player de música web inspirado no Spotify, com API própria em FastAPI e interface em Next.js. Nasceu como trabalho da faculdade de Engenharia de Software e foi refatorado para ter arquitetura em camadas, migrações de banco, Docker e integração contínua.

<img alt="Tela inicial do Aura Music" src="https://imgur.com/oGHDbKi.png" />

Protótipos no Figma: [Web](https://www.figma.com/proto/0dhsr7aXEIwemElDrDjzRn/Aura-Music?node-id=7-7&t=Awq4McOkmmOavw87-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=7%3A7&show-proto-sidebar=1) · [Mobile](https://www.figma.com/proto/0dhsr7aXEIwemElDrDjzRn/Aura-Music?node-id=34153-340&p=f&t=502gF1sHhZuRN09t-0&scaling=scale-down&content-scaling=fixed&page-id=34153%3A337&starting-point-node-id=34153%3A340)

## Funcionalidades

- Cadastro e login com usuário e senha
- Player com fila, aleatório, repetição, progresso e volume
- Busca por música, artista ou álbum
- Favoritos
- Playlists: criar, excluir, adicionar e remover músicas
- Cadastro e remoção de músicas por administradores, com limpeza dos arquivos no Cloudinary
- Perfil com bio e foto (o nome exibido é o nome de usuário)

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix), Lucide |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2, Pydantic, PyJWT, bcrypt |
| Banco de dados | PostgreSQL 16, Alembic |
| Infraestrutura | Docker, Docker Compose, GitHub Actions |
| Testes | Pytest |

## Arquitetura

### Produção

| Parte | Serviço |
| --- | --- |
| Web (Next.js) | Vercel |
| API (FastAPI) | Render |
| Banco (PostgreSQL) | Neon |
| Áudio, capas e fotos | Cloudinary |

```mermaid
flowchart LR
    B[Navegador] -->|páginas e /api| W[Vercel: Next.js]
    W -->|rewrite /api| A[Render: FastAPI]
    A --> D[(Neon: PostgreSQL)]
    A -->|assina o upload e envia fotos| C[Cloudinary]
    B -->|upload assinado de áudio e capa| C
```

### Backend em camadas

Cada requisição segue **rota → serviço → repositório → banco**. Serviços externos ficam isolados em `integrations/`.

```text
auramusic/
├── .github/workflows/      # CI
├── backend/
│   ├── app/
│   │   ├── api/            # Rotas e dependências
│   │   ├── core/           # Configuração, banco, segurança, CSRF
│   │   ├── models/         # Entidades do SQLAlchemy
│   │   ├── schemas/        # Contratos de entrada e saída
│   │   ├── repositories/   # Acesso a dados
│   │   ├── services/       # Regras de negócio
│   │   ├── integrations/   # Cloudinary
│   │   ├── cli.py          # Comandos de administração
│   │   └── main.py
│   ├── alembic/            # Migrações
│   └── tests/
├── frontend/src/
│   ├── app/                # Páginas e layouts
│   ├── components/         # Interface (ui/ = base shadcn)
│   ├── contexts/           # Player e favoritos
│   ├── hooks/
│   ├── services/           # Cliente da API, upload e sessão
│   ├── lib/  types/  utils/
└── docker-compose.yml
```

## Decisões técnicas

| Decisão | Motivo e efeito |
| --- | --- |
| Sessão em cookie `httpOnly`, `SameSite=Lax` e `Secure` | O JavaScript da página não lê o token. A API confere o cabeçalho `Origin` em requisições que alteram dados (CSRF). |
| Rewrite `/api` no Next.js | O navegador fala com um único endereço, e o cookie não depende de terceiros. |
| Upload direto e assinado | Áudio e capa vão do navegador ao Cloudinary; a API só assina, e o segredo não sai do servidor. Não há cadastro por URL na interface. |
| ADMIN promovido por linha de comando | Nenhuma rota concede o papel; só quem tem acesso ao banco. |
| URL como fonte da verdade em `/tracks` | O termo buscado fica em `?q=`, então recarregar, compartilhar e Voltar/Avançar funcionam. |
| Player sincronizado com a playlist | Remover a faixa que está tocando para o player, só depois de a API confirmar. |
| Layout responsivo | Conferido em 320, 375, 768 e 1440 px. |
| Acessibilidade | Navegação por teclado, foco visível, modais com foco preso (Radix) e rótulos ARIA. |

## Rodando com Docker

Requisito: Docker com Compose.

```bash
git clone https://github.com/vitorkeller/auramusic.git
cd auramusic
cp .env.example .env
# preencha SECRET_KEY (gere com: openssl rand -hex 32)
docker compose up --build -d
```

- Aplicação: http://localhost:3000
- Documentação da API (Swagger): http://localhost:8000/docs

O serviço `migrate` aplica as migrações antes de a API subir, incluindo a `0002` (cadastro de músicas).

> A migração `0002` une artistas e álbuns repetidos que só diferem em maiúsculas. Essa união não é desfeita no downgrade: faça backup se já houver dados.

### Tornar um usuário ADMIN

Crie a conta pela tela de cadastro e depois rode:

```bash
docker compose exec api python -m app.cli promote <usuario>
```

Saia e entre de novo para o menu "Cadastrar música" aparecer. O cadastro exige `CLOUDINARY_URL`.

`docker compose down` para os serviços. Com `-v`, **apaga os dados**.

## Rodando sem Docker

Requisitos: Python 3.12, Node.js 20.9 ou superior e PostgreSQL 16 (ou só o banco do Docker: `docker compose up -d db`).

```bash
# banco (pule se usar o do Docker)
sudo -u postgres psql -c "CREATE USER aura WITH PASSWORD 'aura';" -c "CREATE DATABASE auramusic OWNER aura;"

# API
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env        # preencha SECRET_KEY
alembic upgrade head
python -m app.cli promote <usuario>   # depois de criar a conta
uvicorn app.main:app --reload

# interface (outro terminal, na raiz do projeto)
cd frontend
npm ci
npm run dev
```

## Testes e qualidade

```bash
cd backend && pytest                                  # com o ambiente virtual ativo
cd frontend && npm run lint && npm run build
```

Os testes usam SQLite em memória. O CI roda essas verificações e, depois, sobe o projeto com Docker e PostgreSQL e confere com `alembic check` se as migrações correspondem aos modelos.

## Variáveis de ambiente

**Nunca faça commit de um `.env`.** Versione apenas os arquivos `.env.example`, sem valores secretos.

| Variável | Onde | Descrição |
| --- | --- | --- |
| `SECRET_KEY` | API | Obrigatória. Assina os tokens (mínimo de 32 caracteres). |
| `DATABASE_URL` | API | Conexão com o PostgreSQL (o Compose a monta sozinho). |
| `ALLOWED_ORIGINS` | API | Endereços do frontend, separados por vírgula, sem `/` no final. |
| `COOKIE_SECURE` | API | Padrão `true`. Use `false` só em desenvolvimento sem HTTPS. |
| `CLOUDINARY_URL` | API | `cloudinary://api_key:api_secret@cloud_name`. Necessária para cadastrar músicas e enviar foto. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | API | Opcional, padrão 120. |
| `API_URL` | Web | Endereço da API usado pelo rewrite. Lido **no build**. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Compose | Banco local. |

## Publicação

Use uma `SECRET_KEY` nova, diferente da local.

1. **Neon:** crie o banco e copie as duas strings de conexão, a direta e a *pooled* (com `-pooler` no host).
2. **Migrações:** rode da sua máquina, com a string **direta**:

   ```bash
   cd backend && source .venv/bin/activate
   read -rsp "URL direta do Neon: " DATABASE_URL && export DATABASE_URL
   alembic upgrade head
   ```

3. **Cloudinary:** copie a `CLOUDINARY_URL` no painel.
4. **Render:** crie um Web Service com *Root Directory* `backend` e runtime Docker. Defina `DATABASE_URL` (string *pooled*), `SECRET_KEY`, `ALLOWED_ORIGINS` e `CLOUDINARY_URL`. Não defina `COOKIE_SECURE`. *Health check path*: `/openapi.json`.
5. **Vercel:** importe o repositório com *Root Directory* `frontend` e defina `API_URL=https://<api>.onrender.com`.
6. **Render:** ajuste `ALLOWED_ORIGINS=https://<app>.vercel.app`.
7. **ADMIN:** crie a conta no site e, no terminal do passo 2:

   ```bash
   python -m app.cli promote <usuario>
   unset DATABASE_URL
   ```

Observações:

- No plano gratuito do Render, a API dorme após 15 minutos sem tráfego, e a primeira requisição leva cerca de um minuto. Ele também não oferece shell, por isso os comandos rodam da sua máquina.
- Deploys de preview da Vercel têm outro endereço: login e outras alterações são recusados se ele não estiver em `ALLOWED_ORIGINS`.
- Depois de mudar `API_URL`, faça um novo deploy.

## API

Exceto cadastro, login e logout, as rotas exigem o cookie de sessão. As marcadas com ADMIN exigem esse papel.

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/auth/register`, `/login`, `/logout` | Cria conta, entra e sai |
| GET | `/api/auth/me` | Usuário atual |
| GET | `/api/tracks` | Lista e busca (`q`, `limit`, `offset`, `sort`) |
| POST | `/api/tracks` | Cadastra música (ADMIN) |
| DELETE | `/api/tracks/{track_id}` | Remove música e arquivos (ADMIN) |
| POST | `/api/uploads/signature` | Assina um upload (ADMIN) |
| GET | `/api/favorites` | Lista os favoritos |
| POST, DELETE | `/api/favorites/{track_id}` | Adiciona ou remove |
| GET, POST | `/api/playlists` | Lista ou cria |
| GET, DELETE | `/api/playlists/{playlist_id}` | Detalha ou exclui |
| POST, DELETE | `/api/playlists/{playlist_id}/tracks/{track_id}` | Adiciona ou remove música |
| GET, PUT | `/api/profile` | Consulta ou atualiza o perfil |
| POST | `/api/profile/photo` | Envia a foto (até 10 MB) |

## Autoria

- Protótipo e front-end: [Lucas Moraes](https://github.com/hub-Moraes)
- Banco de dados e back-end: [Vitor Keller](https://github.com/vitorkeller)
