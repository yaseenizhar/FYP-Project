const path = require('path');
const crypto = require('crypto');
const axios = require('axios');
const cheerio = require('cheerio');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');

const BASE_URL = 'https://www.pakwheels.com';
const PAKWHEELS_SELLER_EMAIL = 'listings@pakwheels.imported';
const PAKWHEELS_SELLER_NAME = 'PakWheels';
const SEED_BATCH = 'pakwheels-390-v1';
const TARGET_PER_MAKE = 30;
const MAX_PAGES_PER_BRAND = 25;
const DEFAULT_DELAY_MS = 1200;
const REQUEST_TIMEOUT_MS = 30000;
const MAX_RETRIES = 2;

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
};

const MAKES = [
  { key: 'mk_toyota', make: 'Toyota', brands: [{ slug: 'toyota', id: 33 }] },
  { key: 'mk_honda', make: 'Honda', brands: [{ slug: 'honda', id: 14 }] },
  { key: 'mk_suzuki', make: 'Suzuki', brands: [{ slug: 'suzuki', id: 32 }] },
  { key: 'mk_kia', make: 'Kia', brands: [{ slug: 'kia', id: 19 }] },
  { key: 'mk_hyundai', make: 'Hyundai', brands: [{ slug: 'hyundai', id: 15 }] },
  { key: 'mk_nissan', make: 'Nissan', brands: [{ slug: 'nissan', id: 26 }] },
  { key: 'mk_mitsubishi', make: 'Mitsubishi', brands: [{ slug: 'mitsubishi', id: 25 }] },
  { key: 'mk_bmw', make: 'BMW', brands: [{ slug: 'bmw', id: 8 }] },
  { key: 'mk_mercedes-benz', make: 'Mercedes-Benz', brands: [{ slug: 'mercedes-benz', id: 23 }] },
  { key: 'mk_audi', make: 'Audi', brands: [{ slug: 'audi', id: 41 }] },
  { key: 'mk_ford', make: 'Ford', brands: [{ slug: 'ford', id: 44 }] },
  { key: 'mk_chevrolet', make: 'Chevrolet', brands: [{ slug: 'chevrolet', id: 10 }] },
  {
    key: 'mk_other',
    make: 'Other',
    brands: [
      { slug: 'mg', id: 121559 },
      { slug: 'haval', id: 714237 },
      { slug: 'changan', id: 47 },
      { slug: 'proton', id: 27977 },
      { slug: 'daihatsu', id: 12 },
      { slug: 'chery', id: 48 },
      { slug: 'deepal', id: 2779733 },
      { slug: 'jaecoo', id: 2981422 },
      { slug: 'byd', id: 2783248 },
      { slug: 'faw', id: 56 },
    ],
  },
];

const OTHER_BRAND_LABELS = {
  mg: 'MG',
  haval: 'Haval',
  changan: 'Changan',
  proton: 'Proton',
  daihatsu: 'Daihatsu',
  chery: 'Chery',
  deepal: 'Deepal',
  jaecoo: 'Jaecoo',
  byd: 'BYD',
  faw: 'FAW',
};

const PROVINCES = {
  Karachi: 'Sindh',
  Hyderabad: 'Sindh',
  Lahore: 'Punjab',
  Faisalabad: 'Punjab',
  Multan: 'Punjab',
  Rawalpindi: 'Punjab',
  Gujranwala: 'Punjab',
  Sialkot: 'Punjab',
  Islamabad: 'Islamabad Capital Territory',
  Peshawar: 'Khyber Pakhtunkhwa',
  Quetta: 'Balochistan',
};

const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'electric', 'cng', 'lpg'];
const TRANSMISSIONS = ['automatic', 'manual'];
const BODY_TYPES = ['sedan', 'suv', 'hatchback', 'coupe', 'pickup', 'van', 'wagon', 'other'];
const COLOR_WORDS = ['white', 'black', 'silver', 'grey', 'gray', 'blue', 'red', 'maroon', 'gold', 'champagne', 'beige', 'green', 'bronze'];

const args = process.argv.slice(2);
const delayMs = Number.parseInt(args.find((a) => a.startsWith('--delay='))?.split('=')[1], 10) || DEFAULT_DELAY_MS;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeFuel(value) {
  const text = cleanText(value).toLowerCase();
  if (!text) return null;
  if (text.includes('gasoline')) return 'petrol';
  return FUEL_TYPES.find((type) => text.includes(type)) || null;
}

function normalizeTransmission(value) {
  const text = cleanText(value).toLowerCase();
  if (!text) return null;
  if (text.includes('manual')) return 'manual';
  if (/(automatic|auto|cvt|dct|tiptronic|amt|prosmatec)/.test(text)) return 'automatic';
  return null;
}

function normalizeBodyType(text) {
  const value = cleanText(text).toLowerCase();
  if (/(hilux|revo|ranger|navara|l200|triton|pickup|d-max|dmax)/.test(value)) return 'pickup';
  if (/(land cruiser|prado|fortuner|sportage|tucson|pajero|patrol|sorento|santa fe|outlander|x-trail|qashqai|juke|h6|jolion|h9|x70|x50|hs|zs|vezel|hr-v|br-v|cr-v|ritviz|grand vitara|vitara|brezza|ev6|ioniq|z4|mustang mach-e|captiva|equinox|tracker|tiggo|coolray|x55|terios)/.test(value)) return 'suv';
  if (/(hiace|hi-ace|coaster|carry|bolan|every|serena|elgrand|viano|carnival|canter|shehzore|k01|karvaan|xenia|ortlando|orlando|transit)/.test(value)) return 'van';
  if (/(alto|mehran|cultus|wagon r|swift|picanto|vitz|passo|aqua|dayz|note|mirage|ek wagon|spark|joy|figo|i20|i10|fit|grace|320i?\b|118i|120i|a1|a3|gla|q2|mini)/.test(value)) return 'hatchback';
  if (/(mustang|camaro|zl1|slk|sl |coupe|civic type r|tt |brz|86)/.test(value)) return 'coupe';
  if (/(stepwgn|freed|airwave|wagon|avant|sylphy wingroad)/.test(value)) return 'wagon';
  if (/(sedan|corolla|yaris|altis|grande|civic|accord|city|elantra|sonata|cerato|rio|optima|lancer|galant|sunny|tiida|march|sylphy|c class|e class|s class|a4|a6|a8|520|530|730|3 series|5 series|7 series|bmw|audi|mercedes|alsvin|saga|arrizo|malibu|cruze|aveo|nexia|optra|impala|mondeo|fusion|focus|tauros|uve)/.test(value)) return 'sedan';
  return 'other';
}

function parsePrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value);
  const text = cleanText(value).toLowerCase().replace(/,/g, '');
  const match = text.match(/([\d.]+)\s*(crore|lakh|lac|million|m)?/);
  if (!match) return null;
  let amount = Number(match[1]);
  if (!Number.isFinite(amount)) return null;
  const unit = match[2];
  if (unit === 'crore') amount *= 10000000;
  if (unit === 'lakh' || unit === 'lac') amount *= 100000;
  if (unit === 'million' || unit === 'm') amount *= 1000000;
  return Math.round(amount);
}

function parseNumber(value) {
  const match = String(value || '').match(/[\d,]+/);
  return match ? Number(match[0].replace(/,/g, '')) : null;
}

function parseYear(value) {
  const match = String(value || '').match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function parseJsonLd($, element) {
  const raw = $(element).find('script[type="application/ld+json"]').first().html();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed[0] || {} : parsed;
  } catch {
    return {};
  }
}

function parseGa4Event($, element) {
  const raw = $(element).find('[data-ga4-event]').first().attr('data-ga4-event');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (/^data:/i.test(url)) return false;
  if (/(blank|placeholder|loading|spacer|transparent|1x1|grey\.gif)/i.test(url)) return false;
  return /^https?:\/\//i.test(url);
}

function parseImages($, element, jsonLd) {
  const urls = [];
  const rawGallery = $(element).find('[data-galleryinfo]').first().attr('data-galleryinfo');
  if (rawGallery) {
    try {
      const items = JSON.parse(rawGallery);
      for (const item of items) {
        const candidate = item && (item.src || item.original || item.url);
        if (isValidImageUrl(candidate)) urls.push(candidate);
      }
    } catch {}
  }

  const candidates = [
    ...(Array.isArray(jsonLd.image) ? jsonLd.image : [jsonLd.image]),
    $(element).find('img[data-original]').first().attr('data-original'),
    $(element).find('img[data-src]').first().attr('data-src'),
    $(element).find('img').first().attr('src'),
  ];
  for (const candidate of candidates) {
    if (isValidImageUrl(candidate)) urls.push(candidate);
  }

  return [...new Set(urls)].slice(0, 12).map((url) => ({ url, publicId: null }));
}

function stripLeadingMake(value, make) {
  let result = cleanText(value);
  const variants = [make, make.replace(/-/g, ' ')].filter(Boolean);
  for (const variant of variants) {
    const pattern = new RegExp(`^\\s*${escapeRegex(variant)}\\b\\s*`, 'i');
    if (pattern.test(result)) return cleanText(result.replace(pattern, ''));
  }
  return result;
}

function parseModelAndVariant(title, make, ga4) {
  const ga4Model = cleanText(ga4.item_category3);
  const ga4Variant = cleanText(ga4.item_category4);
  if (ga4Model) return { model: ga4Model, variant: ga4Variant || undefined };

  const source = cleanText(title);
  const yearMatch = source.match(/\b(19|20)\d{2}\b/);
  const beforeYear = yearMatch ? source.slice(0, yearMatch.index) : source;
  const afterYear = yearMatch ? source.slice(yearMatch.index + 4) : '';
  const model = stripLeadingMake(beforeYear, make) || cleanText(beforeYear);
  const variant = cleanText(afterYear.replace(/\bfor\s+sale\b.*$/i, ''));
  return { model, variant: variant || undefined };
}

function parseColor(text) {
  const match = cleanText(text).match(new RegExp(`\\b(${COLOR_WORDS.join('|')})\\b`, 'i'));
  return match ? match[1].charAt(0).toUpperCase() + match[1].slice(1) : 'Not Specified';
}

async function fetchPage(url) {
  let lastError = null;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await axios.get(url, { headers: HEADERS, timeout: REQUEST_TIMEOUT_MS });
      const html = String(response.data || '');
      if (/(captcha|are you a robot|access denied|checking your browser)/i.test(html.slice(0, 4000)) && !$hasListings(html)) {
        const error = new Error('Bot check / captcha page returned');
        error.status = response.status;
        error.isBotCheck = true;
        throw error;
      }
      return html;
    } catch (error) {
      lastError = error;
      const status = error.response && error.response.status;
      if (error.isBotCheck || status === 403 || status === 404 || status === 429) break;
      if (attempt < MAX_RETRIES) await sleep(1200 * attempt);
    }
  }
  throw lastError;
}

function $hasListings(html) {
  return /data-listing-id/.test(html);
}

function parseListing($, element, category, brand) {
  const jsonLd = parseJsonLd($, element);
  const ga4 = parseGa4Event($, element);
  const sourceId = cleanText($(element).attr('data-listing-id'));
  const href = cleanText($(element).find('a.car-name').attr('href') || $(element).find('a.ad-detail-path').attr('href'));
  const sourceUrl = href ? (href.startsWith('http') ? href : `${BASE_URL}${href}`) : cleanText(jsonLd.offers && jsonLd.offers.url);
  const title = cleanText($(element).find('.search-title h3').first().text() || $(element).find('[data-ad-title]').first().attr('data-ad-title') || jsonLd.name);
  const infoItems = $(element).find('.search-vehicle-info-2 li').map((_, item) => cleanText($(item).text())).get().filter(Boolean);
  const cityItems = $(element).find('.search-vehicle-info li').map((_, item) => cleanText($(item).text())).get().filter(Boolean);

  const actualBrand = cleanText(ga4.item_category2 || jsonLd.brand?.name || jsonLd.manufacturer || brand.label);
  const normalizedBrand = actualBrand.toLowerCase().replace(/\s+/g, '-');
  if (category.make !== 'Other' && normalizedBrand !== brand.slug && !normalizedBrand.includes(brand.slug)) return null;

  const year = parseYear(jsonLd.modelDate) || parseYear(infoItems.find((item) => /^(19|20)\d{2}$/.test(item))) || parseYear(title);
  const price = parsePrice(jsonLd.offers && jsonLd.offers.price) || parsePrice($(element).find('[data-price]').first().attr('data-price')) || parsePrice($(element).find('.price-details').first().text());
  const mileage = parseNumber(jsonLd.mileageFromOdometer) || parseNumber(infoItems.find((item) => /\bkm\b/i.test(item))) || 0;
  const fuelType = normalizeFuel(jsonLd.fuelType || infoItems.find((item) => normalizeFuel(item)));
  const transmission = normalizeTransmission(jsonLd.vehicleTransmission || infoItems.find((item) => normalizeTransmission(item)));
  const city = cleanText(ga4.city || cityItems[0] || title.match(/for sale in ([A-Za-z\s]+)$/i)?.[1]);
  const engineRaw = cleanText(jsonLd.vehicleEngine?.engineDisplacement || infoItems.find((item) => /\bcc\b/i.test(item)));
  const engineCapacity = /\d/.test(engineRaw) ? engineRaw : undefined;

  if (!sourceId || !sourceUrl || !title || !year || !price || !fuelType || !transmission || !city) return null;

  const displayMake = category.make === 'Other' ? `${OTHER_BRAND_LABELS[brand.slug] || actualBrand} ` : '';
  const { model, variant } = parseModelAndVariant(title, category.make === 'Other' ? '' : category.make, ga4);
  const resolvedModel = cleanText(`${displayMake}${model}`);
  if (!resolvedModel) return null;

  const images = parseImages($, element, jsonLd);
  if (!images.length) return null;

  const summary = cleanText(jsonLd.description || title);
  const specLine = [engineCapacity, fuelType.charAt(0).toUpperCase() + fuelType.slice(1), transmission.charAt(0).toUpperCase() + transmission.slice(1), mileage ? `${mileage.toLocaleString('en-PK')} km` : null].filter(Boolean).join(' · ');
  const description = specLine ? `${summary}\n${specLine}` : summary;

  return {
    seller: null,
    title,
    make: category.make,
    model: resolvedModel,
    variant,
    year,
    price,
    mileage,
    fuelType,
    transmission,
    engineCapacity,
    color: parseColor(`${title} ${variant || ''}`),
    bodyType: normalizeBodyType(`${title} ${resolvedModel} ${variant || ''}`),
    city,
    province: PROVINCES[city] || undefined,
    description,
    images,
    condition: 'used',
    status: 'active',
    source: 'pakwheels',
    sourceId,
    sourceUrl,
    seedBatch: SEED_BATCH,
    specs: {
      year,
      mileage: mileage ? `${mileage.toLocaleString('en-PK')} km` : null,
      fuelType: fuelType.charAt(0).toUpperCase() + fuelType.slice(1),
      transmission: transmission.charAt(0).toUpperCase() + transmission.slice(1),
      engineDisplacement: engineCapacity || null,
      brand: actualBrand,
      source: 'pakwheels',
    },
    scrapedAt: new Date(),
  };
}

function brandUrl(brand, page) {
  return `${BASE_URL}/used-cars/${brand.slug}/${brand.id}${page > 1 ? `?page=${page}` : ''}`;
}

async function collectForCategory(category, sellerId, known, target) {
  const collected = new Map();
  const errors = [];
  const brandPages = Object.fromEntries(category.brands.map((brand) => [brand.slug, 1]));
  const brandCounts = Object.fromEntries(category.brands.map((brand) => [brand.slug, 0]));
  const maxPerBrand = category.make === 'Other' ? Math.ceil(target / 5) : Infinity;
  let requests = 0;

  while (collected.size < target) {
    const activeBrands = category.brands.filter((brand) => (brandPages[brand.slug] || 1) <= MAX_PAGES_PER_BRAND);
    if (!activeBrands.length) break;

    for (const brand of activeBrands) {
      if (collected.size >= target) break;
      const page = brandPages[brand.slug] || 1;
      const url = brandUrl(brand, page);
      requests += 1;

      let html;
      try {
        html = await fetchPage(url);
      } catch (error) {
        const detail = `[${category.make}/${brand.slug} page ${page}] HTTP ${error.response?.status || 'network'} ${error.message}`;
        errors.push(detail);
        console.warn(`[import][${category.make}] ${detail}`);
        brandPages[brand.slug] = MAX_PAGES_PER_BRAND + 1;
        continue;
      }

      const $ = cheerio.load(html);
      const elements = $('li[data-listing-id]');
      if (!elements.length) {
        brandPages[brand.slug] = MAX_PAGES_PER_BRAND + 1;
        continue;
      }

      let parsedCount = 0;
      elements.each((_, element) => {
        if (collected.size >= target || brandCounts[brand.slug] >= maxPerBrand) return;
        const listing = parseListing($, element, category, brand);
        if (!listing || collected.has(listing.sourceId)) return;
        if (known.ids.has(listing.sourceId) || known.urls.has(listing.sourceUrl)) return;
        collected.set(listing.sourceId, { ...listing, seller: sellerId });
        known.ids.add(listing.sourceId);
        known.urls.add(listing.sourceUrl);
        brandCounts[brand.slug] += 1;
        parsedCount += 1;
      });

      console.log(`[import][${category.make}/${brand.slug}] page ${page}: ${elements.length} ads, ${parsedCount} new valid (total ${collected.size}/${target})`);
      brandPages[brand.slug] = brandCounts[brand.slug] >= maxPerBrand ? MAX_PAGES_PER_BRAND + 1 : page + 1;
      await sleep(delayMs + Math.floor(Math.random() * 300));
    }

    if (Object.values(brandPages).every((page) => page > MAX_PAGES_PER_BRAND)) break;
  }

  return { listings: [...collected.values()].slice(0, target), requests, errors };
}

async function saveListings(listings) {
  if (!listings.length) return [];
  const sourceIds = listings.map((item) => item.sourceId);
  const urls = listings.map((item) => item.sourceUrl);
  const existing = await Vehicle.find({
    $or: [{ seedBatch: SEED_BATCH }, { sourceId: { $in: sourceIds } }, { sourceUrl: { $in: urls } }],
  }).select('sourceId sourceUrl seedBatch').lean();

  const existingIds = new Set(existing.map((item) => item.sourceId));
  const existingUrls = new Set(existing.map((item) => item.sourceUrl));
  const pending = listings.filter((item) => !existingIds.has(item.sourceId) && !existingUrls.has(item.sourceUrl));
  if (!pending.length) return [];

  try {
    return await Vehicle.insertMany(pending, { ordered: false, runValidators: true });
  } catch (error) {
    if (error.name === 'MongoBulkWriteError' || error.code === 11000) {
      const nonDuplicate = (error.writeErrors || []).filter((item) => item.code !== 11000);
      if (nonDuplicate.length) throw error;
      return error.insertedDocs || [];
    }
    throw error;
  }
}

async function getPakWheelsSeller() {
  const existing = await User.findOne({ email: PAKWHEELS_SELLER_EMAIL });
  if (existing) return existing;
  return User.create({
    name: PAKWHEELS_SELLER_NAME,
    email: PAKWHEELS_SELLER_EMAIL,
    password: crypto.randomBytes(32).toString('hex'),
    role: 'seller',
    city: 'Pakistan',
  });
}

async function main() {
  const startedAt = Date.now();
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured in server/.env');
  await connectDB();

  try {
    const seller = await getPakWheelsSeller();
    console.log(`[import] Seller: ${seller.name} (${seller._id})`);
    console.log(`[import] Batch: ${SEED_BATCH}, target: ${TARGET_PER_MAKE} per make, delay: ${delayMs}ms`);

    const existingDocs = await Vehicle.find({}).select('sourceId sourceUrl seedBatch make').lean();
    const known = {
      ids: new Set(existingDocs.map((doc) => doc.sourceId).filter(Boolean)),
      urls: new Set(existingDocs.map((doc) => doc.sourceUrl).filter(Boolean)),
    };
    const batchCounts = {};
    for (const doc of existingDocs) {
      if (doc.seedBatch === SEED_BATCH) batchCounts[doc.make] = (batchCounts[doc.make] || 0) + 1;
    }

    let totalInserted = 0;
    const summary = [];

    for (const category of MAKES) {
      const missing = Math.max(0, TARGET_PER_MAKE - (batchCounts[category.make] || 0));
      if (!missing) {
        console.log(`\n[import] Skipping ${category.make} (${category.key}) — already ${TARGET_PER_MAKE}/${TARGET_PER_MAKE}`);
        summary.push({ make: category.make, found: 0, inserted: 0, requests: 0, errors: [] });
        continue;
      }
      console.log(`\n[import] Fetching ${category.make} (${category.key}), need ${missing} new listings`);
      const { listings, requests, errors } = await collectForCategory(category, seller._id, known, missing);
      const inserted = await saveListings(listings);
      totalInserted += inserted.length;
      summary.push({ make: category.make, found: listings.length, inserted: inserted.length, requests, errors });
      console.log(`[import][${category.make}] Found ${listings.length}/${missing}, inserted ${inserted.length}, requests ${requests}${errors.length ? `, errors ${errors.length}` : ''}`);
      await sleep(delayMs + Math.floor(Math.random() * 300));
    }

    console.log('\n[import] SUMMARY (inserted this run):');
    for (const row of summary) console.log(`  ${row.make}: ${row.inserted}`);

    const byMake = await Vehicle.aggregate([
      { $match: { seedBatch: SEED_BATCH, status: 'active' } },
      { $group: { _id: '$make', count: { $sum: 1 } } },
    ]);
    const countByMake = Object.fromEntries(byMake.map((row) => [row._id, row.count]));
    console.log(`[import] FINAL BATCH COUNTS (${SEED_BATCH}):`);
    let totalBatch = 0;
    for (const category of MAKES) {
      const count = countByMake[category.make] || 0;
      totalBatch += count;
      console.log(`  ${category.make}: ${count}`);
    }
    console.log(`[import] TOTAL INSERTED THIS RUN: ${totalInserted}`);
    console.log(`[import] TOTAL BATCH IN DB: ${totalBatch} (expected ${MAKES.length * TARGET_PER_MAKE})`);
    console.log(`[import] TOTAL VEHICLES IN DB: ${await Vehicle.countDocuments({})}`);
    console.log(`[import] Duration: ${Math.round((Date.now() - startedAt) / 1000)}s`);
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}

main().catch(async (error) => {
  console.error(`[import] Failed: ${error.message}`);
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  process.exitCode = 1;
});
