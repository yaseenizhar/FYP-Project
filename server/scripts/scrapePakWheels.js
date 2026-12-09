const path = require('path');
const crypto = require('crypto');
const axios = require('axios');
const cheerio = require('cheerio');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

const BASE_URL = 'https://www.pakwheels.com';
const DEFAULT_MAX_LISTINGS = 500; // safety cap on pages/listings scanned per brand
const DEFAULT_TARGET_NEW = 30; // stop when this many NEW vehicles were inserted for a brand
const REQUEST_TIMEOUT_MS = 30000;
const MAX_RETRIES = 3;
const DEFAULT_PAGE_DELAY_MS = 1500;
const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'electric', 'cng', 'lpg'];
const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
};

// Toyota intentionally excluded by default per project request.
const BRANDS = [
  { make: 'Honda', slug: 'honda', brandId: 14 },
  { make: 'Suzuki', slug: 'suzuki', brandId: 32 },
  { make: 'Kia', slug: 'kia', brandId: 19 },
  { make: 'Hyundai', slug: 'hyundai', brandId: 15 },
  { make: 'Nissan', slug: 'nissan', brandId: 26 },
  { make: 'Mitsubishi', slug: 'mitsubishi', brandId: 25 },
  { make: 'BMW', slug: 'bmw', brandId: 8 },
  { make: 'Mercedes-Benz', slug: 'mercedes-benz', brandId: 23 },
  { make: 'Audi', slug: 'audi', brandId: 41 },
  { make: 'Chevrolet', slug: 'chevrolet', brandId: 10 },
  { make: 'Ford', slug: 'ford', brandId: 44 },
].map((brand) => ({
  ...brand,
  url: `${BASE_URL}/used-cars/${brand.slug}/${brand.brandId}`,
}));

const MAKE_ALIASES = new Map(
  BRANDS.flatMap((brand) => [
    [brand.slug, brand.make],
    [brand.make.toLowerCase(), brand.make],
    [brand.make.replace(/-/g, ' ').toLowerCase(), brand.make],
  ])
);

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const showHelp = args.includes('--help') || args.includes('-h');
const maxListings = getPositiveInteger(getArg('max', process.env.SCRAPER_MAX_LISTINGS), DEFAULT_MAX_LISTINGS);
const targetNew = getPositiveInteger(getArg('new', process.env.SCRAPER_TARGET_NEW || getArg('target-new', '')), DEFAULT_TARGET_NEW);
const pageDelayMs = getPositiveInteger(getArg('delay', process.env.SCRAPER_PAGE_DELAY_MS), DEFAULT_PAGE_DELAY_MS);
const brandSelection = getArg('brands', 'all');

function getArg(name, fallback) {
  const prefix = `--${name}=`;
  const match = args.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : fallback;
}

function printHelp() {
  console.log('Usage: node scripts/scrapePakWheels.js [--brands=honda,suzuki,...|all] [--new=30] [--max=500] [--delay=1500] [--dry-run]');
  console.log('Default brands (Toyota excluded): ' + BRANDS.map((b) => b.slug).join(', '));
  console.log('Env: MONGO_URI or MONGODB_URI, SCRAPER_TARGET_NEW, SCRAPER_MAX_LISTINGS, SCRAPER_PAGE_DELAY_MS');
}

function getPositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toAbsoluteUrl(value) {
  if (!value) return null;
  try {
    return new URL(value, BASE_URL).href;
  } catch {
    return null;
  }
}

function parseYear(value) {
  const match = String(value || '').match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function parseMileage(value) {
  const match = String(value || '').match(/[\d,]+/);
  return match ? Number(match[0].replace(/,/g, '')) : null;
}

function parsePrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value);

  const text = String(value || '').toLowerCase().replace(/,/g, '');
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

function normalizeFuelType(value) {
  const text = String(value || '').toLowerCase();
  if (!text) return null;
  if (text.includes('gasoline')) return 'petrol';
  return FUEL_TYPES.find((fuelType) => text.includes(fuelType)) || null;
}

function normalizeTransmission(value) {
  const text = String(value || '').toLowerCase();
  if (!text) return null;
  if (text.includes('manual')) return 'manual';
  if (/(automatic|auto|cvt|dct|tiptronic|amt)/.test(text)) return 'automatic';
  return null;
}

function resolveBrands(selection) {
  const value = cleanText(selection).toLowerCase() || 'all';

  if (value === 'all') return BRANDS;
  if (value === 'remaining') return BRANDS.filter((brand) => brand.slug !== 'toyota');

  const brands = [];
  for (const key of value.split(',').map((item) => item.trim()).filter(Boolean)) {
    const brand = BRANDS.find(
      (item) => item.slug === key || item.make.toLowerCase() === key || String(item.brandId) === key
    );

    if (!brand) {
      throw new Error(`Unknown brand "${key}". Available brands: ${BRANDS.map((item) => item.slug).join(', ')}`);
    }

    if (!brands.includes(brand)) brands.push(brand);
  }

  if (!brands.length) throw new Error('No brands selected');
  return brands;
}

function parseJsonLd($, element) {
  let result = null;

  $(element)
    .find('script[type="application/ld+json"]')
    .each((_, script) => {
      if (result) return;
      try {
        const parsed = JSON.parse($(script).html());
        const items = Array.isArray(parsed) ? parsed : [parsed];
        const product = items.find((item) => item && (item.offers || item['@type'] === 'Product'));
        if (product) result = product;
      } catch {
        result = null;
      }
    });

  return result || {};
}

function getInfoItems($, element) {
  return $(element)
    .find('.search-vehicle-info-2 li')
    .map((_, item) => cleanText($(item).text()))
    .get()
    .filter(Boolean);
}

function getListingTitle($, element, jsonLd) {
  return (
    cleanText($(element).find('.search-title h3').first().text()) ||
    cleanText($(element).find('[data-ad-title]').first().attr('data-ad-title')) ||
    cleanText(jsonLd.description) ||
    cleanText(jsonLd.name) ||
    cleanText($(element).find('a.car-name').attr('title'))
  );
}

function stripLeadingMake(value, make) {
  let result = cleanText(value);
  const makeVariants = [make, make.replace(/-/g, ' ')].filter(Boolean);

  for (const makeVariant of makeVariants) {
    const pattern = new RegExp(`^\\s*${escapeRegex(makeVariant)}\\b\\s*`, 'i');
    if (pattern.test(result)) {
      result = result.replace(pattern, '');
      break;
    }
  }

  return cleanText(result);
}

function getJsonLdMake(jsonLd) {
  if (!jsonLd.brand) return null;
  if (typeof jsonLd.brand === 'string') return jsonLd.brand;
  if (Array.isArray(jsonLd.brand)) return jsonLd.brand[0] && jsonLd.brand[0].name;
  return jsonLd.brand.name || null;
}

function detectMakeFromTitle(title) {
  const text = cleanText(title).toLowerCase();
  const brand = BRANDS.find((item) => {
    const make = item.make.toLowerCase();
    const spacedMake = item.make.replace(/-/g, ' ').toLowerCase();
    return text.startsWith(`${make} `) || text.startsWith(`${spacedMake} `);
  });

  return brand ? brand.make : null;
}

function normalizeMake(value, fallback) {
  return MAKE_ALIASES.get(cleanText(value).toLowerCase()) || fallback;
}

function parseModelAndVariant(title, make) {
  const source = cleanText(title);
  const yearMatch = source.match(/\b(19|20)\d{2}\b/);
  const modelSource = yearMatch ? source.slice(0, yearMatch.index) : source;
  const model = stripLeadingMake(modelSource, make);
  const variantSource = yearMatch ? source.slice(yearMatch.index + 4) : '';
  const variant = cleanText(variantSource.replace(/\bfor\s+sale\b.*$/i, ''));

  return { model, variant };
}

function parseCity($, element, sourceUrl) {
  const city = cleanText($(element).find('.search-vehicle-info li').first().text());
  if (city) return city;

  const slugMatch = String(sourceUrl || '').match(/for-sale-in-([a-z0-9-]+)-\d+\/?$/i);
  if (!slugMatch) return null;

  return slugMatch[1]
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function parseGalleryImages($, element) {
  const rawGallery = $(element).find('ul.gallery').attr('data-galleryinfo');
  if (rawGallery) {
    try {
      const parsed = JSON.parse(rawGallery);
      const urls = parsed
        .map((item) => (item && item.src ? toAbsoluteUrl(item.src) : null))
        .filter(Boolean);
      if (urls.length) return [...new Set(urls)];
    } catch {}
  }

  const image = $(element).find('img.pic').attr('src') || $(element).find('img').first().attr('src');
  return image ? [toAbsoluteUrl(image)].filter(Boolean) : [];
}

function buildSpecs(jsonLd, infoItems, year, mileage, fuelType, transmission) {
  const engineItem = infoItems.find((item) => /\bcc\b/i.test(item));
  const mileageItem = infoItems.find((item) => /\bkm\b/i.test(item));
  const fuelItem = infoItems.find((item) => normalizeFuelType(item));
  const transmissionItem = infoItems.find((item) => normalizeTransmission(item));
  const jsonEngine = cleanText(jsonLd.vehicleEngine && jsonLd.vehicleEngine.engineDisplacement);

  const additional = infoItems.filter((item) => {
    if (parseYear(item) === year) return false;
    if (/\bkm\b/i.test(item)) return false;
    if (/\bcc\b/i.test(item)) return false;
    if (normalizeFuelType(item)) return false;
    if (normalizeTransmission(item)) return false;
    return true;
  });

  return {
    year,
    mileage: cleanText(jsonLd.mileageFromOdometer) || mileageItem || (mileage ? `${mileage} km` : null),
    fuelType: cleanText(jsonLd.fuelType) || fuelItem || fuelType,
    transmission: cleanText(jsonLd.vehicleTransmission) || transmissionItem || transmission,
    engineDisplacement: /\d/.test(jsonEngine) ? jsonEngine : engineItem || null,
    additional,
    source: 'pakwheels',
  };
}

function parseListing($, element, brand) {
  const jsonLd = parseJsonLd($, element);
  const sourceId = cleanText($(element).attr('data-listing-id'));
  const href = $(element).find('a.car-name').attr('href') || $(element).find('a.ad-detail-path').attr('href');
  const sourceUrl = toAbsoluteUrl(href);
  const title = getListingTitle($, element, jsonLd);
  const listingTitle = cleanText($(element).find('a.car-name').attr('title')) || title;
  const infoItems = getInfoItems($, element);
  const year =
    parseYear(jsonLd.modelDate) ||
    parseYear(infoItems.find((item) => /^(19|20)\d{2}$/.test(item))) ||
    parseYear(title);
  const price =
    parsePrice(jsonLd.offers && jsonLd.offers.price) ||
    parsePrice($(element).find('[data-price]').first().attr('data-price')) ||
    parsePrice($(element).find('.price-details').first().text());
  const mileage =
    parseMileage(jsonLd.mileageFromOdometer) ||
    parseMileage(infoItems.find((item) => /\bkm\b/i.test(item))) ||
    0;
  const fuelType =
    normalizeFuelType(jsonLd.fuelType) || normalizeFuelType(infoItems.find((item) => normalizeFuelType(item)));
  const transmission =
    normalizeTransmission(jsonLd.vehicleTransmission) ||
    normalizeTransmission(infoItems.find((item) => normalizeTransmission(item)));
  const city = parseCity($, element, sourceUrl);
  const make = normalizeMake(getJsonLdMake(jsonLd), detectMakeFromTitle(title) || brand.make);
  const { model, variant } = parseModelAndVariant(listingTitle, make);
  const images = parseGalleryImages($, element);

  if (!sourceId || !sourceUrl || !title || !make || !model || !year || !price || !fuelType || !transmission || !city) {
    return null;
  }

  return {
    sourceId,
    sourceUrl,
    title,
    make,
    model,
    variant,
    year,
    price,
    mileage,
    fuelType,
    transmission,
    city,
    condition: 'used',
    status: 'active',
    description: cleanText(jsonLd.description) || title,
    images: images.map((url) => ({ url })),
    specs: buildSpecs(jsonLd, infoItems, year, mileage, fuelType, transmission),
  };
}

function parseListingPage(html, brand) {
  const $ = cheerio.load(html);
  const listings = [];

  $('li[data-listing-id]').each((_, element) => {
    const listing = parseListing($, element, brand);
    if (listing) listings.push(listing);
  });

  const nextHref =
    $('link[rel="next"]').first().attr('href') || $('a[rel="next"]').first().attr('href');

  return {
    listings,
    nextUrl: toAbsoluteUrl(nextHref),
  };
}

async function fetchPage(url) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await axios.get(url, {
        headers: REQUEST_HEADERS,
        timeout: REQUEST_TIMEOUT_MS,
      });
      return response.data;
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        const retryAfter = Number(error.response && error.response.headers && error.response.headers['retry-after']);
        const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : 1000 * 2 ** (attempt - 1);
        console.warn(`[scraper] Request failed (${attempt}/${MAX_RETRIES}) for ${url}; retrying in ${waitMs}ms`);
        await sleep(waitMs);
      }
    }
  }

  throw lastError;
}

async function getSystemSeller() {
  const email = cleanText(process.env.SCRAPER_SELLER_EMAIL || 'pakwheels-imports@automarket.local').toLowerCase();
  const existingSeller = await User.findOne({ email });
  if (existingSeller) return existingSeller;

  const seller = await User.create({
    name: cleanText(process.env.SCRAPER_SELLER_NAME || 'PakWheels Imports'),
    email,
    password: process.env.SCRAPER_SELLER_PASSWORD || crypto.randomBytes(32).toString('hex'),
    role: 'seller',
    city: cleanText(process.env.SCRAPER_SELLER_CITY || 'Pakistan'),
  });

  console.log(`[scraper] Created system seller ${email}`);
  return seller;
}

async function findExistingListing(listing) {
  const or = [];
  if (listing.sourceId) or.push({ sourceId: listing.sourceId });
  if (listing.sourceUrl) or.push({ sourceUrl: listing.sourceUrl });
  if (listing.title && listing.year && listing.price && listing.make) {
    or.push({
      make: listing.make,
      title: listing.title,
      year: listing.year,
      price: listing.price,
    });
  }
  if (!or.length) return null;
  return Vehicle.findOne({ $or: or }).select('_id sourceId').lean();
}

async function saveListing(listing, sellerId) {
  const { sourceId, ...data } = listing;
  const existing = await findExistingListing(listing);
  if (existing) {
    return { inserted: 0, updated: 0, matched: 1, skippedExisting: true };
  }

  const result = await Vehicle.updateOne(
    { sourceId },
    {
      $setOnInsert: {
        ...data,
        source: 'pakwheels',
        sourceId,
        scrapedAt: new Date(),
        seller: sellerId,
        views: 0,
        status: 'active',
      },
    },
    {
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  return {
    inserted: result.upsertedCount || (result.upsertedId ? 1 : 0),
    updated: 0,
    matched: result.matchedCount || 0,
    skippedExisting: false,
  };
}

async function scrapeBrand(brand, sellerId) {
  let nextUrl = brand.url;
  let pageNumber = 0;
  let saved = 0;
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let existing = 0;
  const seenIds = new Set();

  while (nextUrl && inserted < targetNew && saved < maxListings) {
    pageNumber += 1;
    console.log(`[scraper][${brand.make}] Fetching page ${pageNumber}: ${nextUrl}`);

    let html;
    try {
      html = await fetchPage(nextUrl);
    } catch (error) {
      console.error(`[scraper][${brand.make}] Failed to fetch page ${pageNumber}: ${error.message}`);
      break;
    }

    const page = parseListingPage(html, brand);

    if (!page.listings.length) {
      console.warn(`[scraper][${brand.make}] No valid listings found on page ${pageNumber}; stopping`);
      break;
    }

    for (const listing of page.listings) {
      if (inserted >= targetNew || saved >= maxListings) break;
      if (seenIds.has(listing.sourceId)) continue;

      seenIds.add(listing.sourceId);

      if (dryRun) {
        console.log(JSON.stringify(listing, null, 2));
        saved += 1;
        inserted += 1; // count as "new" in dry-run
        continue;
      }

      try {
        const r = await saveListing(listing, sellerId);
        inserted += r.inserted;
        updated += r.updated;
        if (r.skippedExisting) existing += 1;
        if (!r.skippedExisting) saved += 1;
      } catch (error) {
        skipped += 1;
        console.warn(`[scraper][${brand.make}] Failed to save ${listing.sourceId}: ${error.message}`);
      }
    }

    console.log(
      `[scraper][${brand.make}] Page ${pageNumber}: ${page.listings.length} parsed, ${inserted} new inserted, ${existing} already existed, ${skipped} errors (target ${targetNew})`
    );

    nextUrl = inserted < targetNew && saved < maxListings ? page.nextUrl : null;

    if (nextUrl) {
      await sleep(pageDelayMs + Math.floor(Math.random() * pageDelayMs));
    }
  }

  return { brand: brand.make, saved, inserted, updated, skipped, existing, pages: pageNumber, seen: seenIds.size, targetNew };
}

async function scrapeBrands(brands, sellerId) {
  const results = [];

  for (let index = 0; index < brands.length; index += 1) {
    const brand = brands[index];
    console.log(`[scraper] Starting ${brand.make}: ${brand.url}`);

    try {
      const result = await scrapeBrand(brand, sellerId);
      results.push(result);
      console.log(
        `[scraper][${brand.make}] Finished: ${result.saved} saved, ${result.skipped} skipped, ${result.pages} pages`
      );
    } catch (error) {
      results.push({ brand: brand.make, saved: 0, inserted: 0, updated: 0, skipped: 0, pages: 0, seen: 0, error: error.message });
      console.error(`[scraper][${brand.make}] Failed: ${error.message}`);
    }

    if (index < brands.length - 1) {
      await sleep(pageDelayMs + Math.floor(Math.random() * pageDelayMs));
    }
  }

  return results;
}

async function main() {
  const startedAt = Date.now();
  const brands = resolveBrands(brandSelection);

  console.log(`[scraper] Selected ${brands.length} brand(s): ${brands.map((brand) => brand.make).join(', ')}`);
  console.log(`[scraper] Target NEW per brand: ${targetNew} (scan cap: ${maxListings})${dryRun ? ' (dry run)' : ''}`);

  if (showHelp) {
    printHelp();
    return;
  }

  if (!dryRun) {
    if (!MONGO_URI) throw new Error('MONGO_URI (or MONGODB_URI) is not configured in server/.env');
    process.env.MONGO_URI = MONGO_URI;
    await connectDB();
  }

  try {
    const seller = dryRun ? null : await getSystemSeller();
    const results = await scrapeBrands(brands, seller ? seller._id : null);
    const saved = results.reduce((total, result) => total + result.saved, 0);
    const inserted = results.reduce((total, result) => total + (result.inserted || 0), 0);
    const updated = results.reduce((total, result) => total + (result.updated || 0), 0);
    const skipped = results.reduce((total, result) => total + result.skipped, 0);
    const duration = Math.round((Date.now() - startedAt) / 1000);

    console.log(
      `[scraper] Done. Brands: ${results.length}, processed: ${saved} (inserted: ${inserted}, updated: ${updated}), skipped: ${skipped}, duration: ${duration}s`
    );

    for (const result of results) {
      console.log(
        `[scraper] ${result.brand}: ${result.inserted || 0} NEW inserted, ${result.existing || 0} already existed, ${result.skipped} errors, ${result.pages} pages${
          result.error ? `, error: ${result.error}` : ''
        }`
      );
    }

    if (!dryRun) {
      const byBrand = await Vehicle.aggregate([
        { $match: { source: 'pakwheels', status: 'active' } },
        { $group: { _id: '$make', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]);
      console.log('[scraper] MongoDB Atlas totals (source=pakwheels, status=active):');
      for (const row of byBrand) console.log(`  - ${row._id}: ${row.count}`);
      console.log(`  - TOTAL: ${byBrand.reduce((n, r) => n + r.count, 0)}`);
    }

    if (results.some((result) => result.error)) {
      process.exitCode = 1;
    }
  } finally {
    if (!dryRun && mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

main().catch(async (error) => {
  console.error(`[scraper] Failed: ${error.message}`);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  process.exitCode = 1;
});



