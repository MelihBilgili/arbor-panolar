// HATA-DEFTERI: Teklif Hazırlama'daki saf işlevler, eskiden hata veren örneklerle (repo kökünde: node kod/denetim/form_test.js)
const fs=require("fs"), t=fs.readFileSync("app/soum/index.html","utf8"); const H=[];
const al=ad=>{ const m=t.match(new RegExp("^\\s*function "+ad+"\\(.*$","m")); if(!m) throw Error(ad+" bulunamadı"); return m[0]; };
try{
  const HDR=eval(t.match(/const HDR=(\/.*?\/);/)[1]);
  if(!HDR.test("1290mm x 2760.011mm")) H.push("pencad-raporu: ondalıklı ölçü okunmuyor (Ronceray poz 14)");
  if(!/\/\^toplam\/i/.test(t)) H.push("pencad-raporu: TOPLAM satırı büyük harfle tanınmıyor (Denfert)");
  const oneri=(S,Y)=>JSON.parse(new Function("S","Y","const syEkL=()=>[],syOpsDolu=()=>[];"+al("claudeSayimOneri")+";return claudeSayimOneri(Y);")(S,Y));
  let r=oneri({sayim:[{poz:"F1",kat:"R+1",bina:"A",db:""}]},[{poz:"F1",kat:"R+1",bina:"A",db:"35",adet:2}]);
  if(r[0].db!=="35") H.push("sayim-db-silindi: tabloda dB boşken önerideki dB siliniyor (Villejuif MLE)");
  r=oneri({sayim:[{poz:"F1",kat:"R+1",bina:"A",db:"32"}]},[{poz:"F1",kat:"R+1",bina:"A",db:"30",adet:2}]);
  if(r[0].db!=="32") H.push("sayim: çalışanın yazdığı dB öneriyle eziliyor");
}catch(e){ H.push("test çalışmadı: "+e.message); }
if(H.length){ console.log(H.join("\n")); process.exit(1); }
