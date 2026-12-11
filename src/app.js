const http = require('http');
const fs = require('fs');
const path = require('path');
const id = process.env.INSTANCE_ID || '1';
const mode = process.env.APP_MODE || 'full';
if (mode === 'full') fs.mkdirSync('logs', {recursive:true});
const log = path.join('logs', `access-log-${id}.log`);
const port = Number(process.env.PORT || 3000);
const createdAt = new Date();
const {Pool} = require('pg');
const pool = new Pool();
const server = http.createServer(async (req,res) => {
  if (mode === 'basic') return res.end('Hello World');
  if (mode === 'full' && req.url === '/db') {
    try {
      await pool.query('CREATE TABLE IF NOT EXISTS visits (id serial PRIMARY KEY, created_at timestamptz DEFAULT now())');
      await pool.query('INSERT INTO visits DEFAULT VALUES');
      const result = await pool.query('SELECT * FROM visits ORDER BY id DESC LIMIT 10');
      res.setHeader('Content-Type','application/json');
      return res.end(JSON.stringify(result.rows));
    } catch(e) {res.statusCode=500; return res.end(e.message);}
  }
  if (mode === 'full') fs.appendFileSync(log, `${new Date().toISOString()}:request\n`);
  res.setHeader('Content-Type','text/plain');
  res.end(`Hello World, started at ${createdAt.toISOString()}\nNAME=${process.env.NAME || ''}\nGROUP=${process.env.GROUP || ''}`);
});
server.listen(port, '0.0.0.0', () => console.log(`Server running at http://localhost:${port}/`));
