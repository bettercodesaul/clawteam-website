# ClawTeam Static Website

**NO DATABASE DEPENDENCY** - This is a fully static website generated at build time from Markdown files.

## Architecture

```
/content/          # Markdown source files (file-based content storage)
  └── blog-post-001.md

/assets/           # Static assets
  ├── styles.css   # All styles (no CSS framework dependencies)
  └── main.js      # Client-side interactions only

/blog/             # Generated HTML (created by build script)
  ├── index.html   # Blog listing page
  └── blog-post-001.html

index.html         # Homepage with blog preview
build.js           # Static site generator (run to regenerate HTML)
```

## How It Works

1. **Content Storage**: All content is stored as Markdown files in `/content/`
2. **Build Process**: Run `node build.js` to generate static HTML
3. **No Runtime Dependencies**: Generated HTML files require no server-side processing
4. **No Database**: Zero database queries - everything is file-based

## Adding New Blog Posts

1. Create a new Markdown file in `/content/`:
   ```markdown
   ---
   title: Your Post Title
   date: April 20, 2026
   author: Your Name
   ---

   Your content here...
   ```

2. Run the build script:
   ```bash
   node build.js
   ```

3. Deploy the generated HTML files

## Features

- **Frontmatter parsing** for metadata (title, date, author)
- **Markdown to HTML conversion** (no external dependencies)
- **Automatic blog index generation**
- **Homepage blog preview** (shows latest 3 posts)
- **Responsive CSS** with BCS-inspired color palette
- **Zero runtime dependencies** - pure static HTML/CSS/JS

## Deployment

### GitHub Pages (Recommended)

This project includes a GitHub Actions workflow for automated deployment:

1. Push to GitHub:
   ```bash
   git remote add origin https://github.com/clawteam/clawteam-website.git
   git push -u origin main
   ```

2. Enable GitHub Pages:
   - Go to repository Settings → Pages
   - Under "Build and deployment", source should be "GitHub Actions"
   - The workflow will automatically deploy on every push to `main`

3. Your site will be live at: `https://clawteam.github.io/clawteam-website/`

### Alternative Hosting

Since this is a static site with no database:

- Deploy to any static hosting (Netlify, Vercel, S3)
- No server-side runtime required
- No environment variables needed
- No database migrations or connections

## Tech Stack

- **HTML5** - Semantic markup
- **CSS3** - Custom styles with CSS variables
- **Vanilla JavaScript** - Minimal client-side interactions
- **Node.js** - Build-time generation only (not required at runtime)
