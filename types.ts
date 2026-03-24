
export type DataSourceType = 'file' | 'postgres' | 'mysql' | 'googlesheets' | 'api' | 'snowflake' | 'bigquery' | 'googledrive' | 'onedrive' | 's3';
export type WorkspaceType = 'personal' | 'team';

export interface Workspace {
  id: WorkspaceType;
  name: string;
  icon: string;
}

export interface ColumnStats {
  min?: number;
  max?: number;
  mean?: number;
  uniqueCount: number;
  nullCount: number;
  nullPercentage: number;
  topValues?: { value: string; count: number }[];
}

export interface ConnectionConfig {
  host?: string;
  database?: string;
  username?: string;
  password?: string;
  url?: string;
  method?: string;
  headers?: Record<string, string>;
  selectedTables?: string[];
  region?: string;
}

export interface DatasetTable {
  name: string;
  rowCount: number;
  columns: string[];
}

export interface DatasetMetadata {
  id: string;
  columns: string[];
  types: Record<string, string>;
  missingValues: Record<string, number>;
  stats: Record<string, ColumnStats>;
  sampleRows: any[];
  rowCount: number;
  fileName: string;
  sourceType?: DataSourceType;
  isLive?: boolean;
  csvContent?: string; 
  connection?: ConnectionConfig;
  lastSynced?: number;
  tables?: DatasetTable[]; 
}

export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system'
}

export type CodeLanguage = 'python' | 'r' | 'sql';

export interface VisualizationObject {
  data: any[];
  layout: any;
  title: string;
  type: string;
}

export interface AnalysisResult {
  codes: {
    python: string;
    r: string;
    sql: string;
  };
  explanation: string;
  visualizations: VisualizationObject[];
  chartType?: string; 
  tableData?: any[];
  insights: string[];
  suggestions: string[];
  stdout?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  analysis?: AnalysisResult;
}

export interface NotebookCell {
  id: string;
  code: string;
  output?: {
    stdout: string;
    charts: any[];
    error?: string;
  };
  isExecuting: boolean;
  language?: CodeLanguage;
}

export interface ScheduleConfig {
  enabled: boolean;
  name: string;
  timezone: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  hour: string;
  minute: string;
  period: 'AM' | 'PM';
}

export interface Project {
  id: string;
  name: string;
  ownerEmail: string;
  datasets: DatasetMetadata[];
  activeDatasetId?: string; 
  messages: ChatMessage[];
  notebookCells?: NotebookCell[];
  schedule?: ScheduleConfig;
  createdAt: number;
  workspaceId: WorkspaceType;
  language: string; 
  updatedAt?: number;
}

// --- AGENT TYPES ---

export type AlertLevel = 'normal' | 'warning' | 'critical';

export interface AgentConfig {
  id: string;
  userId: string;
  isEnabled: boolean;
  metrics: string[];
  briefingTime: string;
  timezone: string;
  deliveryMethod: 'email' | 'whatsapp' | 'both';
  whatsappNumber?: string;
  email?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AgentMemory {
  id: string;
  userId: string;
  memoryType: 'kpi' | 'definition' | 'preference' | 'baseline' | 'anomaly';
  key: string;
  value: any;
  source?: string;
  confidence: number;
  createdAt: number;
  updatedAt: number;
}

export interface AgentFinding {
  id: string;
  userId: string;
  findingType: string;
  title: string;
  summary: string;
  fullReport: string;
  metricsData: any;
  wasUseful?: boolean;
  deliveredVia?: string;
  deliveredAt?: number;
  createdAt: number;
}

export interface WatchedMetric {
  id: string;
  userId: string;
  metricName: string;
  sourceType: string;
  sourceId?: string;
  query?: string;
  baselineValue?: number;
  alertThreshold: number;
  alertDirection: 'up' | 'down' | 'both';
  isActive: boolean;
  lastChecked?: number;
  lastValue?: number;
  createdAt: number;
}

export interface AgentInstruction {
  id: string;
  userId: string;
  rawText: string;
  parsedRules: any[];
  version: number;
  lastUpdated: number;
  createdAt: number;
}

export interface AgentInstructionHistory {
  id: string;
  userId: string;
  version: number;
  rawText: string;
  parsedRules: any[];
  changeSummary?: string;
  createdAt: number;
}

export interface AgentReminder {
  id: string;
  userId: string;
  reminderText: string;
  triggerType: string;
  triggerConfig: any;
  isActive: boolean;
  lastTriggered?: number;
  nextTrigger?: number;
  createdAt: number;
}

export interface Subscription {
  id: string;
  userId: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  plan: 'free' | 'plus' | 'pro' | 'business';
  status: string;
  currentPeriodEnd?: number;
  createdAt: number;
}
