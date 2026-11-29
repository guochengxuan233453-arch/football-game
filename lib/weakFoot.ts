// Custom game balance values; not official FIFA ratings. Explicit card fields win.
export type Foot = "left" | "right"
export type WeakFootRating = 1 | 2 | 3 | 4 | 5
export type FootProfile = { preferredFoot: Foot; weakFoot: WeakFootRating }
const defaults: Record<string, [Foot,WeakFootRating]> = {
  haaland:["left",3], debruyne:["right",5], foden:["left",3], saka:["left",3], salah:["left",3], palmer:["left",3],
  vinicius:["right",4], rodrygo:["right",4], lewandowski:["right",4], kane:["right",5], mbappe:["right",4], dembele:["right",5],
  messi:["left",4], messi_icon:["left",4], ronaldo_icon:["right",5], r9_92:["right",5], zidane_icon:["right",5], neymar:["right",5], bale:["left",3],
  kroos:["right",5], pirlo:["right",4], gullit_95:["right",5], cafu:["right",3],
}
export function footProfile(raw: unknown): FootProfile {
  const c=(raw&&typeof raw==="object"?raw:{}) as Record<string,unknown>
  const id=String(c.baseId??"").toLowerCase()
  const fallback=defaults[id]??["right",3]
  const value=String(c.preferredFoot??c.foot??"").toLowerCase()
  const preferredFoot:Foot=value==="left"||value==="l"?"left":value==="right"||value==="r"?"right":fallback[0]
  const n=c.weakFoot??c.weakFootRating
  const weakFoot=(typeof n==="number"&&Number.isFinite(n)?Math.max(1,Math.min(5,Math.round(n))):fallback[1]) as WeakFootRating
  return {preferredFoot,weakFoot}
}
// Right side of a body pointing along facing, in Canvas world coordinates.
// Straight/near-straight kicks use the preferred foot; turning changes the available foot.
export function kickFoot(p:FootProfile & {facing:number},d:{x:number;y:number}):Foot {
  const lateral=-Math.sin(p.facing)*d.x+Math.cos(p.facing)*d.y
  return lateral>.20?"right":lateral<-.20?"left":p.preferredFoot
}
export function footPenalty(p:FootProfile,foot:Foot) {
  const gap=foot===p.preferredFoot?0:5-p.weakFoot
  return {shotErrorMultiplier:1+.22*gap,shotExtraError:.025*gap,shotPower:1-.045*gap,passError:.045*gap,passPower:1-.025*gap}
}
