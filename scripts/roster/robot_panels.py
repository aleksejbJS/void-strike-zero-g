"""Round the seams of the enamel shells and fit recessed fasteners."""
from math import cos,sin,pi
from forms import shape
from kit import trim,oval,rod
from robot_paint import project_paint


def plate(slot,bone,key,x,z,depth,w,h,r,bevel):
    # Rounded rectangular perimeter with a separate bevel around the front.
    verts,faces = [],[]
    n = 24
    for dx,inset in [(-depth,bevel),(-depth+bevel*.28,bevel*.3),(-depth+bevel,0),(-bevel,0),(-bevel*.28,bevel*.3),(0,bevel)]:
        for i in range(4):
            cy = (w/2-r)*(1 if i in (0,3) else -1)
            cz = (h/2-r)*(1 if i<2 else -1)
            for k in range(6):
                a = (i+k/5)*pi/2
                j = len(verts)
                verts.append((x+dx,cy+(r-inset)*cos(a),z+cz+(r-inset)*sin(a)))
                if j>=n:
                    b = j+1 if (j+1)%n else j+1-n
                    faces.append((j-n,b-n,b,j))
    faces.extend([tuple(range(n)),tuple(range(len(verts)-n,len(verts)))])
    panel = shape(slot,bone,key,verts,faces)
    for face in panel.data.polygons:
        if len(face.vertices)==n:
            face.use_smooth = False
    return project_paint(panel,None if key=='chassis' else 0)


def fastener(slot,bone,x,y,z,size=.034):
    trim(slot,bone,'trim',(x,y,z),0,size,.012)
    oval(slot,bone,'brass',(x+.006,y,z),(.014,size*.82,size*.82),n=12)
    rod(slot,bone,'gunmetal',(x+.019,y-size*.43,z-size*.22),
        (x+.019,y+size*.43,z+size*.22),.004,6)
