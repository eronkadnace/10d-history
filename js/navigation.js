// Road waypoints are shared by the renderer, map and horse autopilot.
export const LOCATIONS = [
  { id: 0, name: 'Аймгуудын нутаг', x: -62, z: 52 },
  { id: 1, name: '1206 · Их хуралдай', x: -106, z: -12 },
  { id: 2, name: 'Гавьяат нөхдийн хүрээ', x: -65, z: -89 },
  { id: 3, name: 'Мянгатын өргөө', x: 22, z: -103 },
  { id: 4, name: 'Орхоны хөндий · 1220', x: 91, z: -43 },
  { id: 5, name: 'Хорезмын аян · 1218', x: 65, z: 49 },
  { id: 6, name: 'Өв соёлын музей', x: 1, z: 83 }
];
export const terrainHeight = (x, z) => 2.2 * Math.sin(x * .024) * Math.cos(z * .019) + 1.25 * Math.sin(z * .037 + x * .011) + .5 * Math.cos(x * .063 + z * .028);
export const riverX = z => 151 + Math.sin(z * .017) * 13 + Math.sin(z * .044) * 4;
const points = [...LOCATIONS.map(p => [p.x, p.z]), [-87, 30], [-106, -51], [-27, -100], [60, -83], [89, 2], [33, 72], [-32, 74], [-39, 9], [-13, -38], [34, -27], [29, 21]];
const links = [[0,7],[7,1],[1,8],[8,2],[2,9],[9,3],[3,10],[10,4],[4,11],[11,5],[5,12],[12,6],[6,13],[13,0],[0,14],[14,15],[15,2],[15,16],[16,4],[16,17],[17,5],[17,6],[14,17]];
export const graph = { nodes: points.map(([x,z], id) => ({id,x,z})), edges: links };
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
export function nearestDestination(point) {
  return LOCATIONS.reduce((best, p) => distance(point,p)<distance(point,best)?p:best).id;
}
// The banks include the submerged terrain beyond the visible water ribbon.
export const riverClear = (x,z,padding=0) => Math.abs(x-riverX(z))>=7+padding;
export function constrainRiver(from,to,padding=0) {
  const steps=Math.max(1,Math.ceil(distance(from,to)/.5));
  let safe={x:from.x,z:from.z};
  for(let i=1;i<=steps;i++) {
    const p={x:from.x+(to.x-from.x)*i/steps,z:from.z+(to.z-from.z)*i/steps};
    if(!riverClear(p.x,p.z,padding)) {
      const side=Math.sign(from.x-riverX(from.z))||-1;
      return {x:riverX(safe.z)+side*(7+padding+.01),z:safe.z};
    }
    safe=p;
  }
  return safe;
}
export function astar(network, start, end) {
  const nodes = network.nodes, open = new Set([start]), previous = new Map(), costs = new Map([[start,0]]);
  const adjacent = nodes.map(() => []);
  network.edges.forEach(([a,b]) => { adjacent[a].push(b); adjacent[b].push(a); });
  while (open.size) {
    let current = [...open].reduce((a,b) => costs.get(a)+distance(nodes[a],nodes[end]) < costs.get(b)+distance(nodes[b],nodes[end]) ? a:b);
    if (current === end) { const path = [current]; while(previous.has(current)) {current = previous.get(current); path.unshift(current);} return path.map(i => ({x:nodes[i].x,z:nodes[i].z})); }
    open.delete(current);
    for (const next of adjacent[current]) { const cost = costs.get(current)+distance(nodes[current],nodes[next]); if (cost < (costs.get(next) ?? Infinity)) { previous.set(next,current); costs.set(next,cost); open.add(next); } }
  }
  return [];
}
export function segmentClear(a,b,obstacles=[],padding=1) {
  const dx=b.x-a.x,dz=b.z-a.z, l=dx*dx+dz*dz;
  const steps=Math.max(1,Math.ceil(Math.sqrt(l)/2));
  for(let i=0;i<=steps;i++) if(!riverClear(a.x+dx*i/steps,a.z+dz*i/steps,padding)) return false;
  return obstacles.every(o => { const t=l ? Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.z-a.z)*dz)/l)):0; return Math.hypot(a.x+t*dx-o.x,a.z+t*dz-o.z)>o.r+padding; });
}
export function distanceToRoad(x,z) {
  let best=Infinity;
  for (const [a,b] of links) { const p=graph.nodes[a],q=graph.nodes[b],dx=q.x-p.x,dz=q.z-p.z,t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz))); best=Math.min(best,Math.hypot(x-p.x-t*dx,z-p.z-t*dz)); }
  return best;
}
// Recovery shares the movement clearance, but never selects a destination by ID.
export function walkablePoint(point,obstacles=[],padding=1.2) {
  return !!point&&Number.isFinite(point.x)&&Number.isFinite(point.z)&&point.x>=-195&&point.x<=125&&point.z>=-195&&point.z<=195&&riverClear(point.x,point.z,padding)&&obstacles.every(o=>distance(point,o)>o.r+padding);
}
export function nearestWalkablePoint(start,route=[],obstacles=[],padding=1.2) {
  if(!Number.isFinite(start?.x)||!Number.isFinite(start?.z))return null;
  const roads=graph.edges.map(([a,b])=>[graph.nodes[a],graph.nodes[b]]);
  // A freshly generated route begins at the player. Projecting onto that initial
  // connector would return the same stranded position, so use the actual roads.
  const connector=route.length&&distance(start,route[0])<.75;
  const segments=connector?roads:route.slice(1).map((p,i)=>[route[i],p]);
  const choose=list=>{
    let best=null,bestDistance=Infinity;
    for(const [a,b] of list){
      if(![a?.x,a?.z,b?.x,b?.z].every(Number.isFinite))continue;
      const dx=b.x-a.x,dz=b.z-a.z,length2=dx*dx+dz*dz;
      if(length2<1e-8)continue;
      const ts=[0,1,Math.max(0,Math.min(1,((start.x-a.x)*dx+(start.z-a.z)*dz)/length2))];
      // The nearest free point is a projection, an endpoint, or just outside an
      // obstacle/boundary intersection. Sampling also covers curved river banks.
      for(const o of obstacles){
        const ox=a.x-o.x,oz=a.z-o.z,r=o.r+padding+.02,dot=ox*dx+oz*dz,disc=dot*dot-length2*(ox*ox+oz*oz-r*r);
        if(disc>=0)ts.push((-dot-Math.sqrt(disc))/length2,(-dot+Math.sqrt(disc))/length2);
      }
      if(dx)ts.push((-195-a.x)/dx,(125-a.x)/dx);
      if(dz)ts.push((-195-a.z)/dz,(195-a.z)/dz);
      const steps=Math.ceil(Math.sqrt(length2)/.5);
      for(let i=1;i<steps;i++)ts.push(i/steps);
      for(const t of ts){
        if(t<0||t>1)continue;
        const p={x:a.x+dx*t,z:a.z+dz*t},d=distance(start,p);
        if(d>=bestDistance||!walkablePoint(p,obstacles,padding))continue;
        // Recover out of water on the same bank, never across the river.
        if(Math.sign(start.x-riverX(start.z))!==Math.sign(p.x-riverX(p.z)))continue;
        if(riverClear(start.x,start.z,padding)&&!segmentClear(start,p,[],padding))continue;
        best=p;bestDistance=d;
      }
    }
    return best;
  };
  // Stable edge and candidate order makes ties and fallback deterministic. If
  // every road is blocked, leave the player alone rather than choosing a goal.
  return choose(segments)||(!connector?choose(roads):null);
}
export function findRoute(start, locationId, obstacles=[]) {
  if (!LOCATIONS[locationId]) return [];
  // Join the closest visible point on a real road, then use the road network.
  const candidates = graph.edges.map(([a,b]) => {
    const p=graph.nodes[a],q=graph.nodes[b],dx=q.x-p.x,dz=q.z-p.z;
    const t=Math.max(0,Math.min(1,((start.x-p.x)*dx+(start.z-p.z)*dz)/(dx*dx+dz*dz)));
    const point={x:p.x+dx*t,z:p.z+dz*t}; return {a,b,point,d:distance(start,point)};
  }).sort((a,b)=>a.d-b.d);
  for (const c of candidates) {
    if (!segmentClear(start,c.point,obstacles,1.1)) continue;
    const network={nodes:[...graph.nodes,{...c.point,id:graph.nodes.length}],edges:[...graph.edges,[c.a,graph.nodes.length],[c.b,graph.nodes.length]]};
    const path=astar(network,graph.nodes.length,locationId);
    if(path.length) return [{x:start.x,z:start.z},...path];
  }
  // Rare case: a building blocks every direct road connection. A visibility
  // graph around its perimeter provides a collision-free initial connector.
  const nodes=[{...start},...graph.nodes],edges=graph.edges.map(([a,b])=>[a+1,b+1]);
  for(const o of obstacles) for(let i=0;i<12;i++) { const angle=i*Math.PI/6;nodes.push({x:o.x+Math.cos(angle)*(o.r+2.5),z:o.z+Math.sin(angle)*(o.r+2.5)}); }
  for(let a=0;a<nodes.length;a++) for(let b=a+1;b<nodes.length;b++) {
    if(a>0&&a<=graph.nodes.length&&b<=graph.nodes.length) continue;
    if(segmentClear(nodes[a],nodes[b],obstacles,1.1)) edges.push([a,b]);
  }
  return astar({nodes,edges},0,locationId+1);
}
