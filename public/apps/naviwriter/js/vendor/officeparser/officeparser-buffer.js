/* Minimal Node Buffer compatibility for OfficeParser browser testing. */
(() => {
  if (globalThis.Buffer) return;
  const enc = new TextEncoder();
  const dec = encoding => new TextDecoder(String(encoding || 'utf-8').replace(/^utf8$/i,'utf-8'));
  const b64ToBytes = value => {
    const binary = atob(String(value).replace(/\s+/g,''));
    const out = new Uint8Array(binary.length);
    for (let i=0;i<binary.length;i++) out[i]=binary.charCodeAt(i);
    return out;
  };
  const bytesToB64 = bytes => {
    let binary='';
    const step=0x8000;
    for(let i=0;i<bytes.length;i+=step) binary+=String.fromCharCode(...bytes.subarray(i,i+step));
    return btoa(binary);
  };
  class BrowserBuffer extends Uint8Array {
    static from(value, encodingOrOffset, length) {
      if (typeof value === 'string') {
        const encoding=String(encodingOrOffset||'utf8').toLowerCase();
        if (encoding==='base64') return new BrowserBuffer(b64ToBytes(value));
        if (encoding==='hex') { const clean=value.replace(/[^0-9a-f]/gi,''); const out=new BrowserBuffer(Math.floor(clean.length/2)); for(let i=0;i<out.length;i++)out[i]=parseInt(clean.slice(i*2,i*2+2),16); return out; }
        return new BrowserBuffer(enc.encode(value));
      }
      if (value instanceof ArrayBuffer) return new BrowserBuffer(value, Number(encodingOrOffset)||0, length===undefined?undefined:Number(length));
      if (ArrayBuffer.isView(value)) return new BrowserBuffer(value.buffer, value.byteOffset, value.byteLength).slice();
      if (Array.isArray(value) || value?.[Symbol.iterator]) return new BrowserBuffer(Array.from(value));
      if (value && typeof value==='object' && value.type==='Buffer' && Array.isArray(value.data)) return new BrowserBuffer(value.data);
      throw new TypeError('Unsupported Buffer.from input');
    }
    static alloc(size, fill=0, encoding) { const out=new BrowserBuffer(Number(size)||0); if(fill!==0) out.fillValue(fill,encoding); return out; }
    static allocUnsafe(size) { return new BrowserBuffer(Number(size)||0); }
    static isBuffer(value) { return value instanceof BrowserBuffer; }
    static concat(list, totalLength) { const length=totalLength ?? list.reduce((n,b)=>n+b.length,0); const out=new BrowserBuffer(length); let offset=0; for(const item of list){const b=BrowserBuffer.from(item); out.set(b.subarray(0,Math.max(0,length-offset)),offset); offset+=b.length;if(offset>=length)break;} return out; }
    static byteLength(value, encoding) { return BrowserBuffer.from(value,encoding).byteLength; }
    toString(encoding='utf8',start=0,end=this.length){const bytes=this.subarray(start,end);encoding=String(encoding).toLowerCase();if(encoding==='base64')return bytesToB64(bytes);if(encoding==='hex')return [...bytes].map(x=>x.toString(16).padStart(2,'0')).join('');return dec(encoding).decode(bytes);}
    slice(start,end){return new BrowserBuffer(super.slice(start,end));}
    equals(other){const b=BrowserBuffer.from(other);return this.length===b.length&&this.every((v,i)=>v===b[i]);}
    compare(other){const b=BrowserBuffer.from(other),n=Math.min(this.length,b.length);for(let i=0;i<n;i++){if(this[i]!==b[i])return this[i]<b[i]?-1:1;}return this.length===b.length?0:this.length<b.length?-1:1;}
    indexOf(value,byteOffset=0,encoding){const needle=typeof value==='number'?value:BrowserBuffer.from(value,encoding);if(typeof needle==='number')return Uint8Array.prototype.indexOf.call(this,needle,byteOffset);const start=Math.max(0,Number(byteOffset)||0);if(needle.length===0)return Math.min(start,this.length);outer:for(let i=start;i<=this.length-needle.length;i++){for(let j=0;j<needle.length;j++)if(this[i+j]!==needle[j])continue outer;return i;}return -1;}
    lastIndexOf(value,byteOffset=this.length-1,encoding){const needle=typeof value==='number'?value:BrowserBuffer.from(value,encoding);if(typeof needle==='number')return Uint8Array.prototype.lastIndexOf.call(this,needle,byteOffset);if(needle.length===0)return Math.min(Math.max(0,Number(byteOffset)||0),this.length);let start=byteOffset===undefined?this.length-needle.length:Number(byteOffset);if(start<0)start=this.length+start;start=Math.min(start,this.length-needle.length);outer:for(let i=start;i>=0;i--){for(let j=0;j<needle.length;j++)if(this[i+j]!==needle[j])continue outer;return i;}return -1;}
    includes(value,byteOffset=0,encoding){return this.indexOf(value,byteOffset,encoding)!==-1;}
    fillValue(value,encoding){if(typeof value==='string'){const b=BrowserBuffer.from(value,encoding);if(!b.length)return this;for(let i=0;i<this.length;i++)this[i]=b[i%b.length];return this;}this.fill(Number(value)||0);return this;}
    readUInt16LE(o=0){return this[o]|this[o+1]<<8;} readUInt16BE(o=0){return this[o]<<8|this[o+1];}
    readUInt32LE(o=0){return (this[o]|this[o+1]<<8|this[o+2]<<16|this[o+3]<<24)>>>0;} readUInt32BE(o=0){return (this[o]<<24|this[o+1]<<16|this[o+2]<<8|this[o+3])>>>0;}
    writeUInt16LE(v,o=0){this[o]=v&255;this[o+1]=v>>>8&255;return o+2;} writeUInt32LE(v,o=0){this[o]=v&255;this[o+1]=v>>>8&255;this[o+2]=v>>>16&255;this[o+3]=v>>>24&255;return o+4;}
  }
  globalThis.Buffer=BrowserBuffer;
  globalThis.process ||= { env:{}, browser:true, versions:{} };
  console.info('OfficeParser browser Buffer polyfill installed');
})();
