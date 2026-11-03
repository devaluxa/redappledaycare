import type {APIRoute} from 'astro';
export const GET: APIRoute=()=>new Response(import.meta.env.PUBLIC_DEPLOY_TARGET==='production'?`User-agent: *\nAllow: /\nSitemap: ${import.meta.env.SITE_URL||'https://redappledaycareedmonton.ca'}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain'}});
