// The timer and the four choices share the same ending rules.
export function decisionOptions({clinic,record,revoked,complete}) {
  return {
    honor: !clinic,
    soup: Boolean(clinic && !revoked),
    well: Boolean(clinic && record),
    rescue: Boolean(clinic && record && revoked && complete)
  };
}
