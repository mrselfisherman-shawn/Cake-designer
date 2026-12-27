import bpy, math, os
from math import sin,cos,pi
out=os.path.abspath('public')
os.makedirs(out,exist_ok=True)
def ball(p,s,c):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=p)
 o=bpy.context.object
 if s[0]<.04:
  o.data.clear_geometry()
  import bmesh
  bm=bmesh.new()
  bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1)
  bm.to_mesh(o.data)
  bm.free()
 o.scale=s
 m=bpy.data.materials.get(c) or bpy.data.materials.new(c)
 m.diffuse_color=(*(int(c[i:i+2],16)/255 for i in (0,2,4)),1)
 m.use_nodes=True
 m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
 o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def save(name):
 bpy.ops.object.select_all(action='SELECT')
 bpy.ops.object.join()
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 bpy.ops.export_scene.gltf(filepath=os.path.join(out,name+'.glb'),export_format='GLB')
 bpy.ops.object.delete()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
def radius(z,a):
 return max(0,1-z*z)**.44*(.754+.276*z)*(1+.025*sin(3*a+z)+.012*cos(5*a-z))
o=ball((0,0,0),(1,1,1),'761013')
o.data.materials[0].name='strawberry-flesh'
o.data.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.69
for v in o.data.vertices:
 x,y,z=v.co
 a=math.atan2(y,x)
 r=radius(z,a)
 v.co=(r*cos(a)+.022*(1-z)**2,r*sin(a)*.95,z*1.105)
for j in range(104):
 z=1.85*((j+.5)/104)**.76-.94
 a=j*2.4
 r=radius(z,a)-.012
 t=ball((r*cos(a)+.022*(1-z)**2,r*sin(a)*.95,1.105*z),(.022,.021,.039),'a55327')
 t.rotation_euler.y=.45*cos(a)
save('berry')
o=ball((0,0,0),(1,1,1),'fff4df')
for v in o.data.vertices:
 x,y,z=v.co
 a=math.atan2(y,x)+z*.62
 r=(1+.16*sin(a*7))*(.8-.43*z)
 v.co=(x*r+.22*max(z,0)**3,y*r,z+.25*max(z,0)**4)
save('swirl')
