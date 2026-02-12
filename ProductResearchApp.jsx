import { useMemo, useState } from "react";

const API_VERSION = "v21.0";
const META_API_BASE = `https://graph.facebook.com/${API_VERSION}`;

const styles = {
  app: {
    minHeight: "100vh",
    background: "#0f172a",
    color: "#e2e8f0",
    fontFamily: "Inter, system-ui, sans-serif",
    padding: 24,
  },
  card: {
    maxWidth: 980,
    margin: "0 auto",
    background: "#111827",
    border: "1px solid #334155",
    borderRadius: 12,
    padding: 20,
  },
  row: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
  input: {
    flex: 1,
    minWidth: 220,
    background: "#0b1220",
    border: "1px solid #334155",
    borderRadius: 8,
    color: "#e2e8f0",
    padding: "10px 12px",
  },
  button: {
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: 8,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 600,
  },
  muted: { color: "#94a3b8", fontSize: 13 },
};

const safeJson = async (res) => {
  try {
    return await res.json();
  } catch {
    return null;
  }
};

const mapAdsResponse = (data, country) => {
  const ads = data?.data ?? [];
  const advertisersMap = new Map();

  for (const ad of ads) {
    const name = ad.page_name || "Onbekend";
    const current = advertisersMap.get(name) ?? {
      name,
      pageId: ad.page_id || null,
      ads: 0,
      platforms: new Set(),
      latestStart: ad.ad_delivery_start_time || null,
    };

    current.ads += 1;
    for (const p of ad.publisher_platforms || []) current.platforms.add(p);

    if (ad.ad_delivery_start_time && (!current.latestStart || ad.ad_delivery_start_time > current.latestStart)) {
      current.latestStart = ad.ad_delivery_start_time;
    }

    advertisersMap.set(name, current);
  }

  const advertisers = [...advertisersMap.values()]
    .sort((a, b) => b.ads - a.ads)
    .slice(0, 15)
    .map((a) => ({
      ...a,
      platforms: [...a.platforms],
      pageUrl: a.pageId ? `https://facebook.com/${a.pageId}` : null,
    }));

  return {
    country,
    totalAds: ads.length,
    advertiserCount: advertisersMap.size,
    advertisers,
    pagingNext: data?.paging?.next || null,
  };
};

async function fetchMetaAds({ accessToken, query, country, limit = 50 }) {
  const params = new URLSearchParams({
    access_token: accessToken,
    search_terms: query,
    ad_active_status: "ACTIVE",
    ad_type: "ALL",
    ad_reached_countries: JSON.stringify([country]),
    fields: [
      "id",
      "page_id",
      "page_name",
      "ad_delivery_start_time",
      "ad_delivery_stop_time",
      "publisher_platforms",
      "ad_creative_bodies",
      "ad_creative_link_titles",
      "ad_snapshot_url",
    ].join(","),
    limit: String(limit),
  });

  const response = await fetch(`${META_API_BASE}/ads_archive?${params.toString()}`, {
    method: "GET",
  });

  const data = await safeJson(response);

  if (!response.ok) {
    const message = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Meta Ads API (${country}) fout: ${message}`);
  }

  if (data?.error) {
    throw new Error(`Meta Ads API (${country}) fout: ${data.error.message}`);
  }

  return mapAdsResponse(data, country);
}

export default function ProductResearchApp() {
  const [token, setToken] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const totalAds = useMemo(() => {
    if (!result) return 0;
    return (result.nl?.totalAds || 0) + (result.be?.totalAds || 0);
  }, [result]);

  const onSearch = async () => {
    setError("");
    setResult(null);

    if (!token.trim()) {
      setError("Voeg een Meta access token toe.");
      return;
    }
    if (!query.trim()) {
      setError("Vul een zoekterm in.");
      return;
    }

    setLoading(true);
    try {
      const [nl, be] = await Promise.all([
        fetchMetaAds({ accessToken: token.trim(), query: query.trim(), country: "NL" }),
        fetchMetaAds({ accessToken: token.trim(), query: query.trim(), country: "BE" }),
      ]);

      setResult({ nl, be, searchedAt: new Date().toISOString(), query: query.trim() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Onbekende fout bij ophalen Meta data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.app}>
      <div style={styles.card}>
        <h1 style={{ marginTop: 0 }}>DropScope · AdSpy Repair</h1>
        <p style={styles.muted}>
          Deze versie repareert de AdSpy-functie zodat hij direct data ophaalt uit de Meta Ads Library API
          voor NL en BE.
        </p>

        <div style={{ ...styles.row, marginBottom: 10 }}>
          <input
            style={styles.input}
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Meta Access Token"
          />
        </div>

        <div style={{ ...styles.row, marginBottom: 16 }}>
          <input
            style={styles.input}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bijv. draadloze oordopjes"
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
          />
          <button style={styles.button} onClick={onSearch} disabled={loading}>
            {loading ? "Ophalen..." : "Meta Ads zoeken"}
          </button>
        </div>

        {error ? <p style={{ color: "#f87171" }}>{error}</p> : null}

        {result ? (
          <div>
            <h3 style={{ marginBottom: 4 }}>Resultaten voor "{result.query}"</h3>
            <p style={styles.muted}>Totaal advertenties (NL + BE): {totalAds}</p>

            {[result.nl, result.be].map((countryBlock) => (
              <div key={countryBlock.country} style={{ marginTop: 14, padding: 12, border: "1px solid #334155", borderRadius: 10 }}>
                <strong>{countryBlock.country}</strong>
                <p style={styles.muted}>
                  Ads: {countryBlock.totalAds} · Adverteerders: {countryBlock.advertiserCount}
                </p>
                <ul>
                  {countryBlock.advertisers.slice(0, 8).map((adv) => (
                    <li key={`${countryBlock.country}-${adv.name}`}>
                      {adv.name} — {adv.ads} ads ({adv.platforms.join(", ") || "onbekend"}){" "}
                      {adv.pageUrl ? (
                        <a href={adv.pageUrl} target="_blank" rel="noreferrer" style={{ color: "#93c5fd" }}>
                          pagina
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
