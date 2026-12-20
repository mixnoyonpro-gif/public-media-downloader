# Public Media Downloader — Flat GitHub Upload

সব ফাইল একই লেভেলে রাখা হয়েছে; ZIP-এর ভিতরে কোনো ফোল্ডার নেই।

## GitHub-এ আপলোড
1. ZIP extract করো।
2. Extract করা ফোল্ডারের ভিতরের সব ফাইল একসাথে GitHub repository-তে upload করো।
3. ZIP ফাইলটি নিজে repository-তে upload করার দরকার নেই।

## Render-এ চালু করা
1. Render-এ New → Web Service নির্বাচন করো।
2. GitHub repository connect করো।
3. Runtime: Node
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Environment Variables:
   - `NODE_ENV` = `production`
   - `ADMIN_TOKEN` = নিজের দীর্ঘ, গোপন, random token (কমপক্ষে ৩২ অক্ষর)
   - `SITE_NAME` = `Media Downloader`
7. Deploy করো। Render-এর দেওয়া URL দিয়ে সাইট খুলবে।

## লোকাল টেস্ট
Node.js 20+ ইনস্টল করে `npm install` চালাও। `.env.example` কপি করে `.env` বানিয়ে ADMIN_TOKEN বদলাও। তারপর `npm start` এবং `http://localhost:3000` খোলো। Admin: `/admin`

## গুরুত্বপূর্ণ
এই starter Facebook/YouTube/TikTok URL যাচাই করে, কিন্তু প্ল্যাটফর্ম থেকে আসল ভিডিও/অডিও ডাউনলোড করে না। আসল quality list ও download link দেখাতে প্রতিটি প্ল্যাটফর্মের official/authorized provider integration প্রয়োজন। Scraping, DRM bypass, private content access বা অননুমোদিত কনটেন্ট ডাউনলোডের ব্যবস্থা নেই।

Ad placements placeholder; Admin প্যানেল থেকে show/hide করা যায়। সেটিংস server memory-তে থাকে, restart হলে reset হয়। AdSense code কেবল অনুমোদন পাওয়ার পর official code/slot দিয়ে যুক্ত করতে হবে.
