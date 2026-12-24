export function archiveState(search, labels) {
  const params=new URLSearchParams(search);
  return {query:params.get('q')||'',category:Object.hasOwn(labels,params.get('category'))?params.get('category'):'all',sort:params.get('sort')==='title'?'title':'category'};
}
export function searchRecords(catalog,{query='',category='all',sort='category'}) {
  const normalize=value=>value.normalize('NFKC').toLocaleLowerCase().trim();
  const terms=normalize(query).split(/\s+/).filter(Boolean);
  const categories=Object.keys(catalog.labels);
  return catalog.records.filter(record=>{
    if(category!=='all'&&record.category!==category)return false;
    if(!terms.length)return true;
    const text=normalize([record.title,record.summary,record.keywords,record.searchText].join(' '));
    // Support joined names like 배드매너스 without merging body text across sentences.
    const compact=value=>value.replace(/[\s:·_-]+/g,'');
    const names=compact(normalize(record.keywords||record.title));
    return terms.every(term=>{
      const key=compact(term);
      return text.includes(term)||(key.length>0&&names.includes(key));
    });
  }).sort((a,b)=>(sort==='category'?categories.indexOf(a.category)-categories.indexOf(b.category):0)||a.title.localeCompare(b.title,'ko'));
}
