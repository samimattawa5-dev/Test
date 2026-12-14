"""Generic model builder (reusable for any body topic).
usage: python3 tools/build_glb.py <spec.json> <stl_dir> <out_dir>
spec: {"name": "body", "origin_mm": [x,y,z], "parts": {"<node>": {"fma": [ids], "faces": N, "zmin": mm, "zmax": mm}}}
Coordinates: BodyParts3D mm (x=patient left, -y=anterior, z=up) -> scene cm, y-up, +z = anterior (toward viewer).
Credit: BodyParts3D (c) DBCLS, CC BY-SA 2.1 JP."""
import sys, json, numpy as np, trimesh
spec = json.load(open(sys.argv[1])); SRC, OUT = sys.argv[2], sys.argv[3]
O = np.array(spec['origin_mm'], float); R = np.array([[1,0,0],[0,0,1],[0,-1,0]], float)
sc = trimesh.Scene(); report = {}
for name, p in spec['parts'].items():
    ms = [trimesh.load(f"{SRC}/FMA{i}.stl") for i in p['fma']]
    m = trimesh.util.concatenate(ms); m.merge_vertices()
    if 'zmin' in p or 'zmax' in p or 'xabs' in p:
        z = m.vertices[m.faces][:, :, 2]; x = np.abs(m.vertices[m.faces][:, :, 0])
        keep = (z.min(1) > p.get('zmin', -1e9)) & (z.max(1) < p.get('zmax', 1e9)) & (x.max(1) < p.get('xabs', 1e9))
        m = trimesh.Trimesh(m.vertices, m.faces[keep], process=True)
    if len(m.faces) > p['faces']: m = m.simplify_quadric_decimation(face_count=p['faces'])
    m.vertices = ((m.vertices - O) @ R.T) / 10.0
    trimesh.smoothing.filter_taubin(m, iterations=p.get('smooth', 4))
    sc.add_geometry(m, node_name=name, geom_name=name)
    report[name] = {'fma': ['FMA'+i for i in p['fma']], 'faces': int(len(m.faces)), 'bbox': np.round(m.bounds, 2).tolist()}
    print(name, report[name]['faces'], report[name]['bbox'], flush=True)
sc.export(f"{OUT}/{spec['name']}.glb")
json.dump({'credit': 'BodyParts3D, (c) 2008 Life Science Integrated Database Center, CC BY-SA 2.1 Japan',
           'origin_mm': spec['origin_mm'], 'parts': report}, open(f"{OUT}/{spec['name']}.json", 'w'), indent=1)
