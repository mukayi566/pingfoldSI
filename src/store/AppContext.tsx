// ============================================================
// PingFold AI – Global App Store (React Context)
// ============================================================

import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type {
  AppModule,
  ChatMessage,
  ChatThread,
  DirectMessage,
  OpportunityProfile,
  AuditEvent,
  AuditEventType,
  AppSettings,
  ShieldAnalysisResult,
  ReconciliationResult,
  SimulatedTransaction,
  PaymentFormData,
  PaymentValidationResult,
  BankConnector,
  BankAccount,
} from '../types';
import { DEFAULT_SETTINGS, generateId } from '../data/demoData';
import { INITIAL_CONNECTORS } from '../data/connectorsData';
import { INITIAL_CHAT_LOGS } from '../data/adminMessagesData';
import { INITIAL_CHAT_THREADS } from '../data/chatThreadsData';
import { DEFAULT_MY_PROFILE, ILLUSTRATIVE_PROFILES } from '../data/profilesData';

// ─── State ────────────────────────────────────────────────────
export interface AppState {
  activeModule: AppModule;
  sidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  messages: ChatMessage[];
  chatLogs: ChatMessage[];
  auditLog: AuditEvent[];
  settings: AppSettings;
  // Connectors
  connectors: BankConnector[];
  defaultConnectorId: string;
  syncingConnectorId: string | null;
  // Shield
  shieldResult: ShieldAnalysisResult | null;
  shieldLoading: boolean;
  // Pay
  paymentForm: PaymentFormData;
  paymentValidation: PaymentValidationResult | null;
  paymentLoading: boolean;
  pendingTransaction: SimulatedTransaction | null;
  // Business
  reconciliationResult: ReconciliationResult | null;
  businessLoading: boolean;
  // UI
  detailPanelOpen: boolean;
  detailPanelContent: string | null;
  // Direct Chatting Page
  chatThreads: ChatThread[];
  activeChatThreadId: string | null;
  // In-App Web Browser
  browserUrl: string | null;
  browserTitle: string | null;
  // Profiles (Users, Businesses, Companies)
  currentProfile: OpportunityProfile;
  profilesDirectory: OpportunityProfile[];
  viewingProfileId: string | null;
}

const INITIAL_PAYMENT_FORM: PaymentFormData = {
  recipientName: '',
  recipientIdentifier: '',
  amount: '',
  currency: 'ZMW',
  reference: '',
  note: '',
};

const initialState: AppState = {
  activeModule: 'home',
  sidebarOpen: false,
  mobileSidebarOpen: false,
  messages: [],
  chatLogs: INITIAL_CHAT_LOGS,
  auditLog: [],
  settings: DEFAULT_SETTINGS,
  connectors: INITIAL_CONNECTORS,
  defaultConnectorId: 'absa-zm',
  syncingConnectorId: null,
  shieldResult: null,
  shieldLoading: false,
  paymentForm: INITIAL_PAYMENT_FORM,
  paymentValidation: null,
  paymentLoading: false,
  pendingTransaction: null,
  reconciliationResult: null,
  businessLoading: false,
  detailPanelOpen: false,
  detailPanelContent: null,
  chatThreads: INITIAL_CHAT_THREADS,
  activeChatThreadId: INITIAL_CHAT_THREADS[0]?.id ?? null,
  browserUrl: null,
  browserTitle: null,
  currentProfile: DEFAULT_MY_PROFILE,
  profilesDirectory: ILLUSTRATIVE_PROFILES,
  viewingProfileId: null,
};

// ─── Actions ──────────────────────────────────────────────────
type Action =
  | { type: 'SET_MODULE'; module: AppModule }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR'; open: boolean }
  | { type: 'TOGGLE_MOBILE_SIDEBAR' }
  | { type: 'SET_MOBILE_SIDEBAR'; open: boolean }
  | { type: 'ADD_MESSAGE'; message: ChatMessage }
  | { type: 'CLEAR_CHAT_LOGS' }
  | { type: 'SEED_CHAT_LOGS'; logs: ChatMessage[] }
  | { type: 'CONNECT_BANK'; bankId: string; accounts: BankAccount[] }
  | { type: 'DISCONNECT_BANK'; bankId: string }
  | { type: 'SET_DEFAULT_CONNECTOR'; bankId: string }
  | { type: 'START_SYNC_CONNECTOR'; bankId: string }
  | { type: 'FINISH_SYNC_CONNECTOR'; bankId: string; lastSyncTime: string }
  | { type: 'ADD_BANK_ACCOUNT'; bankId: string; account: BankAccount }
  | { type: 'SET_SHIELD_LOADING'; loading: boolean }
  | { type: 'SET_SHIELD_RESULT'; result: ShieldAnalysisResult | null }
  | { type: 'SET_PAYMENT_FORM'; form: Partial<PaymentFormData> }
  | { type: 'SET_PAYMENT_VALIDATION'; result: PaymentValidationResult | null }
  | { type: 'SET_PAYMENT_LOADING'; loading: boolean }
  | { type: 'SET_PENDING_TRANSACTION'; tx: SimulatedTransaction | null }
  | { type: 'SET_RECONCILIATION'; result: ReconciliationResult | null }
  | { type: 'SET_BUSINESS_LOADING'; loading: boolean }
  | { type: 'ADD_AUDIT_EVENT'; event: AuditEvent }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<AppSettings> }
  | { type: 'SET_DETAIL_PANEL'; open: boolean; content?: string | null }
  | { type: 'SET_ACTIVE_CHAT'; threadId: string | null }
  | { type: 'SEND_DIRECT_MESSAGE'; threadId: string; message: DirectMessage }
  | { type: 'OPEN_CHAT_WITH'; thread: Omit<ChatThread, 'messages' | 'unreadCount'>; initialPrompt?: string }
  | { type: 'OPEN_BROWSER'; url: string; title?: string }
  | { type: 'CLOSE_BROWSER' }
  | { type: 'SAVE_MY_PROFILE'; profile: OpportunityProfile }
  | { type: 'OPEN_PROFILE'; profileId?: string; fallbackProfile?: Partial<OpportunityProfile> }
  | { type: 'RESET_DEMO' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_MODULE':
      return { ...state, activeModule: action.module };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'SET_SIDEBAR':
      return { ...state, sidebarOpen: action.open };
    case 'TOGGLE_MOBILE_SIDEBAR':
      return { ...state, mobileSidebarOpen: !state.mobileSidebarOpen };
    case 'SET_MOBILE_SIDEBAR':
      return { ...state, mobileSidebarOpen: action.open };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.message],
        chatLogs: [...(state.chatLogs || INITIAL_CHAT_LOGS), action.message],
      };
    case 'CLEAR_CHAT_LOGS':
      return { ...state, chatLogs: [] };
    case 'SEED_CHAT_LOGS':
      return { ...state, chatLogs: action.logs };
    case 'CONNECT_BANK': {
      const updated = state.connectors.map((c) => {
        if (c.id === action.bankId) {
          return {
            ...c,
            status: 'connected' as const,
            accounts: action.accounts.length > 0 ? action.accounts : [
              {
                id: `acc-${action.bankId}-01`,
                accountNumber: `000${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
                accountName: `${c.shortName} Commercial Cheque`,
                accountType: 'cheque' as const,
                currency: 'ZMW' as const,
                balance: 75000.0,
                availableBalance: 75000.0,
                isDefaultPaymentSource: false,
              },
            ],
            accountCount: action.accounts.length > 0 ? action.accounts.length : 1,
            lastSyncTime: 'Just now',
          };
        }
        return c;
      });
      return { ...state, connectors: updated };
    }
    case 'DISCONNECT_BANK': {
      const isDefault = state.defaultConnectorId === action.bankId;
      const updated = state.connectors.map((c) => {
        if (c.id === action.bankId) {
          return {
            ...c,
            status: 'available' as const,
            isDefault: false,
            accounts: [],
            accountCount: 0,
            lastSyncTime: undefined,
          };
        }
        // If we disconnected default, restore Absa as default
        if (isDefault && c.id === 'absa-zm') {
          return { ...c, isDefault: true };
        }
        return c;
      });
      return {
        ...state,
        connectors: updated,
        defaultConnectorId: isDefault ? 'absa-zm' : state.defaultConnectorId,
      };
    }
    case 'SET_DEFAULT_CONNECTOR': {
      const updated = state.connectors.map((c) => ({
        ...c,
        isDefault: c.id === action.bankId,
      }));
      return { ...state, connectors: updated, defaultConnectorId: action.bankId };
    }
    case 'START_SYNC_CONNECTOR':
      return { ...state, syncingConnectorId: action.bankId };
    case 'FINISH_SYNC_CONNECTOR': {
      const updated = state.connectors.map((c) =>
        c.id === action.bankId
          ? { ...c, lastSyncTime: action.lastSyncTime }
          : c
      );
      return { ...state, connectors: updated, syncingConnectorId: null };
    }
    case 'ADD_BANK_ACCOUNT': {
      const updated = state.connectors.map((c) => {
        if (c.id === action.bankId) {
          return {
            ...c,
            accounts: [...c.accounts, action.account],
            accountCount: (c.accountCount || 0) + 1,
          };
        }
        return c;
      });
      return { ...state, connectors: updated };
    }
    case 'SET_SHIELD_LOADING':
      return { ...state, shieldLoading: action.loading };
    case 'SET_SHIELD_RESULT':
      return { ...state, shieldResult: action.result };
    case 'SET_PAYMENT_FORM':
      return { ...state, paymentForm: { ...state.paymentForm, ...action.form } };
    case 'SET_PAYMENT_VALIDATION':
      return { ...state, paymentValidation: action.result };
    case 'SET_PAYMENT_LOADING':
      return { ...state, paymentLoading: action.loading };
    case 'SET_PENDING_TRANSACTION':
      return { ...state, pendingTransaction: action.tx };
    case 'SET_RECONCILIATION':
      return { ...state, reconciliationResult: action.result };
    case 'SET_BUSINESS_LOADING':
      return { ...state, businessLoading: action.loading };
    case 'ADD_AUDIT_EVENT':
      return { ...state, auditLog: [action.event, ...state.auditLog] };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case 'SET_DETAIL_PANEL':
      return { ...state, detailPanelOpen: action.open, detailPanelContent: action.content ?? null };
    case 'SET_ACTIVE_CHAT': {
      const updatedThreads = action.threadId
        ? state.chatThreads.map((t) => (t.id === action.threadId ? { ...t, unreadCount: 0 } : t))
        : state.chatThreads;
      return { ...state, activeChatThreadId: action.threadId, chatThreads: updatedThreads };
    }
    case 'SEND_DIRECT_MESSAGE': {
      const updatedThreads = state.chatThreads.map((t) =>
        t.id === action.threadId
          ? {
              ...t,
              unreadCount: action.message.sender === 'them' && state.activeChatThreadId !== action.threadId ? t.unreadCount + 1 : 0,
              messages: [...t.messages, action.message],
            }
          : t
      );
      return { ...state, chatThreads: updatedThreads };
    }
    case 'OPEN_CHAT_WITH': {
      const existing = state.chatThreads.find(
        (t) => t.id === action.thread.id || t.participantName.toLowerCase() === action.thread.participantName.toLowerCase()
      );
      if (existing) {
        return {
          ...state,
          activeModule: 'messages',
          activeChatThreadId: existing.id,
          mobileSidebarOpen: false,
          chatThreads: state.chatThreads.map((t) => (t.id === existing.id ? { ...t, unreadCount: 0 } : t)),
        };
      }
      const newThread: ChatThread = {
        ...action.thread,
        unreadCount: 0,
        messages: action.initialPrompt
          ? [
              {
                id: generateId(),
                sender: 'them',
                text: action.initialPrompt,
                timestamp: 'Just now',
              },
            ]
          : [],
      };
      return {
        ...state,
        activeModule: 'messages',
        activeChatThreadId: newThread.id,
        mobileSidebarOpen: false,
        chatThreads: [newThread, ...state.chatThreads],
      };
    }
    case 'OPEN_BROWSER':
      return { ...state, browserUrl: action.url, browserTitle: action.title ?? null };
    case 'CLOSE_BROWSER':
      return { ...state, browserUrl: null, browserTitle: null };
    case 'SAVE_MY_PROFILE': {
      const exists = state.profilesDirectory.some((p) => p.id === action.profile.id);
      const updatedDirectory = exists
        ? state.profilesDirectory.map((p) => (p.id === action.profile.id ? action.profile : p))
        : [action.profile, ...state.profilesDirectory];
      return {
        ...state,
        currentProfile: action.profile,
        profilesDirectory: updatedDirectory,
        viewingProfileId: action.profile.id,
      };
    }
    case 'OPEN_PROFILE': {
      const targetName = (
        action.fallbackProfile?.companyName ||
        action.fallbackProfile?.name ||
        ''
      ).toLowerCase();
      const existing = state.profilesDirectory.find(
        (p) =>
          (action.profileId && p.id === action.profileId) ||
          (targetName &&
            (p.name.toLowerCase() === targetName ||
              (p.companyName && p.companyName.toLowerCase().includes(targetName)) ||
              (targetName.includes(p.name.toLowerCase()))))
      );
      if (existing) {
        return {
          ...state,
          activeModule: 'profile',
          viewingProfileId: existing.id,
          mobileSidebarOpen: false,
        };
      }
      if (action.fallbackProfile) {
        const created: OpportunityProfile = {
          id: action.profileId || `prof-${Date.now()}`,
          role: action.fallbackProfile.role || 'job_seeker',
          name: action.fallbackProfile.name || 'PingFold Member',
          companyName: action.fallbackProfile.companyName,
          email: action.fallbackProfile.email || 'contact@pingfold.zm',
          phone: action.fallbackProfile.phone,
          tpin: action.fallbackProfile.tpin,
          bio: action.fallbackProfile.bio,
          location: action.fallbackProfile.location || 'Lusaka, Zambia',
          certificateStatus: action.fallbackProfile.certificateStatus || 'none',
          skills: action.fallbackProfile.skills || [],
          stars: action.fallbackProfile.stars ?? 4.0,
          reviewCount: action.fallbackProfile.reviewCount ?? 1,
          badge: action.fallbackProfile.badge || 'rising_star',
          coursesCompleted: action.fallbackProfile.coursesCompleted || [],
          tagAlongOpen: action.fallbackProfile.tagAlongOpen ?? false,
          createdAt: new Date(),
        };
        return {
          ...state,
          activeModule: 'profile',
          viewingProfileId: created.id,
          profilesDirectory: [created, ...state.profilesDirectory],
          mobileSidebarOpen: false,
        };
      }
      return {
        ...state,
        activeModule: 'profile',
        viewingProfileId: state.currentProfile.id,
        mobileSidebarOpen: false,
      };
    }
    case 'RESET_DEMO':
      return {
        ...initialState,
        auditLog: [
          ...state.auditLog,
          createAuditEvent('demo_reset', 'success', 'Demo data has been reset to initial state.'),
        ],
      };
    default:
      return state;
  }
}

function createAuditEvent(
  type: AuditEventType,
  outcome: AuditEvent['outcome'],
  summary: string,
  details?: Record<string, unknown>,
  demoRef?: string
): AuditEvent {
  return {
    id: generateId(),
    eventId: `EVT-${Date.now()}`,
    type,
    timestamp: new Date(),
    outcome,
    summary,
    details,
    demoRef,
  };
}

// ─── Context ──────────────────────────────────────────────────
interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  addMessage: (role: ChatMessage['role'], content: string, metadata?: ChatMessage['metadata']) => void;
  addAuditEvent: (
    type: AuditEventType,
    outcome: AuditEvent['outcome'],
    summary: string,
    details?: Record<string, unknown>,
    demoRef?: string
  ) => void;
  navigateTo: (module: AppModule) => void;
  openBrowser: (url: string, title?: string) => void;
  openProfile: (profileId?: string, fallbackProfile?: Partial<OpportunityProfile>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const addMessage = useCallback(
    (role: ChatMessage['role'], content: string, metadata?: ChatMessage['metadata']) => {
      dispatch({
        type: 'ADD_MESSAGE',
        message: {
          id: generateId(),
          role,
          content,
          timestamp: new Date(),
          metadata,
        },
      });
    },
    []
  );

  const addAuditEvent = useCallback(
    (
      type: AuditEventType,
      outcome: AuditEvent['outcome'],
      summary: string,
      details?: Record<string, unknown>,
      demoRef?: string
    ) => {
      dispatch({
        type: 'ADD_AUDIT_EVENT',
        event: createAuditEvent(type, outcome, summary, details, demoRef),
      });
    },
    []
  );

  const navigateTo = useCallback((module: AppModule) => {
    dispatch({ type: 'SET_MODULE', module });
    dispatch({ type: 'SET_SIDEBAR', open: false });
    dispatch({ type: 'SET_MOBILE_SIDEBAR', open: false });
  }, []);

  const openBrowser = useCallback((url: string, title?: string) => {
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    dispatch({ type: 'OPEN_BROWSER', url: normalized, title });
  }, []);

  const openProfile = useCallback((profileId?: string, fallbackProfile?: Partial<OpportunityProfile>) => {
    dispatch({ type: 'OPEN_PROFILE', profileId, fallbackProfile });
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch, addMessage, addAuditEvent, navigateTo, openBrowser, openProfile }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
