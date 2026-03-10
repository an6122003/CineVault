const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 8080;

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.webmanifest': 'application/manifest+json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.tsx': 'text/javascript',
    '.ts': 'text/javascript'
};

const DEPLOY_TIMESTAMP = '2026-02-18 17:55 UTC'; // MANUALLY BUMPED FOR DIAGNOSTICS

const server = http.createServer((req, res) => {
    // Health check
    if (req.url === '/health' || req.url === '/healthz') {
        res.writeHead(200);
        res.end('OK');
        return;
    }

    // --- Multi-Root Robust File Resolver ---
    const resolveFile = (urlPath) => {
        const safePath = decodeURI(urlPath.split('?')[0]);
        const segments = safePath.split(/[\/\\]/).filter(Boolean);

        // 1. SPA/Root handling: ALWAYS prefer dist/index.html
        if (safePath === '/' || safePath === '/index.html' || segments.length === 0) {
            const distIndex = path.join(__dirname, 'dist', 'index.html');
            if (fs.existsSync(distIndex)) return { path: distIndex, ext: '.html' };
            const rootIndex = path.join(__dirname, 'index.html');
            if (fs.existsSync(rootIndex)) return { path: rootIndex, ext: '.html' };
        }

        // 2. Define search order: Try dist/ first, then root/
        const possibleRoots = [
            path.join(__dirname, 'dist'),
            __dirname,
            process.cwd()
        ];

        // STRATEGY A: Direct Match
        for (const root of possibleRoots) {
            try {
                if (!fs.existsSync(root)) continue;
                const directPath = segments.length > 0 ? path.join(root, ...segments) : root;
                if (fs.existsSync(directPath) && fs.lstatSync(directPath).isFile()) {
                    return { path: directPath, ext: path.extname(directPath).toLowerCase() };
                }
            } catch (e) { continue; }
        }

        // STRATEGY B: Case-Insensitive Fallback
        for (const root of possibleRoots) {
            try {
                if (!fs.existsSync(root) || !fs.lstatSync(root).isDirectory()) continue;
                let currentPath = root;
                let success = true;

                for (let i = 0; i < segments.length; i++) {
                    const part = segments[i].toLowerCase();
                    const files = fs.readdirSync(currentPath);
                    let match = files.find(f => f.toLowerCase() === part);

                    if (!match && i === segments.length - 1) {
                        const nameOnly = path.basename(segments[i], path.extname(segments[i])).toLowerCase();
                        match = files.find(f => {
                            const fExt = path.extname(f).toLowerCase();
                            return path.basename(f, fExt).toLowerCase() === nameOnly &&
                                ['.webp', '.svg', '.png', '.jpg', '.ico'].includes(fExt);
                        });
                    }

                    if (match) currentPath = path.join(currentPath, match);
                    else { success = false; break; }
                }

                if (success && fs.existsSync(currentPath) && fs.lstatSync(currentPath).isFile()) {
                    return { path: currentPath, ext: path.extname(currentPath).toLowerCase() };
                }
            } catch (e) { continue; }
        }
        return null;
    };

    const resolved = resolveFile(req.url);

    if (resolved) {
        fs.readFile(resolved.path, (error, content) => {
            if (error) {
                res.writeHead(500);
                res.end('Server Error: ' + error.code);
            } else {
                let contentType = mimeTypes[resolved.ext] || 'application/octet-stream';
                if (resolved.path.endsWith('manifest.json')) contentType = 'application/manifest+json';

                const headers = {
                    'Content-Type': contentType,
                    'Access-Control-Allow-Origin': '*',
                    'X-App-Version': DEPLOY_TIMESTAMP
                };

                if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp', '.woff2'].includes(resolved.ext)) {
                    headers['Cache-Control'] = 'public, max-age=31536000, immutable';
                } else if (['.js', '.css'].includes(resolved.ext) && !resolved.path.includes('sw.js')) {
                    headers['Cache-Control'] = 'public, max-age=86400';
                } else {
                    headers['Cache-Control'] = 'no-cache';
                }

                res.writeHead(200, headers);
                res.end(content);
            }
        });
    } else {
        // SPA Fallback: Serve index.html for non-asset routes
        const ext = path.extname(req.url.split('?')[0]).toLowerCase();
        if (!ext) {
            const possibleIndices = [
                path.join(__dirname, 'dist', 'index.html'),
                path.join(__dirname, 'index.html'),
                path.join(process.cwd(), 'index.html')
            ];
            const indexPath = possibleIndices.find(p => fs.existsSync(p));

            if (indexPath) {
                fs.readFile(indexPath, 'utf8', (err, content) => {
                    if (err) {
                        res.writeHead(500);
                        return res.end('Server error');
                    }

                    const userAgent = req.headers['user-agent'] || '';
                    const bots = ['googlebot', 'bingbot', 'yandexbot', 'duckduckbot', 'slurp', 'twitterbot', 'facebookexternalhit', 'linkedinbot', 'embedly', 'baiduspider', 'pinterest', 'slackbot', 'vkshare', 'facebot', 'outbrain', 'w3c_validator', 'whatsapp', 'telegrambot', 'discordbot'];
                    const isCrawler = bots.some(bot => userAgent.toLowerCase().includes(bot));
                    const movieMatch = req.url.match(/^\/movie\/([a-zA-Z0-9-]+)/);

                    if (isCrawler && movieMatch) {
                        const slug = movieMatch[1];
                        https.get(`https://phimapi.com/phim/${slug}`, (apiRes) => {
                            let data = '';
                            apiRes.on('data', chunk => data += chunk);
                            apiRes.on('end', () => {
                                try {
                                    const json = JSON.parse(data);
                                    if (json.status && json.movie) {
                                        const movie = json.movie;
                                        const title = `${movie.name} - ${movie.origin_name} - Lọ Phim`;
                                        const description = movie.content ? movie.content.replace(/<[^>]*>?/gm, '').substring(0, 160).replace(/"/g, '&quot;') : `Xem phim ${movie.name} vietsub thuyết minh chất lượng cao tại Lọ Phim.`;
                                        const image = movie.thumb_url || movie.poster_url || '';

                                        const metaTags = `
                                            <title>${title}</title>
                                            <meta name="description" content="${description}">
                                            <meta property="og:title" content="${title}">
                                            <meta property="og:description" content="${description}">
                                            <meta property="og:image" content="${image}">
                                            <meta property="og:type" content="video.movie">
                                            <meta name="twitter:card" content="summary_large_image">
                                            <meta name="twitter:title" content="${title}">
                                            <meta name="twitter:description" content="${description}">
                                            <meta name="twitter:image" content="${image}">
                                        `;

                                        // Remove original title and description tags to prevent duplication
                                        content = content.replace(/<title>.*?<\/title>/g, '');
                                        content = content.replace(/<meta name="description"[\s\S]*?>/g, '');
                                        // Inject new tags precisely inside <head>
                                        content = content.replace('</head>', metaTags + '</head>');
                                    }
                                } catch (e) {
                                    console.error('SSR Parse Error:', e);
                                }
                                res.writeHead(200, {
                                    'Content-Type': 'text/html',
                                    'X-App-Version': DEPLOY_TIMESTAMP + '-SSR'
                                });
                                res.end(content);
                            });
                        }).on('error', () => {
                            res.writeHead(200, { 'Content-Type': 'text/html', 'X-App-Version': DEPLOY_TIMESTAMP + '-SPA' });
                            res.end(content);
                        });
                    } else {
                        res.writeHead(200, {
                            'Content-Type': 'text/html',
                            'X-App-Version': DEPLOY_TIMESTAMP + '-SPA'
                        });
                        res.end(content);
                    }
                });
            } else {
                res.writeHead(404);
                res.end('404: Root index.html not found');
            }
        } else {
            res.writeHead(404);
            res.end(`404: Asset not found: ${req.url}`);
        }
    }
});

server.listen(port, () => {
    console.log(`Server listening on port ${port} - Version: ${DEPLOY_TIMESTAMP}`);
});