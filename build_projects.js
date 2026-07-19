const http = require('http');
const fs = require('fs');
const path = require('path');

const API_BASE = 'http://65.1.74.145:3132';
const PROJECTS_DIR = path.join(__dirname, 'projects');
const ASSETS_DIR = path.join(__dirname, 'assets');

// Slugs we need pages for
const SLUGS = ['my-home-sayuk','my-home-apas','my-home-avali','my-home-vipina','my-home-tarkshya'];

if (!fs.existsSync(PROJECTS_DIR)) fs.mkdirSync(PROJECTS_DIR, { recursive: true });

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { reject(e); } });
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) { resolve(); return; }
    const file = fs.createWriteStream(dest);
    http.get(url, response => {
      if (response.statusCode !== 200) { reject(new Error(`${response.statusCode} for ${url}`)); return; }
      response.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', err => { fs.unlink(dest, () => {}); reject(err); });
  });
}

async function downloadImage(urlPath) {
  if (!urlPath) return '';
  const fullUrl = urlPath.startsWith('http') ? urlPath : API_BASE + urlPath;
  const filename = path.basename(urlPath.split('?')[0]);
  const localPath = path.join(ASSETS_DIR, filename);
  try {
    await downloadFile(fullUrl, localPath);
    return '../assets/' + filename;
  } catch(e) {
    console.error('  Failed to download:', fullUrl, e.message);
    return fullUrl;
  }
}

function getImgUrl(imgData) {
  if (!imgData) return '';
  const attrs = imgData.attributes || imgData;
  return attrs.url || '';
}

function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function buildProjectPage(slug) {
  console.log(`\n=== Building ${slug} ===`);
  
  // Fetch project data with deep populate
  const url = `${API_BASE}/api/projects?filters[slug][$eq]=${slug}&populate[detailBanner][populate]=*&populate[overview][populate]=*&populate[connectivity][populate]=*&populate[amenities][populate]=*&populate[gallery][populate][tabs][populate][images][populate]=*&populate[specifications][populate]=*&populate[image][populate]=*`;
  
  const json = await fetchJSON(url);
  const project = json.data?.[0];
  if (!project) { console.log('  NOT FOUND:', slug); return; }
  
  const p = project.attributes;
  console.log('  Title:', p.title);
  
  // Download banner image
  const bannerData = p.detailBanner?.desktopImage?.data || p.detailBanner?.mobileImage?.data || p.image?.data;
  const bannerUrl = bannerData ? await downloadImage(getImgUrl(bannerData)) : '../assets/hero_tower_57fd5b345e.jpg';
  console.log('  Banner:', bannerUrl);
  
  // Build connectivity HTML
  let connectivityHtml = '';
  if (p.connectivity?.categories?.length > 0) {
    const cats = p.connectivity.categories.map(cat => {
      const items = (cat.items || '').split('\n').filter(i => i.trim());
      return `
          <div class="bg-[#FAFAFA] rounded-2xl p-5 border border-gray-100">
            <h3 class="font-tartuffo text-mh-red text-[18px] font-light capitalize mb-3">${escapeHtml(cat.title)}</h3>
            <ul class="flex flex-col gap-2">
              ${items.map(item => `<li class="font-montserrat text-[13px] text-[#555] leading-relaxed flex items-start gap-2">
                <span class="text-mh-red mt-1 shrink-0">•</span>
                <span>${escapeHtml(item.trim())}</span>
              </li>`).join('')}
            </ul>
          </div>`;
    }).join('');
    
    let mapHtml = '';
    if (p.connectivity.mapEmbedUrl) {
      mapHtml = `
      <div class="mt-8 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
        <iframe class="w-full h-[280px] border-0" loading="lazy" allowfullscreen src="${escapeHtml(p.connectivity.mapEmbedUrl)}"></iframe>
      </div>`;
    }
    
    connectivityHtml = `
    <section class="px-6 py-12 bg-white fade-in">
      <div class="flex items-center gap-3 text-mh-red mb-6">
        <span class="block w-8 h-px bg-current"></span>
        <span class="font-montserrat font-medium uppercase text-xs tracking-widest">Connectivity</span>
      </div>
      <h2 class="font-tartuffo capitalize text-[#222] tracking-wide leading-tight text-[30px] font-light mb-8">${escapeHtml(p.connectivity.heading || 'Seamlessly Connected')}</h2>
      <div class="flex flex-col gap-6">${cats}</div>
      ${mapHtml}
    </section>`;
  }
  
  // Build amenities HTML
  let amenitiesHtml = '';
  if (p.amenities?.items?.length > 0) {
    const items = p.amenities.items.map(item => `
          <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-transform duration-300">
            <span class="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center shrink-0">
              <svg class="w-4 h-4 text-mh-red" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
            </span>
            <span class="font-montserrat text-[13px] text-[#444] leading-snug">${escapeHtml(item.title)}</span>
          </div>`).join('');
    
    amenitiesHtml = `
    <section class="px-6 py-12 bg-[#FAFAFA] fade-in">
      <div class="flex items-center gap-3 text-mh-red mb-6">
        <span class="block w-8 h-px bg-current"></span>
        <span class="font-montserrat font-medium uppercase text-xs tracking-widest">Amenities</span>
      </div>
      <h2 class="font-tartuffo capitalize text-[#222] tracking-wide leading-tight text-[30px] font-light mb-4">${escapeHtml(p.amenities.heading || 'Amenities')}</h2>
      <p class="font-montserrat text-[14px] text-[#555] leading-relaxed mb-8">${stripHtml(p.amenities.description)}</p>
      <div class="grid grid-cols-2 gap-3">${items}</div>
    </section>`;
  }
  
  // Build gallery HTML
  let galleryHtml = '';
  if (p.gallery?.tabs) {
    const galleryTab = p.gallery.tabs.find(t => t.tabKind === 'images');
    if (galleryTab?.images?.data?.length > 0) {
      console.log('  Gallery images:', galleryTab.images.data.length);
      const imgs = [];
      for (const img of galleryTab.images.data) {
        const imgUrl = getImgUrl(img);
        const thumbUrl = img.attributes?.formats?.small?.url || imgUrl;
        const localFull = await downloadImage(imgUrl);
        const localThumb = await downloadImage(thumbUrl);
        imgs.push(`
            <div class="relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer group" onclick="openLightbox('${localFull}')">
              <img loading="lazy" alt="${escapeHtml(img.attributes?.alternativeText || 'Gallery')}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" src="${localThumb}" onload="this.classList.add('loaded')" />
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"></div>
            </div>`);
      }
      
      galleryHtml = `
    <section class="px-6 py-12 bg-white fade-in">
      <div class="flex items-center gap-3 text-mh-red mb-6">
        <span class="block w-8 h-px bg-current"></span>
        <span class="font-montserrat font-medium uppercase text-xs tracking-widest">Gallery</span>
      </div>
      <h2 class="font-tartuffo capitalize text-[#222] tracking-wide leading-tight text-[30px] font-light mb-8">${escapeHtml(p.gallery.heading || 'Gallery')}</h2>
      <div class="gallery-grid">${imgs.join('')}</div>
    </section>`;
    }
  }
  
  // Overview
  const overviewHeading = p.overview?.heading || 'About This Project';
  const overviewDesc = p.overview?.description || `<p>${p.description || ''}</p>`;
  
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=5" />
  <title>${escapeHtml(p.title)} — My Home Group</title>
  <meta name="description" content="${escapeHtml(p.subTitle || p.description || '')}" />
  <link rel="icon" type="image/svg+xml" href="../assets/logo.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: { extend: {
        colors: { 'mh-red': '#ef493d', 'mh-dark': '#2a2828' },
        fontFamily: { montserrat: ['Montserrat', 'sans-serif'], tartuffo: ['"Cormorant Garamond"', '"Playfair Display"', 'serif'] }
      }}
    }
  </script>
  <style>
    html { scroll-behavior: smooth; }
    body { font-family: 'Montserrat', sans-serif; -webkit-font-smoothing: antialiased; }
    .font-tartuffo { font-family: 'Cormorant Garamond', 'Playfair Display', serif; }
    .gallery-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    @media (min-width: 768px) { .gallery-grid { grid-template-columns: repeat(3, 1fr); gap: 12px; } }
    .lightbox { position: fixed; inset: 0; z-index: 100; background: rgba(0,0,0,0.92); display: none; align-items: center; justify-content: center; }
    .lightbox.active { display: flex; }
    .lightbox img { max-width: 92vw; max-height: 85vh; object-fit: contain; border-radius: 8px; }
    .fade-in { opacity: 0; transform: translateY(30px); transition: opacity 0.7s ease, transform 0.7s ease; }
    .fade-in.visible { opacity: 1; transform: translateY(0); }
    img[loading="lazy"]:not(.loaded) { opacity: 0; transition: opacity 0.3s; }
    img.loaded { opacity: 1; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: #f0f0f0; }
    ::-webkit-scrollbar-thumb { background: #999; border-radius: 3px; }
  </style>
</head>
<body class="bg-white text-[#333] relative">

  <!-- HEADER -->
  <header class="fixed inset-x-0 top-0 z-[60] bg-white shadow-sm border-b border-gray-100">
    <div class="relative h-[66px] flex items-center px-5">
      <a href="../index.html" class="flex items-center gap-3">
        <svg viewBox="0 0 22 14" fill="none" class="w-4 text-gray-600"><path d="M0.293 6.293L6.586 0 8 1.414 4.414 5 22 5v2H4.414L8 10.586 6.586 12 .293 5.707a1 1 0 010-1.414z" fill="currentColor"></path></svg>
        <img alt="My Home Group" width="137" height="72" class="w-[60px] h-auto select-none" src="../assets/logo.svg" />
      </a>
      <a href="tel:+914023050505" class="ml-auto inline-flex items-center justify-center w-10 h-10 rounded-full bg-mh-red text-white shadow-md">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 01.97-.27 11.36 11.36 0 003.58.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.36 11.36 0 00.57 3.58 1 1 0 01-.27.97l-2.18 2.24z"/></svg>
      </a>
    </div>
  </header>

  <main class="pt-[66px]">
    <!-- HERO -->
    <section class="relative w-full h-[50vh] min-h-[320px] overflow-hidden bg-mh-dark">
      <img alt="${escapeHtml(p.title)}" class="absolute inset-0 w-full h-full object-cover object-center" src="${bannerUrl}" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30"></div>
      <div class="absolute bottom-0 inset-x-0 p-6 pb-8 z-10">
        <nav class="font-montserrat text-white/60 text-[11px] uppercase tracking-widest mb-4">
          <a href="../index.html" class="hover:text-white transition-colors">Home</a>
          <span class="mx-2">/</span>
          <a href="../index.html#featured" class="hover:text-white transition-colors">Projects</a>
          <span class="mx-2">/</span>
          <span class="text-white/90">${escapeHtml(p.title)}</span>
        </nav>
        <h1 class="font-tartuffo text-white text-[36px] leading-[1.15] font-light capitalize tracking-wide">${escapeHtml(p.title)}</h1>
        <p class="font-montserrat text-white/85 text-[13px] mt-2 leading-relaxed">${escapeHtml(p.subTitle || p.location || '')}</p>
      </div>
    </section>

    <!-- QUICK FACTS -->
    <section class="bg-white border-b border-gray-100 px-6 py-5">
      <div class="flex flex-wrap gap-x-6 gap-y-3 items-center justify-center text-center">
        <div class="flex flex-col items-center">
          <span class="font-tartuffo text-mh-red text-[20px] leading-none font-light">${escapeHtml(p.bhkLabel || p.bhks || '—')}</span>
          <span class="font-montserrat text-[10px] text-gray-500 uppercase tracking-wider mt-1">Config</span>
        </div>
        <div class="w-px h-8 bg-gray-200"></div>
        <div class="flex flex-col items-center">
          <span class="font-tartuffo text-mh-red text-[20px] leading-none font-light">${escapeHtml(p.acres || '—')}</span>
          <span class="font-montserrat text-[10px] text-gray-500 uppercase tracking-wider mt-1">Land Area</span>
        </div>
        <div class="w-px h-8 bg-gray-200"></div>
        <div class="flex flex-col items-center">
          <span class="font-tartuffo text-mh-red text-[20px] leading-none font-light">${escapeHtml(p.status || '—')}</span>
          <span class="font-montserrat text-[10px] text-gray-500 uppercase tracking-wider mt-1">Type</span>
        </div>
        <div class="w-px h-8 bg-gray-200"></div>
        <div class="flex flex-col items-center">
          <span class="inline-block px-3 py-1 rounded-full bg-green-50 text-green-700 font-montserrat font-semibold text-[10px] uppercase tracking-wider">${escapeHtml(p.badge || 'Ongoing')}</span>
        </div>
      </div>
    </section>

    <!-- OVERVIEW -->
    <section class="px-6 py-12 bg-[#FAFAFA] fade-in">
      <div class="flex items-center gap-3 text-mh-red mb-6">
        <span class="block w-8 h-px bg-current"></span>
        <span class="font-montserrat font-medium uppercase text-xs tracking-widest">Overview</span>
      </div>
      <h2 class="font-tartuffo capitalize text-[#222] tracking-wide leading-tight text-[30px] font-light mb-6">${escapeHtml(overviewHeading)}</h2>
      <div class="font-montserrat font-normal text-[14px] leading-[1.8] text-[#555] text-justify">${overviewDesc}</div>
    </section>

    ${connectivityHtml}
    ${amenitiesHtml}
    ${galleryHtml}

    <!-- CTA -->
    <section class="px-6 py-12 bg-mh-dark text-white text-center">
      <h2 class="font-tartuffo text-[28px] font-light capitalize leading-tight mb-4">Interested in ${escapeHtml(p.title)}?</h2>
      <p class="font-montserrat text-white/80 text-[13px] leading-relaxed mb-8 max-w-[320px] mx-auto">Get in touch with our team to schedule a site visit or request more information.</p>
      <div class="flex flex-col gap-3 items-center">
        <a href="tel:+914023050505" class="inline-flex items-center justify-center w-full max-w-[280px] h-[50px] rounded-full bg-mh-red text-white font-montserrat font-semibold uppercase text-[12px] tracking-widest shadow-lg hover:bg-red-600 transition-colors">Call Now</a>
        <a href="../index.html#featured" class="inline-flex items-center justify-center w-full max-w-[280px] h-[50px] rounded-full bg-white/10 border border-white/30 text-white font-montserrat font-medium uppercase text-[11px] tracking-widest hover:bg-white/20 transition-colors">View All Projects</a>
      </div>
    </section>
  </main>

  <!-- FOOTER -->
  <footer class="relative w-full bg-mh-dark text-white overflow-hidden pt-12 pb-8">
    <div class="px-6 flex flex-col gap-8">
      <a href="../index.html"><img alt="My Home Group" loading="lazy" class="w-[160px] h-auto" src="../assets/logo-footer.svg" /></a>
      <div>
        <h3 class="capitalize text-white text-[20px] leading-[1.2] font-tartuffo font-normal mb-4">Corporate Address</h3>
        <ul class="flex flex-col gap-2 font-montserrat font-normal text-white/90 text-[13px] leading-[22px]">
          <li>My Home Hub, JNTU — Hitech City Road,<br>Kukatpally, Hyderabad — 500072</li>
          <li>Phone: <a href="tel:+914023050505" class="hover:text-mh-red transition-colors">+91 40 2305 0505</a></li>
          <li>Email: <a href="mailto:info@myhomegroup.in" class="hover:text-mh-red transition-colors">info@myhomegroup.in</a></li>
        </ul>
      </div>
    </div>
    <div class="mt-10 px-6">
      <div class="h-px w-full bg-white/15"></div>
      <div class="mt-4 flex items-center justify-between">
        <p class="font-montserrat font-medium text-white/85 text-[11px]">© 2026 My Home Group</p>
        <p class="font-montserrat font-normal text-white/75 text-[11px]">Created by Realatte™</p>
      </div>
    </div>
  </footer>

  <!-- LIGHTBOX -->
  <div id="lightbox" class="lightbox" onclick="this.classList.remove('active')">
    <button onclick="document.getElementById('lightbox').classList.remove('active')" class="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center z-10">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1L13 13M13 1L1 13" stroke="currentColor" stroke-width="1.5"></path></svg>
    </button>
    <img id="lightbox-img" src="" alt="Gallery image" />
  </div>

  <script>
    function openLightbox(src) {
      document.getElementById('lightbox-img').src = src;
      document.getElementById('lightbox').classList.add('active');
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') document.getElementById('lightbox').classList.remove('active'); });
    // Fade-in on scroll
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    // Lazy images
    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
      if (img.complete) img.classList.add('loaded');
      else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
    });
  </script>
</body>
</html>`;

  const outPath = path.join(PROJECTS_DIR, slug + '.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log('  Written:', outPath);
}

async function main() {
  for (const slug of SLUGS) {
    try {
      await buildProjectPage(slug);
    } catch(e) {
      console.error(`Failed ${slug}:`, e.message);
    }
  }
  console.log('\nDone! All project pages generated.');
}

main();
