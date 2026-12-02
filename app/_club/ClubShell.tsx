'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect,useState,type ReactNode,type CSSProperties} from 'react'
import {getInventory,getUserData} from '@/lib/storage'
import {hasPendingLink,linkedMeta} from '@/lib/linkedClub'
import {clubRoutes} from './routes'
import "./club.css"

export default function ClubShell({children}:{children:ReactNode}){
 const path=usePathname()||'/',route=clubRoutes.find(r=>r.href===path)??clubRoutes.filter(r=>r.href!=='/'&&path.startsWith(r.href+'/')).sort((a,b)=>b.href.length-a.href.length)[0], [open,setOpen]=useState(false),[club,setClub]=useState({coins:0,cards:0,linked:false,pending:false}),[warning,setWarning]=useState('')
 useEffect(()=>{const refresh=()=>{try{const next={coins:getUserData().coins,cards:getInventory().length,linked:!!linkedMeta(),pending:hasPendingLink()};setClub(old=>JSON.stringify(old)===JSON.stringify(next)?old:next)}catch{}};refresh();const t=window.setInterval(refresh,1200);window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);return()=>{clearInterval(t);window.removeEventListener('storage',refresh);window.removeEventListener('focus',refresh)}},[])
 useEffect(()=>{setOpen(false);setWarning('')},[path])
 const guard=(e:{preventDefault:()=>void},href:string)=>{if(href!=='/'&&href!=='/market'&&(hasPendingLink()||document.querySelector('[data-club-sync-busy="true"]'))){e.preventDefault();setWarning('Finish your club sync on Home or Market before changing menus.')}}
 // Do not wrap unknown system/auth pages or change their visual styling.
 if(!route)return <>{children}</>
 return <div className="fc-shell" data-route={route.theme?`/${route.theme}`:route.href} style={{'--fc-accent':route.accent} as CSSProperties}>
  <aside className={'fc-sidebar'+(open?' fc-open':'')} aria-label="Club navigation">
   <Link href="/" className="fc-brand" onClick={e=>guard(e,'/')}><span className="fc-mark">67</span><span><b>FOOTBALL</b><small>CLUB EDITION</small></span></Link>
   {['Club','Play','Progress','Other'].map(group=>{const routes=clubRoutes.filter(r=>r.group===group);return routes.length>0&&<div className="fc-navgroup" key={group}><p>{group}</p>{routes.map(r=><Link href={r.href} key={r.href} className={'fc-navlink'+(route.href===r.href?' fc-active':'')} aria-current={route.href===r.href?'page':undefined} onClick={e=>guard(e,r.href)}><span className="fc-navicon" aria-hidden>{r.icon}</span>{r.name}<span className="fc-navarrow" aria-hidden>›</span></Link>)}</div>})}
   <div className="fc-sidebarfoot"><span className="fc-dot" data-linked={club.linked}/>{club.linked?'Linked club':'Local club'}<small>{club.pending?'Sync pending':'Football / 67'}</small></div>
  </aside>
  <div className="fc-content">
   <div className="fc-topbar"><div className="fc-topname"><button type="button" aria-label="Toggle menu" aria-expanded={open} className="fc-toggle" onClick={()=>setOpen(v=>!v)}>☰</button><div><small>CLUB / {route.group.toUpperCase()}</small><strong>{route.name}</strong></div></div><div className="fc-wallet"><span className="fc-wallet-icon">C</span><div><small>COINS</small><strong>{club.coins.toLocaleString('en-US')}</strong></div><div className="fc-count"><small>CARDS</small><strong>{club.cards.toLocaleString('en-US')}</strong></div></div></div>
   {warning&&<div className="fc-warning" role="alert">{warning}</div>}
   <div className="fc-page">{children}</div>
  </div>
 </div>
}
