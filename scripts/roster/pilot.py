"""Scout likeness. Continuous face including the nose, lips and jaw."""
from math import sin,cos,pi,exp
from functools import lru_cache
from forms import shape
from kit import HEAD,FACE,SIDES,oval,line
from paint import unwrap
from pilot_paint import complexion
from pilot_eyes import iris,eye
from pilot_hair import locks

# Height, rear limit, front limit, half breadth and cross section exponent.
PROFILE = [
    (3.607,.247,.342,.071,.86),(3.616,.183,.377,.112,.82),
    (3.633,.107,.403,.148,.816),(3.659,.052,.418,.177,.814),
    (3.688,-.027,.418,.213,.812),(3.714,-.115,.414,.243,.812),
    (3.741,-.183,.424,.261,.817),(3.772,-.239,.435,.279,.842),
    (3.817,-.302,.425,.309,.865),(3.864,-.343,.414,.342,.874),
    (3.918,-.379,.407,.371,.884),(3.958,-.383,.393,.374,.88),
    (4.009,-.379,.384,.365,.865),(4.062,-.391,.398,.366,.861),
    (4.124,-.419,.409,.382,.881),(4.219,-.443,.401,.396,.902),
    (4.319,-.454,.372,.388,.957),(4.407,-.412,.306,.351,.98),
    (4.491,-.334,.209,.266,1),(4.544,-.224,.101,.161,1),
    (4.566,-.141,.017,.081,1)]


@lru_cache(maxsize=1024)
def section(z):
    if not PROFILE[0][0]<=z<=PROFILE[-1][0]:
        raise ValueError(f'Outside pilot face at {z}')
    # Blend adjacent sections, including the underside of the jaw.
    weights = [0.]*4
    for i in range(-5,6):
        sample = max(PROFILE[0][0],min(PROFILE[-1][0],z+i*.009))
        for low,high in zip(PROFILE,PROFILE[1:]):
            if low[0]<=sample<=high[0]:
                f = (sample-low[0])/(high[0]-low[0])
                for j,(l,h) in enumerate(zip(low[1:],high[1:])):
                    weights[j] += (l+(h-l)*f)*(6-abs(i))/36
                break
    return weights


def surface(angle,z,offset=0):
    back,front,width,p = section(z)
    a = abs(angle)
    c = cos(a)
    x = .5*(front+back)+(.5*(front-back)+offset)*abs(c)**p*(1 if c>0 else -1)
    y = (width+offset)*sin(a)**p
    # Taper the bridge into the brow, keep the nostril wings in the cheek surface.
    x += .057*exp(-(a/.118)**2-((z-3.947)/.096)**2)
    x += .054*exp(-(a/.142)**2-((z-3.896)/.03)**2)
    x += .026*exp(-((a-.137)/.052)**2-((z-3.879)/.017)**2)
    x += .011*exp(-((a-.675)/.33)**2-((z-3.924)/.078)**2)
    x -= .012*exp(-((a-.481)/.253)**2-((z-4.01)/.052)**2)
    x += .015*exp(-(a/.223)**2-((z-3.778)/.026)**2)
    x += .017*exp(-(a/.208)**2-((z-3.746)/.023)**2)
    return x,y*(-1 if angle<0 else 1),z


def skull():
    complexion()
    # More loops around the nose and lips, fewer under the hair.
    angles = sorted({pi*i/29 for i in range(-29,29)} | {i*.019 for i in range(-15,16)})
    heights = [round(3.62+j*.011,5) for j in range(10)]
    heights += [round(3.731+j*.005,5) for j in range(42)]
    heights += [round(3.946+j*.011,5) for j in range(29)]
    heights = [PROFILE[0][0],*heights,*(row[0] for row in PROFILE if row[0]>4.26)]
    n = len(angles)
    verts,faces,uvs = [],[],[]
    for i,z in enumerate(heights):
        for j,a in enumerate(angles):
            verts.append(surface(a,z))
            uvs.append((.5+.49*a/pi,(z-3.58)/1.02))
            if i:
                k,l = i*n+j,i*n+(j+1)%n
                faces.append((k-n,l-n,l,k))
    faces.extend((tuple(range(n)),tuple(range(len(verts)-n,len(verts)))))
    obj = shape(FACE,HEAD,'blush',verts,faces)
    # Split the UV seam behind the head without duplicating mesh vertices.
    unwrap(obj,lambda v:uvs[v.index])
    uv = obj.data.uv_layers.active.data
    for face in obj.data.polygons:
        if len(face.vertices)==4 and min(face.vertices)%n==0 and max(face.vertices)%n==n-1:
            for j in face.loop_indices:
                if uv[j].uv.x<.1:
                    uv[j].uv.x = .99


def ear(s):
    oval(FACE,HEAD,'peach',(-.045,s*.37,3.966),(.108,.065,.132),-.41,24)
    oval(FACE,HEAD,'flush',(-.054,s*.421,3.975),(.076,.019,.089),-.39,20)
    def draw(key,r,points):
        line(FACE,HEAD,key,[(x,s*y,z,w) for x,y,z,w in points],r)
    draw('lip',.013,[(.013,.435,3.973,.07),(-.031,.446,4.031,.96),(-.089,.443,4.026,1),
                    (-.11,.436,3.976,.77),(-.088,.436,3.92,.025)])
    draw('peach',.019,[(-.09,.443,3.985,.03),(-.046,.443,3.976,1),
                       (-.019,.431,3.925,1),(.009,.404,3.906,.19)])
    oval(FACE,HEAD,'gold',(-.013,s*.416,3.869),(.023,.017,.025))


def portrait():
    skull()
    iris()
    for _,s in SIDES:
        eye(s,surface)
        ear(s)
        line(FACE,HEAD,'lip',[(*surface(s*a,z,.0025),r) for a,z,r in
              [(.046,3.871,.08),(.092,3.876,1),(.142,3.876,.63),(.168,3.871,.013)]],.005)
    locks()
