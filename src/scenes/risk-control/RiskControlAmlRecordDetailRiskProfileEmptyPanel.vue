<script setup lang="ts">
import type { DataGridColumn } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import detailChromeStyles from '@/scenes/tasks/shared/detailPopupChrome.module.css';
import batchStyles from '@/scenes/tasks/signing/batch/batchSigning.shared.module.css';
import { AML_EMBEDDED_DATA_LIST_EMPTY_BODY_HEIGHT } from './riskControlAmlEmbeddedDataListLayout';
import emptyListStyles from './RiskControlAmlRecordDetailDataListEmpty.module.css';
import styles from './RiskControlAmlRecordDetailRiskProfileEmptyPanel.module.css';

const { ui } = useAppI18n();
const listHeightPx = AML_EMBEDDED_DATA_LIST_EMPTY_BODY_HEIGHT;
const columns: DataGridColumn[] = [
  { key: 'placeholder', label: ui('No data'), width: 240 },
];
</script>

<template>
  <section :class="[detailChromeStyles.sectionContent, styles.section]">
    <div
      :class="[
        batchStyles.batchDetailDataList,
        batchStyles.batchDetailDataListSized,
        emptyListStyles.listWrap,
        emptyListStyles.listWrapEmpty,
        styles.listShell,
      ]"
      :style="{ height: `${listHeightPx}px` }"
    >
      <AppSceneDataGrid :columns="columns" :rows="[]" />
    </div>
  </section>
</template>
