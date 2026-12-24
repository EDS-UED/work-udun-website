<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, unref } from 'vue';
import {
  EgDataGrid,
  EgLayout,
  type EgFilterCondition,
  type EgFilterField,
  type EgFilterLogicMode,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import LayoutChromePageStack from '@/scenes/project/LayoutChromePageStack.vue';
import {
  applyEgFilterConditions,
  hasActiveEgFilterConditions,
  isActiveEgFilterCondition,
} from '@/scenes/shared/applyEgFilterConditions';
import { resolveDataListFilterSourceRowCount } from '@/scenes/shared/buildListDerivedFilterOptions';
import WaasToolbarFilter from '@/scenes/waas-project/filter/WaasToolbarFilter.vue';
import { buildQueryRecordsRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildQueryRecordsRecordFilterRowSnapshot';
import {
  QUERY_RECORDS_FILTER_OPERATORS,
  buildQueryRecordsRecordFilterFields,
} from '@/scenes/risk-control/filter/queryRecordsRecordFilterFields';
import { buildRiskControlAmlQueryListRows } from '@/scenes/risk-control/riskControlAmlQueryListRows';
import { shouldOpenRiskControlDetailOnRowClick } from '@/scenes/risk-control/riskControlMenuData';
import { riskControlAmlManualQueryPageStackKey } from '@/scenes/risk-control/aml-manual-query/riskControlAmlManualQueryPageStackContext';
import PaymentEngineRecordListPaginer from '@/scenes/payment-engine/PaymentEngineRecordListPaginer.vue';
import PaymentEngineRecordListToolbar from '@/scenes/payment-engine/PaymentEngineRecordListToolbar.vue';
import { resolvePaymentEngineRecordRowCount } from '@/scenes/payment-engine/paymentEngineOrderRecordData';
import { registerPaymentEngineDetailFlow } from '@/scenes/payment-engine/paymentEngineDetailFlowContext';
import { usePaymentEngineDetailFlow } from '@/scenes/payment-engine/usePaymentEngineDetailFlow';
import { usePaymentEngineDataListPage } from '@/scenes/payment-engine/usePaymentEngineDataListPage';
import {
  buildRiskControlAmlQueryDataGridColumns,
  RISK_CONTROL_AML_QUERY_GRID_MENU_ITEM,
  riskControlAmlQueryGridSourceRow,
  toRiskControlAmlQueryGridItem,
} from './riskControlAmlQueryDataGridColumns';
import styles from './riskControlAmlQueryDataGridPage.module.css';

const props = defineProps<{
  toolbarActionHandler?: (key: string) => boolean;
}>();

const { ui } = useAppI18n();

const amlManualQueryPageStack = inject(riskControlAmlManualQueryPageStackKey, null);

const menuItem = RISK_CONTROL_AML_QUERY_GRID_MENU_ITEM;
const columns = computed(() => buildRiskControlAmlQueryDataGridColumns(ui));

const filterConditions = ref<EgFilterCondition[]>([]);
const filterLogicMode = ref<EgFilterLogicMode>('all');

const sourceRowCount = computed(() =>
  resolveDataListFilterSourceRowCount(
    false,
    resolvePaymentEngineRecordRowCount(menuItem),
  ),
);

const filterFields = computed((): EgFilterField[] =>
  buildQueryRecordsRecordFilterFields((key) => ui(key), sourceRowCount.value),
);

const filterOperators = QUERY_RECORDS_FILTER_OPERATORS;

const allRows = computed(() =>
  buildRiskControlAmlQueryListRows(resolvePaymentEngineRecordRowCount(menuItem)),
);

const filteredRows = computed(() => {
  if (!hasActiveEgFilterConditions(filterConditions.value)) {
    return allRows.value;
  }
  return allRows.value.filter((row, rowIndex) => {
    try {
      return applyEgFilterConditions({
        snapshot: buildQueryRecordsRecordFilterRowSnapshot(rowIndex, row),
        conditions: filterConditions.value,
        fields: filterFields.value,
        logicMode: filterLogicMode.value,
      });
    } catch {
      return true;
    }
  });
});

const filterBadge = computed(
  () => filterConditions.value.filter(isActiveEgFilterCondition).length,
);

const {
  DATA_LIST_FIGMA_PAGINER,
  DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS,
  currentPage,
  firstPagination,
  goFirstPage,
  goLastPage,
  goNextPage,
  goPrevPage,
  isManyPageSelected,
  isManyPagination,
  lastPagination,
  manyPageItems,
  nextNavDisabled,
  nextPagination,
  onManyPageItemClick,
  onSettingsJump,
  onToolbarActionClick,
  pagePagination,
  paginatedRows,
  prevNavDisabled,
  prevPagination,
  settingsJumpValue,
  settingsLevelIndex,
  toolbarActionButtons,
  toolbarFunctionalButtons,
  toolbarSectionButtons,
  showToolbarSection,
  totalRowCount,
} = usePaymentEngineDataListPage({
  rows: filteredRows,
  showExport: computed(() => false),
  showBatchSelect: computed(() => false),
  filterBadge,
  toolbarPreset: computed(() => 'filter-refresh-add'),
});

const gridRows = computed(() =>
  paginatedRows.value.map((row) => toRiskControlAmlQueryGridItem(row, ui)),
);

const detailFlow = usePaymentEngineDetailFlow();

const configFormOpen = computed(() => Boolean(amlManualQueryPageStack?.configFormOpen.value));

const integratedPageKey = computed(() => (configFormOpen.value ? 'create' : 'list'));

const displayToolbarTitle = computed(() => ui('Query Records'));

function resolveToolbarButtonsWithoutFilter<T extends { key: string }>(buttons: readonly T[]): T[] {
  return buttons.filter((button) => button.key !== 'filter');
}

const displayToolbarActionButtons = computed(() =>
  resolveToolbarButtonsWithoutFilter(unref(toolbarActionButtons) ?? []),
);

function handleToolbarActionClick(key: string) {
  if (props.toolbarActionHandler?.(key)) return;
  onToolbarActionClick(key);
}

function onGridRowClick(item: Parameters<typeof riskControlAmlQueryGridSourceRow>[0]) {
  const row = riskControlAmlQueryGridSourceRow(item);
  if (!shouldOpenRiskControlDetailOnRowClick(menuItem, row)) return;
  detailFlow.openDetailForRow(row, menuItem);
}

function onIntegratedLayoutPageSettled() {
  if (amlManualQueryPageStack && !amlManualQueryPageStack.configFormOpen.value) {
    amlManualQueryPageStack.onConfigFormPageSettled();
  }
}

onMounted(() => {
  registerPaymentEngineDetailFlow(detailFlow);
});

onBeforeUnmount(() => {
  registerPaymentEngineDetailFlow(null);
});
</script>

<template>
  <div :class="styles.dataGridNest">
    <EgLayout type="empty" :show-toolbar="false" :show-paginer="false">
      <LayoutChromePageStack
        :enabled="true"
        :page-key="integratedPageKey"
        @page-settled="onIntegratedLayoutPageSettled"
      >
        <template #list-toolbar>
          <div :class="styles.toolbarSlotHost">
            <PaymentEngineRecordListToolbar
              :title="displayToolbarTitle"
              :show-toolbar-section="showToolbarSection"
              :toolbar-functional-buttons="toolbarFunctionalButtons"
              :toolbar-section-buttons="toolbarSectionButtons"
              :toolbar-action-buttons="displayToolbarActionButtons"
              :translate="ui"
              @toolbar-action="handleToolbarActionClick"
            >
              <template v-if="showToolbarSection" #section-prefix>
                <WaasToolbarFilter
                  v-model="filterConditions"
                  v-model:logic-mode="filterLogicMode"
                  :fields="filterFields"
                  :operators="filterOperators"
                />
              </template>
              <template v-else #functional-prefix>
                <WaasToolbarFilter
                  v-model="filterConditions"
                  v-model:logic-mode="filterLogicMode"
                  :fields="filterFields"
                  :operators="filterOperators"
                />
              </template>
              <template v-if="$slots['toolbar-add-new']" #add-new="addNewSlotProps">
                <slot name="toolbar-add-new" v-bind="addNewSlotProps" />
              </template>
            </PaymentEngineRecordListToolbar>
          </div>
        </template>

        <template #create>
          <slot name="module-stack-create" />
        </template>

        <template #list-paginer>
          <PaymentEngineRecordListPaginer
            v-model:settings-level-index="settingsLevelIndex"
            v-model:settings-jump-value="settingsJumpValue"
            :show-statistics="false"
            :statistics-items="[]"
            :data-volume-total="ui(DATA_LIST_FIGMA_PAGINER.dataVolumeTotal)"
            :data-volume-count="String(totalRowCount)"
            :data-volume-results="ui(DATA_LIST_FIGMA_PAGINER.dataVolumeResults)"
            :settings-level-labels="[...DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS]"
            :settings-level-label="ui('Items Per Page')"
            :settings-jump-label="ui('Go to Page')"
            :settings-jump-placeholder="ui('Please Enter')"
            :first-pagination="firstPagination"
            :prev-pagination="prevPagination"
            :page-pagination="pagePagination"
            :next-pagination="nextPagination"
            :last-pagination="lastPagination"
            :prev-nav-disabled="prevNavDisabled"
            :next-nav-disabled="nextNavDisabled"
            :is-many-pagination="isManyPagination"
            :many-page-items="manyPageItems"
            :current-page="currentPage"
            :is-many-page-selected="isManyPageSelected"
            @settings-jump="onSettingsJump"
            @go-first="goFirstPage"
            @go-prev="goPrevPage"
            @go-next="goNextPage"
            @go-last="goLastPage"
            @many-page-item-click="onManyPageItemClick"
          />
        </template>

        <template #list>
          <div :class="styles.listRegion">
            <EgDataGrid
              :columns="columns"
              :rows="gridRows"
              :empty-text="ui('No data')"
              :show-action-column="false"
              :freeze-index-column="true"
              :freeze-action-column="false"
              :sort-asc-label="ui('Ascending')"
              :sort-desc-label="ui('Descending')"
              @row-click="onGridRowClick"
            />
          </div>
        </template>
      </LayoutChromePageStack>
    </EgLayout>
  </div>
</template>