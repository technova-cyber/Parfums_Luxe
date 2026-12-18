# Generates original SVG artwork (product images, slideshow banners, logo). No external assets.
import os
PAL={'gold':('#fff1b8','#e0b73c','#8a6414'),'rose':('#ffd3df','#e0708f','#7a2540'),'amber':('#ffd9a0','#e08a1e','#6b3a08'),'emerald':('#b9f0d4','#2e9e6e','#0e4a33'),'navy':('#bcd4ff','#3b6fd8','#142a66'),'onyx':('#8a8a8a','#2a2a2a','#0a0a0a'),'violet':('#e3c9ff','#9a58d6','#401a6e'),'red':('#ffb3b3','#d4202e','#5c0a12')}
def defs(u,p):
    l,m,d=PAL[p]
    return f'''<defs><radialGradient id="bg{u}" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="#4d3721"/><stop offset=".55" stop-color="#201710"/><stop offset="1" stop-color="#0c0804"/></radialGradient>
<linearGradient id="g{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeeb4"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6414"/></linearGradient>
<linearGradient id="l{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{l}"/><stop offset=".55" stop-color="{m}"/><stop offset="1" stop-color="{d}"/></linearGradient>
<linearGradient id="s{u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".22" stop-color="#fff" stop-opacity=".08"/><stop offset=".78" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
<filter id="b{u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter></defs>'''
def item(kind,u,x,y,s=1.0):
    G=f'url(#g{u})';L=f'url(#l{u})';S=f'url(#s{u})'
    if kind=='square':
        b=f'<rect x="-95" y="-250" width="190" height="250" rx="20" fill="#1a120a" stroke="{G}" stroke-width="3"/><rect x="-83" y="-238" width="166" height="226" rx="12" fill="{L}"/><rect x="-60" y="-170" width="120" height="70" rx="4" fill="none" stroke="{G}" stroke-width="2"/><circle cx="0" cy="-135" r="14" fill="none" stroke="{G}" stroke-width="2"/><rect x="-83" y="-238" width="166" height="226" rx="12" fill="{S}"/><rect x="-30" y="-290" width="60" height="42" fill="{G}"/><rect x="-46" y="-380" width="92" height="94" rx="10" fill="{G}"/><rect x="-46" y="-380" width="92" height="94" rx="10" fill="{S}" opacity=".5"/>'
    elif kind=='round':
        b=f'<circle cx="0" cy="-125" r="125" fill="#1a120a" stroke="{G}" stroke-width="3"/><circle cx="0" cy="-125" r="112" fill="{L}"/><circle cx="0" cy="-125" r="112" fill="{S}"/><ellipse cx="-45" cy="-175" rx="22" ry="40" fill="#fff" opacity=".28" transform="rotate(25 -45 -175)"/><rect x="-26" y="-290" width="52" height="46" fill="{G}"/><circle cx="0" cy="-330" r="44" fill="{G}"/><circle cx="-14" cy="-342" r="12" fill="#fff" opacity=".4"/>'
    elif kind=='tall':
        b=f'<rect x="-62" y="-340" width="124" height="340" rx="46" fill="#1a120a" stroke="{G}" stroke-width="3"/><rect x="-51" y="-329" width="102" height="318" rx="38" fill="{L}"/><rect x="-51" y="-329" width="102" height="318" rx="38" fill="{S}"/><rect x="-34" y="-215" width="68" height="90" rx="4" fill="none" stroke="{G}" stroke-width="2"/><rect x="-20" y="-380" width="40" height="46" fill="{G}"/><rect x="-34" y="-470" width="68" height="94" rx="34" fill="{G}"/>'
    elif kind=='lipstick':
        b=f'<rect x="-48" y="-150" width="96" height="150" rx="8" fill="#15100a" stroke="{G}" stroke-width="3"/><rect x="-48" y="-195" width="96" height="42" fill="{G}"/><rect x="-38" y="-300" width="76" height="108" fill="#2a2a2a"/><path d="M-38 -300 L-38 -340 Q-38 -380 6 -392 L38 -330 L38 -300Z" fill="{L}"/><path d="M-38 -300 L-38 -340 Q-38 -380 6 -392 L38 -330 L38 -300Z" fill="{S}"/>'
    elif kind=='gift':
        b=f'<rect x="-170" y="-210" width="340" height="210" rx="10" fill="#241810" stroke="{G}" stroke-width="3"/><rect x="-180" y="-260" width="360" height="62" rx="8" fill="#2e1f13" stroke="{G}" stroke-width="3"/><rect x="-22" y="-260" width="44" height="260" fill="{G}"/><path d="M0 -262 C-70 -340 -120 -290 -60 -262Z M0 -262 C70 -340 120 -290 60 -262Z" fill="{G}"/><circle cx="0" cy="-266" r="16" fill="{G}"/><rect x="-170" y="-210" width="340" height="210" rx="10" fill="{S}" opacity=".35"/>'
    elif kind=='vial':
        b=f'<rect x="-52" y="-210" width="104" height="210" rx="22" fill="#1a120a" stroke="{G}" stroke-width="3"/><rect x="-42" y="-200" width="84" height="188" rx="16" fill="{L}"/><rect x="-42" y="-200" width="84" height="188" rx="16" fill="{S}"/><rect x="-20" y="-246" width="40" height="40" fill="{G}"/><path d="M-26 -246 Q0 -330 26 -246Z" fill="#2a1a0c" stroke="{G}" stroke-width="3"/>'
    elif kind=='jar':
        b=f'<rect x="-120" y="-130" width="240" height="130" rx="22" fill="#1a120a" stroke="{G}" stroke-width="3"/><rect x="-108" y="-118" width="216" height="106" rx="14" fill="{L}"/><rect x="-108" y="-118" width="216" height="106" rx="14" fill="{S}"/><rect x="-128" y="-190" width="256" height="64" rx="16" fill="{G}"/><rect x="-128" y="-190" width="256" height="64" rx="16" fill="{S}" opacity=".5"/>'
    return f'<g transform="translate({x} {y}) scale({s})">{b}</g>'
def scene(u,pal,items,W=600,H=600,glow=None):
    l,m,d=PAL[pal]
    out=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{defs(u,pal)}<rect width="{W}" height="{H}" fill="url(#bg{u})"/>'
    gx=sum(i[2] for i in items)/len(items); spread=(max(i[2] for i in items)-min(i[2] for i in items))/2 if len(items)>1 else 0
    out+=f'<ellipse cx="{gx}" cy="{H*0.62}" rx="{max(W*0.3 if W<900 else 330,spread+200)}" ry="{H*0.22}" fill="{m}" opacity=".35" filter="url(#b{u})"/>'
    out+=f'<ellipse cx="{gx}" cy="{H*0.9}" rx="{max(W*0.36 if W<900 else 400,spread+260)}" ry="{H*0.035}" fill="#000" opacity=".55" filter="url(#b{u})"/>'
    for i in range(26):
        out+=f'<circle cx="{(i*97+u*13)%W}" cy="{(i*61+u*29)%int(H*0.7)}" r="{1+i%3}" fill="#f3e2a0" opacity="{.25+(i%4)*.12}"/>'
    for it in items: out+=item(*it)
    return out+f'<rect x="10" y="10" width="{W-20}" height="{H-20}" rx="6" fill="none" stroke="#d4af37" stroke-opacity=".35"/></svg>'
P=[('p01','square','navy'),('p02','round','rose'),('p03','tall','amber'),('p04','gift','gold'),('p05','lipstick','red'),('p06','vial','emerald'),('p07','square','onyx'),('p08','round','violet'),('p09','jar','rose'),('p10','tall','gold'),('p11','vial','amber'),('p12','gift','rose')]
for i,(n,k,pal) in enumerate(P,1):
    SC={'square':1.3,'round':1.35,'tall':1.02,'lipstick':1.2,'vial':1.5,'jar':1.6}
    items=[(k,i,300,545,SC.get(k,1))]
    if k=='gift': items=[('gift',i,270,545,1.05),('square',i,470,545,.62)]
    open(f'public/img/products/{n}.svg','w').write(scene(i,pal,items))
SL=[('s1','gold',[('tall',31,330,590,.9),('round',31,580,590,.9),('square',31,830,590,.88)]),('s2','rose',[('round',32,300,590,.88),('lipstick',32,520,590,1.05),('vial',32,700,590,1.15),('jar',32,900,590,.85)]),('s3','amber',[('square',33,340,590,.92),('tall',33,600,590,.9),('vial',33,840,590,1.2)]),('s4','emerald',[('gift',34,470,600,1.05),('round',34,860,590,.78)])]
for n,pal,its in SL:
    its=[(k,u,x+85,y-22,sc*.92) for k,u,x,y,sc in its]
    open(f'public/img/slides/{n}.svg','w').write(scene(its[0][1],pal,its,1600,640))
logo='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeeb4"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6414"/></linearGradient></defs><circle cx="32" cy="32" r="29" fill="#14100c" stroke="url(#g)" stroke-width="2.5"/><path d="M32 12 L44 50 M32 12 L20 50 M24 38 H40" fill="none" stroke="url(#g)" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="9" r="2.5" fill="url(#g)"/></svg>'''
open('public/img/logo.svg','w').write(logo); open('public/favicon.svg','w').write(logo)
print('art ok', len(os.listdir('public/img/products')), 'products', len(os.listdir('public/img/slides')),'slides')
