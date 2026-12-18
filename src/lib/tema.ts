export type TemaTercihi = "sistem" | "acik" | "koyu";

export const TEMA_ANAHTARI = "tema";

export const TEMA_RENGI = { acik: "#ffffff", koyu: "#0a0a0a" } as const;

/**
 * Sayfa boyanmadan önce <head> içinde çalışır: kayıtlı tercihi (yoksa
 * sistemi) <html data-tema> özniteliğine ve tarayıcı çubuğu rengine uygular.
 * "Sistem" seçiliyken cihaz teması değişince de günceller.
 */
export const TEMA_BETIGI = `(function(){
var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");
function uygula(){var t="sistem";try{t=localStorage.getItem("${TEMA_ANAHTARI}")||"sistem"}catch(e){}
var k=t==="koyu"||(t!=="acik"&&m.matches);d.setAttribute("data-tema",k?"koyu":"acik");
var r=k?"${TEMA_RENGI.koyu}":"${TEMA_RENGI.acik}";document.querySelectorAll('meta[name="theme-color"]').forEach(function(e){e.setAttribute("content",r)})}
window.__temaUygula=uygula;uygula();m.addEventListener("change",uygula);
document.addEventListener("DOMContentLoaded",uygula);
})()`;
