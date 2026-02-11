# Node.js Backend API with PostgreSQL

A Node.js application with Express.js and Sequelize ORM following a clean architecture pattern with routes, controllers, and services.

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)

## Setup

### 1. Create PostgreSQL Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE backend_db;

# Exit PostgreSQL
\q
```

### 2. Configure Environment Variables

Update the `.env` file with your PostgreSQL credentials:

```env
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=backend_db
DB_USER=postgres
DB_PASSWORD=your_password
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Application

The server will automatically:
- Connect to the database
- Create tables
- Seed initial data (5 users, 7 products)

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## Database Management

### Using Sequelize CLI

The project now uses Sequelize CLI for proper database migrations and seeding.

#### Migrations
```bash
# Run all pending migrations
npm run db:migrate

# Undo last migration
npm run db:migrate:undo

# Undo all migrations
npm run db:migrate:undo:all

# Create new migration
npx sequelize-cli migration:generate --name migration-name
```

#### Seeders
```bash
# Run all seeders
npm run db:seed

# Undo all seeders
npm run db:seed:undo

# Create new seeder
npx sequelize-cli seed:generate --name seeder-name
```

#### Database Reset
```bash
# Reset database (drop all tables, recreate, and reseed)
npm run db:reset
```

### Manual Database Setup

If you prefer manual database management:

1. **Create PostgreSQL Database:**
   ```sql
   CREATE DATABASE realtime_rag;
   ```

2. **Update Environment Variables:**
   Update `.env` with your PostgreSQL credentials.

3. **Run Migrations and Seeders:**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

## AI Service Configuration

The application supports multiple AI providers that can be configured via environment variables.

### Supported Providers

1. **OpenAI** - Cloud-based GPT models
2. **Together AI** - Various open-source models
3. **Ollama** - Local AI models (requires Ollama installation)

### Configuration

Set the `AI_PROVIDER` environment variable to choose your preferred AI service:

```env
# Choose AI provider: openai, together, or ollama
AI_PROVIDER=openai

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Together AI Configuration
TOGETHER_API_KEY=your_together_api_key_here

# Ollama Configuration (local)
OLLAMA_BASE_URL=http://localhost:11434
```

#### RAG Query Processing
```bash
POST http://localhost:3000/api/ai/rag
Content-Type: application/json

{
  "query": "I want to see all products of Alice Williams"
}
```

**Example RAG Queries:**
- "Show me all products of Alice Williams"
- "What products does John Doe have?"
- "List all users and their products"
- "Who owns the laptop?"
- "Find products named headphones"
- "Show me all products"

### Ollama Setup (Local AI)

1. **Install Ollama**: Visit [ollama.ai](https://ollama.ai) and download
2. **Pull a model**: `ollama pull llama2`
3. **Start Ollama**: `ollama serve`
4. **Set AI_PROVIDER=ollama** in your `.env` file

The Ollama service will connect to `http://localhost:11434` by default.