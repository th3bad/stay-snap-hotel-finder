export function convertTndEstimate(totalTnd:number,tndPerUnit:number|null):number|null{
 if(!Number.isFinite(totalTnd)||totalTnd<0||tndPerUnit===null||!Number.isFinite(tndPerUnit)||tndPerUnit<=0)return null;
 return Math.round((totalTnd/tndPerUnit)*100)/100;
}
