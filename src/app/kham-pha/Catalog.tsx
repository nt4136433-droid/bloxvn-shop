"use client";
import { useEffect, useRef, useState } from "react";
import Scene from "./Scene";

export type Item = {
  id: string; name: string; category: string; price: number; stock: number;
  emoji?: string; shortDesc?: string; deliveryTime?: string; featured?: boolean;
};
const tabs = [
  ["all","Tất cả"], ["physical-fruit","Trái vật lý"], ["gamepass","Gamepass"],
  ["perm","Trái vĩnh viễn"], ["boosting","Cày thuê"]
] as const;
const key = "tigon:favorites:1";
const price = (v:number) => new Intl.NumberFormat("vi-VN").format(v)+" đ";
const clean = (s:string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim();
const group = (row:Item) => row.id.startsWith("perm-")?"perm":row.category;
const label = (row:Item) => tabs.find(([id])=>id===group(row))?.[1] || "Vật phẩm";
const displayName = (row:Item) => row.name.replace(/^(Trái |Gamepass )/i,"").replace(/( Vĩnh Viễn \(VV\)| \(Vật Lý\))$/i,"");
const check = (v:unknown):v is Item => {
  if (!v || typeof v !== "object") return false;
  const i=v as Item;
  return typeof i.id==="string" && /^[a-z0-9_-]+$/i.test(i.id) && typeof i.name==="string" &&
    typeof i.category==="string" && Number.isSafeInteger(i.price) && i.price>=0 && Number.isSafeInteger(i.stock) &&
    [i.emoji,i.shortDesc,i.deliveryTime].every(f=>f==null || typeof f==="string");
};
function art(item: Item) {
  if(item.id.startsWith("gp-")) return "/gamepasses/"+item.id+".png";
  if(!/^(fruit|perm)-/.test(item.id)) return "";
  const slug=item.id.split("-").slice(1).join("-");
  const alias:Record<string,string>={leopard:"tiger",falcon:"eagle",rumble:"lightning"};
  return "/fruits/"+(Object.prototype.hasOwnProperty.call(alias,slug)?alias[slug]:slug)+".png";
}
function Picture({item}:{item:Item}) {
  const [failed,fail]=useState(false);
  const src=art(item);
  return <div className="tg-art" aria-hidden="true">{src && !failed ?
    <img loading="lazy" width="110" height="110" alt="" src={src} onError={()=>fail(true)}/> :
    <span>{item.emoji || "✦"}</span>}</div>;
}
function Icon({name}:{name:"search"|"heart"|"arrow"|"close"|"refresh"}) {
  const d={
    search:"M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0",
    heart:"M12 21C8 17.4 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-6 9.4-10 13Z",
    arrow:"M4 12h16M14 6l6 6-6 6", close:"M5 5l14 14M5 19 19 5",
    refresh:"M21 10a9 9 0 1 0-1 7M21 4v6h-6"
  }[name];
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" fill="none"><path d={d}/></svg>;
}

export default function Catalog() {
  const [items,load]=useState<Item[]|null>(null);
  const [failure,error]=useState(false);
  const [revision,refresh]=useState(0);
  const [fav,save]=useState<string[]>([]);
  const [temporary,warn]=useState(false);
  const [onlyFav,setOnly]=useState(false);
  const [available,setAvailable]=useState(false);
  const [query,setQuery]=useState("");
  const [tab,select]=useState("all");
  const [order,sort]=useState("default");
  const [max,setMax]=useState(0);
  const [limit,more]=useState(12);
  const [item,open]=useState<Item|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    try {
      const saved:unknown=JSON.parse(localStorage.getItem(key)||"[]");
      if(Array.isArray(saved)) save([...new Set(saved.filter((x):x is string=>typeof x==="string"))]);
    } catch { warn(true); }
  },[]);
  useEffect(()=>{
    const ctl=new AbortController();
    let live=true;
    const timeout=setTimeout(()=>ctl.abort(),12000);
    fetch("/api/products",{cache:"no-store",signal:ctl.signal})
      .then(async r=>{
        if(!r.ok) throw Error();
        const data:unknown=await r.json();
        if(!Array.isArray(data)||!data.every(check)||new Set(data.map(i=>i.id)).size!==data.length) throw Error();
        if(live) load(data);
      })
      .catch(()=>{if(live) error(true);})
      .finally(()=>clearTimeout(timeout));
    return ()=>{live=false;clearTimeout(timeout);ctl.abort();};
  },[revision]);
  function toggle(id:string) {
    const next=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];
    save(next);
    try{localStorage.setItem(key,JSON.stringify(next));warn(false);}catch{warn(true);}
  }
  function reset() {
    setQuery("");select("all");setAvailable(false);setOnly(false);sort("default");setMax(0);more(12);
  }
  function retry() {error(false);load(null);refresh(n=>n+1);more(12);}
  const words=clean(query).split(" ");
  const rows=(items||[]).filter(i=>
    (!onlyFav||fav.includes(i.id)) && (!available||i.stock>0) &&
    (!max||i.price<=max) && (tab==="all"||group(i)===tab) &&
    words.every(w=>clean(i.name+" "+label(i)+" "+i.id).includes(w))
  ).sort((a,b)=>{
    if(order==="low")return a.price-b.price;
    if(order==="high")return b.price-a.price;
    if(order==="az")return a.name.localeCompare(b.name,"vi");
    return Number(b.stock>0)-Number(a.stock>0) || Number(!!b.featured)-Number(!!a.featured)
      || Number(a.category==="boosting")-Number(b.category==="boosting");
  });
  const count=(items||[]).filter(i=>fav.includes(i.id)).length;
  const stocked=(items||[]).filter(i=>i.stock>0).length;
  const filtered=!!(query||onlyFav||available||tab!=="all"||max||order!=="default");
  return <div className="tg-shop">
    <section className="tg-banner">
      <Scene/>
      <div className="tg-heading">
        <div className="tg-overline">✦ &nbsp; TIGON SHOP &nbsp; / &nbsp; BLOX FRUITS</div>
        <h1>Kho báu <em>hải tặc</em></h1>
        <p>Tìm trái, Gamepass và dịch vụ cày thuê theo ngân sách của bạn.</p>
        <a href="#tg-catalog">Khám phá ngay <Icon name="arrow"/></a>
      </div>
    </section>
    <section id="tg-catalog" aria-label="Danh mục sản phẩm">
      <div className="tg-bar">
        <label className="tg-input"><Icon name="search"/><input type="search" placeholder="Tìm tên vật phẩm, dịch vụ…" aria-label="Tìm tên vật phẩm, dịch vụ" value={query} onChange={e=>{setQuery(e.target.value);more(12)}}/></label>
        <select aria-label="Ngân sách" value={max} onChange={e=>{setMax(Number(e.target.value));more(12)}}>
          <option value={0}>Mọi mức giá</option>{[50000,100000,200000,500000].map(n=><option key={n} value={n}>Đến {price(n)}</option>)}
        </select>
        <select aria-label="Sắp xếp" value={order} onChange={e=>{sort(e.target.value);more(12)}}>
          <option value="default">Nổi bật</option><option value="low">Giá tăng dần</option><option value="high">Giá giảm dần</option><option value="az">Tên A–Z</option>
        </select>
        <button className="tg-saved" aria-pressed={onlyFav} onClick={()=>{setOnly(!onlyFav);more(12)}}><Icon name="heart"/>Đã lưu ({count})</button>
      </div>
      <div className="tg-cats">{tabs.map(([id,title])=><button key={id} aria-pressed={tab===id} onClick={()=>{select(id);more(12)}}>{title}</button>)}</div>
      {temporary&&<p role="status">Trình duyệt đang chặn lưu trữ. Danh sách yêu thích chỉ được giữ khi trang này còn mở.</p>}
      {failure?<div className="tg-empty" role="alert">Chưa tải được danh mục. Hãy kiểm tra kết nối.<button onClick={retry}>Thử lại</button></div>:
        !items?<p className="tg-empty" role="status">Đang tải danh mục…</p>:
        <>
          <div className="tg-info">
            <span role="status">{rows.length} kết quả · {rows.filter(i=>i.stock>0).length} còn hàng</span>
            {filtered&&<button onClick={reset}>Xóa bộ lọc</button>}
            <label><input type="checkbox" checked={available} onChange={e=>{setAvailable(e.target.checked);more(12)}}/> Chỉ còn hàng</label>
            <button aria-label="Cập nhật kho" title="Cập nhật kho" onClick={retry}><Icon name="refresh"/></button>
          </div>
          {stocked===0&&items.length>0&&<p className="tg-note">Kho hiện chưa có mặt hàng nào sẵn bán. Bạn vẫn có thể xem giá và lưu mục yêu thích trên thiết bị này.</p>}
          {rows.length===0?<div className="tg-empty">
            {!items.length?"Danh mục đang trống.":onlyFav&&!count?"Chạm vào trái tim để lưu món bạn thích.":"Không tìm thấy mục phù hợp."}
            <button onClick={items.length?reset:retry}>{items.length?"Xem tất cả":"Tải lại"}</button>
          </div>:<div className="tg-grid">{rows.slice(0,limit).map(i=>
            <article key={i.id} data-kind={group(i)}>
              <button className="tg-fav" aria-label={"Yêu thích "+i.name} aria-pressed={fav.includes(i.id)} onClick={()=>toggle(i.id)}><Icon name="heart"/></button>
              <button className="tg-detail" aria-haspopup="dialog" onClick={()=>{open(i);dialog.current?.showModal()}}>
                <Picture item={i}/><span className="tg-meta">{label(i)}</span>
                <strong>{displayName(i)}</strong>
                <span className="tg-price">{price(i.price)}</span>
                <span className="tg-bottom" data-ready={i.stock>0}>{i.stock>0?"Còn hàng":"Hết hàng"} <Icon name="arrow"/></span>
              </button>
            </article>
          )}</div>}
          {limit<rows.length&&<button className="tg-more" onClick={()=>more(limit+12)}>Xem thêm {Math.min(12,rows.length-limit)} mục</button>}
        </>}
    </section>
    <dialog ref={dialog} aria-labelledby="tg-title" onClose={()=>open(null)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      {item&&<div className="tg-modal" data-kind={group(item)}>
        <button aria-label="Đóng" onClick={()=>dialog.current?.close()}><Icon name="close"/></button>
        <Picture item={item} key={item.id}/><span className="tg-meta">{label(item)}</span>
        <h2 id="tg-title">{item.name}</h2>
        {item.shortDesc&&<p>{item.shortDesc}</p>}
        <div className="tg-price">{price(item.price)}</div>
        <p>{item.stock>0?"Còn hàng":"Hết hàng"}{item.stock>0&&item.deliveryTime?" · Giao dự kiến "+item.deliveryTime:""}</p>
        <div className="tg-actions"><button aria-pressed={fav.includes(item.id)} onClick={()=>toggle(item.id)}><Icon name="heart"/>{fav.includes(item.id)?"Đã lưu":"Lưu"}</button>
        <a href={"/san-pham/"+encodeURIComponent(item.id)}>Xem chi tiết <Icon name="arrow"/></a></div>
      </div>}
    </dialog>
  </div>;
}
