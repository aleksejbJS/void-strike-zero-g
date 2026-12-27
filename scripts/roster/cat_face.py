"""A continuous feline face with swept cheek tufts and fitted facial features."""
from math import sin,cos,pi,exp
from forms import shape
from kit import HEAD,FACE,SIDES,loft,oval,line
from paint import unwrap
from cat_coat import face_map
from cat_eyes import iris_map,eye
from cat_ears import ear_map,ear

# Height, rear limit, forward limit, half span and curvature exponent.
PROFILE = [
    (3.573,.04,.32,.162,1), (3.594,-.125,.437,.269,.94),
    (3.638,-.287,.531,.388,.88), (3.703,-.433,.596,.492,.84),
    (3.766,-.511,.632,.542,.80), (3.831,-.565,.653,.573,.81),
    (3.886,-.593,.649,.592,.83), (3.925,-.611,.612,.602,.85),
    (3.971,-.619,.544,.612,.87), (4.031,-.623,.516,.614,.87),
    (4.123,-.607,.519,.596,.89), (4.207,-.582,.526,.577,.91),
    (4.277,-.562,.493,.559,.94), (4.344,-.523,.437,.524,.97),
    (4.408,-.478,.361,.471,1), (4.47,-.405,.273,.395,1),
    (4.523,-.302,.162,.291,1), (4.552,-.198,.064,.175,1),
    (4.565,-.126,-.015,.084,1)]


def surface(angle,z,offset=0):
    for low,high in zip(PROFILE,PROFILE[1:]):
        if low[0]<=z<=high[0]:
            f = (z-low[0])/(high[0]-low[0])
            back,front,width,p = [a+(b-a)*f for a,b in zip(low[1:],high[1:])]
            break
    else:
        raise ValueError(f'Outside Cat profile at {z}')
    a = abs(angle)
    c = cos(a)
    x = .5*(front+back)+(.5*(front-back)+offset)*abs(c)**p*(1 if c>0 else -1)
    y = (width+offset)*sin(a)**p
    # Keep a slight cleft below the nose without separating the whisker pads.
    x += .021*exp(-((a-.327)/.21)**2-((z-3.846)/.066)**2)
    x -= .014*exp(-(a/.076)**2-((z-3.8)/.058)**2)
    if a>1.17:
        for i,(h,w) in enumerate([(3.762,.221),(3.915,.311),(4.068,.211)]):
            center = 2.086+.046*i
            lateral = max(0,1-abs(a-center)/.887)
            taper = max(0,1-abs(z-h-.054*(a-center))/.142)
            r = w*(lateral*taper)**1.62
            x -= r
            y += r*.358
            z += r*.189
    return x,y*(-1 if angle<0 else 1),z


def skull():
    face_map()
    n = 112
    heights = sorted({row[0] for row in PROFILE} | {3.609+.01275*j for j in range(50)})
    verts,faces,uvs = [],[],[]
    for i,z in enumerate(heights):
        for j in range(n):
            angle = 2*pi*(j/n-.5)
            verts.append(surface(angle,z))
            uvs.append((.007+.986*abs(angle)/pi,(z-3.55)/1.04))
            if i:
                k,l = i*n+j,i*n+(j+1)%n
                faces.append((k-n,l-n,l,k))
    faces.extend((tuple(range(n)),tuple(range(len(verts)-n,len(verts)))))
    mesh = shape(FACE,HEAD,'fur',verts,faces)
    unwrap(mesh,lambda v:uvs[v.index])


def smile():
    loft(FACE,HEAD,'black',[(3.85,.644,0,.026,.008),(3.871,.658,0,.031,.04),
         (3.916,.65,0,.047,.086),(3.939,.639,0,.044,.091),
         (3.946,.625,0,.036,.058)],24,power=.67)
    oval(FACE,HEAD,'brow',(.68,0,3.923),(.014,.064,.017),.28,24)
    oval(FACE,HEAD,'peach',(.692,-.017,3.929),(.005,.028,.005),.28)
    line(FACE,HEAD,'black',[(.668,0,3.865,.88),(.659,0,3.841),(.658,0,3.809,.69)],.011)
    for _,s in SIDES:
        curve = []
        for j in range(19):
            u = j/18
            a = .593*u
            z = 3.813-.038*sin(pi*u)+(.039-.009*s)*u**4
            curve.append((*surface(a*s,z,.006),.862+.165*cos(2*pi*u)))
        line(FACE,HEAD,'black',curve,.0105,8)
        line(FACE,HEAD,'black',[(*surface(s*a,z-.009*s,.005),r) for a,z,r in
             [(.535,3.865,.025),(.587,3.846,1.05),(.668,3.842,.015)]],.013,8)


def head():
    skull()
    iris_map()
    ear_map()
    for _,s in SIDES:
        eye(s,surface)
        ear(s)
    smile()
