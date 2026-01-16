# Guest Journey Dashboard

An AI-powered guest experience management dashboard for hospitality. Track guest interactions, visualize their journey timeline, and leverage AI insights to improve service delivery.

## Features

- **Guest Management** - Track guest profiles, bookings, and satisfaction scores
- **Journey Timeline** - Visual timeline of all guest touchpoints (booking, check-in, requests, complaints, etc.)
- **AI Conversation Assistant** - Generate context-aware response suggestions using Claude and OpenAI
- **Smart Alerts** - AI-driven priority alerts for situations requiring attention
- **Recommendations** - Predictive insights for upsell opportunities and service recovery
- **Multi-channel Support** - Track interactions across WhatsApp, email, phone, in-person, and more

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **AI**: OpenAI GPT-4o + Anthropic Claude
- **Styling**: Tailwind CSS v4

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Neon recommended)
- OpenAI and/or Anthropic API keys (optional, for AI features)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file:

```env
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
OPENAI_API_KEY="your-openai-api-key"       # Optional
ANTHROPIC_API_KEY="your-anthropic-api-key" # Optional
NODE_ENV="development"
```

### Database Setup

```bash
npx prisma generate
npx prisma db push
npm run db:seed  # Optional: seed with sample data
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── api/          # API routes (guests, timeline, insights, AI)
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ai/           # AI-powered components (alerts, recommendations, assistant)
│   ├── dashboard/    # Dashboard views and panels
│   ├── layout/       # Layout components
│   └── ui/           # Reusable UI components
├── lib/
│   ├── ai/           # OpenAI and Claude integrations
│   ├── db.ts         # Prisma client
│   └── utils.ts
├── types/            # TypeScript definitions
└── prisma/
    └── schema.prisma # Database schema
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed database with sample data |
| `npm run db:reset` | Reset and reseed database |

