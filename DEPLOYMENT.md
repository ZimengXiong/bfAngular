# Deployment Guide

## Vercel Deployment

### Prerequisites
1. Vercel account
2. Convex account with a deployed backend
3. GitHub repository (optional but recommended)

### Steps

#### 1. Prepare Environment Variables
Get your Convex deployment URL from the Convex dashboard and add it to Vercel:

```bash
CONVEX_URL=https://your-deployment.convex.cloud
```

#### 2. Deploy to Vercel

**Option A: Via Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd /Users/zimengx/Projects/berry-fun-angular
vercel

# Set environment variable
vercel env add CONVEX_URL production

# Deploy to production
vercel --prod
```

**Option B: Via Vercel Dashboard**
1. Go to https://vercel.com
2. Click "New Project"
3. Import your Git repository
4. Configure:
   - Framework Preset: Angular
   - Build Command: `npm run build`
   - Output Directory: `dist/berry-fun-angular/browser`
   - Install Command: `npm install --legacy-peer-deps`
5. Add Environment Variable:
   - Name: `CONVEX_URL`
   - Value: Your Convex deployment URL
6. Click "Deploy"

#### 3. Configure Convex for Production

In your Convex dashboard:
1. Add your Vercel domain to allowed origins
2. Configure OAuth redirect URLs if using authentication

### Build Configuration

The `vercel.json` file is already configured with:
- Angular framework detection
- Correct output directory
- SPA routing support (rewrites all routes to index.html)
- Custom install command with `--legacy-peer-deps`

### Post-Deployment

After deployment:
1. Test all routes
2. Verify authentication flow
3. Check that Convex queries/mutations work
4. Test admin features

### Troubleshooting

**Build fails with peer dependency errors:**
- Ensure `vercel.json` has `"installCommand": "npm install --legacy-peer-deps"`

**Routes return 404:**
- Check that `vercel.json` has the rewrites configuration

**Convex connection fails:**
- Verify `CONVEX_URL` environment variable is set correctly
- Check Convex dashboard for allowed origins

**Tailwind CSS not loading:**
- Ensure `postcss.config.js` and `tailwind.config.js` are in the root
- Verify `styles.css` has the `@tailwind` directives

### Custom Domain

To add a custom domain:
1. Go to Vercel project settings
2. Navigate to "Domains"
3. Add your domain
4. Update DNS records as instructed
5. Update Convex allowed origins with new domain
