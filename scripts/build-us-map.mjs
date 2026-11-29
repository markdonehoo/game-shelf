import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/postmark-usa/data/usMapPaths.json'
);

// Official FIPS -> State metadata (all 50 US states, with real geographic centers for compass hints)
const FIPS_TO_STATE = {
  '01': { code: 'AL', name: 'Alabama', region: 'South', lat: 32.8, lon: -86.8 },
  '02': { code: 'AK', name: 'Alaska', region: 'West', lat: 64.2, lon: -152.5 },
  '04': { code: 'AZ', name: 'Arizona', region: 'West', lat: 34.3, lon: -111.7 },
  '05': { code: 'AR', name: 'Arkansas', region: 'South', lat: 34.9, lon: -92.4 },
  '06': { code: 'CA', name: 'California', region: 'West', lat: 37.2, lon: -119.5 },
  '08': { code: 'CO', name: 'Colorado', region: 'West', lat: 39.0, lon: -105.5 },
  '09': { code: 'CT', name: 'Connecticut', region: 'Northeast', lat: 41.6, lon: -72.7 },
  '10': { code: 'DE', name: 'Delaware', region: 'Northeast', lat: 39.0, lon: -75.5 },
  '12': { code: 'FL', name: 'Florida', region: 'South', lat: 28.6, lon: -82.4 },
  '13': { code: 'GA', name: 'Georgia', region: 'South', lat: 32.7, lon: -83.4 },
  '15': { code: 'HI', name: 'Hawaii', region: 'West', lat: 20.8, lon: -156.3 },
  '16': { code: 'ID', name: 'Idaho', region: 'West', lat: 44.4, lon: -114.6 },
  '17': { code: 'IL', name: 'Illinois', region: 'Midwest', lat: 40.0, lon: -89.2 },
  '18': { code: 'IN', name: 'Indiana', region: 'Midwest', lat: 39.9, lon: -86.3 },
  '19': { code: 'IA', name: 'Iowa', region: 'Midwest', lat: 42.0, lon: -93.5 },
  '20': { code: 'KS', name: 'Kansas', region: 'Midwest', lat: 38.5, lon: -98.4 },
  '21': { code: 'KY', name: 'Kentucky', region: 'South', lat: 37.5, lon: -85.3 },
  '22': { code: 'LA', name: 'Louisiana', region: 'South', lat: 31.0, lon: -92.0 },
  '23': { code: 'ME', name: 'Maine', region: 'Northeast', lat: 45.4, lon: -69.2 },
  '24': { code: 'MD', name: 'Maryland', region: 'Northeast', lat: 39.0, lon: -76.8 },
  '25': { code: 'MA', name: 'Massachusetts', region: 'Northeast', lat: 42.3, lon: -71.8 },
  '26': { code: 'MI', name: 'Michigan', region: 'Midwest', lat: 44.3, lon: -85.4 },
  '27': { code: 'MN', name: 'Minnesota', region: 'Midwest', lat: 46.3, lon: -94.3 },
  '28': { code: 'MS', name: 'Mississippi', region: 'South', lat: 32.7, lon: -89.7 },
  '29': { code: 'MO', name: 'Missouri', region: 'Midwest', lat: 38.4, lon: -92.5 },
  '30': { code: 'MT', name: 'Montana', region: 'West', lat: 47.0, lon: -109.6 },
  '31': { code: 'NE', name: 'Nebraska', region: 'Midwest', lat: 41.5, lon: -99.8 },
  '32': { code: 'NV', name: 'Nevada', region: 'West', lat: 39.3, lon: -116.6 },
  '33': { code: 'NH', name: 'New Hampshire', region: 'Northeast', lat: 43.7, lon: -71.6 },
  '34': { code: 'NJ', name: 'New Jersey', region: 'Northeast', lat: 40.2, lon: -74.7 },
  '35': { code: 'NM', name: 'New Mexico', region: 'West', lat: 34.4, lon: -106.1 },
  '36': { code: 'NY', name: 'New York', region: 'Northeast', lat: 42.9, lon: -75.5 },
  '37': { code: 'NC', name: 'North Carolina', region: 'South', lat: 35.5, lon: -79.4 },
  '38': { code: 'ND', name: 'North Dakota', region: 'Midwest', lat: 47.4, lon: -100.5 },
  '39': { code: 'OH', name: 'Ohio', region: 'Midwest', lat: 40.3, lon: -82.8 },
  '40': { code: 'OK', name: 'Oklahoma', region: 'South', lat: 35.6, lon: -97.5 },
  '41': { code: 'OR', name: 'Oregon', region: 'West', lat: 44.0, lon: -120.5 },
  '42': { code: 'PA', name: 'Pennsylvania', region: 'Northeast', lat: 40.9, lon: -77.8 },
  '44': { code: 'RI', name: 'Rhode Island', region: 'Northeast', lat: 41.7, lon: -71.5 },
  '45': { code: 'SC', name: 'South Carolina', region: 'South', lat: 33.9, lon: -80.9 },
  '46': { code: 'SD', name: 'South Dakota', region: 'Midwest', lat: 44.4, lon: -100.2 },
  '47': { code: 'TN', name: 'Tennessee', region: 'South', lat: 35.8, lon: -86.4 },
  '48': { code: 'TX', name: 'Texas', region: 'South', lat: 31.5, lon: -99.3 },
  '49': { code: 'UT', name: 'Utah', region: 'West', lat: 39.3, lon: -111.7 },
  '50': { code: 'VT', name: 'Vermont', region: 'Northeast', lat: 44.0, lon: -72.7 },
  '51': { code: 'VA', name: 'Virginia', region: 'South', lat: 37.5, lon: -78.8 },
  '53': { code: 'WA', name: 'Washington', region: 'West', lat: 47.4, lon: -120.5 },
  '54': { code: 'WV', name: 'West Virginia', region: 'South', lat: 38.6, lon: -80.6 },
  '55': { code: 'WI', name: 'Wisconsin', region: 'Midwest', lat: 44.6, lon: -89.7 },
  '56': { code: 'WY', name: 'Wyoming', region: 'West', lat: 43.0, lon: -107.5 },
};

// Optional centroid fine-tunes for irregularly shaped states so pins/labels sit cleanly on land
const CENTROID_OVERRIDES = {
  FL: [776, 496],
  LA: [576, 464],
  MI: [684, 224],
  HI: [292, 540],
  AK: [118, 496],
  ID: [212, 198],
  CA: [104, 315],
  MD: [818, 294],
};

function roundPathString(d) {
  return d.replace(/-?\d+\.\d+/g, (match) => {
    const rounded = Math.round(parseFloat(match) * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  });
}

const us = require('us-atlas/states-albers-10m.json');
const statesGeo = feature(us, us.objects.states);
const pathGen = geoPath(); // states-albers-10m is already pre-projected to 975x610!

const output = [];

for (const feat of statesGeo.features) {
  const fips = String(feat.id).padStart(2, '0');
  const meta = FIPS_TO_STATE[fips];
  if (!meta) continue; // Skip territories (DC, PR, etc.) — keep all 50 states cleanly

  const rawD = pathGen(feat);
  if (!rawD) continue;

  const [rawCx, rawCy] = pathGen.centroid(feat);
  const override = CENTROID_OVERRIDES[meta.code];
  const cx = Math.round((override ? override[0] : rawCx) * 10) / 10;
  const cy = Math.round((override ? override[1] : rawCy) * 10) / 10;

  output.push({
    code: meta.code,
    name: meta.name,
    region: meta.region,
    lat: meta.lat,
    lon: meta.lon,
    cx,
    cy,
    d: roundPathString(rawD),
  });
}

output.sort((a, b) => a.name.localeCompare(b.name));

if (output.length !== 50) {
  throw new Error(`Expected 50 US states, got ${output.length}`);
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(output) + '\n', 'utf8');

const sizeKb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
console.log(`✅ Generated ${output.length} accurate Albers-USA state SVG paths (${sizeKb} KB) -> ${OUT_PATH}`);
