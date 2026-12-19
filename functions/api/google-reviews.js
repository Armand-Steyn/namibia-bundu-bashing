/* Google reviews for the home page carousel.
   Runs on Cloudflare Pages (served at /api/google-reviews). It asks Google's official
   Places API for the business rating and the (up to 5) reviews Google picks, and keeps
   the answer for 12 hours, so Google is asked only a few times a day (well inside the
   free monthly allowance).

   Needs two settings in Cloudflare Pages > Settings > Variables and secrets:
     GOOGLE_PLACES_KEY  the API key from Google Cloud (type: Secret)
     GOOGLE_PLACE_ID    the Place ID of the Google Business Profile
   Without them it answers {"reviews": []} and the site shows only its own reviews. */

const HOURS = 12;

export async function onRequestGet(context) {
  const { env, request, waitUntil } = context;
  const key = env.GOOGLE_PLACES_KEY, placeId = env.GOOGLE_PLACE_ID;
  if (!key || !placeId) return reply({ reviews: [], note: "not set up" }, 300);

  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/google-reviews?cache=" + encodeURIComponent(placeId), request.url).toString());
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  let data;
  try {
    const r = await fetch("https://places.googleapis.com/v1/places/" + encodeURIComponent(placeId) + "?languageCode=en", {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews"
      }
    });
    if (!r.ok) return reply({ reviews: [], note: "google " + r.status }, 300);
    data = await r.json();
  } catch (e) {
    return reply({ reviews: [], note: "google unreachable" }, 300);
  }

  const out = {
    rating: data.rating || null,
    count: data.userRatingCount || 0,
    url: data.googleMapsUri || null,
    reviews: (data.reviews || [])
      .filter(function (v) { return v.text && v.text.text; })
      .map(function (v) {
        const a = v.authorAttribution || {};
        return {
          name: a.displayName || "Google user",
          profile: a.uri || null,
          photo: a.photoUri || null,
          rating: v.rating || 5,
          when: v.relativePublishTimeDescription || "",
          time: v.publishTime || null,
          text: v.text.text,
          link: v.googleMapsUri || null
        };
      })
  };
  const res = reply(out, HOURS * 3600);
  waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}

function reply(obj, seconds) {
  return new Response(JSON.stringify(obj), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=" + seconds
    }
  });
}
