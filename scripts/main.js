// Set this to the deployed Cloudflare Worker URL after completing api/README.md.
const MONIQO_NEWS_API = "https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/news";
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
if (menuButton && nav) menuButton.addEventListener("click", () => { const open = nav.classList.toggle("open"); menuButton.setAttribute("aria-expanded", String(open)); });
const year = document.querySelector("#year"); if (year) year.textContent = new Date().getFullYear();

function escapeHTML(value = "") { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function safeURL(value) { try { const url = new URL(value, location.href); return ["http:","https:"].includes(url.protocol) ? url.href : ""; } catch { return ""; } }
async function loadNews() {
  const list = document.querySelector("#news-list"); if (!list) return;
  try {
    const response = await fetch(MONIQO_NEWS_API, { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error("News API returned " + response.status);
    const data = await response.json();
    const items = Array.isArray(data) ? data : data.news;
    if (!Array.isArray(items) || !items.length) { list.innerHTML = '<p class="news-loading">New Moniqo updates will appear here.</p>'; return; }
    list.innerHTML = items.filter(item => item.published !== false).slice(0, 6).map(item => {
      const image = safeURL(item.image || ""); const link = safeURL(item.url || "");
      return `<article class="news-card">${image ? `<img src="${image}" alt="">` : ""}<div class="news-card-content"><div class="news-meta">${escapeHTML(item.date || "MONIQO UPDATE")} · ${escapeHTML(item.category || "NEWS")}</div><h3>${escapeHTML(item.title || "Moniqo update")}</h3><p>${escapeHTML(item.summary || "")}</p>${link ? `<a href="${link}" target="_blank" rel="noopener">READ MORE ↗</a>` : ""}</div></article>`;
    }).join("");
  } catch (error) { console.warn("Could not load Moniqo news:", error); list.innerHTML = ""; const message = document.querySelector("#news-error"); if (message) message.hidden = false; }
}
loadNews();
