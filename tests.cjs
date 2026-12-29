const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('./echo.js')
const C=require('./voice.js')
const agent=policy=>E.brain(E.list(32,i=>Number(i%4===policy[Math.floor(i/4)])))
const identity=()=>agent([0,1,2,3,0,1,2,3])
const fixed=()=>agent(Array(8).fill(0))
test('two crowds, 32 weights and repeatable random streams',()=>{
    const s=E.world(),again=E.world()
    assert.equal(s.dawn.crowd.length+s.dusk.crowd.length,1000)
    assert.equal(s.dusk.crowd[1].w.length,32)
    assert.notDeepEqual(s.dawn.crowd,s.dusk.crowd)
    assert.deepEqual(s.dawn.crowd,again.dawn.crowd)
    assert.deepEqual(s.rows,again.rows)
})
test('constant listener has a quarter of all answers correct',()=>{
    assert.equal(E.accuracy([identity()],[fixed()]),.25)
    assert.equal(E.accuracy([identity()],[identity()]),1)
})
test('the receiver sees only the transmitted call',()=>{
    const all=[0,1,2,3].map(i=>E.encounter(fixed(),identity(),i))
    assert.ok(all.every(r=>r.guess===0))
    assert.deepEqual(E.encounter(identity(),identity(),0,[3,2,1,0]),
        {site:0,sent:0,heard:3,guess:3,win:false})
})
test('aggregate matches direct enumeration, excluding self pairs at home',()=>{
    function slow(a,b){
        let correct=0,n=0
        for(const x of a)for(const y of b)if(x!==y)
            for(let i=0;i<4;i++){correct+=Number(E.encounter(x,y,i).win);n++}
        return correct/n
    }
    const s=E.world(),a=s.dawn.crowd.slice(0,23),b=s.dusk.crowd.slice(0,31)
    for(const [x,y] of [[a,a],[b,b],[a,b],[b,a]])assert.equal(E.accuracy(x,y),slow(x,y))
})
test('mutating Dusk cannot alter training on Dawn',()=>{
    const x=E.world(),y=E.world()
    y.dusk.crowd=E.list(500,fixed)
    E.run(x,7);E.run(y,7)
    assert.deepEqual(x.dawn.crowd,y.dawn.crowd)
    assert.notDeepEqual(x.dusk.crowd,y.dusk.crowd)
})
test('zero mutation copies weights into new individuals',()=>{
    const s=E.world(23,0)
    const parents=s.dawn.crowd
    const types=new Set(parents.map(a=>a.w.join()))
    E.run(s,4)
    for(const x of s.dawn.crowd){
        assert.ok(types.has(x.w.join()))
        assert.ok(!parents.includes(x))
    }
})
test('exam never trains. Chunked and continuous runs agree',()=>{
    const a=E.run(E.world(),4),b=E.run(E.world(),10)
    const snap=structuredClone(a.dawn.crowd)
    assert.deepEqual(E.exam(a),E.exam(a))
    E.exam(a,true)
    assert.deepEqual(a.dawn.crowd,snap)
    E.run(a,10)
    assert.deepEqual(a.rows,b.rows)
    assert.deepEqual(a.dusk.crowd,b.dusk.crowd)
})
test('opposite codes translate without leaking the gate',()=>{
    const s=E.world()
    s.dawn.crowd=E.list(500,identity)
    s.dusk.crowd=E.list(500,()=>agent([1,2,3,0,3,0,1,2]))
    for(const reverse of [false,true]){
        const r=E.exam(s,reverse)
        assert.equal(r.direct,0)
        assert.equal(r.translated,10000)
        assert.ok(r.shuffled>2200&&r.shuffled<2800)
        assert.ok(r.grid.every(row=>row.reduce((a,b)=>a+b)===2500))
    }
})
test('changing only the 16 calibrators leaves every raw trial unchanged',()=>{
    const s=E.world(),before=E.exam(s)
    for(const team of [s.dawn,s.dusk])for(let i=0;i<16;i++)team.crowd[i]=identity()
    const after=E.exam(s)
    assert.deepEqual(after.grid,before.grid)
    assert.equal(after.shuffled,before.shuffled)
})
test('all four signals have distinct waveforms, safe sample bounds and silent endpoints',()=>{
    assert.equal(new Set(C.bank.map((_,k)=>C.shape(k))).size,4)
    for(const signal of C.bank){
        assert.equal(signal.length,C.rate*.68|0)
        assert.ok(signal.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
        assert.ok(Math.abs(signal[0])+Math.abs(signal.at(-1))<.001)
    }
})
test('seed 73 full experiment and hard generation limit',()=>{
    const s=E.run(E.world(),1100)
    assert.equal(s.rows.length,1001)
    const r=E.exam(s)
    assert.deepEqual([r.direct,r.shuffled,r.translated],[142,2486,9528])
    assert.equal(E.exam(s,true).translated,9635)
    assert.ok(s.rows[1000].dawn>.95&&s.rows[1000].dusk>.95)
})
test('seed 11 independently converges on a shared convention',()=>{
    const s=E.run(E.world(11),1000),r=E.exam(s)
    assert.deepEqual(r.route,[0,1,2,3])
    assert.equal(r.direct,9525)
    assert.equal(r.direct,r.translated)
})
