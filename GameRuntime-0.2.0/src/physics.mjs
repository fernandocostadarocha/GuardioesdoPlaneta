/** @param {number} x @param {number} z @param {number} alt
 * @param {{x:number,z:number,r:number,top:number}[]} solids */
export function blocked(x,z,alt,solids){
  return solids.some(o=>alt<o.top+1 && (x-o.x)**2+(z-o.z)**2<(o.r+.85)**2);
}
