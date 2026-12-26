export function ArchiveHubTabs({current}){
  const pages=[['history','HISTORY','history.html'],['gallery','GALLERY','gallery.html'],['contents','CONTENTS','contents.html'],['archive','ARCHIVE SEARCH','archive.html']];
  return <nav className="archive-page-tabs" aria-label="ARCHIVE 화면 이동">{pages.map(([id,label,href])=><a key={id} href={href} aria-current={id===current?'page':undefined}>{label}</a>)}</nav>;
}
