import {
  MODE_STORAGE_KEY,
  modes,
  SYSTEM_DARK_QUERY,
  themeFamily,
  VISIT_STORAGE_KEY,
} from './config';

const json = JSON.stringify;

// Runs in <head> before first paint, so it must be plain ES5 with no imports.
export const themeScript = `(function(){var d=document.documentElement,m=null;try{m=localStorage.getItem(${json(MODE_STORAGE_KEY)})}catch(e){}if(${json(modes)}.indexOf(m)<0){m=matchMedia(${json(SYSTEM_DARK_QUERY)}).matches?'dark':'light'}d.setAttribute('data-theme',${json(themeFamily)});d.setAttribute('data-mode',m);d.style.colorScheme=m;try{if(!sessionStorage.getItem(${json(VISIT_STORAGE_KEY)})){d.setAttribute('data-first-visit','');sessionStorage.setItem(${json(VISIT_STORAGE_KEY)},'1')}}catch(e){}})()`;
