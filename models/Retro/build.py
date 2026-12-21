import bpy as b, math, os, sys
from math import sin,cos,pi,radians
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.unit_settings.system='METRIC'
s.unit_settings.scale_length=.001
s.unit_settings.length_unit='MILLIMETERS'
def material(name,c,m=0,r=.4,grain=0):
    a=b.data.materials.new(name)
    a.use_nodes=True
    nodes=a.node_tree.nodes
    p=nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*c,1)
    p.inputs['Metallic'].default_value=m
    p.inputs['Roughness'].default_value=r
    if grain:
        n=nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value=grain
        n.inputs['Detail'].default_value=3.5
        n.inputs['Roughness'].default_value=.65
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.63 if grain<5 else .18
        bump.inputs['Distance'].default_value=.28 if grain<5 else .012
        link=a.node_tree.links.new
        link(nodes.new('ShaderNodeTexCoord').outputs['Object'],n.inputs['Vector'])
        link(n.outputs['Fac'],bump.inputs['Height'])
        link(bump.outputs['Normal'],p.inputs['Normal'])
    return a
metal=material('Satin aluminium',(.53,.55,.565),.87,.32,18)
silver=material('Polished nickel',(.76,.78,.8),.97,.175)
black=material('Black anodized alloy',(.019,.021,.024),.72,.29)
rubber=material('Rubber',(.009,.01,.012),.1,.5)
leather=material('Black pebbled leather',(.006,.007,.008),.04,.55,1.85)
ink=material('Enamel',(.003,.004,.005),.1,.32)
ivory=material('Ivory lettering',(.88,.85,.72),.1,.39)
red=material('Vermilion',(.79,.033,.01),.25,.26)
blue=material('Coated optic',(.005,.019,.026),.58,.15)
violet=material('Violet coating',(.04,.022,.075),.5,.12)
glass=material('Optical glass',(.016,.027,.038),.08,.07)
p=glass.node_tree.nodes['Principled BSDF']
p.inputs['Transmission Weight'].default_value=.95
p.inputs['IOR'].default_value=1.48
p.inputs['Coat Weight'].default_value=.18
screen=material('Smoked monitor',(.016,.021,.024),.35,.16)
F=(pi/2,0,0);B=(pi/2,0,pi);T=(0,0,0)
def part(name,mat,bevel=0):
    o=b.context.object;o.name=name;o.data.materials.append(mat)
    if bevel:
        mod=o.modifiers.new('Edge radius','BEVEL')
        mod.width=bevel;mod.segments=4;mod.harden_normals=True
        o.modifiers.new('Polished faces','WEIGHTED_NORMAL')
    return o
def box(name,xyz,dims,m,r=.3):
    b.ops.mesh.primitive_cube_add(size=1,location=xyz)
    o=b.context.object;o.dimensions=dims
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return part(name,m,r)
def cyl(name,xyz,rad,d,m,rot=F,bev=.1):
    b.ops.mesh.primitive_cylinder_add(vertices=128 if rad>8 else 48,radius=rad,depth=d,location=xyz,rotation=rot)
    o=part(name,m,bev)
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return o
def mesh(name,v,f,m):
    data=b.data.meshes.new(name);data.from_pydata(v,[],f);data.update()
    ob=b.data.objects.new(name,data);s.collection.objects.link(ob);data.materials.append(m)
    return ob
def shell(name,w,h,d,z,r,m,edge):
    pts=[]
    for i in range(4):
        a=pi/2*i
        for j in range(21):
            t=a+j*pi/40
            pts.append(((w/2-r)*(1 if i in [0,3] else -1)+r*cos(t),(d/2-r)*(1 if i<2 else -1)+r*sin(t)))
    n=len(pts)
    ob=mesh(name,[(x,y,z+k*h/2) for k in [-1,1] for x,y in pts], [tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
    for p in list(ob.data.polygons)[2:]:p.use_smooth=True
    mod=ob.modifiers.new('Rolled edge','BEVEL');mod.width=edge;mod.segments=5;mod.harden_normals=True
    return ob
fonts={}
def label(t,xyz,size,m=ivory,rot=F,font='arialbd'):
    if font not in fonts:fonts[font]=b.data.fonts.load('C:/Windows/Fonts/'+font+'.ttf')
    b.ops.object.text_add(location=xyz,rotation=rot)
    o=part('Inlay '+t,m);a=o.data;a.body=t;a.align_x='CENTER';a.align_y='CENTER';a.size=size;a.font=fonts[font];a.resolution_u=5;a.extrude=.018
    return o
def ring(name,xyz,r,d,m,rot=F):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=d,major_segments=112 if r>7 else 48,minor_segments=10,location=xyz,rotation=rot)
    o=part(name,m)
    for p in o.data.polygons:p.use_smooth=True
def ridges(x,y,z,r,h,n,m,top=False):
    vs=[];fs=[]
    for end in [-1,1]:
        for i in range(n*2):
            t=i*pi/n;u=r+(.15 if i%2 else -.15)
            a=u*cos(t);b1=u*sin(t)
            vs.append((x+a,y+b1,z+end*h/2) if top else (x+a,y-end*h/2,z+b1))
    l=n*2
    for i in range(l):fs.append((i,(i+1)%l,(i+1)%l+l,i+l))
    mesh('Diamond knurl',vs,fs,m)
shell('Leather body',127,52,39,-5,15,leather,1)
shell('Shoulder seam',126.6,1.6,38.6,21,15,black,.3)
shell('Top housing',127,15,39,29,15,metal,1.35)
shell('Base plate',127,4,39,-32.8,15,metal,.85)
shell('Base seam',126.7,.7,38.9,-30.8,15,black,.17)
shell('Grip',20,49,14,-5,6.8,leather,1.9).location=(-46,-16,0)
for a in [-1,1]:
    cyl('Lug',(a*64,0,19),3,3,silver,(0,pi/2,0))
    ring('Strap eye',(a*67,0,19),2.6,1,silver)
    cyl('Plate screw',(a*58,0,-34.8),2,.3,black,T)
    box('Slot',(a*58,0,-35),[2.4,.4,.15],metal,.04)
cyl('Tripod socket',(0,0,-34.8),5,.5,silver,T)
cyl('Tripod thread',(0,0,-35),3,.4,ink,T)
label('Retro',(-34,-19.57,29.5),11,ink,F,'georgiaz')
box('Finder bezel',(41,-19.8,29),(20,2.5,12),black,1.1)
box('Finder lining',(41,-21,29),(16,.6,9),rubber)
box('Finder window',(41,-21.35,29),(12,.6,7),blue)
box('Flash',(0,-20,29),(16,2,5),silver)
for i in range(-9,10):box('Diffuser',(i*.77,-21,29),(.42,.42,4.1),ivory,.14)
for r,y,m in [(4.5,-20,silver),(3.6,-21,black),(2.2,-22,red)]:cyl('Release',(-22,y,18),r,1.8,m)
# Lens stack, front faces towards -Y
for y,r,d,m in [(20,29.8,3,black),(22,29,2,silver),(24,28,3,metal),(27,27,4,black),(29,26.8,1,silver),(34,26.5,9,black),(39,26.3,1,silver),(40,26,1.6,black),(41,25,.9,metal),(41.7,24.5,.8,black),(42.1,18,.6,ink),(42.6,15,.5,blue),(42.9,12,.5,violet),(43.2,9,.45,ink)]:
    cyl('Lens assembly',(10,-y,-4),r,d,m)
ridges(10,-34,-4,26.68,7.7,200,black)
ridges(10,-24,-4,28.2,2.5,190,metal)
for r in [15,15.6,16.2,16.8,17.4,23.4,23.9]:
    ring('Baffle',(10,-42.35,-4),r,.19,black)
for t,offset,step in [('RETRO   ASPHERICAL   LENS',0,.098),('23 mm   1 : 2',pi,.106)]:
    for i,ch in enumerate(t[::-1] if offset else t):
        a=offset+(i-(len(t)-1)/2)*step
        if ch!=' ':label(ch,(10+20.3*sin(a),-42.21,-4+20.3*cos(a)),2.85,ivory,(pi/2,a-offset,0))
for i in range(36):
    a=i*pi/18
    tick=box('Aperture index',(10+27.05*sin(a),-27,-4+27.05*cos(a)),(.22,2 if i%3==0 else 1,.13),ivory,.03)
    tick.rotation_euler.y=a
for y in (43,43.6,44.2,44.8,45.4,46):
    ring('Retaining collar',(10,-y,-4),15.1,.46,black)
for i in range(4):
    a=i*pi/2
    cyl('Selector marker',(40+7*sin(a),22.58,-4+7*cos(a)),.46,.18,ivory,B,.03)
b.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=40,location=(10,-46.05,-4))
optic=part('Convex optical glass',glass);optic.scale=(14.7,2.55,14.7)
for f in optic.data.polygons:f.use_smooth=True
for x,r,marks in [(-48,9,'0 +1 +2 +3 C -3 -2 -1'),(-19,10,'A 1 2 4 8 15 30 60 125 250 500 1K')]:
    cyl('Dial seat',(x,0,37),r+.4,1.4,black,T)
    cyl('Dial',(x,0,39.6),r,4.1,metal,T)
    ridges(x,0,39.6,r+.19,3.5,96,silver,True)
    ring('Dial lip',(x,0,41.65),r-.45,.17,silver,T)
    cyl('Dial hub',(x,0,41.65),r*.42,.35,black,T)
    for i,t in enumerate(marks.split()):
        a=2*pi*i/len(marks.split())
        label(t,(x+.68*r*sin(a),.68*r*cos(a),41.7),1.95,red if t=='A' else ink,(0,0,-a))
for r,z,m in [(5,37,black),(4.2,38.7,silver),(3,40,red)]:cyl('Shutter',(-34,-7,z),r,1.9,m,T,.4)
box('Accessory shoe',(3,0,37.2),(17,19,1.6),black)
for x in [-4,10]:box('Shoe rail',(x,0,38.6),(3,19,2),silver)
label('Retro',(34,2,36.56),8,ink,T,'georgiaz')
label('MADE IN HEARTS',(34,-5,36.56),2.15,ink,T)
box('LCD frame',(-9,20,-5),(72,4,47),black,1.8)
box('Display',(-9,22,-5),(67,.85,42),screen)
box('Eyecup',(-42,20,28),(22,7,15),rubber,3)
box('Eyepiece',(-42,23.5,28),(14,1,9),blue)
label('MADE IN HEARTS',(1,19.58,29),3.5,ink,B)
for x,z,r,t in [(40,-4,10,''),(40,-4,5,'MENU'),(34,13,3,'AF'),(46,13,3,'AE'),(34,-22,3,'DISP'),(46,-22,3,'RAW')]:
    y=23 if t=='MENU' else 21
    cyl('Rear control',(x,y,z),r,3,black,B,.45)
    ring('Control rim',(x,y+1.4,z),r-.45,.16,metal,B)
    if t:label(t,(x,y+1.55,z),1.6,ivory,B)
# Convert lettering to mesh so the project is portable.
b.ops.object.select_all(action='DESELECT')
for o in list(s.objects):
    if o.type=='FONT':o.select_set(True);b.context.view_layer.objects.active=o
b.ops.object.convert(target='MESH')
b.ops.object.select_all(action='SELECT')
b.context.view_layer.objects.active=optic
b.ops.object.convert(target='MESH')
b.ops.object.empty_add(type='PLAIN_AXES')
pivot=b.context.object;pivot.name='Retro | 23 mm'
for o in list(s.objects):
    if o!=pivot:o.parent=pivot
pivot.rotation_euler.z=0;pivot.keyframe_insert(data_path='rotation_euler',frame=1)
pivot.rotation_euler.z=2*pi;pivot.keyframe_insert(data_path='rotation_euler',frame=1009)
for fc in pivot.animation_data.action.fcurves:
    for k in fc.keyframe_points:k.interpolation='LINEAR'
s.frame_end=1008;s.render.fps=24;s.frame_set(1)
s.world=b.data.worlds.new('Soft grey')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.28,.31,.37,1)
def aim(o,target=(0,0,0)):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(x,y,z,w,h,power,c):
    b.ops.object.light_add(type='AREA',location=(x,y,z))
    l=b.context.object;aim(l);l.data.energy=power;l.data.shape='RECTANGLE';l.data.size=w;l.data.size_y=h;l.data.color=c
light(-90,-115,140,155,70,540000,(1,.94,.85))
light(110,40,105,60,160,590000,(.81,.89,1))
light(-80,130,35,35,160,330000,(1,.98,.92))
light(84,-115,20,26,125,145000,(.86,.94,1))
light(-100,-60,-40,36,85,65000,(.72,.77,.95))
b.ops.object.camera_add(location=(132,-285,104))
cam=b.context.object;s.camera=cam;cam.data.lens=74;cam.data.clip_end=3000;aim(cam,(0,-6,1))
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=True
s.render.resolution_percentage=100;s.render.resolution_x=1200;s.render.resolution_y=850
s.render.film_transparent=True
b.context.preferences.filepaths.save_version=0
s.render.image_settings.file_format='PNG'
s.render.filepath=str(root/'Retro-front.png')
b.ops.wm.save_as_mainfile(filepath=str(root/'Retro.blend'))
b.ops.render.render(write_still=True)
s.cycles.samples=16;s.frame_set(505);s.render.filepath=str(root/'Retro-rear.png')
b.ops.render.render(write_still=True)
s.frame_set(1)
pivot.animation_data_clear()
pivot.scale=(.001,)*3
b.ops.export_scene.gltf(filepath=str(root/'Retro.glb'),export_format='GLB',export_cameras=False,export_lights=False,export_animations=False)

