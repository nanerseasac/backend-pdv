# Moto Peças PDV - Backend API

API backend para o sistema Moto Peças PDV, desenvolvida com Node.js, Express, TypeScript e MongoDB.

## Requisitos

- Node.js 14+
- MongoDB Atlas (ou MongoDB local)

## Instalação

1. Clone o repositório
2. Instale as dependências:

\`\`\`bash
npm install
\`\`\`

3. Configure as variáveis de ambiente:

Copie o arquivo `.env.example` para `.env` e ajuste as configurações conforme necessário:

\`\`\`bash
cp .env.example .env
\`\`\`

Edite o arquivo `.env` com suas configurações:

\`\`\`
# Porta do servidor
PORT=3000

# Configuração do MongoDB Atlas
MONGODB_URI="mongodb+srv://seu_usuario:sua_senha@seu_cluster.mongodb.net/motopecas?retryWrites=true&w=majority"

# Chave secreta para JWT
JWT_SECRET="sua_chave_secreta_jwt"

# Tempo de expiração do token JWT
JWT_EXPIRES_IN="7d"

# Diretório para upload de arquivos
UPLOAD_DIR="uploads"
\`\`\`

4. Compile o código TypeScript:

\`\`\`bash
npm run build
\`\`\`

5. Popule o banco de dados com dados de demonstração (opcional):

\`\`\`bash
npm run seed
\`\`\`

6. Inicie o servidor:

\`\`\`bash
npm run dev
\`\`\`

## Rotas da API

### Autenticação

- **POST /api/auth/register** - Registrar um novo usuário
- **POST /api/auth/login** - Login de usuário
- **GET /api/auth/logout** - Logout de usuário
- **GET /api/auth/me** - Obter perfil do usuário
- **PUT /api/auth/store-info** - Atualizar informações da loja
- **POST /api/auth/upload-logo** - Upload de logo
- **PUT /api/auth/profile** - Atualizar perfil do usuário
- **PUT /api/auth/change-password** - Alterar senha
- **POST /api/auth/upgrade-plan** - Upgrade de plano
- **POST /api/auth/register-device** - Registrar dispositivo

### Seed de Dados

- **GET /api/seed** - Popular banco de dados com dados de demonstração
- **GET /api/seed/status** - Verificar status do banco de dados

## Desenvolvimento

### Scripts

- `npm run build` - Compilar o código TypeScript
- `npm run dev` - Iniciar servidor em modo de desenvolvimento com hot-reload
- `npm start` - Iniciar servidor em modo de produção
- `npm run seed` - Popular banco de dados com dados de demonstração

## Usuários de Demonstração

Após executar o seed de dados, os seguintes usuários estarão disponíveis:

1. **Admin Demo**:
   - Email: admin@motopecas.com
   - Senha: admin123

2. **João Silva** (plano pago):
   - Email: joao@motopecas.com
   - Senha: joao123

3. **Maria Oliveira**:
   - Email: maria@motopecas.com
   - Senha: maria123

## MongoDB Atlas

Para usar o MongoDB Atlas:

1. Crie uma conta em [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crie um novo cluster (o plano gratuito é suficiente para desenvolvimento)
3. Configure um usuário de banco de dados com permissões de leitura/escrita
4. Configure o Network Access para permitir conexões do seu IP
5. Obtenha a string de conexão e substitua no arquivo `.env`
