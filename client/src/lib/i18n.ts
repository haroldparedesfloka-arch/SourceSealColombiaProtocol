import { createContext, useContext, useState, ReactNode } from 'react';
import React from 'react';

export type Language = 'en' | 'zh';

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>('en');
  
  return React.createElement(I18nContext.Provider, { value: { lang, setLang } }, children);
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    return { lang: 'en' as Language, setLang: () => {} };
  }
  return context;
}

export const translations = {
  en: {
    header: {
      title: 'SOURCESEAL',
      subtitle: 'Protocol v1.2 // Law 1978',
      systemOnline: 'SYSTEM ONLINE',
    },
    dashboard: {
      activeSeals: 'Active Seals',
      enforcementActions: 'Enforcement Actions',
      newContentRegistration: 'NEW CONTENT REGISTRATION',
      searchPlaceholder: 'SEARCH BY CONTENT ID OR WALLET...',
      registry: 'REGISTRY',
      showingRecords: 'SHOWING {count} RECORDS',
      noRecords: 'NO RECORDS FOUND IN DATABASE',
      viewDetails: 'VIEW DETAILS',
      reports: 'REPORTS',
      wallet: 'WALLET',
      id: 'ID',
      loading: 'Loading...',
      errorLoading: 'Error loading registry. System offline.',
    },
    createSeal: {
      title: 'GENERATE SOURCE SEAL',
      newSeal: 'NEW SEAL',
      contentId: 'Content ID / URI',
      contentIdPlaceholder: 'post_x892_election_2026',
      walletAddress: 'ZKP Wallet Address',
      walletPlaceholder: '0x...',
      idAddress: 'ID Address (Optional)',
      idAddressPlaceholder: 'user_id_123 or DID',
      zkpSecret: 'ZKP Secret (Numeric)',
      zkpSecretPlaceholder: '42',
      zkpSecretNote: '*Used to generate Zero-Knowledge Proof commitment. Never stored raw.',
      acceptLegal: 'Accept Legal Protocols',
      consentText: 'I consent to data processing under Law 1978 (Arts 6, 10, 13) for content accountability.',
      createButton: 'CREATE IMMUTABLE SEAL',
      generating: 'GENERATING PROOFS...',
      sealGenerated: 'Seal Generated',
      sealGeneratedDesc: 'Content has been cryptographically sealed and logged.',
      consentRequired: 'Consent Required',
      consentRequiredDesc: 'You must consent to data processing under Law 1978.',
      error: 'Error',
    },
    status: {
      verified: 'VERIFIED',
      level1: 'LEVEL 1',
      level2: 'LEVEL 2',
      level3: 'LEVEL 3',
    },
  },
  zh: {
    header: {
      title: 'SOURCESEAL',
      subtitle: '协议 v1.2 // 法律 1978',
      systemOnline: '系统在线',
    },
    dashboard: {
      activeSeals: '活跃印章',
      enforcementActions: '执法行动',
      newContentRegistration: '新内容注册',
      searchPlaceholder: '按内容ID或钱包搜索...',
      registry: '注册表',
      showingRecords: '显示 {count} 条记录',
      noRecords: '数据库中未找到记录',
      viewDetails: '查看详情',
      reports: '报告',
      wallet: '钱包',
      id: 'ID',
      loading: '加载中...',
      errorLoading: '加载注册表时出错。系统离线。',
    },
    createSeal: {
      title: '生成源印章',
      newSeal: '新印章',
      contentId: '内容 ID / URI',
      contentIdPlaceholder: 'post_x892_election_2026',
      walletAddress: 'ZKP 钱包地址',
      walletPlaceholder: '0x...',
      idAddress: 'ID 地址（可选）',
      idAddressPlaceholder: 'user_id_123 或 DID',
      zkpSecret: 'ZKP 密钥（数字）',
      zkpSecretPlaceholder: '42',
      zkpSecretNote: '*用于生成零知识证明承诺。原始数据永不存储。',
      acceptLegal: '接受法律协议',
      consentText: '我同意根据1978年法律（第6、10、13条）进行数据处理以实现内容问责。',
      createButton: '创建不可变印章',
      generating: '正在生成证明...',
      sealGenerated: '印章已生成',
      sealGeneratedDesc: '内容已加密封存并记录。',
      consentRequired: '需要同意',
      consentRequiredDesc: '您必须同意根据1978年法律进行数据处理。',
      error: '错误',
    },
    status: {
      verified: '已验证',
      level1: '级别 1',
      level2: '级别 2',
      level3: '级别 3',
    },
  },
} as const;

export function t(key: string, lang: Language, params?: Record<string, string | number>): string {
  const keys = key.split('.');
  let value: any = translations[lang];
  
  for (const k of keys) {
    value = value?.[k];
  }
  
  if (typeof value === 'string' && params) {
    return value.replace(/\{(\w+)\}/g, (_, p) => String(params[p] ?? `{${p}}`));
  }
  
  return value ?? key;
}
