const $=id=>document.getElementById(id)
const text=(id,value)=>$(id).textContent=value
const pct=x=>(x*100).toFixed(1)+'%'
const names=['Dawn','Dusk']
let s=Echo.world(),site=0,pair=16,muted=false
const day=()=>s.rows.length-1
const from=()=>Number($('way').value)
let eventNow,start=-1,goal=0,scene
let result
function focusIsland(side){
    scene?.view(side)
    for(const b of document.querySelectorAll('[data-side]'))
        b.setAttribute('aria-pressed',+b.dataset.side===side)
}
try{
    scene=Islands($('space'),focusIsland)
}catch(error){
    $('warning').hidden=false
    console.warn(error)
}
for(const b of document.querySelectorAll('[data-side]'))
    b.onclick=()=>focusIsland(+b.dataset.side)
function listen(k){
    if(!muted)Calls.play(k)
    const b=$('sounds').children[k]
    b.classList.add('playing')
    clearTimeout(b.timer)
    b.timer=setTimeout(()=>b.classList.remove('playing'),680)
}
$('mute').onclick=()=>{
    muted=!muted
    text('mute',muted?'Muted':'Sound on')
    $('mute').setAttribute('aria-pressed',muted)
}
function soundButton(k,extra=''){
    const b=document.createElement('button')
    b.className='sound p'+k
    b.innerHTML=Calls.names[k]+extra
    b.onclick=()=>listen(k)
    return b
}
Calls.names.forEach((name,k)=>{
    const svg='<svg class="wave" viewBox="0 0 144 32"><path d="'+Calls.shape(k)+'"/></svg>'
    $('sounds').append(soundButton(k,svg))
})
function lexicon(){
    const votes=[s.dawn,s.dusk].map(p=>Echo.tally(p.crowd,'say'))
    $('words').replaceChildren()
    for(let i=0;i<4;i++){
        const row=document.createElement('div')
        row.className='table'
        const pick=document.createElement('button')
        pick.textContent=i+1
        pick.onclick=()=>choose(i)
        row.append(pick)
        for(const m of votes){
            const r=m[i],n=Math.max(...r)
            row.append(soundButton(r.indexOf(n),'<small>'+pct(n/500)+'</small>'))
        }
        $('words').append(row)
    }
}
function choose(n){
    site=n
    resetPair()
}
function exchange(){
    const teams=[s.dawn.crowd,s.dusk.crowd]
    const speaker=teams[from()][pair]
    const listener=teams[1-from()][pair+1]
    const route=$('translate').checked?Echo.exam(s,!!from()).route:null
    return {from:from(),...Echo.encounter(speaker,listener,site,route)}
}
function resetPair(){
    start=-1
    eventNow={from:from(),site,sent:0,heard:0,guess:0,win:false}
    text('message',names[from()]+' #'+(pair+1)+'   →   '+names[1-from()]+' #'+(pair+2))
    for(const b of document.querySelectorAll('[data-site]'))
        b.setAttribute('aria-pressed',+b.dataset.site===site)
    draw(performance.now())
}
for(const b of document.querySelectorAll('[data-site]'))
    b.onclick=()=>choose(+b.dataset.site)
$('pair').onclick=()=>{
    pair=16+(pair-16+17)%483
    resetPair()
}
$('translate').onchange=resetPair
$('way').onchange=()=>{
    result=null
    refresh()
}
$('send').onclick=()=>{
    pause()
    eventNow=exchange()
    start=performance.now()
    listen(eventNow.sent)
    draw(start)
}
function draw(now){
    const e=eventNow
    const age=start<0?-1:(now-start)/1000
    scene?.draw(s,e,age,now/1000)
    if(age<0)return
    let msg=names[e.from]+' · '+Calls.names[e.sent]
    if(e.sent!==e.heard&&age>=.71){
        msg+=' → '+Calls.names[e.heard]
        if(!e.played){
            listen(e.heard)
            e.played=true
        }
    }
    if(age>=1.96){
        msg+=' · Gate '+(site+1)+' → '+(e.guess+1)
        msg+=e.win?' <b>Match</b>':' <em>Miss</em>'
    }
    if($('message').innerHTML!==msg)$('message').innerHTML=msg
}
const plot=$('plot')
function graph(){
    const w=plot.clientWidth,h=plot.clientHeight
    plot.width=w*2
    plot.height=h*2
    const c=plot.getContext('2d')
    c.scale(2,2)
    c.fillStyle='#414566'
    c.fillRect(0,h*.75,w,1)
    c.lineWidth=2.3
    for(const key of ['dawn','dusk']){
        c.fillStyle=c.strokeStyle=key==='dawn'?'#ffab89':'#62e1f4'
        c.beginPath()
        let x,y
        s.rows.forEach((r,i)=>{
            x=4+(w-8)*i/Math.max(1,day())
            y=3+(1-r[key])*(h-6)
            c.lineTo(x,y)
        })
        c.stroke()
        c.beginPath()
        c.arc(x,y,3,0,Math.PI*2)
        c.fill()
    }
}
new ResizeObserver(graph).observe(plot)
function refresh(){
    const r=s.rows.at(-1)
    text('aScore',pct(r.dawn))
    text('bScore',pct(r.dusk))
    text('age','Gen '+day())
    text('generation',day().toLocaleString('en-US'))
    text('settings','Seed '+s.seed)
    text('rate',(s.rate*100).toFixed(1)+'% mutation')
    text('direction',$('way').selectedOptions[0].textContent)
    for(const key of ['direct','shuffled','translated'])
        text(key,result?(result[key]/100).toFixed(2)+'%':'—')
    $('progress').value=day()
    lexicon()
    graph()
    resetPair()
    text('train',goal?'Ⅱ Pause':day()===1000?'↻ Replay':'▶ Train')
    $('step').disabled=day()===1000
}
function pause(){
    goal=0
    text('train',day()===1000?'↻ Replay':'▶ Train')
}
function seek(n){
    result=null
    if(n<day())s=Echo.world(s.seed,s.rate)
    goal=n===day()?0:n
    refresh()
}
$('train').onclick=()=>{
    if(goal)return pause()
    if(day()===1000)seek(0)
    seek(1000)
}
$('step').onclick=()=>seek(day()+1)
$('finish').onclick=()=>seek(1000)
$('go').onclick=()=>{
    if($('jump').reportValidity())seek(+$('jump').value)
}
$('jump').onkeydown=e=>{if(e.key==='Enter')$('go').click()}
let last=0,painted=0
function animate(now){
    if(goal&&now-last>=70){
        const batch=day()<50?1:10
        Echo.run(s,Math.min(goal,day()+batch))
        if(day()===goal)pause()
        refresh()
        last=now
    }else if(!goal&&now-painted>=32){
        draw(now)
        painted=now
    }
    requestAnimationFrame(animate)
}
$('test').onclick=()=>{
    pause()
    focusIsland(-1)
    result=Echo.exam(s,!!from())
    refresh()
    text('subtitle',$('direction').textContent+' · Generation '+day()+
        ' · 10,000 matched trials')
    $('bars').replaceChildren()
    for(const [key,c] of Object.entries({
        direct:'#aa96ff',shuffled:'#ffaf7c',translated:'#69f0c3'
    })){
        const n=result[key],r=document.createElement('div')
        r.className='bar'
        const label=key[0].toUpperCase()+key.slice(1)
        const value=(n/100).toFixed(2)+'%'
        r.innerHTML=label+'<div><i style="width:'+value+';background:'+c+
            '"></i></div><strong>'+n.toLocaleString('en-US')+' · '+value+'</strong>'
        $('bars').append(r)
    }
    $('grid').innerHTML='<b>↘</b>'+[1,2,3,4].map(v=>'<b>'+v+'</b>').join('')
    result.grid.forEach((row,i)=>{
        $('grid').innerHTML+='<b>'+(i+1)+'</b>'
        row.forEach((n,j)=>{
            const cell=document.createElement('span')
            const rgb=i===j?'52,180,136':'197,70,117'
            cell.style.background='rgba('+rgb+','+(.12+.75*n/2500)+')'
            cell.textContent=n
            $('grid').append(cell)
        })
    })
    $('routes').replaceChildren()
    result.route.forEach((k,i)=>{
        const row=document.createElement('div')
        row.className='row'
        row.append(soundButton(i),'→',soundButton(k))
        $('routes').append(row)
    })
    $('report').showModal()
}
let question,score,turn,quizRand
const answers=[...$('answers').children]
function ask(){
    const a=s.dawn.crowd[Math.floor(quizRand()*500)]
    const target=Math.floor(quizRand()*4)
    question={target,sound:a.say[target]}
    text('question','Call '+(++turn)+' of 5 · Which gate did the speaker see?')
    $('round').disabled=true
    text('feedback','Score '+score+' / '+(turn-1))
    for(const b of answers)b.disabled=false
    $('again').click()
}
$('again').onclick=()=>Calls.play(question.sound)
answers.forEach((b,i)=>b.onclick=()=>{
    for(const button of answers)button.disabled=true
    if(i===question.target)score++
    text('feedback','Gate '+(question.target+1)+' · Score '+score+' / '+turn)
    $('round').disabled=false
    text('round',turn===5?'Done':'Next call →')
})
$('round').onclick=()=>turn===5?$('quiz').close():ask()
$('challenge').onclick=()=>{
    pause()
    if(muted)$('mute').click()
    resetPair()
    score=turn=0
    quizRand=Echo.stream(s.seed+day()*41+7321)
    $('quiz').showModal()
    ask()
}
$('settings').onclick=()=>{
    pause()
    $('seed').value=s.seed
    $('mutation').value=s.rate*100
    $('mutation').oninput()
    $('config').showModal()
}
$('mutation').oninput=()=>text('percent',$('mutation').value+'%')
$('cancel').onclick=()=>$('config').close()
$('form').onsubmit=e=>{
    e.preventDefault()
    s=Echo.world(+$('seed').value,$('mutation').value/100)
    site=0
    pair=16
    $('way').value='0'
    $('translate').checked=false
    result=null
    $('config').close()
    focusIsland(-1)
    refresh()
}
$('info').onclick=()=>{pause();$('help').showModal()}
$('download').onclick=()=>{
    const columns=Object.keys(s.rows[0])
    const data=[['seed','mutation',...columns,'direction','direct','shuffled','translated']]
    s.rows.forEach(r=>{
        const extra=result&&r.generation===day()?
            [from()?'west':'east',result.direct,result.shuffled,result.translated]:['','','','']
        data.push([s.seed,s.rate,...columns.map(k=>r[k]),...extra])
    })
    const file=new Blob([data.map(row=>row.join(',')).join('\n')],{type:'text/csv'})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(file)
    link.download='echo-'+s.seed+'.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),4000)
}
refresh()
requestAnimationFrame(animate)
