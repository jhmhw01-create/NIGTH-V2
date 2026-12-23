// Page 1 is the front cover. Every chapter has eight plates and two outtakes.
export const codeNightChapters=['HONOR','OPERATION','OFF DUTY','VICTORY'].map((title,i)=>({
  title,page:2+i*8,rows:[[2*i,2*i+1]]
}));
