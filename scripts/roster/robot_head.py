"""Robot head with a riveted enamel faceplate and paired incandescent lamps."""
from robot_panels import plate,fastener
from kit import FACE,HEAD,SIDES,box,oval,loft,rod,trim
from robot_paint import project_paint


def lamp(y):
    z = 4.085
    for key,x,r,l in [('trim',.46,.221,.067),('gunmetal',.513,.212,.089),
                      ('brass',.555,.203,.026),('trim',.572,.186,.032),
                      ('gold',.589,.164,.022)]:
        trim('StockOptics',HEAD,key,(x,y,z),0,r,l)
    profile = [(.592,.148),(.601,.148),(.616,.139),(.631,.116),
               (.641,.082),(.647,.046),(.649,.019)]
    glass = loft('StockOptics',HEAD,'optic',[(x,y,z,r,r) for x,r in profile],36,axis=0)
    project_paint(glass,0)


def optics():
    plate(FACE,HEAD,'chassis',.37,4.049,.768,.944,.846,.084,.047)
    plate(FACE,HEAD,'gunmetal',.391,4.049,.056,.95,.85,.078,.016)
    plate(FACE,HEAD,'fascia',.438,4.049,.069,.926,.826,.072,.022)
    for _,s in SIDES:
        lamp(s*.229)
        for z in (3.716,4.382):
            fastener(FACE,HEAD,.439,s*.377,z)
            for x in (-.302,.277):
                oval(FACE,HEAD,'gunmetal',(x,.472*s,z),(.025,.013,.025),n=12)
        # Recessed circular hubs with a dark bore and worn metal lips.
        for key,d,r,l in [('trim',.469,.227,.072),('gunmetal',.511,.219,.078),
                          ('brass',.548,.205,.023),('bearing',.565,.186,.025),
                          ('trim',.579,.144,.016),('gunmetal',.591,.11,.027),
                          ('iron',.606,.079,.011),('gunmetal',.611,.046,.013)]:
            trim(FACE,HEAD,key,(-.041,d*s,4.058),1,r,l)
    box('StockJaw',HEAD,'brass',(.439,0,3.797),(.014,.467,.098),.007)
    box('StockJaw',HEAD,'trim',(.448,0,3.797),(.014,.449,.076),.007)
    for j in (-1,0,1):
        box('StockJaw',HEAD,'bearing',(.457,j*.119,3.799),(.012,.021,.054),.004)
    for key,z,r,h in [('trim',4.472,.105,.044),('brass',4.499,.082,.026),
                      ('gunmetal',4.528,.06,.042)]:
        trim('Antenna',HEAD,key,(-.131,0,z),2,r,h)
    rod('Antenna','Aerial','bearing',(-.131,0,4.484),(-.131,0,4.726),.035)
    trim('Antenna','Aerial','brass',(-.131,0,4.67),2,.055,.037)
    oval('Antenna','Aerial','red',(-.131,0,4.766),(.109,.109,.109),n=24)
