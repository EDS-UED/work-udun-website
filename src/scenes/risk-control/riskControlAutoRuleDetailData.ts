import type {
  PaymentEngineRecordRow,
  RiskControlAutoRuleDetailRecord,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { mergeRiskControlCurrencyConditions } from './riskControlCurrencyConditionDemoData';
import { findAutoRuleRowById } from './auto-rule/riskControlAutoRuleStore';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';
import {
  CHAINALYSIS_RISK_LEVEL_OPTIONS,
  validateAutoRuleChainalysisRiskLevel,
} from './auto-rule/riskControlAutoRuleFormValidation';
import {
  AUTO_RULE_TEAM_MEMBER_OPTIONS,
  autoRuleTeamMemberById,
} from './auto-rule/riskControlAutoRuleMemberOptions';

const AUTO_RULE_SERVICE_PROVIDER_CHAINALYSIS = 'Chainalysis';
const AUTO_RULE_SERVICE_PROVIDER_ELLIPTIC = 'Elliptic';

export function formatAutoRuleRiskRatingCriteria(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): string {
  const provider =
    row.autoRuleServiceProvider?.trim() || AUTO_RULE_SERVICE_PROVIDER_ELLIPTIC;
  const threshold = row.autoRuleRiskRatingThreshold?.trim() ?? '';
  const direction = row.autoRuleDirection ?? 'inflow';
  const ruleName = row.ruleName?.trim() || '';

  if (provider === AUTO_RULE_SERVICE_PROVIDER_CHAINALYSIS) {
    const level = validateAutoRuleChainalysisRiskLevel(threshold)
      ? threshold
      : CHAINALYSIS_RISK_LEVEL_OPTIONS[0];
    return translate('Auto rule detail chainalysis risk criteria').replace(
      '{level}',
      level,
    );
  }

  if (direction === 'outflow') {
    const score = threshold || '7.0';
    return translate('Auto rule detail elliptic outflow risk criteria')
      .replace('{threshold}', score)
      .replace('{ruleName}', ruleName);
  }

  const score = threshold || '0.1';
  return translate('Auto rule detail elliptic inflow risk criteria').replace(
    '{threshold}',
    score,
  );
}

function buildSeedAutoRuleDetailRecord(row: PaymentEngineRecordRow): RiskControlAutoRuleDetailRecord {
  const direction = row.autoRuleDirection ?? 'inflow';
  const isOutflow = direction === 'outflow';
  const creator = AUTO_RULE_TEAM_MEMBER_OPTIONS[0];
  const inflowAlertMember = autoRuleTeamMemberById('ed-stark');

  return {
    creatorName: creator.name,
    creatorAvatarName: creator.avatarName,
    creatorEmailMasked: creator.emailMasked,
    createdAt: row.createdAt,
    recordNumber: row.ruleNumber?.trim() || 'AML2026102100001',
    waasProject: row.autoRuleWaasProject?.trim() || 'Doris Stodio',
    serviceProvider: row.autoRuleServiceProvider?.trim() || 'Elliptic',
    currencyConditions: [],
    hiddenCurrencyConditionCount: 0,
    riskRatingCriteria: '',
    alertRecipientName: isOutflow ? creator.name : inflowAlertMember?.name ?? 'Ed Stark.',
    alertRecipientAvatarName: isOutflow
      ? creator.avatarName
      : inflowAlertMember?.avatarName ?? 'Ed Stark',
    alertRecipientEmailMasked: isOutflow
      ? creator.emailMasked
      : inflowAlertMember?.emailMasked ?? maskDisplayEmail('emilyk@gmail.com'),
    direction,
    withdrawalTypeKey: row.autoRuleScopeKey ?? 'Manual Transfer',
    scopeLabel: row.autoRuleScopeKey,
    skipWhitelistEnabled: true,
    skipInternalTeamEnabled: true,
    screeningNodeKey: 'Before approval process',
    riskControlActionKey: 'Alarm the reviewer(s)/signer(s)',
    exceptionHandlingKey: 'Skip the query',
    riskAlertRecipientKeys: isOutflow ? ['In-app notification'] : [],
    riskAlertInAppRecipientIds: isOutflow ? ['alex-mah'] : [],
    riskAlertEmailTeamMemberIds: [],
    riskAlertOtherEmails: [],
    exceptionHandlerMemberIds: isOutflow ? ['morgan-lee'] : undefined,
  };
}

export function resolveRiskControlAutoRuleAllCurrencyConditions(
  detail: RiskControlAutoRuleDetailRecord,
): RiskControlAutoRuleDetailRecord['currencyConditions'] {
  if ((detail.hiddenCurrencyConditionCount ?? 0) <= 0) {
    return detail.currencyConditions;
  }
  return mergeRiskControlCurrencyConditions(detail.currencyConditions);
}

export function resolveRiskControlAutoRuleRecordDetail(
  row: PaymentEngineRecordRow,
): RiskControlAutoRuleDetailRecord {
  if (row.autoRuleDetailSnapshot) {
    return { ...row.autoRuleDetailSnapshot };
  }
  return buildSeedAutoRuleDetailRecord(row);
}

export function enrichRiskControlAutoRuleRecordForDetail(
  row: PaymentEngineRecordRow,
): PaymentEngineRecordRow {
  const stored = findAutoRuleRowById(row.id) ?? row;
  return {
    ...stored,
    createdAt: stored.createdAt || '2027-12-23 10:23:00',
    ruleName: stored.ruleName?.trim() || stored.id,
  };
}
