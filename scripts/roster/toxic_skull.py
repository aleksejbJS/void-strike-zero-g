"""One continuous head surface from the upper lip to the brow and cranium."""
from math import sin,cos,pi,exp
from forms import shape
from kit import HEAD,FACE,SIDES,oval
from paint import unwrap

# Height, back, front, half width, squareness.
PROFILE = [
    (3.555,-.175,.041,.093,1),(3.593,-.303,.091,.215,1),
    (3.668,-.436,.154,.354,1),(3.742,-.528,.239,.445,.94),
    (3.769,-.548,.351,.461,.9),(3.784,-.554,.572,.466,.79),
    (3.805,-.565,.666,.471,.713),(3.837,-.584,.704,.484,.676),
    (3.906,-.611,.714,.511,.676),(3.951,-.624,.698,.526,.71),
    (4.009,-.639,.631,.542,.78),(4.048,-.643,.552,.549,.858),
    (4.096,-.641,.506,.546,.9),(4.16,-.626,.49,.536,.928),
    (4.229,-.59,.453,.51,.955),(4.302,-.537,.384,.464,.982),
    (4.366,-.471,.307,.392,1),(4.421,-.388,.214,.308,1),
    (4.459,-.282,.107,.201,1),(4.482,-.16,-.025,.077,1)]


def surface(angle,z,offset=0):
    for low,high in zip(PROFILE,PROFILE[1:]):
        if low[0]<=z<=high[0]:
            f = (z-low[0])/(high[0]-low[0])
            back,front,width,p = [a+(b-a)*f for a,b in zip(low[1:],high[1:])]
            break
    else:
        raise ValueError(f'Toxic face height {z}')
    a = abs(angle)
    c = cos(a)
    x = (front+back)/2+(front-back)/2*abs(c)**p*(1 if c>0 else -1)
    y = width*sin(a)**p
    # Lower the inner corner of the eye socket. The ridge curves back at the temple.
    ridge = 4.142+.172*a-.165*exp(-((a-1.305)/.31)**2)
    height = z-ridge
    roll = exp(-(height/(.094 if height>0 else .066))**2)
    arch = roll*exp(-((a-.59)/.6)**4)
    hollow = exp(-((a-.744)/.401)**4-((z-4.126)/.118)**2)
    pad = exp(-((a-.377)/.19)**2-((z-4.018)/.073)**2)
    cheek = exp(-((a-1.182)/.334)**2-((z-3.978)/.097)**2)
    # Indent the nose into the continuous muzzle, leaving a raised outer fold.
    passage = ((a-.295)/.094)**2+((z-3.991+.073*(a-.295))/.039)**2
    nostril = .024*exp(-((passage-1.43)/1.01)**2)-.026*exp(-passage*1.8)
    x += .187*arch+nostril+.073*pad-.037*hollow+.045*cheek
    y += .096*arch*sin(a)+.045*cheek-.014*hollow*sin(a)
    z += .023*arch+.28*nostril+.031*pad+.034*cheek
    z += .023*exp(-((z-3.79)/.073)**2)*sin(3.55*a-.48)
    return x+offset*c,(y+offset*sin(a))*(-1 if angle<0 else 1),z


def skull():
    n = 120
    levels = sorted({row[0] for row in PROFILE}|{3.75+.012*i for i in range(55)})
    points,faces,uvs = [],[],[]
    for i,z in enumerate(levels):
        for j in range(n):
            angle = 2*pi*(j/n-.5)
            points.append(surface(angle,z))
            uvs.append((.007+.986*abs(angle)/pi,(z-3.54)/.96))
            if i:
                k,l = i*n+j,i*n+(j+1)%n
                faces.append((k-n,l-n,l,k))
    faces.extend((tuple(range(n)),tuple(range(len(points)-n,len(points)))))
    obj = shape(FACE,HEAD,'snout',points,faces)
    unwrap(obj,lambda v:uvs[v.index])
    for _,s in SIDES:
        eye(s)
        for a,z,r in [(1.26,4.14,.043),(1.41,4.031,.066),(1.585,3.911,.036),
                      (1.64,4.232,.057),(1.92,4.073,.045),(2.09,3.961,.031),
                      (1.15,4.322,.037),(.725,4.378,.039)]:
            for key,depth,w in [('moss',-.005,r*1.16),('spot',.009,r)]:
                oval(FACE,HEAD,key,surface(s*a,z,depth),(w,w*.64,w*.78),n=12)


def eye(s):
    # Convex cornea and almond-shaped rims share a local tangent plane.
    for key,span,h,depth in [('socket',.219,.149,0),('black',.203,.142,.012),
                             ('irisGold',.18,.121,.026)]:
        pts,faces,uvs = [],[],[]
        n = 40
        for i in range(10):
            r = 1-i*.11
            for j in range(n):
                t = 2*pi*j/n
                dx,dy = r*cos(t),r*sin(t)
                dome = depth+.054*(1-r*r)
                x = .429-.776*span*dx+.777*dome
                y = .339+.631*span*dx+.63*dome
                z = 4.134+.049*dx+h*dy*(.77 if dy>0 else 1)
                pts.append((x,s*y,z))
                uvs.append((.5-.48*dx,.5+.48*dy))
                if i:
                    k,l = i*n+j,i*n+(j+1)%n
                    faces.append((k-n,l-n,l,k))
        faces.append(tuple(range(len(pts)-n,len(pts))))
        obj = shape(FACE,HEAD,key,pts,faces)
        if sum(f.normal.x for f in obj.data.polygons)<0:
            obj.data.flip_normals()
        unwrap(obj,lambda v:uvs[v.index])
