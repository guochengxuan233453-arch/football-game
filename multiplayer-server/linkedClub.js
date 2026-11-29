'use strict';
// Trusted friends-only bridge for the legacy browser economy. Not anti-cheat.
const {normalizePlayStyles}=require('./playStyles');
const MAX_COINS=Number.MAX_SAFE_INTEGER, MAX_CARDS=5000;
const fail=m=>{throw Error(m)};
const clone=x=>JSON.parse(JSON.stringify(x));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function canonical(x){if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';return JSON.stringify(x)}
const equal=(a,b)=>canonical(a)===canonical(b);
function money(n){if(!Number.isSafeInteger(n)||n<0||n>MAX_COINS)fail('Invalid or insufficient linked coins');return n;}
function snapshot(raw){if(!raw||!Array.isArray(raw.cards)||raw.cards.length>MAX_CARDS)fail('Invalid inventory (maximum 5,000 cards)');const seen=new Set();const cards=raw.cards.map(p=>{if(!p||typeof p.id!=='string'||!p.id||p.id.length>160||seen.has(p.id)||typeof p.name!=='string'||!p.name||p.name.length>160||typeof p.baseId!=='string'||!Number.isFinite(p.rating)||p.rating<1||p.rating>250||typeof p.position!=='string'||(p.stats!=null&&(typeof p.stats!=='object'||Array.isArray(p.stats)))||JSON.stringify(p).length>12000)fail('Invalid or duplicate inventory card');seen.add(p.id);const c=clone(p);if(c.playStyles!==undefined)c.playStyles=normalizePlayStyles(c.playStyles);return c;});return {coins:money(raw.coins),cards};}
const byId=cards=>new Map(cards.map(p=>[p.id,p]));
function remember(s){s.linkSeen??={};for(const u of Object.values(s.accounts))for(const p of u.cards)s.linkSeen['id:'+p.id]=true;for(const a of Object.values(s.auctions))s.linkSeen['id:'+a.player.id]=true;}
function addFresh(s,u,p){if(p.id.startsWith('online-'))fail('Old online copies cannot be imported');const k='id:'+p.id;if(own(s.linkSeen,k))fail('A card ID has already been registered: '+p.name+'; sync or restore your original save');s.linkSeen[k]=true;u.cards.push(p);}
function applyDelta(s,u,incoming){const base=u.link.base,old=byId(base.cards),local=byId(incoming.cards),current=byId(u.cards);const delta=incoming.coins-base.coins;u.coins=money(u.coins+delta);for(const [id,p] of old){const q=local.get(id);if(!q){if(!current.has(id))fail('Inventory conflict: '+p.name);u.cards=u.cards.filter(c=>c.id!==id);}else if(!equal(p,q)){const cur=current.get(id);if(!cur||!equal(cur,p))fail('Inventory changed on server: '+p.name);u.cards=u.cards.map(c=>c.id===id?q:c);}}
 for(const [id,p] of local)if(!old.has(id))addFresh(s,u,p);if(u.cards.length>MAX_CARDS)fail('Inventory limit reached');}
function handle(s,u,kind,d,run,view,now){if(process.env.MARKET_ALLOW_LOCAL_LINK!=='true')fail('Linked club disabled. Ask host to enable MARKET_ALLOW_LOCAL_LINK on Render.');if(!d||typeof d.opId!=='string'||!/^[-\w]{10,100}$/.test(d.opId))fail('Invalid operation ID');
 if(u.link?.lastId===d.opId)return clone(u.link.lastReply);
 remember(s);const incoming=snapshot(d.snapshot);
 if(kind==='link'){if(u.link)fail('Club already linked; use the original browser and its sync record');if(d.rev!==0)fail('Invalid initial link');u.coins=money(u.coins+incoming.coins);for(const p of incoming.cards)if(!p.id.startsWith('online-'))addFresh(s,u,p);if(u.cards.length>MAX_CARDS)fail('Inventory limit reached');u.link={rev:0};}
 else {if(!u.link||d.rev!==u.link.rev)fail('Club sync version mismatch. Use the original browser; do not overwrite the save.');applyDelta(s,u,incoming);}
 const action=d.action||'view';if(!['view','bid','buy','list','cancel'].includes(action))fail('Unknown linked action');if(kind==='link'&&action!=='view')fail('Link before trading');if(action==='list'&&Array.isArray(d.squadIds)&&d.squadIds.includes(d.actionData?.cardId))fail('Remove the player from your starting squad first');
 run(action,d.actionData||{});u.link.rev++;u.link.base=clone({coins:u.coins,cards:u.cards});const reply=view(s,u,now);u.link.lastId=d.opId;u.link.lastReply=clone(reply);return reply;}
module.exports={handle,snapshot,canonical};
