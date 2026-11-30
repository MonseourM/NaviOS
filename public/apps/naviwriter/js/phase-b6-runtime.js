(()=>{'use strict';const BUILD='B.7';let scheduled=false;
 function repairHeader(){const heading=document.querySelector('.sidebar-head'),controls=document.querySelector('.document-tree-controls'),count=document.getElementById('docCount');if(!heading||!controls||!count)return;if(count.parentElement!==controls)controls.append(count);Object.assign(heading.style,{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'8px'});Object.assign(controls.style,{display:'inline-flex',alignItems:'center',flexWrap:'nowrap',gap:'6px',width:'auto',minWidth:'max-content'});Object.assign(count.style,{display:'inline-flex',alignItems:'center',position:'static',inset:'auto',float:'none',width:'auto',minWidth:'max-content',margin:'0',padding:'0',whiteSpace:'nowrap',transform:'none',flex:'0 0 auto',order:'3'});}

 function repair(){scheduled=false;repairHeader()}
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(repair)}
 document.addEventListener('DOMContentLoaded',repair,{once:true});new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});repair();
})();
