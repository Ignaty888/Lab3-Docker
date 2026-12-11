const http = require('http');
const fs = require('fs');
http.createServer((req,res) => {
  if(req.url !== '/logs') {res.writeHead(404); return res.end('Use /logs');}
  res.setHeader('Content-Type','text/plain');
  res.end([1,2].map(id => {try {return `Instance ${id}:\n`+fs.readFileSync(`/vol${id}/access-log-${id}.log`,'utf8').trim().split('\n').slice(-5).join('\n');} catch {return `Instance ${id}: no logs`;}}).join('\n\n'));
}).listen(3000,'0.0.0.0');
