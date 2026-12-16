import { resolve } from './core.mjs';
const headers = {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, OPTIONS','Cache-Control':'no-store'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
export default {async fetch(request){
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  const u=new URL(request.url);
  if(u.pathname==='/health')return json({ok:true,version:'1.0'});
  if(u.pathname!=='/resolve')return json({error:'Not found'},404);
  const query={};
  for(const key of ['title','year','type','tmdbId','kinopoiskId','season','episode']){
    const v=u.searchParams.get(key);
    if(v!==null){if(v.length>200)return json({error:'Invalid query'},400);query[key]=v;}
  }
  if(!query.title&&!query.tmdbId&&!query.kinopoiskId)return json({error:'Missing title or ID'},400);
  try{return json({query,streams:await resolve(query)});}
  catch{return json({error:'Provider unavailable'},502);}
}};
