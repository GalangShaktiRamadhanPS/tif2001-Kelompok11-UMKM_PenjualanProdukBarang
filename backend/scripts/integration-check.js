const baseUrl = process.env.API_BASE_URL || 'http://127.0.0.1:3000';
const allowedOrigin = process.env.CORS_TEST_ORIGIN || 'http://localhost:5173';

let failures = 0;

function report(name, ok, detail) {
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`);
  if (!ok) failures += 1;
}

async function main() {
  const health = await fetch(`${baseUrl}/api/health`);
  const healthBody = await health.json().catch(() => ({}));
  report('Health check API', health.ok && healthBody.status === 'ok', `HTTP ${health.status}`);

  const corsAllowed = await fetch(`${baseUrl}/api/products`, {
    headers: { Origin: allowedOrigin },
  });
  report(
    'CORS origin frontend diizinkan',
    corsAllowed.headers.get('access-control-allow-origin') === allowedOrigin,
    corsAllowed.headers.get('access-control-allow-origin') || 'header tidak ada',
  );

  const corsDenied = await fetch(`${baseUrl}/api/products`, {
    headers: { Origin: 'https://origin-tidak-dikenal.example' },
  });
  report(
    'CORS origin asing tidak diizinkan',
    corsDenied.headers.get('access-control-allow-origin') !== 'https://origin-tidak-dikenal.example',
  );

  const products = await fetch(`${baseUrl}/api/products?page=1&limit=2`);
  const productsBody = await products.json().catch(() => ({}));
  report(
    'Daftar produk dengan paginasi',
    products.ok && Array.isArray(productsBody.items) && typeof productsBody.total === 'number',
    `total=${productsBody.total}`,
  );

  const search = await fetch(`${baseUrl}/api/products?search=batik`);
  const searchBody = await search.json().catch(() => ({}));
  report('Pencarian produk', search.ok && Array.isArray(searchBody.items));

  const cloudVars = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
  const missing = cloudVars.filter((name) => !process.env[name]);
  report(
    'Variabel konfigurasi Cloudinary terisi',
    missing.length === 0,
    missing.length ? `belum terisi: ${missing.join(', ')}` : 'lengkap',
  );

  if (failures > 0) {
    process.stdout.write(`\n${failures} pemeriksaan gagal.\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write('\nSemua pemeriksaan integrasi lulus.\n');
  }
}

main().catch((error) => {
  console.error(`FAIL  Skrip integrasi berhenti — ${error.message}`);
  process.exitCode = 1;
});
