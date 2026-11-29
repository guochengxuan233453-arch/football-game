import { getInventory, getUserData, saveInventory, saveUserData, getSquad, type InventoryPlayer } from '@/lib/storage'
import type { Socket } from 'socket.io-client'
export const CLUB_KEY='football-online-club-v2'
const META='football-linked-meta-v1',JOURNAL='football-linked-pending-v1',BACKUP='football-linked-backup-v1'
export type ClubSnapshot={coins:number;cards:InventoryPlayer[]}
export type LinkedReply={ok:boolean;error?:string;now?:number;club?:ClubSnapshot&{name:string;linked:boolean;revision:number};auctions?:unknown[];token?:string}
type Pending={token:string;kind:'link'|'sync';data:{opId:string;rev:number;snapshot:ClubSnapshot;action:string;actionData:Record<string,unknown>;squadIds:unknown[]};reply?:LinkedReply}
const read=<T,>(key:string):T|null=>{try{return JSON.parse(localStorage.getItem(key)||'null') as T|null}catch{return null}}
const clean=<T,>(v:T):T=>JSON.parse(JSON.stringify(v)) as T
const snapshot=():ClubSnapshot=>clean({coins:getUserData().coins,cards:getInventory()})
function canon(x:unknown):string{if(Array.isArray(x))return '['+x.map(canon).join(',')+']';if(x&&typeof x==='object'){const o=x as Record<string,unknown>;return '{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}'}return JSON.stringify(x)??'null'}
const same=(a:unknown,b:unknown)=>canon(a)===canon(b)
export function linkedMeta(){return read<{token:string;rev:number}>(META)}
export function hasPendingLink(){return !!read<Pending>(JOURNAL)}
export function sendMarket(socket:Socket,token:string,kind:string,data:Record<string,unknown>={}):Promise<LinkedReply>{return new Promise((resolve,reject)=>{if(!socket.connected){reject(Error('Server disconnected'));return}socket.timeout(15000).emit('market',{kind,token,data},(err:Error|null,r:LinkedReply)=>{if(err||!r){reject(Error('Server request timed out. Retry sync to recover safely.'));return}resolve(r)})})}
function apply(p:Pending,r:LinkedReply){const club=r.club;if(!club?.linked||!Number.isInteger(club.revision))throw Error('Invalid linked club response');const current=snapshot(),before=p.data.snapshot;
 // Only the original or already-applied journal values are safe. Never overwrite a concurrently changed local save.
 if((!same(current.cards,before.cards)&&!same(current.cards,club.cards))||(current.coins!==before.coins&&current.coins!==club.coins))throw Error('Local club changed during sync. Close other game tabs. A backup is available; contact the host before changing the save.');
 saveInventory(club.cards);saveUserData({...getUserData(),coins:club.coins});localStorage.setItem(META,JSON.stringify({token:p.token,rev:club.revision}));localStorage.removeItem(JOURNAL);
}
export async function syncLinked(socket:Socket,token:string,action='view',actionData:Record<string,unknown>={},initial=false):Promise<LinkedReply>{
 const work=async()=>{if(!token)throw Error('Connect your club first');const meta=linkedMeta();let p=read<Pending>(JOURNAL);if(p&&p.token!==token)throw Error('Another club has a pending sync');if(!p){if(!initial&&(!meta||meta.token!==token))throw Error('Use the original linked browser');if(initial&&meta)throw Error('This browser already has a linked club');const snap=snapshot();if(initial)localStorage.setItem(BACKUP,JSON.stringify({savedAt:new Date().toISOString(),user:getUserData(),inventory:snap.cards,squad:getSquad()}));p={token,kind:initial?'link':'sync',data:{opId:crypto.randomUUID(),rev:initial?0:meta!.rev,snapshot:snap,action,actionData,squadIds:Object.values(getSquad().slots)}};localStorage.setItem(JOURNAL,JSON.stringify(p));}
 if(p.reply){apply(p,p.reply);return p.reply}const r=await sendMarket(socket,token,p.kind,p.data);if(!r.ok){if(!/database unavailable|please slow down/i.test(r.error||''))localStorage.removeItem(JOURNAL);throw Error(r.error||'Club sync rejected')}p.reply=r;localStorage.setItem(JOURNAL,JSON.stringify(p));apply(p,r);return r;};
 if(typeof navigator!=='undefined'&&navigator.locks)return navigator.locks.request('football-linked-club',work);return work();
}
export function downloadClubBackup(){const old=localStorage.getItem(BACKUP);const data=old||JSON.stringify({savedAt:new Date().toISOString(),user:getUserData(),inventory:getInventory(),squad:getSquad()});const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='football-club-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
