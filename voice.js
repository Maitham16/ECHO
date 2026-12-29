const Calls=(()=>{
    const rate=48000
    const names=['Pip','Trill','Whoop','Croak']
    function sound(k){
        let wave=new Float32Array(Math.round(rate*.68))
        let phase=0
        for(let i=0;i<wave.length;i++){
            const t=i/rate,u=t/.68
            const cycle=u*[2,7,1,3][k]
            const x=cycle%1
            const breath=Math.sin(Math.PI*x)**2
            const fade=Math.sin(Math.PI*u)**.45
            const pitch=[
                940-485*x+190*Math.floor(cycle),
                620+100*Math.sin(6.28*cycle),
                224+850*u*u,
                170-60*x+21*Math.sin(221*t)
            ][k]
            phase+=pitch*2*Math.PI/rate
            const grain=Math.sin(phase*3+.4*Math.sin(97*t))
            const body=Math.sin(phase)+.32*Math.sin(phase*2)
            wave[i]=fade*breath*(body+grain*(k===3?.5:.13))*.49
        }
        return wave
    }
    const bank=names.map((_,k)=>sound(k))
    let context
    function play(k){
        context??=new AudioContext()
        context.resume()
        const buffer=context.createBuffer(1,bank[k].length,rate)
        buffer.copyToChannel(bank[k],0)
        const source=context.createBufferSource()
        const volume=context.createGain()
        volume.gain.value=.45
        source.buffer=buffer
        source.connect(volume).connect(context.destination)
        source.start()
    }
    function shape(k){
        const samples=bank[k]
        const width=72
        const part=Math.floor(samples.length/width)
        const bars=[]
        for(let i=0;i<width;i++){
            let peak=0
            for(let j=0;j<part;j++)
                peak=Math.max(peak,Math.abs(samples[i*part+j]))
            const h=Math.round(peak*20)+1
            bars.push('M'+(2*i+1)+' '+(16-h)+'v'+2*h)
        }
        return bars.join(' ')
    }
    return {names,rate,bank,play,shape}
})()
if(typeof module!=='undefined')module.exports=Calls
