# Copilot Instructions - Suiyan Blog (Ubuntu Terminal Theme)

## Project Overview
Personal blog built with Astro 7 + TypeScript, deployed on Cloudflare. The site uses a custom "Ubuntu Terminal" theme (Terminal Onyx, v4.1.0): a dark terminal aesthetic with near-black paper background, cool grey-white ink colors, and terminal-green signal accents. The header is styled as an Ubuntu terminal window (traffic-light `+` button, `suiyan@suiyan: ~/path` prompt with color-split segments, nav icons on the right side). Responsive design with mobile-first breakpoints.

## Key Architecture Patterns

### Content Management
- **Blog posts**: Located in `src/content/blog/` as `.md` or `.mdx` files
- **Content schema**: Defined in `src/content.config.ts` with frontmatter validation using Zod
- **Required frontmatter**: `title`, `description`, `time`, `tags`
- **Optional frontmatter**: `updatedDate`, `heroImage`, `ai_label`, `comments`, `commentCloseNotice`, `draft`, `rss`
- **Dynamic routing**: Blog posts use `[...slug].astro` pattern where slug matches the file ID
- **Tags system**: New posts must use `tags: ['']`; do not ask for or infer tags
- **Drafts**: `draft: true` posts are excluded from all public pages, RSS, sitemap, and search index

### Component Structure
- **Layouts**: `BlogPost.astro` handles blog post rendering with hero images and metadata
- **Shell**: `SiteShell.astro` wraps every page with `Header`, `main`, `Footer`, and `BackToTop`, and imports the global terminal scripts (`glitch`, `page-transition`, `hover-accent`)
- **Header**: Ubuntu terminal titlebar — renders the `suiyan@suiyan: ~/path` prompt from the current URL path segments; nav icons live inside the titlebar
- **Content components**: `TagList.astro` for consistent tag display, `AILabelBadge.astro` for AI creation level badges
- **Page loader**: `PageLoader.astro` + `src/scripts/preloader.ts` — terminal-style preload animation (cursor blink, typing `cat index.html`); skip on pointerdown/keydown/wheel/touchstart
- **Styling**: Scoped CSS in components + global styles in `src/styles/global.css` (CSS custom properties, Bear Blog skeleton)

### Terminal Motion Scripts (`src/scripts/`)
- `page-transition.ts` — page transitions: clears terminal, types `cd` command, shows progress bar
- `preloader.ts` — preloader interaction handling
- `hero-terminal.ts` — homepage hero loop: avatar/title → glitch flash → terminal typing of `HOME_MESSAGE` (configured in `src/config/site.ts`)
- `glitch.ts` — title number-glitch effect
- `hover-accent.ts` — random border color on hover (terminal traffic-light palette)
- `text-effects.ts` — scroll reveal (`reveal-up`) and mobile accordion toggle
- `archive-terminal.ts` / `archive-tabs.ts` — archive page "console" terminal interactions
- All scripts degrade gracefully under `prefers-reduced-motion`

### Icon Integration
- Uses `astro-icon` with selective Iconify imports
- Configure in `astro.config.mjs` under integrations
- New `mdi:*` icons must be added to the `include.mdi` whitelist; verify names against `@iconify-json/mdi/icons.json`

### Responsive Design Patterns
- Mobile breakpoint: `@media (max-width: 900px)` for navigation
- Content width: `720px` max with responsive padding
- Mobile header shows abbreviated path (`~/last-segment`)

## Development Workflows

### Essential Commands
```bash
npm run dev     # Local dev server at localhost:4321
npm run build   # Production build to ./dist/ (search index first, then astro build)
npm run preview # Preview production build locally
```

### Adding Blog Posts
1. Create `.md` file in `src/content/blog/`
2. Include required frontmatter (see existing posts for examples)
3. **Do not ask for tags or generate tag names** - always write `tags: ['']`
4. File ID becomes the URL slug (`first-post.md` → `/blog/first-post/`)

### Tag System
- **New post default**: Always set `tags: ['']`; label selection is no longer part of the creation workflow
- **Tag pages**: Auto-generated at `/tags/[tag]/` for filtering posts
- **All tags page**: Available at `/tags/` with post counts
- **TagList component**: Reusable component with limit and showLabel props
- **Tag links**: Clickable tags lead to filtered post views

### Asset Management
- **Images**: Import from `src/assets/` for optimization
- **Hero images**: Reference in frontmatter as `heroImage: '../../assets/images/year/file.jpg'`
- **Body images**: Usually placed in `public/assets/images/year/`, referenced as `/assets/images/year/file.jpg`; lightbox preview is automatic
- **Static assets**: Place in `public/` for direct URL access

## Configuration Conventions

### Site Constants
- Global site data re-exported via `src/consts.ts` from `src/config/` (site, links, projects, social, navigation, sponsor, comments, about, changelog)
- Homepage hero message lines live in `src/config/site.ts` as `HOME_MESSAGE`
- Update `astro.config.mjs` site URL for production builds

### RSS Feed
- Auto-generated at `/feed.xml` from blog collection
- Uses `@astrojs/rss` integration with site metadata
- Per-post opt-out via `rss: false` in frontmatter

### Font Loading
- Local "Atkinson Hyperlegible Next / Mono" fonts loaded via `@font-face` in global CSS
- Serif CJK stack (Noto Serif SC) for display, sans CJK stack for body, mono stack for code

## Integration Points
- **MDX**: Enabled for enhanced markdown in blog posts
- **Sitemap**: Auto-generated from all pages
- **Search**: FlexSearch client-side index built by `scripts/build-search-index.mjs` (skips drafts)
- **Comments**: Twikoo (Netlify Functions), lazily loaded near the comment area; per-post `comments: false` opt-out
- **Sharp**: Image optimization for hero images

## Project-Specific Patterns
- Use `import { SITE_TITLE } from '../consts'` for consistent site branding
- Terminal color system: dark canvas/paper backgrounds (`--color-canvas`, `--color-paper`), cool grey-white ink (`--color-ink`), terminal-green signal accent; all colors are CSS custom properties in `src/styles/global.css`
- Content collections use Astro content collections schema with Zod validation
- AI label is a 6-level scale (0 HAND → 5 AUTO+); use the value the author provides, never infer it
