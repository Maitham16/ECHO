const Echo=require('./echo.js')
const input=process.argv[2]
if(input===undefined){
    const fixed=()=>Echo.brain(Array(32).fill(0))
    const a=fixed(),b=fixed()
    let hits=0
    for(let i=0;i<4;i++)if(Echo.encounter(a,b,i).win)hits++
    console.log('Fixed guesses',hits,'of 4')
}else{
    const s=Echo.world(Number(process.argv[3]||73))
    Echo.run(s,Number(input))
    const row=s.rows.at(-1)
    console.log('Generation',row.generation)
    for(const k of ['dawn','dusk'])console.log(k,(row[k]*100).toFixed(2)+'%')
}
