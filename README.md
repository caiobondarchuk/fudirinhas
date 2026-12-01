# Fudirinhas - Criador de Figurinhas com Áudio para WhatsApp

Projeto Prático: **Desenvolvimento Full Stack Assistido por IA**

Aplicação web completa para criar e gerenciar **Fudirinhas** (figurinhas com áudio), inspirada na nova funcionalidade do WhatsApp que permite anexar som a stickers animados.

## Tema Escolhido
**Fudirinhas** — Criador de Figurinhas com Áudio para WhatsApp.

## Stack Utilizada (conforme requisitos)

| Camada       | Tecnologia                  |
|--------------|-----------------------------|
| Frontend     | React (Vite)                |
| Backend      | Node.js + Express           |
| Banco        | MongoDB (MongoDB Atlas)     |
| Versionamento| GitHub                      |
| Deploy FE    | Vercel                      |
| Deploy BE    | Railway                     |

## Funcionalidades Implementadas

1. **Autenticação de Usuários**
   - Tela de Login (e-mail + senha)
   - Validação no backend com JWT
   - Redirecionamento para área interna apenas se válido
   - Tela de Cadastro (opcional, implementada)

2. **Cadastro de Figurinhas (Produtos)**
   - Formulário acessível apenas após login
   - Campos: Nome, Descrição, Preço, Categoria
   - Upload de imagem/vídeo + áudio (ou URLs)
   - Armazenamento de arquivos no servidor

3. **Listagem de Figurinhas**
   - Cards com preview da imagem
   - Clique na imagem para ouvir o áudio (simula o comportamento do WhatsApp)
   - Atualização dinâmica após novo cadastro
   - Exclusão pelo dono

## Como rodar localmente

### Backend
```bash
cd backend
cp .env.example .env
# Edite o .env com sua MONGO_URI e JWT_SECRET
npm install
npm run dev
```

### Frontend
```bash
cd frontend
# Crie .env com:
# VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

## Deploy (resumo do guia do documento)

### MongoDB Atlas
- Crie cluster gratuito
- Network Access → Allow from Anywhere (0.0.0.0/0)
- Database Access → crie usuário
- Pegue a connection string

### Backend (Railway)
- Conecte o repositório GitHub
- Adicione Environment Variables: MONGO_URI, JWT_SECRET, FRONTEND_URL, PORT
- Generate Domain

### Frontend (Vercel)
- Importe o repositório
- Root Directory: frontend
- Environment Variable: VITE_API_URL = URL da Railway + /api
- Deploy

## Exemplos de Prompts utilizados com IA

1. **"Crie a estrutura de uma API Express com autenticação JWT, modelo de usuário e modelo de Sticker com campos name, description, price, category, imageUrl e audioUrl, usando Mongoose."**
   - A IA gerou os models, rotas de auth e a estrutura inicial do server. Ajudou a definir o schema e o middleware de autenticação rapidamente.

2. **"Como configurar o multer para receber upload de imagem e áudio em campos diferentes e salvar com nomes únicos usando uuid?"**
   - Resolveu o problema de multipart/form-data e organização das pastas de upload.

3. **"Faça um componente React de card de figurinha que toque o áudio ao clicar na imagem, com badge visual de som tocando, estilo dark tema WhatsApp."**
   - Gerou o StickerCard com useRef para o <audio>, estado de playing e animações CSS.

## Integrantes
(Preencher com os nomes do grupo)

## Links de Entrega
- Repositório GitHub: (após push)
- Aplicação em produção (Vercel): (após deploy)

---
Desenvolvido como projeto prático de Full Stack assistido por IA.
