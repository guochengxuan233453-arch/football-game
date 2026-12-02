"use client"

import { useMemo, useState } from "react"
import type { InventoryPlayer } from "@/lib/storage"
import s from "./PlayerPicker.module.css"

type Props = {
  inventory: InventoryPlayer[]
  activeSlot: string | null
  slots: Record<string, string | null>
  slotLabel: string
  getRating: (player: InventoryPlayer, slot: string) => number
  getPenalty: (player: InventoryPlayer, slot: string) => number
  getOwnerSlot: (player: InventoryPlayer) => string | null
  onSelect: (id: string) => void
}
type Fit = "all" | "fit" | "near"
type Sort = "effective" | "base" | "name"

function CardArt({ player }: { player: InventoryPlayer }) {
  const [failed, setFailed] = useState(false)
  return player.cardImage && !failed ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={player.cardImage} alt="" loading="lazy" onError={() => setFailed(true)} className={s.art} width={52} height={70} />
  ) : <span className={s.fallback} aria-hidden="true"><b>{player.rating}</b><small>{player.position}</small></span>
}

export default function PlayerPicker({ inventory, activeSlot, slots, slotLabel, getRating, getPenalty, getOwnerSlot, onSelect }: Props) {
  const [query, setQuery] = useState("")
  const [fit, setFit] = useState<Fit>("all")
  const [sort, setSort] = useState<Sort>("effective")
  const [rarity, setRarity] = useState("all")
  const [showUsed, setShowUsed] = useState(false)
  const [limit, setLimit] = useState(48)
  const currentId = activeSlot ? slots[activeSlot] : null
  const current = inventory.find(p => p.id === currentId)
  const currentOvr = current && activeSlot ? getRating(current, activeSlot) : null
  const rarities = useMemo(() => Array.from(new Set(inventory.map(p => String(p.rarity ?? "unknown")))).sort(), [inventory])
  const normalized = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
  const needle = normalized(query)
  const rows = inventory.map(player => {
    const owner = getOwnerSlot(player)
    return { player, used: owner !== null && owner !== activeSlot, owner, selected: player.id === currentId,
      effective: activeSlot ? getRating(player, activeSlot) : player.rating,
      penalty: activeSlot ? getPenalty(player, activeSlot) : 0 }
  })
  const matching = rows.filter(r => (!needle || normalized(`${r.player.name} ${r.player.position}`).includes(needle)) && (rarity === "all" || r.player.rarity === rarity))
  const available = matching.filter(r => !r.used && !r.selected)
  const fits = available.filter(r => r.penalty === 0).length
  const nearby = available.filter(r => r.penalty <= 1).length
  const filtered = matching.filter(r => (showUsed || !r.used) && !r.selected && (fit === "all" || (fit === "fit" ? r.penalty === 0 : r.penalty <= 1)))
    .sort((a,b) => Number(a.used)-Number(b.used) || (sort === "name" ? a.player.name.localeCompare(b.player.name) : sort === "base" ? b.player.rating-a.player.rating : b.effective-a.effective || a.penalty-b.penalty) || b.player.rating-a.player.rating || a.player.name.localeCompare(b.player.name) || a.player.id.localeCompare(b.player.id))
  function reset() { setQuery(""); setFit("all"); setSort("effective"); setRarity("all"); setShowUsed(false); setLimit(48) }
  return (
    <aside className={s.panel} aria-label="Choose player">
      <div className={s.heading}><div><div className={s.eyebrow}>SQUAD MANAGEMENT</div><h2>{activeSlot ? `Choose ${slotLabel}` : "Choose player"}</h2></div>{activeSlot && <span className={s.slot}>{slotLabel}</span>}</div>
      <p className={s.description}>{activeSlot ? "Find the best card for this position." : "Select a position on the pitch first."}</p>
      {current && <div className={s.current}><CardArt key={current.id} player={current}/><div><small>Currently equipped</small><strong>{current.name}</strong></div><b>{currentOvr} <small>OVR</small></b></div>}
      <div className={s.controls}>
        <label className={s.search}><span aria-hidden="true">⌕</span><input aria-label="Search players" placeholder="Search name or position" value={query} onChange={e=>{setQuery(e.target.value);setLimit(48)}}/>{query && <button type="button" aria-label="Clear search" onClick={()=>{setQuery("");setLimit(48)}}>×</button>}</label>
        <div className={s.tabs} role="group" aria-label="Position filter">
          {([ ["all",`All (${available.length})`], ["fit",`Perfect (${fits})`], ["near",`−1 max (${nearby})`] ] as const).map(([value,label])=><button type="button" key={value} aria-pressed={fit===value} onClick={()=>{setFit(value);setLimit(48)}}>{label}</button>)}
        </div>
        <div className={s.selects}><label>Sort by<select value={sort} onChange={e=>{setSort(e.target.value as Sort);setLimit(48)}}><option value="effective">Best slot OVR</option><option value="base">Base OVR</option><option value="name">Name A–Z</option></select></label><label>Rarity<select value={rarity} onChange={e=>{setRarity(e.target.value);setLimit(48)}}><option value="all">All rarities</option>{rarities.map(r=><option key={r} value={r}>{r}</option>)}</select></label></div>
        <label className={s.toggle}><input type="checkbox" checked={showUsed} onChange={e=>{setShowUsed(e.target.checked);setLimit(48)}}/> Show players in other squad slots</label>
      </div>
      <div className={s.result}><span aria-live="polite">{filtered.length} matching cards</span><button type="button" onClick={reset}>Reset filters</button></div>
      <div className={s.list} tabIndex={0} aria-label="Matching players">
        {!filtered.length && <div className={s.empty}>No matching cards.<br/>Try another search or filter.</div>}
        {filtered.slice(0,limit).map(({player,used,owner,effective,penalty})=>{
          const delta = currentOvr === null ? null : effective-currentOvr
          return <button key={player.id} type="button" disabled={!activeSlot || used} className={s.row} onClick={()=>onSelect(player.id)} aria-label={`Select ${player.name}, ${effective} OVR${used ? ', already in squad' : ''}`}>
            <CardArt key={`${player.id}-${player.cardImage}`} player={player}/>
            <span className={s.info}><strong title={player.name}>{player.name}</strong><small>{player.rating} · {player.position} · {player.rarity}</small><span className={penalty===0?s.good:penalty<=1?s.near:s.bad}>{used ? `In squad · ${String(owner).toUpperCase()}` : penalty===0 ? 'Perfect fit' : `Out of position −${penalty}`}</span></span>
            <span className={s.rating}><b>{effective}</b><small>Slot OVR</small>{delta!==null && <span className={delta>0?s.good:delta<0?s.bad:s.neutral}>{delta>0?`+${delta}`:delta===0?'±0':delta}</span>}</span>
          </button>
        })}
        {filtered.length>limit && <button type="button" className={s.more} onClick={()=>setLimit(n=>n+48)}>Show more ({filtered.length-limit} remaining)</button>}
      </div>
    </aside>
  )
}
