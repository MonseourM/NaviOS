() => {
  // Best-effort HTML media capture only. No microphone, no host binding.
  if (!window.__naviAudio) {
    const context = new AudioContext({sampleRate:16000});
    const nodes = new Map(), chunks = [];
    const sink = context.createGain(); sink.gain.value=0; sink.connect(context.destination);
    function scan() {
      for (const [el,n] of nodes) if (!el.isConnected) {n.source.disconnect();n.processor.disconnect();nodes.delete(el)}
      for (const el of document.querySelectorAll('audio,video')) {
        if (nodes.has(el) || nodes.size>=8 || el.paused || typeof el.captureStream!=='function') continue;
        try {
          const stream=el.captureStream(); if (!stream.getAudioTracks().length) continue;
          const source=context.createMediaStreamSource(stream), processor=context.createScriptProcessor(2048,1,1);
          processor.onaudioprocess=e=>{
            const input=e.inputBuffer.getChannelData(0), bytes=new Uint8Array(input.length*2), view=new DataView(bytes.buffer);
            for(let i=0;i<input.length;i++)view.setInt16(i*2,Math.max(-32768,Math.min(32767,Math.round(input[i]*32767))),true);
            chunks.push(btoa(String.fromCharCode(...bytes)));while(chunks.length>16)chunks.shift();
          };
          source.connect(processor);processor.connect(sink);nodes.set(el,{source,processor});
        } catch {}
      }
    }
    const timer=setInterval(scan,500);scan();context.resume().catch(()=>{});
    window.__naviAudio={chunks,stop(){clearInterval(timer);for(const n of nodes.values()){n.source.disconnect();n.processor.disconnect()}context.close().catch(()=>{});chunks.length=0}};
  }
  return {chunks:window.__naviAudio.chunks.splice(0,16)};
}
