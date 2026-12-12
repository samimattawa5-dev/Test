"""Derive blood-flow centerlines from vessel meshes: a rough guide polyline is refined
to the centroid of nearby vessel vertices, so particles travel inside the real lumen."""
import json, numpy as np, trimesh, sys
M = sys.argv[1]
sc = trimesh.load(f'{M}/heart.glb')
def verts(*names):
    out=[]
    for n in names:
        g = sc.geometry[n]; T = sc.graph.get(n)[0]
        out.append(trimesh.transform_points(g.vertices, T))
    return np.vstack(out)
def refine(guide, V, step=0.5, r=2.2, it=3):
    G = np.array(guide, float); pts=[]
    for a,b in zip(G[:-1],G[1:]):
        n = max(2,int(np.linalg.norm(b-a)/step))
        for t in np.linspace(0,1,n,endpoint=False): pts.append(a+(b-a)*t)
    pts.append(G[-1]); P=np.array(pts)
    for _ in range(it):
        Q=[]
        for i,p in enumerate(P):
            d = P[min(i+1,len(P)-1)]-P[max(i-1,0)]; d/=np.linalg.norm(d)+1e-9
            rel = V-p; along = rel@d; perp = np.linalg.norm(rel-np.outer(along,d),axis=1)
            m = (np.abs(along)<step*0.8)&(perp<r)
            Q.append(V[m].mean(0) if m.sum()>8 else p)
        P = np.array(Q)
        P[1:-1] = (P[:-2]+P[1:-1]*2+P[2:])/4     # smooth
    return np.round(P,3).tolist()
paths = {
 'aorta': refine([(-1.2,1.8,0.2),(-1.3,6.4,0.0),(-1.0,9.4,-2.6),(-0.8,8.2,-5.6),(-0.7,2,-5.6),(-0.7,-11,-5.2)], verts('aorta_asc','aorta_arch','aorta_desc')),
 'svc':   refine([(-3.7,8.2,-0.6),(-3.7,5.0,-0.6)], verts('svc'))+[[-3.2,3.0,-0.2]],
 'ivc':   [[-3.4,-1.2,-0.2]][::-1] and refine([(-3.6,-11.5,-0.3),(-3.6,-3.8,-0.3)], verts('ivc'))+[[-3.3,-1.8,-0.1]],
}
# pulmonary trunk: from valve upward along the vessel; branches toward each lung
pa = verts('pulm_artery'); pv = verts('valve_pulmonary').mean(0)
paths['pulm_trunk'] = refine([tuple(pv),(pv[0]+0.4,pv[1]+2.5,pv[2]-1.5),(pv[0]+0.6,pv[1]+3.5,pv[2]-3.5)], pa, r=1.8)
end = np.array(paths['pulm_trunk'][-1])
paths['pulm_left']  = refine([tuple(end),(end[0]+3.5,end[1]+0.3,end[2]-1),(end[0]+6.5,end[1]-0.5,end[2]-1.5)], pa, r=1.4)
paths['pulm_right'] = refine([tuple(end),(end[0]-3.5,end[1]+0.2,end[2]-1),(end[0]-7.0,end[1]-0.5,end[2]-1.5)], pa, r=1.4)
json.dump(paths, open(f'{M}/paths.json','w'))
for k,v in paths.items(): print(k, len(v), v[0], v[-1])
