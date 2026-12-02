// Shared display-name formatter (also in app/src/app/00-main.js)
export const REG={Alola:'Alolan',Galar:'Galarian',Hisui:'Hisuian',Paldea:'Paldean'};
export const FORM_WORD={Bond:'Battle Bond'};
export function disp(n){
  let m=n.match(/^(.+?)-Mega(?:-([XYZ]))?$/);
  if(m){let b=m[1].replace(/-(M|F)$/,' ($1)').replace(/^([^-]+)-([A-Za-z]+)$/,'$1 ($2)');return 'Mega '+b+(m[2]?' '+m[2]:'')}
  if(/^Rotom-/.test(n))return n.split('-')[1]+' Rotom';
  if(n==='Kommo-o'||n==='Porygon-Z')return n; /* the hyphen is part of the species name, not a form */
  m=n.match(/^(.+?)-(Alola|Galar|Hisui)$/);if(m)return REG[m[2]]+' '+m[1];
  m=n.match(/^Tauros-Paldea-(\w+)$/);if(m)return 'Paldean Tauros ('+m[1]+')';
  /* Dec 2 (Reg M-D): a form id that is a short word for a longer in-game name (Greninja-Bond is Battle Bond Greninja) */
  m=n.match(/^([^-]+)-(.+)$/);if(m)return m[1]+' ('+(FORM_WORD[m[2]]||m[2].replace(/-/g,' '))+')';
  return n;
}
