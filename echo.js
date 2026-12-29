const Echo=(()=>{
    const size=500,limit=1000
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
    function stream(seed){
        return ()=>((seed=seed*16807%2147483647)/2147483647)
    }
    function brain(w){
        const actions=list(8,row=>{
            const start=row*4
            let best=0
            for(let i=1;i<4;i++)
                if(w[start+i]>w[start+best])best=i
            return best
        })
        return {w,say:actions.slice(0,4),hear:actions.slice(4),score:0}
    }
    function island(seed){
        const rand=stream(seed)
        const crowd=list(size,()=>brain(list(32,()=>rand()*2-1)))
        return {crowd,rand}
    }
    function encounter(a,b,site,channel){
        const sent=a.say[site]
        const heard=channel?channel[sent]:sent
        const guess=b.hear[heard]
        return {site,sent,heard,guess,win:guess===site}
    }
    function train(pop,rate){
        const {crowd,rand}=pop
        const pick=()=>crowd[Math.floor(rand()*size)]
        for(const a of crowd){
            for(let turn=0;turn<16;turn++){
                let b=pick()
                while(a===b)b=pick()
                if(encounter(a,b,turn%4).win){
                    a.score++
                    b.score++
                }
            }
        }
        pop.crowd=list(size,()=>{
            let winner=pick()
            for(let i=0;i<3;i++){
                const other=pick()
                if(other.score>winner.score)winner=other
            }
            return brain(winner.w.map(x=>rand()<rate?rand()*2-1:x))
        })
    }
    function tally(crowd,key){
        const matrix=list(4,()=>[0,0,0,0])
        for(const a of crowd)
            a[key].forEach((choice,row)=>matrix[row][choice]++)
        return matrix
    }
    function accuracy(speakers,receivers){
        const send=tally(speakers,'say'),read=tally(receivers,'hear')
        let hits=0
        for(let site=0;site<4;site++)
            for(let call=0;call<4;call++)
                hits+=send[site][call]*read[call][site]
        if(speakers===receivers){
            for(const a of speakers)
                a.say.forEach((v,i)=>{if(a.hear[v]===i)hits--})
        }
        const pairs=speakers.length*(receivers.length-Number(speakers===receivers))
        return hits/(4*pairs)
    }
    function record(s){
        const a=s.dawn.crowd,b=s.dusk.crowd
        s.rows.push({generation:s.rows.length,
            dawn:accuracy(a,a),dusk:accuracy(b,b),
            east:accuracy(a,b),west:accuracy(b,a)})
    }
    function world(seed=73,rate=.015){
        const s={seed,rate,rows:[],dawn:island(seed),dusk:island(seed+100003)}
        record(s)
        return s
    }
    function run(s,goal){
        while(s.rows.length<=Math.min(goal,limit)){
            train(s.dawn,s.rate)
            train(s.dusk,s.rate)
            record(s)
        }
        return s
    }
    function dictionary(crowd){
        return tally(crowd.slice(0,16),'say').map(r=>r.indexOf(Math.max(...r)))
    }
    function translate(a,b){
        const from=dictionary(a),to=dictionary(b)
        return list(4,call=>{
            const site=from.indexOf(call)
            return site<0?call:to[site]
        })
    }
    function exam(s,reverse=false){
        const a=(reverse?s.dusk:s.dawn).crowd
        const b=(reverse?s.dawn:s.dusk).crowd
        const route=translate(a,b)
        const rand=stream(s.seed+7031+(reverse?1:0))
        const pick=()=>16+Math.floor(rand()*(size-16))
        const rounds=list(10000,i=>{
            const source=pick(),target=pick()
            return {source,target,...encounter(a[source],b[target],i%4)}
        })
        const bag=rounds.map(r=>r.sent)
        for(let i=bag.length-1;i>0;i--){
            const j=Math.floor(rand()*(i+1))
            ;[bag[i],bag[j]]=[bag[j],bag[i]]
        }
        let direct=0,shuffled=0,translated=0
        const grid=list(4,()=>[0,0,0,0])
        rounds.forEach((r,i)=>{
            const hear=b[r.target].hear
            grid[r.site][r.guess]++
            if(r.win)direct++
            if(hear[bag[i]]===r.site)shuffled++
            if(hear[route[r.sent]]===r.site)translated++
        })
        return {route,direct,shuffled,translated,grid,n:rounds.length}
    }
    return {world,run,exam,tally,accuracy,encounter,brain,stream,list,size,limit}
})()
if(typeof module!=='undefined')module.exports=Echo
