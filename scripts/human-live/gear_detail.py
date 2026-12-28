"""Bevelled silhouette plates, flanged pivots and inset glass for the head kits."""
from mathutils import Matrix, Vector
from forms import shape, oval, loft, line, box
from gear_trim import rim


def panel(k, mat, path, center, depth, axis=1, bevel=.012):
    """Extrude a polygon in the XZ or YZ plane with a rolled edge."""
    if bevel>=.01 and len(path)<=10:
        corners=[]
        for i,b in enumerate(path):
            pt=Vector(b)
            a,c=Vector(path[i-1])-pt,Vector(path[(i+1)%len(path)])-pt
            width=min(a.length*.23,c.length*.23,bevel*1.52)
            a,c=a.normalized()*width,c.normalized()*width
            corners.extend((pt+a,pt+(a+c)*.25,pt+c))
        path=corners
    n = len(path)
    verts, faces = [], []
    u,v = (sum(pair[i] for pair in path)/n for i in [0,1])
    du,dv = (max(abs(pair[i]-a) for pair in path) for i,a in enumerate((u,v)))
    b = min(bevel,depth*.46,du*.4,dv*.4)
    for h,lip in [(-depth*.5,b),(-depth*.5+b,0),(depth*.5-b,0),(depth*.5,b)]:
        for x,z in path:
            p = [x+(u-x)*lip/du,z+(v-z)*lip/dv]
            p.insert(axis,center+h)
            i = len(verts)
            verts.append(p)
            if i>=n:
                j = i+1 if (i+1)%n else i+1-n
                faces.append((i-n,j-n,j,i))
    faces.extend([tuple(range(n)),tuple(range(3*n,4*n))])
    obj = shape(k,None,mat,verts,faces)
    for face in obj.data.polygons:
        face.use_smooth = False
    return obj


def disc(k, paint, x, y, z, radius, depth, sign, n=16):
    return loft(k,None,paint,[(sign*(y+t),x,z,radius*r,radius*r)
                for t,r in [(-depth*.5,.92),(-depth*.28,1),(depth*.28,1),(depth*.5,.9)]],n,axis=1)


def pivot(k,s,x,y,z,r):
    for mat,t,rad in [('iron',0,1),('gold',.22,.84),('brass',.44,.52)]:
        disc(k,mat,x,y+t*r,z,rad*r,r*.43,s)
    if r>.046:
        rim(k,'gold',(x,s*(y+.534*r),z),r*.57,.005,n=16)
        line(k,None,'trim',[(x-.24*r,s*(y+.66*r),z-.13*r),(x+.24*r,s*(y+.66*r),z+.13*r)],.005,6)


def casing(k,mat,x,y,z,r,depth,n=24):
    return loft(k,None,mat,[(x+d*depth,y,z,r*a,r*a)
                for d,a in [(-.5,.9),(-.32,1),(.29,1),(.5,.91)]],n,axis=0)


def goggles(k,x,y,z,r,glass,tilt):
    for s in (-1,1):
        m = Matrix.Translation((x,y*s,z)) @ Matrix.Rotation(.54*s,4,'Z') @ Matrix.Rotation(tilt,4,'Y')
        for d,rad,mat,l in [(0,1.14,'leather',.105),(.052,1.04,'brass',.094),
                            (.086,.966,'gold',.048),(.105,.858,'trim',.021)]:
            casing(k,mat,d,0,0,r*rad,l).data.transform(m)
        rim(k,'gold',(.121,0,0),r*.82,.011,0).data.transform(m)
        # A convex meniscus gives both lenses a travelling reflection.
        oval(k,None,glass,(.108,0,0),(.059,r*.812,r*.812),n=22).data.transform(m)
        for y,h,rad in [(.04,.053,.025),(.074,.023,.009)]:
            oval(k,None,'diode',m@Vector((.162,s*y,h)),(.013,rad,rad*.81),n=10)
        line(k,None,'gold',[(x,y*s,z),(x+.065,.072*s,z+.021),(x+.072,0,z+.023)],.029)


def buckle(k,s,x,y,z,w=.124):
    box(k,None,'gold',(x,y*s,z),(w,.041,w*.74),.016)
    box(k,None,'trim',(x,(y+.018)*s,z),(w*.71,.024,w*.44),.008)
    box(k,None,'brass',(x-w*.1,(y+.034)*s,z),(w*.35,.011,.014),.004)
