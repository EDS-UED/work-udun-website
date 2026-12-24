<script setup lang="ts">
import { computed } from 'vue';
import { EgDataGrid, type DataGridColumn, type DataGridItem, type DataGridRowAction } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import styles from './appSceneDataGrid.module.css';

const props = withDefaults(
  defineProps<{
    columns: DataGridColumn[];
    rows: DataGridItem[];
    loading?: boolean;
    initing?: boolean;
    showActionColumn?: boolean;
    moreActions?: DataGridRowAction[];
    selectMode?: boolean;
    fill?: boolean;
  }>(),
  {
    loading: false,
    initing: false,
    showActionColumn: false,
    moreActions: () => [],
    selectMode: false,
    fill: true,
  },
);

const emit = defineEmits<{
  'row-click': [row: DataGridItem, index: number];
  'action-more': [key: string, row: DataGridItem, index: number];
  'update:selected-keys': [keys: string[]];
}>();

const { ui } = useAppI18n();
const gridColumns = computed((): DataGridColumn[] => {
  if (!props.showActionColumn) return props.columns;
  if (props.columns.some((column) => column.type === 'action')) return props.columns;
  return [
    ...props.columns,
    {
      key: 'action',
      label: ui('Action'),
      type: 'action',
      align: 'right',
      fixed: 'right',
    },
  ];
});
</script>

<template>
  <div :class="[styles.host, fill && styles.fill]">
    <EgDataGrid
      :columns="gridColumns"
      :rows="rows"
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
      @row-click="(row, index) => emit('row-click', row, index)"
      @action-more="(key, row, index) => emit('action-more', key, row, index)"
      @update:selected-keys="emit('update:selected-keys', $event)"
    />
  </div>
</template>
