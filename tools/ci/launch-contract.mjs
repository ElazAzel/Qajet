// The original runtime and 14 release checks remain mandatory. Reports live outside git.
export const launchKeys = [
  ...Array.from({ length: 27 }, (_, i) => `T${String(i + 1).padStart(2, '0')}`),
  'T28A',
  'supplierTerms',
  'customerIntent',
  'legal',
  'accounting',
  'pricingValidation',
  'physicalAssembly',
  'independentAudit',
  'warehousePartner',
  'recipientPrivacy',
  'machineAccess',
  'concurrentReservations',
  'concurrentApproval',
  'concurrentBudget',
  'mobileAccessibility',
  'outageRecovery',
  'financialReconciliation',
];
export const minimums = {
  cycles: 30,
  brandedKits: 10,
  distributions: 100,
  repeats: 5,
  refunds: 5,
  surcharges: 5,
  exact: 1,
  partialDeliveries: 5,
  restores: 1,
  partners: 12,
  offers: 150,
  buyersReady: 3,
};
export function launchProblems(run, sha) {
  const problems = [];
  if (!/^[0-9a-f]{40}$/.test(sha ?? '') || run?.sourceSha !== sha)
    return ['Нужен отчёт запуска для текущего коммита'];
  if (run.data !== 'synthetic') problems.push('Для T28A допустимы только синтетические заказы');
  for (const key of launchKeys) {
    const item = run.evidence?.[key];
    if (
      item?.status !== 'PASS' ||
      item.sourceSha !== sha ||
      typeof item.report !== 'string' ||
      !item.report.trim()
    )
      problems.push(`Нет подтверждения ${key}`);
  }
  for (const [key, min] of Object.entries(minimums)) {
    const n = run.counts?.[key];
    if (!Number.isSafeInteger(n) || n < min) problems.push(`${key} — требуется минимум ${min}`);
  }
  for (const [key, max] of Object.entries({
    lostMinutes: 60,
    recoveryMinutes: 240,
    criticalIncidents: 0,
  })) {
    const n = run[key];
    if (!Number.isFinite(n) || n < 0 || n > max) problems.push(`${key} — допустимо от 0 до ${max}`);
  }
  return problems;
}
