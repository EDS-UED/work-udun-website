<script setup lang="ts">
import { computed, ref } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import batchStyles from '@/scenes/tasks/signing/batch/batchSigning.shared.module.css';
import emptyListStyles from './RiskControlAmlRecordDetailDataListEmpty.module.css';
import type { AmlRiskTraceTableRow } from './riskControlAmlRiskTraceTableRows';
import styles from './RiskControlAmlRecordDetailRiskTraceDataList.module.css';
import type { TasksDataListSortOrder } from '@/scenes/tasks/tasksDataListSort';

const props = defineProps<{
  rows: readonly AmlRiskTraceTableRow[];
}>();

const { ui } = useAppI18n();
const contributionSortOrder = ref<TasksDataListSortOrder | ''>('');

function parseContributionSortValue(contribution: string): number {
  const trimmed = contribution.replace(/%/g, '').replace(/,/g, '').trim();
  if (!trimmed || trimmed === '--') return Number.NEGATIVE_INFINITY;
  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;
}

const sortedRows = computed(() => {
  const rows = [...props.rows];
  if (!contributionSortOrder.value) return rows;
  const direction = contributionSortOrder.value === 'asc' ? 1 : -1;
  return rows.sort(
    (left, right) =>
      (parseContributionSortValue(left.contribution) -
        parseContributionSortValue(right.contribution)) *
      direction,
  );
});

const columns = computed((): DataGridColumn[] => [
  { key: 'index', label: '#', type: 'index', width: DATA_GRID_COLUMN_WIDTH.index, fixed: 'left' },
  { key: 'entityLabel', label: ui('Entity'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'entityTagLabel', label: ui('Label'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'exposureTypeLabel', label: ui('Exposure type'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'amountUsd', label: ui('Funds (USD)'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount, align: 'right' },
  { key: 'contribution', label: ui('Contribution ratio'), width: DATA_GRID_COLUMN_WIDTH.custom, align: 'right', sortable: true },
]);

const gridRows = computed((): DataGridItem[] =>
  sortedRows.value.map((row) => ({
    id: row.id,
    entityLabel: row.entityLabel,
    entityTagLabel: row.entityTagLabel,
    exposureTypeLabel: row.exposureTypeLabel,
    amountUsd: row.amountUsd,
    contribution: row.contribution,
  })),
);
</script>

<template>
  <div
    :class="[
      batchStyles.batchDetailDataList,
      batchStyles.batchDetailDataListFill,
      emptyListStyles.listWrap,
      styles.host,
      gridRows.length === 0 && emptyListStyles.listWrapEmpty,
    ]"
  >
    <AppSceneDataGrid :columns="columns" :rows="gridRows" />
  </div>
</template>
