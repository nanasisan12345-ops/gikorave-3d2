// Geocentric ecliptic elongation. Low-order lunar longitude terms, in
// degrees since J2000. Use the shared instant, not the selected scene time.
export function moonAt(ms,last=Math.PI) {
  if(!Number.isFinite(ms))return last
  const d=ms/86400000-10957.5
  const rad=Math.PI/180, sin=a=>Math.sin(rad*a)
  const D=297.8502+12.19074912*d,M=357.5291+.98560028*d
  const L=134.9634+13.06499295*d,F=93.2721+13.22935024*d
  const phase=D+6.289*sin(L)+1.274*sin(2*D-L)+.658*sin(2*D)+.214*sin(2*L)
    -2.101*sin(M)-.114*sin(2*F)+.059*sin(2*D-2*L)+.057*sin(2*D-M-L)
    +.053*sin(2*D+L)+.046*sin(2*D-M)+.041*sin(M-L)-.035*sin(D)-.02*sin(2*M)
  return Number.isFinite(phase)?((phase%360+360)%360)*rad:last
}
export const patterns=['大輪','ハート','星','ギコ','猫','魚','音符','GIKO']
export const burst={x:64,y:13,z:11}
export function festival(now){
  if(!Number.isFinite(now))return null
  const n=Math.floor((now+40000)/600000)
  const h=new Date(n*600000+32400000).getUTCHours()
  const t=(now-n*600000)/1000
  if(h<19 || t>13)return null
  const shape=(n+Math.floor(n/144)*3)%patterns.length
  return {n,t,shape,pattern:patterns[shape]}
}
