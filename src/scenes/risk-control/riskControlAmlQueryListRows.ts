import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  amlManualQueryPublishedRowsRevision,
  mergeAmlManualQueryPublishedRows,
} from './aml-manual-query/riskControlAmlManualQueryPublishedStore';
import {
  mergeAmlQueryRecordPatch,
  riskControlAmlQueryRecordPatchesRef,
} from './riskControlAmlQueryRecordStore';
import { buildRiskControlRecordRows } from './riskControlRecordData';

export function buildRiskControlAmlQueryListRows(
  rowCount: number,
): PaymentEngineRecordRow[] {
  void amlManualQueryPublishedRowsRevision.value;
  void riskControlAmlQueryRecordPatchesRef.value;
  const seedRows = buildRiskControlRecordRows('AML', rowCount);
  return mergeAmlManualQueryPublishedRows(seedRows).map(mergeAmlQueryRecordPatch);
}

export function resolveRiskControlAmlQueryListRowById(
  recordId: string,
  rowCount: number,
): PaymentEngineRecordRow | undefined {
  const id = recordId.trim();
  if (!id) return undefined;
  return buildRiskControlAmlQueryListRows(rowCount).find((row) => row.id === id);
}