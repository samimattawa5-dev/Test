"""Convert BodyParts3D STL meshes into decimated GLB files for the renderer.
Coordinates: BP3D mm (x = patient left, -y = anterior, z = up) -> scene cm, y-up, +z toward viewer.
Credit: BodyParts3D, (c) 2008 Life Science Integrated Database Center, CC BY-SA 2.1 JP."""
import sys, json, numpy as np, trimesh
SRC = sys.argv[1]; OUT = sys.argv[2]
GROUPS = {
 'heart': {'wall':('7274',70000),'valve_tricuspid':('7234',6000),'valve_mitral':('7235',6000),'valve_pulmonary':('7246',4000),
   'aorta_asc':('3736',6000),'aorta_arch':('3768',6000),'aorta_desc':('3784',8000),'svc':('4720',5000),'ivc':('10951',5000),
   'pulm_artery':('66326',12000),'pulm_veins':('66643',12000),
   'cor_rca':('3802',4000),'cor_rca_marg':('3818',2000),'cor_lcx':('3895',4000),'cor_lm':('4685',2000),'cor_sinus':('4706',3000),
   'pap_ant':('7260',2000),'pap_post':('7261',2000),'pap_sept':('7262',2000),'pap_lv':('7266',2000)},
 'thorax': {'lung_rul':('7333',14000),'lung_rml':('7383',10000),'lung_rll':('7337',14000),'lung_lul':('7370',14000),'lung_lll':('7371',14000),
   'trachea':('7394',5000),'bronchus':('7409',8000),'diaphragm':('13295',12000),'sternum':('7487',4000),'skin':('7163',60000)},
}
RIBS = ['7857','7882','7909','7957','7987','8012','8039','8066','8093','8148','8175','8202','8229','8256','8283','8310']
for i,r in enumerate(RIBS): GROUPS['thorax'][f'rib_{i}']=(r,2500)
R = np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
wall = trimesh.load(f'{SRC}/FMA7274.stl'); C = wall.bounds.mean(0)
report = {}
for g, parts in GROUPS.items():
    sc = trimesh.Scene()
    for name,(fid,target) in parts.items():
        m = trimesh.load(f'{SRC}/FMA{fid}.stl'); m.merge_vertices()
        if name=='skin':   # keep torso only around the heart
            z = m.vertices[m.faces][:,:,2]; keep = (z.min(1) > C[2]-260) & (z.max(1) < C[2]+230)
            m = trimesh.Trimesh(m.vertices, m.faces[keep], process=True)
        if len(m.faces) > target: m = m.simplify_quadric_decimation(face_count=target)
        m.vertices = ((m.vertices - C) @ R.T) / 10.0
        if g=='heart' and name in ('aorta_desc','ivc'):   # crop abdominal part, keep thorax
            keep = m.vertices[m.faces][:,:,1].min(1) > -13
            m = trimesh.Trimesh(m.vertices, m.faces[keep], process=True)
        sc.add_geometry(m, node_name=name, geom_name=name)
        report[f'{g}/{name}'] = {'fma':'FMA'+fid,'faces':int(len(m.faces)),'bbox':np.round(m.bounds,2).tolist()}
    sc.export(f'{OUT}/{g}.glb')
json.dump({'credit':'BodyParts3D, (c) 2008 Life Science Integrated Database Center, CC BY-SA 2.1 Japan','center_mm':C.round(2).tolist(),'parts':report},open(f'{OUT}/models.json','w'),indent=1)
print('ok', {k:v['faces'] for k,v in report.items() if 'rib' not in k})
