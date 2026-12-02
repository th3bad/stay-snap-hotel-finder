// Hotel-approved occupancy rules; actual rates and exchange rates are supplied by the owner.
export const boardPlans = ['DP', 'ALL_INCLUSIVE_SOFT'] as const;
export const thirdBedReduction = 0.30;
export function roomNightPrice(demiDouble: number | null, adults: 1|2|3, singleSupplement: number | null = null) {
 if(demiDouble===null||!Number.isFinite(demiDouble)||demiDouble<0)return null;
 if(adults===1)return singleSupplement!==null&&Number.isFinite(singleSupplement)&&singleSupplement>=0?demiDouble+singleSupplement:null;
 if(adults===2)return 2*demiDouble;
 return 2*demiDouble + demiDouble*(1-thirdBedReduction);
}
