<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  EgButton,
  EgDataGrid,
  type DataGridItem,
  type DataListBatchActionResult,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  buildPaymentEngineDataGridColumns,
  buildPaymentEngineDataGridMoreActions,
  paymentEngineDataGridSourceRow,
  paymentEngineRecordHasActionColumn,
  toPaymentEngineDataGridItem,
} from '@/scenes/shared/data-grid/paymentEngineRecordDataGrid';
import type {
  PaymentEngineRecordColumnConfig,
  PaymentEngineRecordRow,
} from './paymentEngineRecordConfigs';
import styles from './PaymentEngineDataListPage.module.css';

const props = withDefaults(
  defineProps<{
    menuItem: string;
    columns: PaymentEngineRecordColumnConfig[];
    rows: PaymentEngineRecordRow[];
    loading: boolean;
    initing: boolean;
    selectMode?: boolean;
    batchActions?: Array<{ key: string; label: string }>;
    onBatchAction?: (
      key: string,
      rows: Array<Record<string, unknown> & { _index: number }>,
    ) => Promise<DataListBatchActionResult | void>;
  }>(),
  {
    selectMode: false,
    batchActions: () => [],
  },
);

const emit = defineEmits<{
  'row-click': [row: PaymentEngineRecordRow];
  'callback-push-order': [row: PaymentEngineRecordRow];
  'callback-ignore': [row: PaymentEngineRecordRow];
}>();

const { ui } = useAppI18n();
const selectedKeys = ref<string[]>([]);

const gridColumns = computed(() => {
  const columns = buildPaymentEngineDataGridColumns(props.columns, ui);
  if (!paymentEngineRecordHasActionColumn(props.columns)) return columns;
  return [
    ...columns,
    {
      key: 'action',
      label: ui('Action'),
      type: 'action' as const,
      align: 'right' as const,
      fixed: 'right' as const,
    },
  ];
});
const gridRows = computed(() =>
  props.rows.map((row) => toPaymentEngineDataGridItem(row, props.columns, props.menuItem, ui)),
);
const showActionColumn = computed(() => paymentEngineRecordHasActionColumn(props.columns));
const moreActions = computed(() =>
  buildPaymentEngineDataGridMoreActions(props.menuItem, props.columns, ui),
);

watch(
  () => [props.selectMode, props.menuItem] as const,
  () => {
    selectedKeys.value = [];
  },
);

function onGridRowClick(item: DataGridItem) {
  emit('row-click', paymentEngineDataGridSourceRow(item));
}

function onActionMore(key: string, item: DataGridItem) {
  const row = paymentEngineDataGridSourceRow(item);
  if (key === 'push-order') {
    emit('callback-push-order', row);
    return;
  }
  if (key === 'ignore') {
    emit('callback-ignore', row);
    return;
  }
  emit('row-click', row);
}

async function onBatchActionClick(key: string) {
  if (!props.onBatchAction) return;
  const selected = props.rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => selectedKeys.value.includes(row.id))
    .map(({ row, index }) => ({ ...row, _index: index }));
  await props.onBatchAction(key, selected);
}
</script>

<template>
  <div :class="styles.listHost">
    <div
      v-if="selectMode && selectedKeys.length > 0 && batchActions.length > 0"
      :class="styles.gridBatchBar"
    >
      <span :class="styles.gridBatchCount">
        {{ selectedKeys.length }} {{ ui('Selected') }}
      </span>
      <EgButton
        v-for="action in batchActions"
        :key="action.key"
        variant="text"
        tone="brand"
        size="md"
        @click="onBatchActionClick(action.key)"
      >
        {{ action.label }}
      </EgButton>
    </div>
    <EgDataGrid
      :columns="gridColumns"
      :rows="gridRows"
      :empty-text="ui('No data')"
      :loading="loading"
      :initing="initing"
      :initing-text="ui('Loading')"
      :show-action-column="showActionColumn"
      :freeze-index-column="true"
      :freeze-action-column="showActionColumn"
      :more-actions="moreActions"
      :refresh-label="ui('Refresh')"
      :more-label="ui('More')"
      :sort-asc-label="ui('Ascending')"
      :sort-desc-label="ui('Descending')"
      :select-mode="selectMode"
      @row-click="onGridRowClick"
      @action-more="onActionMore"
      @update:selected-keys="selectedKeys = $event"
    />
  </div>
</template>
