import assert from 'node:assert/strict';
const stable=x=>x.key||[x.relativePath||x.path||'',x.name||'',x.size||0,x.lastModified||0].join('|');
const a={name:'episode.mp4',relativePath:'Show/A/episode.mp4',size:100,lastModified:1};
const b={name:'episode.mp4',relativePath:'Show/B/episode.mp4',size:100,lastModified:1};
assert.notEqual(stable(a),stable(b));
const queue=[a,b].map(x=>stable(x)),playlist=[stable(b),stable(a)],resume={[stable(a)]:21,[stable(b)]:84};
assert.equal(new Set(queue).size,2);assert.notEqual(playlist[0],playlist[1]);assert.equal(resume[stable(a)],21);assert.equal(resume[stable(b)],84);
console.log('PASS duplicate filenames remain distinct across queue, playlist, and resume fixtures');
