// Cloudflare Worker API for Moniqo news.
// Bind a Cloudflare KV namespace named NEWS and set ADMIN_TOKEN as a secret.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization", "Content-Type": "application/json; charset=utf-8" };
const reply = (data, status=200) => new Response(JSON.stringify(data), { status, headers: cors });
const starterNews = [
  { id: "taiwan-update", title: "Moniqo expands its work to Taiwan", date: "May 2026", category: "EXPANSION", summary: "Moniqo has shared its financial literacy and career preparation work with students in Taiwan.", image: "https://austinlu1.github.io/Moniqo/taiwan.png", url: "", published: true, sortDate: "2026-05-01" },
  { id: "bridge-finance", title: "A partnership with Bridge Finance Network", date: "June 2026", category: "PARTNERSHIP", summary: "A collaboration focused on giving students practical exposure to investing, budgeting, and financial decisions.", image: "https://austinlu1.github.io/Moniqo/Bridge%20Finance%20Network%20.png", url: "", published: true, sortDate: "2026-06-01" },
  { id: "353k-brooklyn", title: "Tutoring at 353K in Brooklyn", date: "July 2026", category: "COMMUNITY", summary: "Moniqo is bringing financial literacy tutoring sessions to 353K and continuing its work in the local community.", image: "https://austinlu1.github.io/Moniqo/353k.png", url: "", published: true, sortDate: "2026-07-01" }
];
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname === "/news" && request.method === "GET") {
      let news = await env.NEWS.get("items", "json");
      if (!news) { news = starterNews; await env.NEWS.put("items", JSON.stringify(news)); }
      return reply({ news: news.filter(item => item.published !== false).sort((a,b) => (b.sortDate || b.date || "").localeCompare(a.sortDate || a.date || "")) });
    }
    if (url.pathname.startsWith("/admin/news")) {
      const token = request.headers.get("Authorization") || "";
      if (!env.ADMIN_TOKEN || token !== `Bearer ${env.ADMIN_TOKEN}`) return reply({ error: "Unauthorized" }, 401);
      let news = await env.NEWS.get("items", "json");
      if (!news) { news = starterNews; await env.NEWS.put("items", JSON.stringify(news)); }
      if (url.pathname === "/admin/news" && request.method === "GET") return reply({ news });
      if (url.pathname === "/admin/news" && request.method === "POST") {
        const item = await request.json();
        if (!item.title || !item.summary) return reply({ error: "title and summary are required" }, 400);
        item.id = item.id || crypto.randomUUID(); item.published = item.published !== false; item.sortDate = item.sortDate || new Date().toISOString();
        const index = news.findIndex(existing => existing.id === item.id);
        if (index >= 0) news[index] = item; else news.unshift(item);
        await env.NEWS.put("items", JSON.stringify(news)); return reply({ success: true, item });
      }
      const id = url.pathname.split("/").pop();
      if (request.method === "DELETE" && id && id !== "news") {
        const before = news.length; news = news.filter(item => item.id !== id); await env.NEWS.put("items", JSON.stringify(news));
        return reply({ success: true, deleted: before !== news.length });
      }
    }
    return reply({ error: "Not found" }, 404);
  }
};
