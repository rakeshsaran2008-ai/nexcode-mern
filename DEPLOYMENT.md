# Publishing NexCode Publicly & Indexing on Google

Your NexCode MERN application runs locally at `http://localhost:5000`, which is only accessible on your own computer. To make it live for anyone on the internet and searchable on Google, follow these steps:

## 1. Set Up a Free Cloud Database (MongoDB Atlas)
1. Create a free account at https://www.mongodb.com/atlas.
2. Create a free **M0 Cluster**, add a database user + password, and allow network access (`0.0.0.0/0`).
3. Copy your `MONGODB_URI` connection string (e.g., `mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/nexcode`).

## 2. Deploy the Full-Stack App (Render)
1. Push the `codecraft-mern` folder to a GitHub repository.
2. Sign in at https://render.com and click **New + -> Blueprint** (it reads `render.yaml` automatically) or **Web Service**:
   - **Build Command**: `npm install && npm --prefix server install && npm --prefix client install --include=dev && npm run build`
   - **Start Command**: `npm start`
3. Add Environment Variables in Render:
   - `MONGODB_URI`: your MongoDB Atlas connection string
   - `JWT_SECRET`: a long random secret string
   - *(Email OTP)* `GMAIL_USER`, `GMAIL_APP_PASSWORD`
   - *(Google Sign-In)* `GOOGLE_CLIENT_ID` (also add your live `https://...onrender.com` URL to **Authorized JavaScript origins** in Google Cloud Console)
4. Click **Deploy** — Render gives you a public HTTPS URL like `https://nexcode-mern.onrender.com`.

## 3. Submit to Google Search
1. Open **Google Search Console**: https://search.google.com/search-console.
2. Add your public Render URL (or custom domain) as a property and verify ownership (HTML tag or DNS).
3. Submit your sitemap (`https://your-domain/sitemap.xml`) — `robots.txt` and `sitemap.xml` are already built into `client/public/`.
4. Click **Request Indexing** on your homepage URL so Google crawls and lists **NexCode** in search results.
