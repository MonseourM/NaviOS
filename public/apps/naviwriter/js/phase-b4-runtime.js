/* Phase B.4 runtime invariants. Loaded after all NaviWriter scripts. */
(()=>{'use strict';
 const BUILD='B.5';
 function repairHeader(){
  const count=document.getElementById('docCount'),controls=document.querySelector('.document-tree-controls');
  if(!count||!controls)return;
  if(count.parentElement!==controls)controls.append(count);
  Object.assign(controls.style,{display:'inline-flex',alignItems:'center',flexWrap:'nowrap',width:'auto',minWidth:'max-content',gap:'6px'});
  Object.assign(count.style,{display:'inline-flex',alignItems:'center',position:'static',inset:'auto',float:'none',width:'auto',minWidth:'max-content',margin:'0',padding:'0',whiteSpace:'nowrap',transform:'none',flex:'0 0 auto',order:'3'});
 }
 function repairRows(){
  const list=document.getElementById('compilePreviewList');if(!list)return;
  list.querySelectorAll('.b3-export-row,.b4-export-row,.native-compile-tree-row,.navi-hierarchy-row').forEach(row=>{
   row.classList.remove('b3-export-row','native-compile-tree-row','navi-hierarchy-row','compile-preview-item');
   row.classList.add('b4-export-row');
   const icon=row.querySelector('.compile-order-handle,.doc-type-icon');if(icon){icon.className='b4-export-icon'}
   const index=row.querySelector('.compile-tree-number,.native-compile-tree-number,.navi-tree-index,.b3-export-index');if(index){index.className='b4-export-index'}
   const body=row.querySelector('.compile-tree-copy,.native-compile-tree-body,.navi-tree-body,.b3-export-body');if(body){body.className='b4-export-body'}
   row.querySelector('.navi-tree-gutter,.b3-export-gutter')?.remove();
   const depth=Number(row.dataset.treeDepth||row.dataset.depth||0);row.style.setProperty('--b4-depth',String(Number.isFinite(depth)?depth:0));
  });
 }
 function repair(){repairHeader();repairRows()}
 document.addEventListener('DOMContentLoaded',repair,{once:true});
 new MutationObserver(repair).observe(document.documentElement,{childList:true,subtree:true});
 repair();
})();
