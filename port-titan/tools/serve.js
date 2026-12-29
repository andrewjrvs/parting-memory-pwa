// The game in a browser, for the tools here that need it to run. Needs playwright (npm install playwright in a folder above this one).
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const GAME=path.join(__dirname,'..'),TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
// Serves a folder to this machine only, and changes nothing in it. change(path, bytes) can give a file another content. head: more headers for every file.
// Answers with the address, which ends in a slash, and close().
async function serve(folder=GAME,{change=(p,b)=>b,head={}}={}){
  const server=http.createServer((q,r)=>{
    let p=path.posix.normalize(decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
    fs.readFile(path.join(folder,p),(e,b)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TYPES[path.extname(p)]||'application/octet-stream',...head});r.end(change(p,b));});});
  await new Promise(done=>server.listen(0,'127.0.0.1',done));return{url:'http://localhost:'+server.address().port+'/',close:()=>server.close()};
}
// A browser that draws in 3D without a graphics chip.
const browse3d=(more=[])=>chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',...more]});
// The game's own folder loads three.js and the fonts from other sites. This gives page the copies that come with the installable game, and no fonts.
async function atHome(page,folder=GAME){
  await page.route(/cdnjs|jsdelivr/,r=>r.fulfill({contentType:'text/javascript',path:path.join(folder,'pwa/lib',path.basename(new URL(r.request().url()).pathname))}));
  await page.route(/fonts\.g/,r=>r.fulfill({contentType:'text/css',body:''}));
}
// Opens the game with more of its insides in window.__game: names is a list of them, separated by commas. Answers with the page and close().
async function openGame(names,size,before){
  const site=await serve(GAME,{change:(p,b)=>p==='/game/frame.js'?String(b).replace('window.__game={','window.__game={'+names+','):b}),browser=await browse3d(),page=await browser.newPage({viewport:size||{width:800,height:600}});
  page.on('pageerror',e=>console.log(e.message));await atHome(page);if(before)await page.addInitScript(before);await page.goto(site.url);await page.waitForFunction(()=>window.__game&&__game.state==='title');
  return{page,close:async()=>{await browser.close();site.close();}};
}
module.exports={chromium,GAME,serve,browse3d,atHome,openGame};
