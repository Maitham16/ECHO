function Islands(canvas,focus){
    const T=THREE,scene=new T.Scene()
    const camera=new T.PerspectiveCamera(36,1,.05,110)
    const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(2,devicePixelRatio))
    scene.add(new T.HemisphereLight(0xfffaff,0x927cdb,1.66))
    function sun(x,y,z,color,intensity){
        const lamp=new T.DirectionalLight(color,intensity)
        lamp.position.set(x,y,z)
        scene.add(lamp)
    }
    sun(-4,7,5,0xffe6c6,2.1)
    sun(6,4,-6,0x79f6ff,2.5)
    const rock=new T.MeshLambertMaterial()
    const gloss=new T.MeshPhongMaterial({shininess:30,specular:0x5b516d})
    const glow=new T.MeshBasicMaterial()
    const ball=new T.SphereGeometry(1,24,16)
    const gem=new T.IcosahedronGeometry(1,0)
    const drum=new T.CylinderGeometry(1,1,1,64)
    const tmp=new T.Object3D(),tint=new T.Color()
    function batch(shape,material,n){
        const mesh=new T.InstancedMesh(shape,material,n)
        mesh.frustumCulled=false
        mesh.count=0
        scene.add(mesh)
        return mesh
    }
    function put(pool,color,x,y,z,w,h,d,tilt=0){
        tmp.position.set(x,y,z)
        tmp.scale.set(w,h,d)
        tmp.rotation.z=tilt
        tmp.updateMatrix()
        pool.setMatrixAt(pool.count,tmp.matrix)
        pool.setColorAt(pool.count++,tint.set(color))
    }
    const rand=Echo.stream(682)
    const sky=batch(gem,glow,1400)
    for(let i=0;i<1400;i++){
        const r=.009+.037*rand()**3
        put(sky,i%5?0x9ca8eb:0xffe4be,rand()*72-36,rand()*47-37,
            -12-rand()*33,r,r,r)
    }
    const disks=batch(drum,rock,32)
    const rims=batch(drum,glow,32)
    const stones=batch(gem,rock,1300)
    const colors=[0xff936d,0x58e6fa]
    const center=i=>i?4.7:-4.7
    const gate=(side,n)=>center(side)+(n-1.5)*1.62
    for(let i=0;i<2;i++){
        const x=center(i)
        put(disks,0x332956,x,-.89,0,3.98,.91,3.98)
        put(rims,colors[i],x,-.416,0,4,.065,4)
        put(disks,i?0x305588:0x844862,x,-.2,0,4,.37,4)
        put(disks,i?0x3c7595:0xb25b67,x,-.03,0,3.89,.06,3.89)
        for(let j=0;j<310;j++){
            const t=rand()*6.28,r=3.59*Math.sqrt(rand())
            const h=.57+(4-r)*rand()*.51
            const c=[0x302343,0x353363,0x544672,0x202449][j%4]
            put(stones,c,x+r*Math.cos(t),-.42-h*.9,r*Math.sin(t),.67,h,.65,t*.04)
        }
        for(let j=0;j<93;j++){
            const a=rand()*3.8-.32,r=3.24+rand()*.68
            const h=.18+.86*rand()**3
            put(stones,j%5?i?0x489cca:0xfa9174:0xffddaa,
                x+r*Math.cos(a),.12,-r*Math.sin(a),.16,h,.16,.34-rand()*.68)
        }
    }
    const hoop=new T.TorusGeometry(1,.085,8,36)
    const gates=batch(hoop,glow,8)
    for(let i=0;i<2;i++)for(let n=0;n<4;n++){
        const x=gate(i,n)
        put(disks,0x302c55,x,.14,-1.23,.66,.28,.66)
        put(rims,colors[i],x,.29,-1.23,.58,.04,.58)
        put(disks,0x1b1935,x,.32,-1.23,.51,.025,.51)
    }
    for(let i=0;i<2;i++){
        const x=center(i)
        put(disks,0x332b55,x,.15,1.47,1.32,.29,1.32)
        put(rims,colors[i],x,.31,1.47,1.28,.075,1.28)
        put(disks,0x282647,x,.36,1.47,1.19,.06,1.19)
    }
    const seats=[]
    for(let j=0;j<500;j++){
        let x,z
        do{
            x=rand()*7.8-3.9
            z=rand()*7.8-3.9
        }while(x*x+z*z>14.7||Math.hypot(x,z-1.47)<1.4||
            Math.abs(z+1.23)<.7&&Math.abs(x)<3.15)
        seats.push([x,z])
    }
    const crowd=batch(new T.SphereGeometry(1,7,5),gloss,1000)
    const eyes=batch(gem,glow,2000)
    const palette=[0xffc15c,0x48f8c3,0xae8eff,0xff6ba5]
    function audience(s,site){
        crowd.count=eyes.count=0
        for(const [side,pop] of [s.dawn,s.dusk].entries()){
            pop.crowd.forEach((a,i)=>{
                const [u,z]=seats[i],x=center(side)+u
                const y=.115+(i%6)*.024
                put(crowd,palette[a.say[site]],x,y,z,.092,.127,.09)
                for(const j of [-1,1])
                    put(eyes,0xffffff,x+.032*j,y+.03,z+.076,.019,.027,.02)
            })
        }
    }
    const shells=batch(ball,gloss,48)
    const faces=batch(ball,glow,50)
    function hero(i,x,y,z,talk,t){
        const c=colors[i],accent=i?0x345edb:0xde415f
        const rise=y+Math.sin(t*5+i)*.047
        put(shells,c,x,rise+.53,z,.5,.56,.45)
        put(shells,0xffefd9,x,rise+.48,z+.21,.38,.43,.32)
        put(shells,c,x,rise+1.23,z,.86,.73,.68)
        for(const j of [-1,1]){
            const a=-j*(.52+.08*Math.sin(t*4))
            put(shells,c,x+j*.62,rise+1.79,z,.223,.62,.155,a)
            put(shells,accent,x+j*.65,rise+1.85,z+.09,.142,.451,.096,a)
            put(shells,c,x+j*.48,rise+.55,z,.19,.32,.182,j*.64)
        }
        put(faces,0x151633,x,rise+1.19,z+.34,.75,.544,.4)
        const blink=t%3.8<.13?.027:.182
        for(const j of [-1,1]){
            put(faces,0xfffeef,x+j*.31,rise+1.26,z+.7,.106,blink,.098)
            put(faces,c,x+j*.488,rise+1.078,z+.643,.107,.041,.046)
        }
        put(faces,0xffbfbb,x,rise+1.02,z+.746,.093,
            talk?.08+.026*Math.sin(52*t):.019,.025)
        put(shells,c,x,rise+2,z,.05,.22,.05)
        put(faces,talk||0xfffce5,x,rise+2.25,z,.108,.108,.108)
    }
    const pulses=batch(ball,glow,24)
    function signal(from,u,c){
        for(let i=0;i<18;i++){
            const p=u-i*.021
            if(p<0||p>1)continue
            const r=.14*(1-i/19)
            put(pulses,c,center(from)*(1-2*p),1.55+1.57*Math.sin(p*Math.PI),
                2,r,r,r)
        }
    }
    const clamp=n=>Math.min(1,Math.max(0,n))
    let yaw=0,pitch=.44,zoom=1,side=-1
    let snapshot
    function draw(s,e,age,time){
        const jump=clamp((age-1.08)/.88)
        const f=jump*jump*(3-2*jump)
        const solved=age>=1.96
        const call=palette[e.sent]
        const color=e.win?0x52ffaf:0xff386a
        if(!snapshot||snapshot.s!==s||snapshot.day!==s.rows.length||snapshot.site!==e.site){
            audience(s,e.site)
            snapshot={s,day:s.rows.length,site:e.site}
        }
        gates.count=shells.count=faces.count=pulses.count=0
        for(let i=0;i<2;i++){
            const sender=i===e.from
            for(let j=0;j<4;j++){
                const lit=sender?j===e.site:solved&&j===e.guess
                put(gates,lit?(sender?0xfff6a8:color):0x797cad,
                    gate(i,j),1.31,-1.23,.605,.98,.59)
            }
            const p=sender?0:f
            const x=center(i)+(e.guess-1.5)*1.62*p
            const y=.42+Math.sin(p*Math.PI)*1.18
            hero(i,x,y,1.47-2.7*p,sender&&age>=0&&age<.68?call:0,time)
        }
        signal(e.from,age/.84,age<.45?call:palette[e.heard])
        for(const m of [gates,shells,faces,pulses,crowd,eyes]){
            m.instanceMatrix.needsUpdate=true
            if(m.instanceColor)m.instanceColor.needsUpdate=true
        }
        render()
    }
    function render(){
        const w=canvas.clientWidth,h=canvas.clientHeight
        if(!w||!h)return
        const ratio=gl.getPixelRatio()
        if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
            gl.setSize(w,h,false)
        camera.aspect=w/h
        camera.updateProjectionMatrix()
        const wide=side<0,x=wide?0:center(side)
        const y=wide?.18:1.04,z=wide?0:.91
        const r=zoom*(wide?Math.max(14.1,30.7/camera.aspect):8.3)
        const hDist=r*Math.cos(pitch)
        camera.position.set(x+Math.sin(yaw)*hDist,y+r*Math.sin(pitch),
            z+Math.cos(yaw)*hDist)
        camera.lookAt(x,y,z)
        gl.render(scene,camera)
    }
    function view(which){
        side=which
        yaw=0
        zoom=1
        pitch=side<0?.44:.23
        render()
    }
    let drag
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag=[e.clientX,e.clientY,yaw,pitch]
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        yaw=drag[2]+(drag[0]-e.clientX)*.006
        pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.006,.035,1.41)
        render()
    }
    canvas.onpointercancel=()=>drag=null
    canvas.onpointerup=e=>{
        if(!drag)return
        const dist=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])
        drag=null
        if(dist>5)return
        const ray=new T.Raycaster()
        ray.setFromCamera(new T.Vector2(
            2*e.offsetX/canvas.clientWidth-1,1-2*e.offsetY/canvas.clientHeight),camera)
        const hit=ray.intersectObject(disks,false)[0]
        if(hit)focus(side<0?Number(hit.point.x>0):-1)
    }
    canvas.onwheel=e=>{
        e.preventDefault()
        zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.53,1.64)
        render()
    }
    new ResizeObserver(render).observe(canvas)
    return {draw,view}
}
