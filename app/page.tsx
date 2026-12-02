"use client"
import Link from 'next/link'
import { useEffect,useRef,useState } from 'react'
import { io,type Socket } from 'socket.io-client'
import { getInventory,getSquad,getUserData } from '@/lib/storage'
import { CLUB_KEY,linkedMeta,hasPendingLink,syncLinked,downloadClubBackup } from '@/lib/linkedClub'

import {clubRoutes} from "./_club/routes"
import "./_club/club.css"

const fmt=(n:number)=>n.toLocaleString('en-US')
export default function Home(){
 const [stats,setStats]=useState({coins:0,cards:0,filled:0}),[status,setStatus]=useState('Loading club…'),[busy,setBusy]=useState(false),[linked,setLinked]=useState(false),[blocked,setBlocked]=useState(false)
 const socket=useRef<Socket|null>(null),running=useRef(false)
 function readClub(){const inv=getInventory(),ids=new Set(inv.map(p=>p.id));setStats({coins:getUserData().coins,cards:inv.length,filled:Object.values(getSquad().slots).filter(id=>typeof id==='string'&&ids.has(id)).length});setLinked(!!linkedMeta());setBlocked(hasPendingLink())}
 async function sync(){if(running.current)return;const key=localStorage.getItem(CLUB_KEY);if(!key||(!linkedMeta()&&!hasPendingLink())){readClub();setStatus('Local club · link from the market');return}running.current=true;setBusy(true);setStatus('Synchronizing club…');try{let s=socket.current;if(!s){s=io(process.env.NEXT_PUBLIC_MULTIPLAYER_URL||'http://localhost:3001',{autoConnect:false});socket.current=s}if(!s.connected){const active=s;await new Promise<void>((resolve,reject)=>{const timer=window.setTimeout(()=>{cleanup();reject(Error('Server unavailable'))},12000);const done=()=>{cleanup();resolve()};const bad=()=>{cleanup();reject(Error('Cannot connect to market server'))};function cleanup(){clearTimeout(timer);active.off('connect',done);active.off('connect_error',bad)}active.once('connect',done);active.once('connect_error',bad);active.connect()})}await syncLinked(s,key);readClub();setStatus('Linked club · up to date')}catch(e){readClub();setStatus(e instanceof Error?e.message:'Sync failed')}finally{running.current=false;setBusy(false)}}
 useEffect(()=>{readClub();void sync();return()=>{socket.current?.disconnect();socket.current=null}},[])
 function guard(e:{preventDefault:()=>void}){if(busy||blocked){e.preventDefault();setStatus('Finish club sync before opening another game mode. Use Sync now to recover.')}}
 return <main className="fc-home" data-club-sync-busy={busy||blocked?'true':'false'}>
  <div className="fc-homeintro"><div><p className="fc-kicker">YOUR CLUB · YOUR GAME</p><h1>Club headquarters<span>.</span></h1><p>Build your team. Make your moves. Take on your friends.</p></div><span className="fc-season">CLUB / 67</span></div>
  <section className="fc-homehero">
   <Link href="/multiplayer" onClick={guard} className="fc-feature fc-feature-online"><div className="fc-featurecopy"><p className="fc-kicker">ONLINE FRIENDLIES</p><h2>Think.<br/>Play.<br/>Win.</h2><p>Take your starting XI into tactical head-to-head football.</p><span className="fc-cta">Play multiplayer <b>↗</b></span></div><svg aria-hidden viewBox="0 0 240 300" width="240" height="300" className="fc-heroart"><g transform="translate(120 150) rotate(-18)" fill="none" stroke="currentColor" strokeWidth="2"><rect x="-90" y="-135" width="180" height="270" rx="8"/><path d="M-90 0H90 M-52 -135V-93H52V-135 M-52 135V93H52V135"/><circle r="26"/>{[[-55,-53],[0,-73],[55,-53],[-35,24],[35,24],[0,78]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="7" fill="currentColor"/>)}<path d="M0 78L35 24L55 -53" strokeDasharray="5 6"/><path d="M44 -44L55 -53L58 -38"/></g></svg></Link>
   <div className="fc-sidefeatures"><Link href="/arcade" onClick={guard} className="fc-feature fc-feature-arcade"><p className="fc-kicker">SINGLE PLAYER</p><h2>Arcade</h2><p>Play the highlights against AI.</p><span className="fc-cta">Kick off ↗</span></Link><Link href="/market" onClick={guard} className="fc-feature fc-feature-market"><p className="fc-kicker">LIVE TRANSFERS</p><h2>Market</h2><p>Bid, buy and sell with your club.</p><span className="fc-cta">Browse auctions ↗</span></Link></div>
  </section>
  <section className="fc-overview"><div><small>CLUB BALANCE</small><strong className="fc-gold">{fmt(stats.coins)}</strong><span>Available coins</span></div><div><small>COLLECTION</small><strong>{fmt(stats.cards)}</strong><span>Owned cards</span></div><div><small>STARTING XI</small><strong>{stats.filled}<i> / 11</i></strong><span>Assigned positions</span></div><div className="fc-sync"><small>{linked?'LINKED CLUB':'LOCAL CLUB'}</small><p role="status">{status}</p><div><button onClick={()=>void sync()} disabled={busy}>{busy?'Syncing…':'Sync now'}</button><button onClick={downloadClubBackup}>Backup</button></div></div></section>
  <div className="fc-sectiontitle"><h2>Manage your club</h2><p>Everything in one place</p></div>
  <section className="fc-tilegrid">{clubRoutes.filter(r=>!['/','/arcade','/multiplayer','/market'].includes(r.href)).map(r=><Link href={r.href} onClick={guard} key={r.href} className="fc-tile" style={{borderTopColor:r.accent}}><span className="fc-tileicon" style={{color:r.accent}}>{r.icon}</span><span className="fc-tilearrow">↗</span><h3>{r.name}</h3><p>{r.description}</p></Link>)}</section>
 </main>
}
