const http = require('http');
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

const server = http.createServer((req, res) => {
    if (req.url === '/health' || req.url === '/healthz') {
        res.writeHead(200);
        res.end('OK');
        return;
    }

    // --- Multi-Root Robust File Resolver ---
    const resolveFile = (urlPath) => {
        // 1. Clean and normalize the URL path
        const safePath = decodeURI(urlPath.split('?')[0]);

        // 2. Specialized root/SPA handling
        if (safePath === '/' || safePath === '/index.html') {
            // Check dist folder first (for production build)
            const distIndex = path.join(__dirname, 'dist', 'index.html');
            if (fs.existsSync(distIndex)) return { path: distIndex, ext: '.html' };

            // Fallback to root
            const p1 = path.join(__dirname, 'index.html');
            if (fs.existsSync(p1)) return { path: p1, ext: '.html' };
            const p2 = path.join(process.cwd(), 'index.html');
            if (fs.existsSync(p2)) return { path: p2, ext: '.html' };
        }

        // 3. Clean segments for traversal
        const segments = safePath.split(/[\/\\]/).filter(Boolean);
        if (segments.length === 0) return null;

        // 4. Define possible root directories to search in
        // For Assets, sw.js, manifest.json: check root first
        // For built files (.js, .css): check dist first
        const isAsset = segments[0] === 'Assets' || safePath.includes('sw.js') || safePath.includes('manifest.json');

        const possibleRoots = isAsset ? [
            __dirname,
            process.cwd(),
            path.join(__dirname, 'dist'),
            path.join(__dirname, 'public'),
            path.join(process.cwd(), 'public')
        ] : [
            path.join(__dirname, 'dist'),
            __dirname,
            process.cwd(),
            path.join(__dirname, 'public'),
            path.join(process.cwd(), 'public')
        ];

        // STRATEGY A: Direct Path Match (Fast & Standard)
        for (const root of possibleRoots) {
            try {
                if (!fs.existsSync(root)) continue;
                const directPath = path.join(root, ...segments);
                if (fs.existsSync(directPath) && fs.lstatSync(directPath).isFile()) {
                    return { path: directPath, ext: path.extname(directPath).toLowerCase() };
                }
            } catch (e) { continue; }
        }

        // STRATEGY B: Case-Insensitive & Asset Fallback (Robust)
        for (const root of possibleRoots) {
            try {
                if (!fs.existsSync(root) || !fs.lstatSync(root).isDirectory()) continue;

                let currentPath = root;
                let success = true;

                for (let i = 0; i < segments.length; i++) {
                    const part = segments[i].toLowerCase();
                    const files = fs.readdirSync(currentPath);
                    let match = files.find(f => f.toLowerCase() === part);

                    // Last-segment fallback: try different common image extensions
                    if (!match && i === segments.length - 1) {
                        const nameOnly = path.basename(segments[i], path.extname(segments[i])).toLowerCase();
                        match = files.find(f => {
                            const fExt = path.extname(f).toLowerCase();
                            const fBase = path.basename(f, fExt).toLowerCase();
                            return fBase === nameOnly && ['.webp', '.svg', '.png', '.jpg', '.ico'].includes(fExt);
                        });
                    }

                    if (match) {
                        currentPath = path.join(currentPath, match);
                    } else {
                        success = false;
                        break;
                    }
                }

                if (success && fs.existsSync(currentPath) && fs.lstatSync(currentPath).isFile()) {
                    return { path: currentPath, ext: path.extname(currentPath).toLowerCase() };
                }
            } catch (e) { continue; }
        }

        return null;
    };

    const resolved = resolveFile(req.url);

    // Diagnostic logging for Assets requests
    if (req.url.includes('Assets') || req.url.includes('assets')) {
        console.log('=== ASSETS REQUEST DEBUG ===');
        console.log('Requested URL:', req.url);
        console.log('Resolved:', resolved ? resolved.path : 'NULL');
        console.log('__dirname:', __dirname);
        console.log('process.cwd():', process.cwd());

        // Check if Assets folder exists
        const assetsPaths = [
            path.join(__dirname, 'Assets'),
            path.join(process.cwd(), 'Assets'),
            path.join(__dirname, 'public', 'Assets'),
            path.join(process.cwd(), 'public', 'Assets')
        ];
        console.log('Checking Assets folder existence:');
        assetsPaths.forEach(p => {
            console.log(`  ${p}: ${fs.existsSync(p) ? 'EXISTS' : 'NOT FOUND'}`);
            if (fs.existsSync(p)) {
                try {
                    const files = fs.readdirSync(p);
                    console.log(`    Files: ${files.join(', ')}`);
                } catch (e) {
                    console.log(`    Error reading dir: ${e.message}`);
                }
            }
        });
        console.log('=========================');
    }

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
                    'Access-Control-Allow-Origin': '*'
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
                path.join(process.cwd(), 'index.html'),
                path.join(__dirname, 'public', 'index.html')
            ];
            const indexPath = possibleIndices.find(p => fs.existsSync(p));

            if (indexPath) {
                fs.readFile(indexPath, (err, content) => {
                    res.writeHead(200, { 'Content-Type': 'text/html' });
                    res.end(content);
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
    console.log(`Server listening on port ${port}`);
});