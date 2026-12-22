// The only products the site sells. Prices in whole US dollars, as shown on the site.
// Keep in step with the P array in index.html (a test checks that they match).
// versions: the code the page sends (P[i].vars[v].key) -> its English name.
export const CATALOG={
 Keychain:{price:96,versions:{'':''}},
 Pendant:{price:133,versions:{'':''}},
 Watch:{price:345,versions:{watch:'Calculator',watch2:'Analog',watch3:'Transparent'}},
 Painting:{price:477,versions:{'':''}}
};
export const LIMITS={qtyPerLine:10,lines:8,units:20,text:500,name:120,format:200};
