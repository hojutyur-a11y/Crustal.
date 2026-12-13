export function load(k,d){try{const v=JSON.parse(localStorage.getItem('cq.'+k));return v??d}catch(e){return d}}
export function save(k,v){try{localStorage.setItem('cq.'+k,JSON.stringify(v))}catch(e){}}
