"""Real 3D molecular geometry from SMILES (RDKit ETKDG + MMFF94) -> JSON for the renderer.
usage: python3 tools/molecules.py <out.json> name=SMILES ..."""
import sys, json
from rdkit import Chem
from rdkit.Chem import AllChem
out = {}
for arg in sys.argv[2:]:
    name, smi = arg.split('=', 1)
    m = Chem.AddHs(Chem.MolFromSmiles(smi))
    AllChem.EmbedMolecule(m, randomSeed=7); AllChem.MMFFOptimizeMolecule(m)
    c = m.GetConformer(); pts = [c.GetAtomPosition(i) for i in range(m.GetNumAtoms())]
    cx = sum(p.x for p in pts)/len(pts); cy = sum(p.y for p in pts)/len(pts); cz = sum(p.z for p in pts)/len(pts)
    out[name] = {'smiles': smi, 'formula': Chem.rdMolDescriptors.CalcMolFormula(m),
        'atoms': [[a.GetSymbol(), round(pts[i].x-cx,3), round(pts[i].y-cy,3), round(pts[i].z-cz,3)] for i, a in enumerate(m.GetAtoms())],
        'bonds': [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), b.GetBondTypeAsDouble()] for b in m.GetBonds()]}
    print(name, out[name]['formula'], len(out[name]['atoms']))
json.dump(out, open(sys.argv[1], 'w'))
