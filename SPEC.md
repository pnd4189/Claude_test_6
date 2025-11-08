# AI Quiz Generator - Complete Feature Specification

## Executive Summary

**Product**: AI Quiz Generator Platform
**Version**: 1.0.0
**Target Users**: Educators, students, content creators
**Deployment**: Vercel (free tier)
**Tech Stack**: Next.js 14, TypeScript, TailwindCSS, Upstash Redis

## User Stories

### US1 (P1) - Basic Question Generation

**As a** user
**I want to** input text and generate quiz questions using AI
**So that** I can quickly create assessments from any content

#### Acceptance Criteria

1. User can input text up to 10,000 characters
2. User can upload PDF files up to 5MB
3. User can select AI provider and model from dropdown
4. User can configure question types and quantity
5. Questions generate within 30 seconds
6. Results display in clean, organized format

#### Test Scenarios

**Scenario 1: Text Input Generation**
```
GIVEN I am on the home page
WHEN I paste 500 words of text
AND I select "Gemini" provider and "gemini-1.5-flash" model
AND I select "Multiple Choice" questions
AND I set quantity to 5
AND I click "Generate Questions"
THEN I should see 5 multiple-choice questions within 10 seconds
AND each question should have 4 options
AND each should have a correct answer and explanation
```

**Scenario 2: PDF Upload Generation**
```
GIVEN I am on the home page
WHEN I upload a 2MB PDF file
THEN the text should be extracted and displayed
AND character count should update
AND I should be able to generate questions from it
```

#### Edge Cases

- **Empty text**: Show error "Please enter some text"
- **Text over 10,000 chars**: Auto-truncate with notification
- **PDF over 5MB**: Reject with error message
- **Scanned PDF**: Show error "No text content found"
- **Invalid model selection**: Disable generate button
- **No question types selected**: Show error message
- **API timeout**: Show retry option
- **Malformed AI response**: Show friendly error, log details

#### Technical Considerations

- Implement client-side validation before API call
- Use streaming where supported for faster perceived performance
- Cache model list to reduce API calls
- Implement exponential backoff for retries
- Log all generation attempts for debugging

### US2 (P2) - AI Model Management

**As a** user
**I want to** access the latest AI models automatically
**So that** I can use the most up-to-date and powerful models

#### Acceptance Criteria

1. System fetches models from all providers daily
2. OpenRouter filters: only :free suffix OR qwen/deepseek/kimi/glm models
3. Other providers: all available models shown
4. Model list caches for 24 hours
5. User can switch providers and see relevant models instantly
6. Loading states shown during model fetch

#### Test Scenarios

**Scenario 1: Model List Loading**
```
GIVEN I am on the home page
WHEN the page loads
THEN I should see a provider dropdown
AND when I select "OpenRouter"
THEN I should only see free models or qwen/deepseek/kimi/glm models
AND no paid models should appear
```

**Scenario 2: Daily Refresh**
```
GIVEN models were last fetched 25 hours ago
WHEN I reload the page
THEN system should fetch fresh model list
AND update Redis cache with 24h TTL
```

#### Edge Cases

- **Provider API down**: Use cached data if available, show warning
- **Empty model list**: Show error, allow manual refresh
- **Slow API response**: Show loading spinner, timeout after 10s
- **Invalid API key**: Log error, show generic "Failed to load models"
- **Redis cache miss**: Fetch fresh data synchronously

#### Technical Considerations

- Implement Redis caching with TTL
- Parallel API calls for all providers
- Graceful degradation if one provider fails
- Background job for cache refresh (if Vercel Cron available)
- Comprehensive error logging

### US3 (P2) - PDF Export

**As a** user
**I want to** export questions as separate PDFs
**So that** I can distribute question sheet and answer key separately

#### Acceptance Criteria

1. User can export questions-only PDF (no answers)
2. User can export answers PDF (with correct answers highlighted)
3. Both PDFs are well-formatted and printer-friendly
4. PDFs include metadata (title, date, question count)
5. File size under 2MB
6. Download triggers immediately

#### Test Scenarios

**Scenario 1: Questions-Only Export**
```
GIVEN I have generated 10 questions
WHEN I click "Export Questions Only"
THEN a PDF should download
AND it should contain all 10 questions
AND no correct answers should be visible
AND answer spaces should be provided for short-answer questions
```

**Scenario 2: Answers Export**
```
GIVEN I have generated 10 questions
WHEN I click "Export with Answers"
THEN a PDF should download
AND correct answers should be highlighted in green
AND explanations should be included
AND incorrect options should be shown normally
```

#### Edge Cases

- **No questions generated**: Disable export buttons
- **Very long questions**: Proper text wrapping
- **Special characters**: Proper encoding (UTF-8)
- **Large number of questions**: Multiple pages with proper pagination
- **PDF generation fails**: Show error, offer retry

#### Technical Considerations

- Use jsPDF library for client-side generation
- Implement custom font if needed for Vietnamese characters
- Add page numbers and headers
- Optimize for print (A4 size)
- Handle page breaks intelligently

### US4 (P3) - Exam Search Enhancement

**As a** user
**I want to** find similar exam content online
**So that** I can enhance my questions with real-world examples

#### Acceptance Criteria

1. User can toggle search feature on/off
2. Search returns up to 5 relevant results
3. Each result shows title, snippet, and relevance score
4. User can add individual results to context
5. Search completes within 5 seconds
6. No search quota errors shown to user

#### Test Scenarios

**Scenario 1: Successful Search**
```
GIVEN I have entered text about "World War 2"
AND I toggle "Search Similar Exams Online" on
WHEN I click "Search"
THEN I should see up to 5 search results within 5 seconds
AND each result should have a title and snippet
AND I should see an "Add to Context" button for each
```

**Scenario 2: Add to Context**
```
GIVEN I have search results displayed
WHEN I click "Add to Context" on result #2
THEN the result snippet should be appended to my text
AND a toast notification should confirm addition
AND the character count should update
```

#### Edge Cases

- **No search results**: Show "No similar content found"
- **API quota exceeded**: Gracefully disable search with message
- **Timeout**: Show error, allow retry
- **Too many additions**: Warn when approaching 10k char limit
- **Duplicate content**: Allow but notify user

#### Technical Considerations

- Use Tavily API for search
- Implement debouncing to prevent spam
- Format search query for better results (add "exam quiz questions")
- Handle API errors gracefully
- Store search history (optional)

### US5 (P3) - Quiz Taking & Grading

**As a** user
**I want to** take quizzes interactively and see my score
**So that** I can test my knowledge and learn from mistakes

#### Acceptance Criteria

1. User can answer questions one by one
2. Multiple-choice: radio buttons for selection
3. True/False: binary choice
4. Short-answer: text input field
5. Submit button grades all answers
6. Correct answers marked with green checkmark
7. Incorrect answers marked with red X
8. Score displayed prominently
9. Explanations shown for all questions

#### Test Scenarios

**Scenario 1: Complete Quiz Flow**
```
GIVEN I have generated 5 questions
AND I navigate to "Quiz" tab
WHEN I answer all 5 questions
AND I click "Submit Quiz"
THEN I should see my score (e.g., "3/5")
AND correct answers should have green checkmarks
AND incorrect answers should have red X marks
AND I should see explanations for all questions
```

**Scenario 2: Partial Completion**
```
GIVEN I have 10 questions
WHEN I answer only 7 questions
AND I click "Submit Quiz"
THEN unanswered questions should be marked incorrect
AND all correct answers should be revealed
```

#### Edge Cases

- **No answers provided**: Still allow submission, score 0
- **Submit twice**: Disable submit button after first submission
- **Change answer after submit**: Not allowed
- **Very long short answer**: Truncate display, allow full view
- **Special characters in answer**: Handle properly

#### Technical Considerations

- Client-side grading for instant feedback
- Case-insensitive comparison for short answers
- Trim whitespace from user input
- Store quiz state in component state
- Consider localStorage for persistence (future)

### US6 (P3) - Theme & Language

**As a** user
**I want to** switch between dark/light themes and English/Vietnamese
**So that** I can use the app comfortably in my preferred language and lighting

#### Acceptance Criteria

1. Theme toggle button in header
2. Dark mode applies to all components
3. Theme persists across sessions (localStorage)
4. Language toggle button in header
5. All UI text translates instantly
6. Language persists across sessions
7. No layout shifts during toggle

#### Test Scenarios

**Scenario 1: Theme Persistence**
```
GIVEN I am using light theme
WHEN I toggle to dark theme
AND I refresh the page
THEN dark theme should still be active
```

**Scenario 2: Language Switch**
```
GIVEN I am viewing the app in English
WHEN I click the language toggle
THEN all text should switch to Vietnamese
AND button labels, placeholders, and errors should update
AND the layout should remain stable
```

#### Edge Cases

- **First visit**: Default to light theme and English
- **localStorage disabled**: Fall back to session storage
- **Partial translations**: Fall back to English for missing keys
- **Theme flash**: Prevent by loading theme before render
- **Language in URL**: Support ?lang=vi query param (future)

#### Technical Considerations

- Use React Context for global state
- Implement `suppressHydrationWarning` for theme
- Store preferences in localStorage
- Comprehensive translation object
- Consider RTL support for future languages

## Functional Requirements

### FR-001: Text Input Handling
- **Priority**: P1
- **Description**: System must accept and process text input
- **Inputs**: Plain text or PDF file
- **Outputs**: Parsed text string
- **Validation**: Max 10,000 characters, valid UTF-8
- **Error Handling**: Show character count, truncation warning

### FR-002: AI Model Management
- **Priority**: P2
- **Description**: System must fetch and filter AI models
- **Inputs**: Provider API endpoints
- **Outputs**: Filtered model lists
- **Validation**: Check API keys, handle empty responses
- **Caching**: Redis with 24h TTL

### FR-003: Question Generation
- **Priority**: P1
- **Description**: System must generate questions using AI
- **Inputs**: Text, model selection, configuration
- **Outputs**: Array of Question objects
- **Validation**: Check rate limits, validate output format
- **Error Handling**: Retry logic, user-friendly errors

### FR-004: Rate Limiting
- **Priority**: P1
- **Description**: System must enforce usage limits
- **Limits**: 20/day anonymous, 100/day authenticated
- **Implementation**: Upstash Rate Limit with sliding window
- **Identification**: IP address or user email
- **Response**: HTTP 429 with retry-after header

### FR-005: PDF Export
- **Priority**: P2
- **Description**: System must generate formatted PDFs
- **Inputs**: Question array, export type
- **Outputs**: PDF file (< 2MB)
- **Formatting**: A4, proper pagination, UTF-8 encoding
- **Performance**: Generate within 2 seconds

### FR-006: Search Integration
- **Priority**: P3
- **Description**: System must search external sources
- **API**: Tavily Search API
- **Results**: Max 5 results
- **Timeout**: 5 seconds
- **Error Handling**: Graceful fallback if API fails

### FR-007: Authentication
- **Priority**: P2
- **Description**: System must support OAuth login
- **Provider**: Google OAuth 2.0
- **Session**: JWT-based, 30-day expiry
- **Scope**: email, profile
- **Security**: HTTPS only, secure cookies

### FR-008: Theme Management
- **Priority**: P3
- **Description**: System must support theme switching
- **Themes**: Light, Dark
- **Persistence**: localStorage
- **Implementation**: CSS classes on root element
- **Performance**: No flash of unstyled content

### FR-009: Internationalization
- **Priority**: P3
- **Description**: System must support multiple languages
- **Languages**: English, Vietnamese
- **Implementation**: Translation object with key-based lookup
- **Persistence**: localStorage
- **Coverage**: 100% of user-facing text

## Non-Functional Requirements

### NFR-001: Performance
- **Page Load**: < 3 seconds on 3G
- **Time to Interactive**: < 3 seconds
- **Question Generation**: < 10 seconds for 10 questions
- **PDF Export**: < 2 seconds
- **Search**: < 5 seconds
- **API Response**: < 500ms (excluding AI generation)

### NFR-002: Scalability
- **Concurrent Users**: 1,000 simultaneous users
- **Deployment**: Vercel serverless (auto-scaling)
- **Database**: Upstash Redis (distributed)
- **Rate Limits**: Per-user, not per-server
- **Cost**: Zero for < 10k users/month

### NFR-003: Reliability
- **Uptime**: 99.9% (Vercel SLA)
- **Error Rate**: < 0.1% of requests
- **Retry Logic**: Exponential backoff for AI APIs
- **Graceful Degradation**: Core features work if search fails
- **Monitoring**: Error logging to console

### NFR-004: Security
- **Authentication**: OAuth 2.0 only
- **API Keys**: Server-side only, never exposed
- **Rate Limiting**: Prevent abuse
- **Input Validation**: All user inputs sanitized
- **HTTPS**: Enforced in production
- **CSRF**: Protected via NextAuth

### NFR-005: Accessibility
- **Standard**: WCAG 2.1 AA compliance
- **Keyboard Navigation**: All interactive elements
- **Screen Reader**: Semantic HTML, ARIA labels
- **Color Contrast**: 4.5:1 minimum
- **Focus Indicators**: Visible on all elements
- **Alternative Text**: All images and icons

### NFR-006: Usability
- **Learning Curve**: < 5 minutes for first use
- **Error Messages**: Clear, actionable
- **Loading States**: Visible for all async operations
- **Mobile Responsive**: 100% functional on mobile
- **Touch Targets**: Minimum 44x44px

### NFR-007: Maintainability
- **Code Style**: TypeScript strict mode
- **Linting**: ESLint + Prettier
- **Documentation**: Inline comments for complex logic
- **Testing**: Manual testing for MVP, automated tests future
- **Version Control**: Git with semantic commits

### NFR-008: Compatibility
- **Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS 14+, Android 10+
- **Screen Sizes**: 320px to 4K
- **PDF Viewers**: All major PDF readers
- **Encoding**: UTF-8 throughout

## Edge Cases & Error Handling

### Input Validation Errors
- Empty text input → "Please enter some text"
- Text > 10,000 chars → Auto-truncate with warning
- Invalid PDF → "Failed to parse PDF. Please try a different file"
- PDF > 5MB → "File size exceeds 5MB limit"

### API Errors
- Rate limit exceeded → Show remaining quota, suggest login
- Provider API down → Try different provider, use cached models
- Invalid API key → Log error, show generic message
- Timeout → Show retry button with exponential backoff
- Malformed response → Parse gracefully, log for debugging

### Authentication Errors
- OAuth cancelled → Return to home, show message
- Session expired → Redirect to login
- Invalid credentials → Show Google error message
- No internet → Show offline message

### Generation Errors
- AI returns invalid JSON → Retry once, then show error
- All question types disabled → Show validation error
- No model selected → Disable generate button
- Text too short → Warn user, allow generation anyway

### Export Errors
- PDF generation fails → Show error, offer retry
- No questions to export → Disable export buttons
- Browser blocks download → Show instruction to allow

### Search Errors
- No results → "No similar content found"
- API quota exceeded → Disable search, show message
- Network error → Show retry button
- Invalid response → Log error, show generic message

## Success Metrics

### Technical Metrics
- **API Success Rate**: > 99%
- **Average Generation Time**: < 8 seconds
- **P95 Generation Time**: < 15 seconds
- **Error Rate**: < 1%
- **Cache Hit Rate**: > 80% for models

### User Metrics
- **Time to First Generation**: < 60 seconds
- **Generation Success Rate**: > 95%
- **PDF Export Success**: > 98%
- **User Retention**: > 40% (day 7)
- **Session Duration**: > 5 minutes

### Business Metrics
- **Monthly Active Users**: 1,000+ (month 3)
- **Questions Generated**: 10,000+ (month 3)
- **Cost per User**: < $0.01
- **Infrastructure Cost**: $0 (free tier)

## Testing Strategy

### Manual Testing Checklist

**Generation Flow**
- [ ] Input text and generate (all providers)
- [ ] Upload PDF and generate
- [ ] Test each question type combination
- [ ] Verify rate limiting works
- [ ] Test with Vietnamese text

**UI/UX**
- [ ] Theme toggle persists
- [ ] Language toggle works
- [ ] All buttons respond
- [ ] Loading states show
- [ ] Errors display properly

**Export**
- [ ] Questions-only PDF correct
- [ ] Answers PDF has correct highlights
- [ ] Vietnamese characters render
- [ ] Multiple pages work

**Authentication**
- [ ] Google login works
- [ ] Logout works
- [ ] Session persists
- [ ] Rate limit increases after login

**Search**
- [ ] Search returns results
- [ ] Add to context works
- [ ] Character limit enforced
- [ ] Errors handled

### Browser Testing
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari
- [ ] Mobile Chrome

### Accessibility Testing
- [ ] Keyboard navigation
- [ ] Screen reader (NVDA/VoiceOver)
- [ ] Color contrast
- [ ] Focus indicators
- [ ] Alt text

## Deployment Checklist

**Pre-Deployment**
- [ ] All environment variables set in Vercel
- [ ] Google OAuth redirect URL updated
- [ ] Build succeeds without errors
- [ ] No console errors in production build
- [ ] All features tested locally

**Post-Deployment**
- [ ] All pages load
- [ ] Authentication works
- [ ] Generation works (all providers)
- [ ] PDF export works
- [ ] Search works
- [ ] Rate limiting works
- [ ] Theme persists
- [ ] Language persists

**Monitoring**
- [ ] Check Vercel logs for errors
- [ ] Monitor Upstash Redis usage
- [ ] Check API provider quotas
- [ ] Review error rates

## Future Enhancements

### Phase 2
- Image upload support (OCR)
- Bulk generation from multiple files
- Question bank / history
- Custom question templates
- More question types (fill-in-blank, matching)

### Phase 3
- Collaborative quiz creation
- Quiz sharing via URL
- Analytics dashboard
- Custom branding
- LMS integration (Canvas, Moodle)

### Phase 4
- AI-powered difficulty adjustment
- Automated test analysis
- Student performance tracking
- Question improvement suggestions
- API for third-party integration

## Glossary

- **Provider**: AI service offering language models (OpenRouter, Gemini, etc.)
- **Model**: Specific AI model instance (gemini-1.5-flash, gpt-4, etc.)
- **Rate Limit**: Maximum number of generations per time period
- **Sliding Window**: Rate limit algorithm counting requests in rolling time frame
- **TTL**: Time To Live - cache expiration time
- **OAuth**: Open Authorization - secure login protocol
- **JWT**: JSON Web Token - authentication token format
- **Redis**: In-memory data store used for caching and rate limiting

## Appendix A: API Endpoints

### GET /api/models
Returns list of all available AI providers and models

**Response:**
```json
{
  "providers": [
    {
      "id": "openrouter",
      "name": "OpenRouter",
      "models": [
        { "id": "model-id", "name": "Model Name", "providerId": "openrouter" }
      ]
    }
  ]
}
```

### POST /api/generate
Generates quiz questions

**Request:**
```json
{
  "text": "string",
  "modelId": "string",
  "providerId": "string",
  "questionTypes": ["multiple-choice", "true-false", "short-answer"],
  "numQuestions": 10,
  "additionalContext": "string (optional)"
}
```

**Response:**
```json
{
  "questions": [...],
  "rateLimit": {
    "limit": 100,
    "remaining": 95,
    "reset": 1234567890
  }
}
```

### POST /api/upload
Uploads and parses PDF file

**Request:** multipart/form-data with "file" field

**Response:**
```json
{
  "text": "string",
  "originalLength": 15000,
  "truncated": true
}
```

### POST /api/search
Searches for similar exam content

**Request:**
```json
{
  "query": "string"
}
```

**Response:**
```json
{
  "results": [
    {
      "title": "string",
      "url": "string",
      "snippet": "string",
      "score": 0.95
    }
  ]
}
```

## Appendix B: Environment Variables

All required environment variables with descriptions:

```bash
# OpenRouter API Key - Get from openrouter.ai
OPENROUTER_API_KEY=sk-or-v1-...

# Google Gemini API Key - Get from ai.google.dev
GEMINI_API_KEY=AIza...

# Mistral AI API Key - Get from console.mistral.ai
MISTRAL_API_KEY=...

# Groq API Key - Get from console.groq.com
GROQ_API_KEY=gsk_...

# Tavily Search API Key - Get from tavily.com
TAVILY_API_KEY=tvly-...

# Google OAuth Client ID - Get from Google Cloud Console
GOOGLE_CLIENT_ID=...apps.googleusercontent.com

# Google OAuth Client Secret - Get from Google Cloud Console
GOOGLE_CLIENT_SECRET=GOCSPX-...

# NextAuth Secret - Generate with: openssl rand -base64 32
AUTH_SECRET=...

# NextAuth URL - Your deployment URL
NEXTAUTH_URL=https://your-app.vercel.app

# Upstash Redis URL - Get from upstash.com
UPSTASH_REDIS_REST_URL=https://...upstash.io

# Upstash Redis Token - Get from upstash.com
UPSTASH_REDIS_REST_TOKEN=...
```

---

**Document Version**: 1.0.0
**Last Updated**: 2025-11-08
**Status**: Complete
