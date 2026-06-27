// CraftFlow Server — zero npm dependencies, pure Node.js built-ins
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const url = require('url');

// ── IN-MEMORY DATABASE ────────────────────────────────────────────────────────
const db = { users: new Map(), projects: new Map(), sessions: new Map() };

// ── HELPERS ───────────────────────────────────────────────────────────────────
const hash = pw => crypto.createHash('sha256').update(pw+'cf_salt_2026').digest('hex');
const tok  = ()  => crypto.randomBytes(32).toString('hex');
const json = (res,data,status=200) => { res.writeHead(status,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,x-session','Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS'}); res.end(JSON.stringify(data)); };
const err  = (res,msg,status=400) => json(res,{error:msg},status);

const body = req => new Promise((resolve,reject)=>{
  let d=''; req.on('data',c=>d+=c); req.on('end',()=>{ try{resolve(JSON.parse(d||'{}'))}catch{resolve({})} }); req.on('error',reject);
});

const getSession = req => {
  const t = req.headers['x-session'];
  const s = db.sessions.get(t);
  if(!s) return null;
  return { session:s, user: db.users.get(s.userId) };
};

const auth = (req,res,fn) => {
  const s = getSession(req);
  if(!s) return err(res,'Unauthorized',401);
  fn(s.user, s.session);
};

// ── MIME TYPES ────────────────────────────────────────────────────────────────
const mime = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.svg':'image/svg+xml', '.ico':'image/x-icon' };

// ── AI PAGE GENERATOR (fallback, no API key needed) ──────────────────────────
function generatePage(prompt) {
  const colors = ['#7c3aed','#3b82f6','#10b981','#f59e0b','#ef4444','#ec4899'];
  const accent = colors[Math.abs(prompt.split('').reduce((a,c)=>a+c.charCodeAt(0),0)) % colors.length];
  const [r,g,b] = accent.slice(1).match(/../g).map(h=>parseInt(h,16));
  const title = prompt.slice(0,50);
  const brand = prompt.split(' ').find(w=>w.length>3)||'Brand';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
:root{--a:${accent};--bg:#09090f;--s:#111119;--t:#f1f1f9;--t2:#9090b0;--r:10px}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:var(--bg);color:var(--t);overflow-x:hidden}
nav{padding:14px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.05);position:sticky;top:0;background:rgba(9,9,15,0.85);backdrop-filter:blur(16px);z-index:99}
.logo{font-size:18px;font-weight:800;background:linear-gradient(135deg,var(--a),#c4b5fd);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.nav-cta{background:var(--a);color:#fff;padding:8px 18px;border-radius:8px;text-decoration:none;font-size:13px;font-weight:600;transition:.2s}
.nav-cta:hover{filter:brightness(1.2)}
.hero{padding:100px 20px 80px;text-align:center;position:relative;overflow:hidden}
.hero::before{content:'';position:absolute;top:-100px;left:50%;transform:translateX(-50%);width:700px;height:500px;background:radial-gradient(ellipse,rgba(${r},${g},${b},.18),transparent 65%);pointer-events:none;z-index:0}
.hero>*{position:relative;z-index:1}
.badge{display:inline-flex;align-items:center;gap:6px;background:rgba(${r},${g},${b},.12);border:1px solid rgba(${r},${g},${b},.3);color:#c4b5fd;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:500;margin-bottom:28px;letter-spacing:.5px}
h1{font-size:clamp(36px,8vw,64px);font-weight:900;line-height:1.05;letter-spacing:-2px;margin-bottom:20px}
h1 em{font-style:normal;background:linear-gradient(135deg,var(--a),#a78bfa,#60a5fa);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.sub{font-size:clamp(16px,3vw,20px);color:var(--t2);max-width:520px;margin:0 auto 40px;line-height:1.65}
.btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.btn{padding:14px 28px;border-radius:var(--r);font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;border:none;transition:.2s}
.bp{background:var(--a);color:#fff;box-shadow:0 0 30px rgba(${r},${g},${b},.4)}
.bp:hover{transform:translateY(-2px);filter:brightness(1.15)}
.bs{background:rgba(255,255,255,.06);color:var(--t);border:1px solid rgba(255,255,255,.1)}
.bs:hover{background:rgba(255,255,255,.1)}
.stats{display:grid;grid-template-columns:repeat(3,1fr);max-width:500px;margin:60px auto 0;border:1px solid rgba(255,255,255,.07);border-radius:14px;overflow:hidden;background:var(--s)}
.stat{padding:20px 16px;text-align:center;border-right:1px solid rgba(255,255,255,.07)}
.stat:last-child{border:none}
.stat-n{font-size:26px;font-weight:800;background:linear-gradient(135deg,#fff,var(--t2));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.stat-l{font-size:11px;color:var(--t2);margin-top:3px}
.features{padding:80px 20px;max-width:1100px;margin:0 auto}
.sec-label{font-size:11px;font-weight:700;letter-spacing:2px;color:var(--a);text-transform:uppercase;text-align:center;margin-bottom:10px}
.sec-title{font-size:clamp(26px,4vw,40px);font-weight:800;text-align:center;margin-bottom:12px;letter-spacing:-.5px}
.sec-desc{text-align:center;color:var(--t2);font-size:16px;margin-bottom:52px;max-width:500px;margin-left:auto;margin-right:auto}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
.card{background:var(--s);border:1px solid rgba(255,255,255,.06);border-radius:14px;padding:26px;transition:.25s;cursor:default}
.card:hover{border-color:var(--a);transform:translateY(-4px);box-shadow:0 20px 40px rgba(${r},${g},${b},.15)}
.ci{width:44px;height:44px;border-radius:10px;background:rgba(${r},${g},${b},.12);display:flex;align-items:center;justify-content:center;font-size:22px;margin-bottom:16px}
.card h3{font-size:15px;font-weight:700;margin-bottom:7px}
.card p{font-size:13px;color:var(--t2);line-height:1.65}
.cta-wrap{padding:80px 20px;text-align:center;background:linear-gradient(180deg,transparent,rgba(${r},${g},${b},.07),transparent)}
.cta-wrap h2{font-size:clamp(28px,5vw,46px);font-weight:900;margin-bottom:16px;letter-spacing:-.5px}
.cta-wrap p{color:var(--t2);font-size:17px;margin-bottom:36px}
footer{padding:28px 20px;border-top:1px solid rgba(255,255,255,.05);text-align:center;color:var(--t2);font-size:12px}
@media(max-width:600px){.stats{grid-template-columns:1fr}.stat{border-right:none;border-bottom:1px solid rgba(255,255,255,.07)}.stat:last-child{border:none}}
</style>
</head>
<body>
<nav><div class="logo">${brand}</div><a href="#" class="nav-cta">Get started →</a></nav>
<section class="hero">
  <div class="badge">✦ ${title}</div>
  <h1>The smarter way to<br><em>${title.split(' ').slice(0,4).join(' ')}</em></h1>
  <p class="sub">We help forward-thinking teams move faster, build better, and ship with confidence. Join thousands who already trust us.</p>
  <div class="btns"><a href="#" class="btn bp">Start free today →</a><a href="#" class="btn bs">See how it works</a></div>
  <div class="stats">
    <div class="stat"><div class="stat-n">50K+</div><div class="stat-l">Happy users</div></div>
    <div class="stat"><div class="stat-n">4.9★</div><div class="stat-l">Average rating</div></div>
    <div class="stat"><div class="stat-n">99.9%</div><div class="stat-l">Uptime SLA</div></div>
  </div>
</section>
<section class="features">
  <div class="sec-label">Features</div>
  <div class="sec-title">Everything in one place</div>
  <p class="sec-desc">Powerful, flexible tools designed to scale with your ambitions</p>
  <div class="grid">
    <div class="card"><div class="ci">⚡</div><h3>Blazing Fast</h3><p>Optimised at every layer. Your users experience sub-100ms response times worldwide.</p></div>
    <div class="card"><div class="ci">🔒</div><h3>Secure by Default</h3><p>End-to-end encryption, SOC 2 compliance, and enterprise-grade security built in from day one.</p></div>
    <div class="card"><div class="ci">🤖</div><h3>AI-Powered</h3><p>Intelligent automation handles the heavy lifting so your team focuses on high-value work.</p></div>
    <div class="card"><div class="ci">📱</div><h3>Works Everywhere</h3><p>Pixel-perfect on every device. Tested across 200+ browsers, resolutions, and operating systems.</p></div>
    <div class="card"><div class="ci">🔗</div><h3>300+ Integrations</h3><p>Connect your entire stack in minutes. Works with everything you already use.</p></div>
    <div class="card"><div class="ci">📊</div><h3>Real-Time Analytics</h3><p>Deep insights into every metric that matters. Make faster, smarter decisions every day.</p></div>
  </div>
</section>
<section class="cta-wrap">
  <h2>Ready to get started?</h2>
  <p>Join 50,000+ teams. Free forever, no credit card required.</p>
  <a href="#" class="btn bp">Start building today →</a>
</section>
<footer>© 2026 ${brand}. Built with CraftFlow. All rights reserved.</footer>
</body>
</html>`;
}

// ── ROUTER ────────────────────────────────────────────────────────────────────
const routes = {
  'POST /api/register': async (req,res) => {
    const {email,password,name} = await body(req);
    if(!email||!password) return err(res,'Email and password required');
    if(db.users.has(email)) return err(res,'Email already registered',409);
    const id = crypto.randomUUID();
    const user = {id,email,name:name||email.split('@')[0],plan:'starter',created:Date.now()};
    db.users.set(email,{...user,pwHash:hash(password)});
    const t = tok(); db.sessions.set(t,{userId:email,created:Date.now()});
    json(res,{token:t,user});
  },

  'POST /api/login': async (req,res) => {
    const {email,password} = await body(req);
    const user = db.users.get(email);
    if(!user||user.pwHash!==hash(password)) return err(res,'Invalid email or password',401);
    const t = tok(); db.sessions.set(t,{userId:email,created:Date.now()});
    const {pwHash,...safe} = user;
    json(res,{token:t,user:safe});
  },

  'POST /api/logout': (req,res) => {
    db.sessions.delete(req.headers['x-session']);
    json(res,{ok:true});
  },

  'GET /api/me': (req,res) => auth(req,res,(user)=>{
    const {pwHash,...safe}=user; json(res,safe);
  }),

  'GET /api/projects': (req,res) => auth(req,res,(user)=>{
    const projects = [...db.projects.values()].filter(p=>p.ownerId===user.email);
    json(res,projects);
  }),

  'POST /api/projects': async (req,res) => {
    const b = await body(req);
    auth(req,res,(user)=>{
      const id = crypto.randomUUID();
      const slug = (b.name||'site').toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'')+'-'+id.slice(0,6);
      const p = {id,name:b.name||'Untitled',html:b.html||'',ownerId:user.email,created:Date.now(),updated:Date.now(),published:false,slug};
      db.projects.set(id,p); json(res,p);
    });
  },

  'PUT /api/projects': async (req,res,id) => {
    const b = await body(req);
    auth(req,res,(user)=>{
      const p = db.projects.get(id);
      if(!p||p.ownerId!==user.email) return err(res,'Not found',404);
      const up = {...p,...b,id,ownerId:user.email,updated:Date.now()};
      db.projects.set(id,up); json(res,up);
    });
  },

  'DELETE /api/projects': (req,res,id) => auth(req,res,(user)=>{
    const p = db.projects.get(id);
    if(!p||p.ownerId!==user.email) return err(res,'Not found',404);
    db.projects.delete(id); json(res,{ok:true});
  }),

  'POST /api/projects/publish': async (req,res,id) => {
    auth(req,res,(user)=>{
      const p = db.projects.get(id);
      if(!p||p.ownerId!==user.email) return err(res,'Not found',404);
      p.published=true; p.publishedAt=Date.now(); p.url=`/published/${p.slug}`;
      db.projects.set(id,p); json(res,{url:p.url,slug:p.slug});
    });
  },

  'POST /api/ai/generate': async (req,res) => {
    const b = await body(req);
    auth(req,res,async(user)=>{
      const {prompt,type='page',currentHtml=''} = b;
      if(!prompt) return err(res,'Prompt required');

      const apiKey = process.env.ANTHROPIC_API_KEY;
      if(!apiKey) {
        return json(res,{html:generatePage(prompt),mode:'demo'});
      }

      try {
        const sys = `You are CraftFlow AI. Generate ONLY raw HTML with inline CSS. No markdown. No backticks. Mobile-first. Beautiful. Production-ready. Use CSS variables, flexbox, grid, clamp(). Dark theme by default. Real content, not lorem ipsum.`;
        const msg = type==='rewrite' ? `Rewrite this HTML to be more modern and compelling:\n${currentHtml.slice(0,3000)}`
                  : type==='section' ? `Add a new section for: ${prompt}\nExisting page:\n${currentHtml.slice(0,1000)}`
                  : `Complete single-page website for: ${prompt}`;

        // Use https module for API call
        const https = require('https');
        const payload = JSON.stringify({model:'claude-haiku-4-5-20251001',max_tokens:4096,system:sys,messages:[{role:'user',content:msg}]});
        
        const result = await new Promise((resolve,reject)=>{
          const req2 = https.request({hostname:'api.anthropic.com',path:'/v1/messages',method:'POST',headers:{'Content-Type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01','Content-Length':Buffer.byteLength(payload)}},(r)=>{
            let d=''; r.on('data',c=>d+=c); r.on('end',()=>resolve(JSON.parse(d)));
          });
          req2.on('error',reject); req2.write(payload); req2.end();
        });

        if(result.error) throw new Error(result.error.message);
        json(res,{html:result.content[0].text.trim(),tokens:result.usage,mode:'ai'});
      } catch(e) {
        console.error('AI error:',e.message);
        json(res,{html:generatePage(prompt),mode:'fallback',error:e.message});
      }
    });
  },

  'GET /api/admin/stats': (req,res) => auth(req,res,()=>{
    json(res,{users:db.users.size,projects:db.projects.size,sessions:db.sessions.size,uptime:process.uptime()});
  }),
};

// ── SERVER ────────────────────────────────────────────────────────────────────
const server = http.createServer(async (req,res)=>{
  const parsed = url.parse(req.url,true);
  const pathname = parsed.pathname;

  // CORS preflight
  if(req.method==='OPTIONS'){
    res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,x-session','Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS'});
    return res.end();
  }

  // Published sites
  if(pathname.startsWith('/published/')){
    const slug = pathname.replace('/published/','');
    const p = [...db.projects.values()].find(p=>p.slug===slug&&p.published);
    if(!p){res.writeHead(404,{'Content-Type':'text/html'});return res.end('<h1 style="font-family:sans-serif;padding:40px">Site not found</h1>');}
    res.writeHead(200,{'Content-Type':'text/html'});
    return res.end(p.html||`<html><body><h1>${p.name}</h1><p>Built with CraftFlow</p></body></html>`);
  }

  // API routes
  if(pathname.startsWith('/api/')){
    // Extract dynamic ID: /api/projects/:id or /api/projects/:id/publish
    const parts = pathname.split('/').filter(Boolean);
    let routeKey = `${req.method} ${pathname}`;
    let dynamicId = null;

    // Check for /api/projects/:id/publish
    if(parts.length===4 && parts[3]==='publish'){
      routeKey=`POST /api/projects/publish`; dynamicId=parts[2];
    } else if(parts.length===3 && ['projects'].includes(parts[1])){
      routeKey=`${req.method} /api/projects`; dynamicId=parts[2];
    }

    const handler = routes[routeKey];
    if(handler) return handler(req,res,dynamicId);
    return err(res,'Not found',404);
  }

  // Static files
  let filePath = path.join(__dirname, pathname==='/'?'index.html':pathname);
  // Prevent directory traversal
  if(!filePath.startsWith(__dirname)) return err(res,'Forbidden',403);
  
  fs.readFile(filePath,(ferr,data)=>{
    if(ferr){
      // Fallback to index.html for SPA routing
      fs.readFile(path.join(__dirname,'index.html'),(e2,d2)=>{
        if(e2){res.writeHead(404);return res.end('Not found');}
        res.writeHead(200,{'Content-Type':'text/html'}); res.end(d2);
      });
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200,{'Content-Type':mime[ext]||'text/plain','Cache-Control':'public,max-age=3600'});
    res.end(data);
  });
});

const PORT = process.env.PORT||3000;
server.listen(PORT,()=>{ console.log(`\n🚀 CraftFlow running at http://localhost:${PORT}\n`); });
