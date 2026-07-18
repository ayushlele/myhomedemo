const fs = require('fs');
const path = require('path');
const http = require('http');

const htmlFile = path.join(__dirname, 'index.html');
let htmlContent = fs.readFileSync(htmlFile, 'utf8');

const regex = /http:\/\/65\.1\.74\.145:\d+(\/[^"'\s]+)/g;
let match;
const urls = new Set();

while ((match = regex.exec(htmlContent)) !== null) {
  urls.add(match[0]);
}

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

console.log(`Found ${urls.size} unique URLs to download.`);

async function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    http.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function processUrls() {
  for (const url of urls) {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const filename = path.basename(pathname);
      const localRelPath = `./assets/${filename}`;
      const localAbsPath = path.join(assetsDir, filename);
      
      console.log(`Downloading ${url}...`);
      await download(url, localAbsPath);
      
      console.log(`Replacing in HTML: ${url} -> ${localRelPath}`);
      // Replace all occurrences of this URL in the HTML
      htmlContent = htmlContent.split(url).join(localRelPath);
    } catch (e) {
      console.error(`Error downloading ${url}:`, e.message);
    }
  }
  
  fs.writeFileSync(htmlFile, htmlContent, 'utf8');
  console.log('Finished updating index.html');
}

processUrls();
