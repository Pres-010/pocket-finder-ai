export function scoreOpportunity(s){
  const weights={demand:.25,pain:.20,willingnessToPay:.20,competitionOpportunity:.15,trend:.10,feasibility:.10};
  return Math.round(Object.entries(weights).reduce((sum,[k,w])=>sum+(Number(s[k]??0)*w),0));
}
export const weights={demand:25,pain:20,willingnessToPay:20,competitionOpportunity:15,trend:10,feasibility:10};
