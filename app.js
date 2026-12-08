// YouVersion Platform: Verse of the Day (BSB, version 3034)
// Note: this is a static site, so the app key is visible in the page source.
const APP_KEY = "CkyoccQx9VVpzgoPPWsBwffcHQNTJ2xi9uJbPtbQya05Q5MY";
const API = "https://api.youversion.com/v1";
const BSB = 3034;
const headers = { "X-YVP-App-Key": APP_KEY };

const refEl = document.getElementById("reference");
const verseEl = document.getElementById("verse");
const dateEl = document.getElementById("date");
const attrEl = document.getElementById("attribution");

// Day of the year (1-366) in the visitor's local time
function dayOfYear(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000);
}

async function getJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

async function load() {
  const now = new Date();
  dateEl.textContent = now.toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  try {
    const votd = await getJson(`${API}/verse-of-the-days/${dayOfYear(now)}`);
    const [passage, bible] = await Promise.all([
      getJson(`${API}/bibles/${BSB}/passages/${encodeURIComponent(votd.passage_id)}`),
      getJson(`${API}/bibles/${BSB}`),
    ]);

    refEl.textContent = passage.reference;
    verseEl.classList.remove("loading");
    verseEl.textContent = `“${passage.content.trim()}”`;
    attrEl.textContent = `${bible.title} (${bible.abbreviation}) · ${bible.copyright || bible.promotional_content || ""}`.replace(/ · $/, "");
    document.title = `${passage.reference} · Verse of the Day`;
  } catch (err) {
    console.error(err);
    refEl.textContent = "Verse of the Day";
    verseEl.classList.remove("loading");
    verseEl.innerHTML = '<span class="error">We couldn’t load today’s verse. Please try again in a moment.</span>';
  }
}

load();
