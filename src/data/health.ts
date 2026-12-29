import {
  SdkAvailabilityStatus,
  aggregateGroupByPeriod,
  aggregateRecord,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  requestPermission,
} from 'react-native-health-connect';

import { startOfDay } from '@/lib/dates';

export type HealthStatus = 'ready' | 'needs-permission' | 'needs-update' | 'unavailable';

const STEPS_PERMISSION = { accessType: 'read', recordType: 'Steps' } as const;

const hasSteps = (granted: { accessType: string; recordType: string }[]) =>
  granted.some((p) => p.accessType === 'read' && p.recordType === 'Steps');

export async function getHealthStatus(): Promise<HealthStatus> {
  const sdk = await getSdkStatus();
  if (sdk === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return 'needs-update';
  if (sdk !== SdkAvailabilityStatus.SDK_AVAILABLE || !(await initialize())) return 'unavailable';
  return hasSteps(await getGrantedPermissions()) ? 'ready' : 'needs-permission';
}

export async function requestStepsPermission(): Promise<boolean> {
  return hasSteps(await requestPermission([STEPS_PERMISSION]));
}

/** Totais por dia, já sem duplicar passos vindos de fontes diferentes. */
export async function readDailySteps(days: number) {
  const buckets = await aggregateGroupByPeriod({
    recordType: 'Steps',
    timeRangeFilter: {
      operator: 'between',
      startTime: startOfDay(days - 1).toISOString(),
      endTime: new Date().toISOString(),
    },
    timeRangeSlicer: { period: 'DAYS', length: 1 },
  });

  // startTime vem como data/hora local, então os 10 primeiros caracteres são o dia.
  return buckets
    .map((bucket) => ({ day: bucket.startTime.slice(0, 10), steps: bucket.result.COUNT_TOTAL }))
    .filter((entry) => entry.steps > 0);
}

/** Passos num intervalo; 0 se o Health Connect não puder responder. */
export async function readStepsBetween(startTime: string, endTime: string): Promise<number> {
  try {
    if ((await getHealthStatus()) !== 'ready') return 0;
    const result = await aggregateRecord({
      recordType: 'Steps',
      timeRangeFilter: { operator: 'between', startTime, endTime },
    });
    return result.COUNT_TOTAL;
  } catch (cause) {
    console.warn(cause);
    return 0;
  }
}
