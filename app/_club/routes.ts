// The installer updates this list using the pages that actually exist in your project.
export type ClubRoute={href:string;name:string;icon:string;group:string;description:string;accent:string;theme?:string}
export const clubRoutes:ClubRoute[]=[
 {href:'/',name:'Home',icon:'⌂',group:'Club',description:'Your football headquarters',accent:'#d8fa65'},
 {href:'/squad',name:'Squad',icon:'▦',group:'Club',description:'Select your starting XI and formation',accent:'#65e6a2'},
 {href:'/inventory',name:'My club',icon:'▤',group:'Club',description:'Browse your collection',accent:'#8dc9ff'},
 {href:'/packs',name:'Packs',icon:'▣',group:'Club',description:'Discover your next signing',accent:'#f6cf79'},
 {href:'/market',name:'Transfer market',icon:'⇄',group:'Club',description:'Live auctions and shared inventory',accent:'#c7aaff'},
 {href:'/arcade',name:'Arcade',icon:'◎',group:'Play',description:'Single-player football',accent:'#8dc9ff'},
 {href:'/multiplayer',name:'Multiplayer',icon:'◈',group:'Play',description:'Tactical online friendlies',accent:'#d8fa65'},
 {href:'/evolution',name:'Evolution',icon:'↑',group:'Progress',description:'Upgrade your players',accent:'#f5a6d9'},
 {href:'/exchange',name:'Exchange',icon:'◇',group:'Progress',description:'Trade cards for special rewards',accent:'#f6cf79'},
 {href:'/tournament',name:'Tournament',icon:'♜',group:'Play',description:'Compete for rewards',accent:'#f6cf79'},
 {href:'/redeem',name:'Redeem codes',icon:'＋',group:'Progress',description:'Claim exclusive rewards',accent:'#65e6a2'},
]
