const compact=value=>value.normalize('NFKC').toLowerCase().replace(/[\s:·_-]+/g,'');
export function catalogQuery(value){
  const terms=value.split(/\s+/).map(compact).filter(Boolean);
  return text=>{
    if(!terms.length)return true;
    const target=compact(text);
    return terms.every(term=>target.includes(term));
  };
}
