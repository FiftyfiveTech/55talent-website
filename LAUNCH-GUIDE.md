# 55talent.com: launch guide

The `55talent.com` folder is a complete, ready-to-host website. It is plain HTML, CSS and JavaScript, with no server, database or build step. Any static host can serve it. The steps below use Cloudflare, which is free and fast worldwide.

## What's in the site (36 pages)

| Page | URL |
|---|---|
| Talent finder (home), with all 53 live engineers rendered for Google | `/` |
| Rate card | `/rate-card/` |
| Hire by skill (hub) | `/hire/` |
| 22 role and technology pages: AI, data, full-stack, MERN, React, Node.js, Next.js, Java, .NET, Python, Angular, mobile, Flutter, React Native, Android, DevOps, AWS, Azure, Go, front-end, QA automation, forward deployed engineers | `/hire/ai-engineers/` etc. |
| Region pages: USA, UAE (prices in AED), Europe (prices in EUR), UK | `/hire-remote-developers-usa/` etc. |
| FAQ, About, Privacy policy | `/faq/`, `/about/`, `/privacy/` |
| Blog with 3 starter articles | `/blog/` |

**Built in on every page:**
- Title, meta description, canonical URL, Open Graph and Twitter preview image.
- Structured data: Organization, WebSite, Service with prices, FAQPage, BreadcrumbList and BlogPosting.
- Mobile layout.
- USD/EUR/AED currency switch.

**Site-wide files:**
- `sitemap.xml`
- `robots.txt`, which welcomes Google, Bing, ChatGPT, Claude and Perplexity.
- `llms.txt`, a summary written for AI assistants.
- A 404 page.
- `_headers`, which sets security and caching headers.

## Step 1: Put the site online (about 10 minutes)

1. Unzip the file. You will have a folder called `55talent.com`.
2. Go to **https://cloudflare.com/drop** and drag the `55talent.com` folder in.
3. Check the preview link it gives you. The preview lasts 1 hour.
4. Click **Claim** and sign in to Cloudflare, or create a free account. The site is now a permanent Cloudflare Pages project.
5. In the project, go to **Custom domains**, add `55talent.com`, then add `www.55talent.com`.
   - If 55talent.com's DNS is already on Cloudflare, it connects automatically.
   - If it isn't, Cloudflare shows the DNS records to add at your domain registrar.
6. Set `www.55talent.com` to redirect to `55talent.com`. All canonical URLs and the sitemap use the version without www.

**Alternative:** if you prefer Netlify, use https://app.netlify.com/drop the same way. The `_headers` file works there too.

**To update the site later:** in the Cloudflare Pages project, choose **Create deployment**, then upload the new folder.

## Step 2: Make sure leads reach you (5 minutes)

Two forms send enquiries to **sales@fiftyfivetech.io** through FormSubmit, a free form-to-email service:
- the "View projects" form (name, email, mobile, company, notes);
- the "Book call" form, which also sends the chosen slot.

1. After the site is live, submit the form once yourself.
2. FormSubmit emails sales@fiftyfivetech.io an **activation link**. Click it. Until you do, no leads are delivered.
3. To send leads somewhere else, edit `assets/config.js` and re-upload. You can use another email address or a Formspree, HubSpot or Zapier webhook.

The WhatsApp "Chat with us" buttons go to +971 58 539 1665.

## Step 3: Tell Google and Bing (15 minutes)

1. **Google Search Console** (https://search.google.com/search-console):
   - Add a **Domain** property for `55talent.com` and verify it with the DNS TXT record Google gives you. Add the record in Cloudflare DNS.
   - Go to Sitemaps, submit `https://55talent.com/sitemap.xml`.
   - Use URL Inspection to request indexing for the home page, the region pages and the AI engineers page.
2. **Bing Webmaster Tools** (https://www.bing.com/webmasters): choose "Import from Google Search Console". Bing's index also feeds ChatGPT search and Microsoft Copilot.
3. **Analytics:** turn on **Cloudflare Web Analytics** in the Cloudflare dashboard. It needs no code or cookie banner, which matters for European visitors.

## Step 4: Off-site signals that move rankings

Google and AI assistants also look at what other sites say about you. In priority order:

1. **Link 55talent.com from your existing sites:**
   - the fiftyfivetech.io header or footer;
   - the Clutch profile website field;
   - LinkedIn company pages;
   - team email signatures.
2. **Google Business Profile** for the Dubai office, with 55talent.com as the website. This helps "hire developers Dubai" searches.
3. **Listings** on developer-hiring directories that rank and get cited by AI: Clutch, GoodFirms, DesignRush, TechBehemoths, G2 (staff augmentation category). Use the same one-line description everywhere: *"55talent by FiftyFive Technologies: vetted engineers from India, $19–35/hr, pay after an 80-hour free trial."*
4. **LinkedIn posts** that link to role pages, for example "We have 7 .NET developers available this week" linking to `/hire/dotnet-developers/`.

## Keeping profiles up to date

The live site has no admin login. When your resource sheet changes, share it with Claude, and Claude regenerates and sends a new site folder. Upload that folder to Cloudflare as a new deployment. Engineer pages, counts and the sitemap all update together.

## Daily SEO work, once the site is live

Once the site is live, Claude can run a daily scheduled task. Depending on what you choose, it can:
- write a new article or landing page for a target keyword, for example "hire developers in Saudi Arabia", "cost of a Gen AI engineer" or "Databricks developers";
- refresh dates and figures on existing pages;
- check how 55talent shows up in Google and AI answers for your target searches;
- send you the files and a short report.

You can decide whether new content waits for your approval or goes live automatically. Automatic publishing needs GitHub connected in Claude settings.

## Things to review before launch

- **Privacy policy (`/privacy/`):** a plain-English starting point. Have your legal team review it, since the site collects contact details from EU and UK visitors.
- **Blog byline:** the starter articles are by Abhishek Jangid, Sales Director. Named authors help Google and AI trust content. Change the name in the files if needed.
- **Rate card:** the rate card page shows the skill-set rates from your PDF ($19–35/hr), but they differ from the experience-based rates on the profile cards. For example, 3–5 years is $21/hr on the rate card and $19/hr on the cards. Decide which one is right before launch.
