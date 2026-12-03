// Static server for SEO checks in CI: mimics CloudFront (gzip/br, HTML max-age=300, hashed assets immutable, directory index, 404.html). Usage: node serve-static.mjs <dir> <port>
// static server mimicking CloudFront: gzip/br, HTML max-age=300, hashed/ assets immutable, dir index rewrite
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const [root, port] = [process.argv[2], Number(process.argv[3]||8080)];
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf','.txt':'text/plain','.xml':'application/xml','.json':'application/json','.webp':'image/webp','.avif':'image/avif','.ico':'image/x-icon'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,p);
 if(p.endsWith('/'))f=path.join(f,'index.html'); else if(!path.extname(p)&&fs.existsSync(f+'/index.html'))f=path.join(f,'index.html');
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){f=path.join(root,'404.html');if(!fs.existsSync(f)){s.writeHead(404);return s.end('nf');}s.statusCode=404}
 const ext=path.extname(f);let b=fs.readFileSync(f);const h={'content-type':T[ext]||'application/octet-stream','cache-control':/\.[0-9a-f]{8,}\.|\/assets\//.test(f)&&ext!=='.html'?'public,max-age=31536000,immutable':'public,max-age=300'};
 if(s.statusCode===404)h['cache-control']='no-cache';
 if(/html|css|javascript|svg|xml|text|json/.test(h['content-type'])||ext==='.ttf'){const ae=q.headers['accept-encoding']||'';if(/br/.test(ae)){b=zlib.brotliCompressSync(b);h['content-encoding']='br'}else if(/gzip/.test(ae)){b=zlib.gzipSync(b);h['content-encoding']='gzip'}h.vary='Accept-Encoding'}
 s.writeHead(s.statusCode||200,h);s.end(b)}).listen(port,()=>console.log('up',port));
