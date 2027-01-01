// Isolated layout prototype. Do not integrate with live save records or claim ownership here.
export const DISTRICT_VERSION=1;
export const REGION_IDS=Object.freeze(['dodu','yongdam','aewol','jagunae','moseulpo','sagye','seogwipo','wimi','seongsan','gimnyeong']);
const ROWS=8,COLS=8;
const coast=0,foreshore=18,roadWidth=6,lotW=12,lotL=14,pitchX=18,pitchY=20;
export function district(region){
 if(!REGION_IDS.includes(region))throw new Error('Unknown village');
 const width=COLS*pitchX+roadWidth,height=foreshore+ROWS*pitchY+roadWidth;
 const lots=[];
 for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
  const x=roadWidth+col*pitchX,y=foreshore+roadWidth+row*pitchY;
  const tier=row<2?'coast':row<5?'middle':'inland',price=tier==='coast'?20000:tier==='middle'?15000:10000;
  lots.push(Object.freeze({id:`district-v1-${region}-${row.toString().padStart(2,'0')}-${col.toString().padStart(2,'0')}`,region,row,col,x,y,w:lotW,h:lotL,coastDistance:y-coast,tier,price}));
 }
 // Separate public beach strip, vertical access lanes and horizontal streets between plots.
 const roads=[];for(let i=0;i<=COLS;i++)roads.push({x:i*pitchX,y:foreshore,w:roadWidth,h:height-foreshore});
 for(let i=0;i<=ROWS;i++)roads.push({x:0,y:foreshore+i*pitchY,w:width,h:roadWidth});
 return Object.freeze({version:DISTRICT_VERSION,region,width,height,foreshore,roads:Object.freeze(roads.map(Object.freeze)),lots:Object.freeze(lots),entry:Object.freeze({x:roadWidth/2,y:foreshore+roadWidth/2}),facilityPad:Object.freeze({x:0,y:4,w:14,h:10})});
}
