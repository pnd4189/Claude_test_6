# Deployment Guide - AI Quiz Generator

## Quick Deploy to Vercel (5 Minutes)

### Step 1: Get Your API Keys

Before deploying, collect these API keys (all have free tiers):

1. **OpenRouter** (optional): https://openrouter.ai
2. **Google Gemini**: https://ai.google.dev
3. **Mistral AI** (optional): https://console.mistral.ai
4. **Groq** (optional): https://console.groq.com
5. **Tavily Search**: https://tavily.com
6. **Upstash Redis**: https://upstash.com
7. **Google OAuth**:https://console.cloud.google.com
   - Create OAuth 2.0 credentials
   - Add redirect: `https://your-app.vercel.app/api/auth/callback/google`

### Step 2: Deploy to Vercel

1. **Push to GitHub** (already done if you're reading this!)
   ```bash
   git push origin main
   ```

2. **Go to Vercel**
   - Visit https://vercel.com
   - Click "New Project"
   - Import your GitHub repository

3. **Configure Environment Variables**

   In Vercel project settings → Environment Variables, add:

   ```bash
   # AI Providers (at least one required)
   OPENROUTER_API_KEY=sk-or-v1-...
   GEMINI_API_KEY=AIza...
   MISTRAL_API_KEY=...
   GROQ_API_KEY=gsk_...

   # Search
   TAVILY_API_KEY=tvly-...

   # Auth
   GOOGLE_CLIENT_ID=...apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-...
   AUTH_SECRET=<generate-with-openssl-rand-base64-32>
   NEXTAUTH_URL=https://your-app.vercel.app

   # Redis
   UPSTASH_REDIS_REST_URL=https://...upstash.io
   UPSTASH_REDIS_REST_TOKEN=...
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes

5. **Update OAuth Redirect**
   - Go back to Google Cloud Console
   - Add the Vercel URL to authorized redirects:
     `https://your-app.vercel.app/api/auth/callback/google`

### Step 3: Test Your Deployment

Visit your Vercel URL and test:
- ✅ Page loads
- ✅ Can input text
- ✅ Models load in dropdown
- ✅ Generate questions works
- ✅ PDF export works
- ✅ Google sign-in works
- ✅ Theme toggle works
- ✅ Language switch works

## Cost Breakdown

### Free Tier (Recommended for Starting)

- **Vercel**: Free (100GB bandwidth, unlimited requests)
- **Upstash Redis**: Free (10,000 commands/day)
- **Google Gemini**: Free (60 requests/minute)
- **OpenRouter Free Models**: Free (rate limited)
- **Tavily Search**: Free (1,000 searches/month)

**Total: $0/month** ✅

### Scaling (10k-100k users/month)

- **Vercel Pro**: $20/month
- **Upstash Pro**: $10/month
- **AI API costs**: $50-200/month
- **Total**: $80-230/month

## Troubleshooting

### Build Fails

**Error: "Cannot find module 'autoprefixer'"**
```bash
npm install --save-dev autoprefixer
```

**Error: "Failed to fetch font"**
- The app uses system fonts by default
- Network issue during build is normal in sandboxed environments
- Deploy to Vercel will work fine

### Runtime Errors

**"Failed to fetch models"**
- Check API keys are set correctly in Vercel
- Verify no typos in environment variable names
- Check API provider status pages

**"Rate limit exceeded"**
- Sign in with Google for higher limits
- Check Upstash Redis dashboard for usage
- Verify rate limit settings in `lib/redis.ts`

**"Failed to parse PDF"**
- PDF must be text-based (not scanned images)
- Try re-exporting PDF with text layer
- Check file size (max 5MB)

### Authentication Issues

**Google Sign-In doesn't work**
- Verify `NEXTAUTH_URL` matches your Vercel domain
- Check authorized redirect URLs in Google Cloud Console
- Ensure `AUTH_SECRET` is set (generate with `openssl rand -base64 32`)

**Session not persisting**
- Check that cookies are enabled
- Verify Redis connection (check Upstash dashboard)
- Check browser console for errors

## Local Development

### Setup

1. **Clone and install**
   ```bash
   git clone <repo-url>
   cd quiz-generator-ai
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. **Update Google OAuth**
   - Add `http://localhost:3000/api/auth/callback/google` to authorized redirects

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Visit http://localhost:3000**

### Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run linter
```

## Production Checklist

Before going live, verify:

- [ ] All environment variables set
- [ ] Google OAuth redirect URLs updated
- [ ] Test question generation with all providers
- [ ] Test PDF upload and export
- [ ] Test authentication flow
- [ ] Test rate limiting
- [ ] Verify mobile responsiveness
- [ ] Test dark/light mode
- [ ] Test language switching
- [ ] Check browser console for errors
- [ ] Monitor Vercel logs for first 24 hours

## Monitoring

### Vercel Dashboard

- Monitor deployment status
- Check function execution time
- Review error logs
- Track bandwidth usage

### Upstash Dashboard

- Monitor Redis usage (commands/day)
- Check rate limit hits
- Review connection statistics

### API Provider Dashboards

- Track API usage and costs
- Monitor rate limits
- Check for errors or issues

## Security Best Practices

1. **Never commit API keys** - Use .env files (already in .gitignore)
2. **Rotate secrets regularly** - Especially `AUTH_SECRET`
3. **Monitor usage** - Set up billing alerts on API providers
4. **Rate limiting** - Already configured (20/day anonymous, 100/day authenticated)
5. **HTTPS only** - Vercel provides automatic HTTPS
6. **Content Security Policy** - Consider adding CSP headers

## Scaling Tips

### Increase Rate Limits

Edit `lib/redis.ts`:

```typescript
// Anonymous: 50 per day
export const anonymousRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(50, "1 d"),
});

// Authenticated: 500 per day
export const authenticatedRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(500, "1 d"),
});
```

### Optimize Model Loading

Models are cached for 24 hours by default. To increase:

Edit `lib/redis.ts`:

```typescript
// Cache for 7 days
await redis.set(cacheKey, models, { ex: 604800 });
```

### Add More AI Providers

See `lib/ai-providers.ts` for examples. To add a new provider:

1. Create fetch function (e.g., `fetchProviderXModels()`)
2. Add to `getAllAIModels()` providers array
3. Add generation logic in `lib/question-generator.ts`
4. Update documentation

## Support

- **Issues**: Open GitHub issue
- **Documentation**: See README.md and SPEC.md
- **Questions**: Check troubleshooting section first

## License

MIT License - See LICENSE file

---

**Quick Links**
- [Full Documentation](README.md)
- [Feature Specification](SPEC.md)
- [Vercel](https://vercel.com)
- [Upstash](https://upstash.com)
