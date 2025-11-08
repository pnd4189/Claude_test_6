# AI Quiz Generator

A powerful web application that generates quiz questions from text using AI. Supports multiple AI providers, question types, and bilingual interface (English/Vietnamese).

## Features

### Core Features
- ✅ **Text/PDF Input**: Upload documents or paste text (max 10,000 characters)
- ✅ **Multiple AI Providers**: OpenRouter (free models + Qwen/Deepseek/Kimi/GLM), Gemini, Mistral, Groq
- ✅ **Auto-Load Models**: Daily refresh from provider APIs with intelligent filtering
- ✅ **Exam Search**: Find similar exam questions online using Tavily API
- ✅ **Question Types**: Multiple choice, True/False, Short answer
- ✅ **PDF Export**: Separate exports for questions-only and answers
- ✅ **Dark/Light Mode**: Theme persistence across sessions
- ✅ **Bilingual**: Vietnamese/English interface toggle
- ✅ **Authentication**: Google OAuth with NextAuth.js
- ✅ **Rate Limiting**: 20/day (anonymous), 100/day (authenticated)

### User Stories

#### US1 (P1) - Basic Question Generation ✅
Users can input text, select AI model, generate questions, and view results.

**Acceptance Criteria:**
- Text input supports up to 10,000 characters
- PDF upload supported (max 5MB)
- User can select provider and model
- Questions generate within 30 seconds
- Results display in clean, readable format

#### US2 (P2) - AI Model Management ✅
System auto-loads models from providers with daily refresh.

**Acceptance Criteria:**
- Models refresh daily (24h cache)
- OpenRouter filters: :free suffix OR qwen/deepseek/kimi/glm
- Other providers: all available models
- User can switch between providers seamlessly

#### US3 (P2) - PDF Export ✅
Export separate PDFs for questions and answers.

**Acceptance Criteria:**
- Questions PDF contains no answers
- Answers PDF highlights correct answers
- Both PDFs are well-formatted and readable
- File size under 2MB

#### US4 (P3) - Exam Search Enhancement ✅
Find similar exam content online to improve context.

**Acceptance Criteria:**
- Returns up to 5 relevant results
- User can add search results to context
- Search completes within 5 seconds

#### US5 (P3) - Quiz Taking & Grading ✅
Interactive quiz interface with automatic grading.

**Acceptance Criteria:**
- User can answer all questions
- Submit button grades all answers
- Correct/incorrect indicators shown
- Score displayed prominently

#### US6 (P3) - Theme & Language ✅
Toggle dark/light mode and Vietnamese/English language.

**Acceptance Criteria:**
- Theme persists across sessions
- Language switch updates all UI text
- No layout shifts on toggle

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **Authentication**: NextAuth.js (Google OAuth)
- **Database**: Upstash Redis (session + rate limiting)
- **AI Providers**: OpenRouter, Gemini, Mistral, Groq
- **Search**: Tavily API
- **PDF**: jsPDF (export), pdf-parse (upload)
- **Deployment**: Vercel (free tier)

## Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth endpoints
│   │   ├── models/                # Model listing API
│   │   ├── generate/              # Question generation
│   │   ├── search/                # Tavily search
│   │   └── upload/                # PDF upload
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Main app page
│   └── globals.css                # Global styles
├── components/
│   ├── ui/                        # shadcn/ui components
│   └── providers/                 # Context providers
├── lib/
│   ├── ai-providers.ts            # AI provider integrations
│   ├── question-generator.ts     # Question generation logic
│   ├── tavily-search.ts          # Search integration
│   ├── pdf-export.ts             # PDF export utilities
│   ├── pdf-parser.ts             # PDF upload parser
│   ├── redis.ts                  # Redis & rate limiting
│   ├── auth.ts                   # NextAuth config
│   ├── translations.ts           # i18n translations
│   └── utils.ts                  # Utility functions
├── types/
│   └── index.ts                  # TypeScript types
└── package.json
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- API Keys (see Environment Variables below)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd quiz-generator-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env` and fill in your API keys:

   ```bash
   cp .env.example .env
   ```

   Required environment variables:

   ```env
   # AI Provider API Keys
   OPENROUTER_API_KEY=sk-or-v1-...
   GEMINI_API_KEY=AIza...
   MISTRAL_API_KEY=...
   GROQ_API_KEY=gsk_...

   # Search API
   TAVILY_API_KEY=tvly-...

   # Authentication (Google OAuth)
   GOOGLE_CLIENT_ID=...apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-...
   AUTH_SECRET=<generate-with-openssl-rand-base64-32>
   NEXTAUTH_URL=http://localhost:3000

   # Upstash Redis
   UPSTASH_REDIS_REST_URL=https://...upstash.io
   UPSTASH_REDIS_REST_TOKEN=...
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

### Getting API Keys

#### OpenRouter
1. Sign up at [openrouter.ai](https://openrouter.ai)
2. Create API key in dashboard
3. Free models auto-filtered by the app

#### Google Gemini
1. Visit [ai.google.dev](https://ai.google.dev)
2. Get API key from Google AI Studio
3. Free tier: 60 requests/minute

#### Mistral AI
1. Sign up at [console.mistral.ai](https://console.mistral.ai)
2. Generate API key
3. Free tier available

#### Groq
1. Sign up at [console.groq.com](https://console.groq.com)
2. Create API key
3. Free tier: generous limits

#### Tavily Search
1. Register at [tavily.com](https://tavily.com)
2. Get API key
3. Free tier: 1,000 searches/month

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect: `http://localhost:3000/api/auth/callback/google`
6. For production: add your Vercel domain

#### Upstash Redis
1. Sign up at [upstash.com](https://upstash.com)
2. Create Redis database
3. Copy REST URL and token
4. Free tier: 10,000 commands/day

## Deployment (Vercel)

### Step 1: Prepare Repository

Ensure all code is committed to Git:

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### Step 2: Deploy to Vercel

1. Visit [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your Git repository
4. Configure environment variables (copy from `.env`)
5. Click "Deploy"

### Step 3: Update OAuth Redirect

1. Go to Google Cloud Console
2. Add authorized redirect: `https://your-app.vercel.app/api/auth/callback/google`
3. Update `NEXTAUTH_URL` in Vercel environment variables

### Step 4: Verify Deployment

- Test question generation
- Verify authentication works
- Check rate limiting
- Test PDF export

## Usage Guide

### Basic Workflow

1. **Input Text**
   - Paste text directly (up to 10,000 characters)
   - Or upload PDF file (max 5MB)

2. **Optional: Search Enhancement**
   - Toggle "Search Similar Exams Online"
   - Click Search to find related content
   - Add relevant results to context

3. **Configure Generation**
   - Select AI provider and model
   - Choose question types (Multiple choice, True/False, Short answer)
   - Set number of questions (1-20)

4. **Generate Questions**
   - Click "Generate Questions"
   - Wait for AI to process (typically 5-10 seconds)
   - View generated questions in "Questions" tab

5. **Export PDFs**
   - Click "Export Questions Only" for student version
   - Click "Export with Answers" for answer key

6. **Take Quiz** (Optional)
   - Switch to "Quiz" tab
   - Answer all questions
   - Click "Submit Quiz" to see results

### Rate Limits

- **Anonymous users**: 20 generations per day
- **Authenticated users**: 100 generations per day
- Sign in with Google to increase limit

## Development

### NPM Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Code Style

- TypeScript strict mode enabled
- ESLint configured for Next.js
- Prettier recommended for formatting

### Adding New AI Provider

1. Add API integration to `lib/ai-providers.ts`
2. Implement model fetching function
3. Add to `getAllAIModels()` function
4. Add generation logic to `lib/question-generator.ts`
5. Test thoroughly

## Troubleshooting

### Common Issues

**"Failed to fetch models"**
- Check API keys in `.env`
- Verify network connectivity
- Check API provider status

**"Rate limit exceeded"**
- Sign in with Google for higher limits
- Wait for daily reset
- Check Upstash Redis dashboard

**"Failed to parse PDF"**
- Ensure PDF is text-based (not scanned image)
- Check file size (max 5MB)
- Try re-exporting PDF with text layer

**Build errors**
- Delete `node_modules` and `.next` folders
- Run `npm install` again
- Clear npm cache: `npm cache clean --force`

## Performance

### Metrics

- **Time to Interactive**: < 3 seconds
- **Question Generation**: 5-10 seconds for 10 questions
- **PDF Export**: < 2 seconds
- **Search**: 2-5 seconds

### Optimization

- Redis caching (24h TTL for models)
- Lazy loading for heavy components
- Optimized bundle size
- Edge-ready deployment

## Security

- Environment variables never exposed to client
- Rate limiting prevents abuse
- OAuth 2.0 authentication
- Input validation on all API routes
- XSS protection via React
- CSRF protection via NextAuth

## Cost Estimate

**Free Tier (< 10k users/month)**
- Vercel: Free
- Upstash Redis: Free (10k commands/day)
- AI APIs: Mostly free tiers
- Tavily: Free (1k searches/month)
- Total: $0/month ✅

**Scaling (10k-100k users/month)**
- Vercel Pro: $20/month
- Upstash Pro: $10/month
- AI API costs: $50-200/month
- Total: $80-230/month

## Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues or questions:
- Open GitHub issue
- Check documentation
- Review troubleshooting section

## Acknowledgments

- Next.js team for amazing framework
- shadcn for beautiful UI components
- Vercel for hosting platform
- All AI provider teams

---

Built with ❤️ using Next.js and TypeScript
