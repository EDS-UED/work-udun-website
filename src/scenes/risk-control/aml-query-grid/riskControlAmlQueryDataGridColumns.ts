import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveRiskControlAmlQueryRecordDetail } from '@/scenes/risk-control/riskControlAmlQueryRecordDetailData';
import { resolveAmlQueryNetworkCryptoName } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import { formatAmlProviderRiskRatingValue } from '@/scenes/risk-control/resolveAmlProviderRiskRatingDisplay';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';

export const RISK_CONTROL_AML_QUERY_GRID_MENU_ITEM = 'AML' as const;

export function buildRiskControlAmlQueryDataGridColumns(
  translate: (key: string) => string,
): DataGridColumn[] {
  return [
    {
      key: 'index',
      label: '#',
      type: 'index',
      width: DATA_GRID_COLUMN_WIDTH.index,
      fixed: 'left',
    },
    {
      key: 'queryObject',
      label: translate('Query Object'),
      width: 306,
    },
    {
      key: 'network',
      label: translate('Query Network'),
      type: 'network',
      width: DATA_GRID_COLUMN_WIDTH.network,
    },
    {
      key: 'requester',
      label: translate('Requester'),
      width: DATA_GRID_COLUMN_WIDTH.custom,
    },
    {
      key: 'entity',
      label: translate('Entity'),
      width: DATA_GRID_COLUMN_WIDTH.custom,
    },
    {
      key: 'queryTime',
      label: translate('Query Time'),
      type: 'time',
      width: DATA_GRID_COLUMN_WIDTH.time,
      sortable: true,
    },
    {
      key: 'riskRating',
      label: translate('Risk Rating'),
      type: 'status',
      width: DATA_GRID_COLUMN_WIDTH.status,
    },
    {
      key: 'riskScore',
      label: translate('Score'),
      width: DATA_GRID_COLUMN_WIDTH.custom,
      align: 'right',
    },
  ];
}

export function toRiskControlAmlQueryGridItem(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): DataGridItem {
  const detail = resolveRiskControlAmlQueryRecordDetail(row, translate);
  const networkLabel = row.amlNetworkLabel?.trim() || row.amlCurrencyNetworkLabel?.trim() || '';
  const queryObject = row.amlTargetValue ?? row.walletToAddress ?? row.id;
  const isFailed = Boolean(row.amlQueryFailed);

  return {
    id: row.id,
    queryObject,
    network: networkLabel
      ? {
          name: resolveAmlQueryNetworkCryptoName(networkLabel),
          label: networkLabel,
        }
      : '',
    requester: row.amlRequesterName?.trim() || row.id,
    entity: detail.belongingEntity,
    queryTime: row.amlQueryTimeDisplay ?? row.createdAt,
    riskRating: isFailed ? translate('NA') : translate(row.amlRiskLabelKey ?? 'Safe'),
    riskScore: formatAmlProviderRiskRatingValue({
      serviceProvider: row.amlServiceProvider?.trim() || 'Elliptic',
      rawScore: row.amlRiskScore ?? '0.0',
      riskLabelKey: row.amlRiskLabelKey ?? 'Safe',
      isQueryFailed: isFailed,
      translate,
    }),
    _source: row,
  };
}

export function riskControlAmlQueryGridSourceRow(item: DataGridItem): PaymentEngineRecordRow {
  return item._source as PaymentEngineRecordRow;
}