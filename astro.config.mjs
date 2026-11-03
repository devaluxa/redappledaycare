import { defineConfig } from 'astro/config';
export default defineConfig({site:process.env.SITE_URL || 'https://redappledaycareedmonton.ca', output:'static', trailingSlash:'always', build:{format:'directory'},devToolbar:{enabled:false}});
