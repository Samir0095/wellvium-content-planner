import type {
  ContentCategory,
  ContentStatus,
  Platform,
  Priority,
  PublicationStatus,
} from "@/lib/constants";

export interface ContentIdeaDTO {
  id: number;
  title: string;
  description: string;
  category: ContentCategory;
  priority: Priority;
  status: ContentStatus;
  allowedNextStatuses: ContentStatus[];
  createdAt: string;
  updatedAt: string;
  hasScript?: boolean;
  publicationCount?: number;
}

export interface ScriptDTO {
  id: number;
  contentIdeaId: number;
  ideaTitle?: string;
  ideaStatus?: ContentStatus;
  videoTitle: string;
  content: string;
  visualInstructions: string;
  wpmAssumption: number;
  wordCount: number;
  estimatedDurationSeconds: number;
  estimatedDurationFormatted: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicationDTO {
  id: number;
  contentIdeaId: number;
  ideaTitle?: string;
  ideaStatus?: ContentStatus;
  platform: Platform;
  scheduledAt: string;
  publishedAt: string | null;
  publishedUrl: string | null;
  status: PublicationStatus;
  createdAt: string;
  updatedAt: string;
  latestMetric?: PerformanceMetricDTO | null;
}

export interface PerformanceMetricDTO {
  id: number;
  publicationId: number;
  platform?: Platform;
  videoTitle?: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engagementRate: number;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationDTO {
  id: number;
  contentIdeaId: number | null;
  publicationId: number | null;
  eventType: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformComparisonDTO {
  platform: Platform;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  avgEngagementRate: number;
  entriesCount: number;
}

export interface DashboardSummaryDTO {
  counts: {
    totalIdeas: number;
    scriptsCreated: number;
    upcomingPublications: number;
    publishedVideos: number;
  };
  recentIdeas: ContentIdeaDTO[];
  upcomingSchedule: PublicationDTO[];
  performanceSummary: {
    totalViews: number;
    averageEngagementRate: number;
    topPlatform: Platform | null;
    totalMetricsLogged: number;
  };
  notifications: NotificationDTO[];
  unreadCount: number;
}

export interface PublishingGoalDTO {
  id: number;
  title: string;
  category: ContentCategory | "ALL";
  platform: Platform | "ALL";
  targetCount: number;
  periodStart: string;
  periodEnd: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublishingGoalWithProgressDTO extends PublishingGoalDTO {
  currentCount: number;
  progressPercentage: number;
  isAchieved: boolean;
}

export interface PillarBalanceDTO {
  category: ContentCategory;
  totalIdeas: number;
  publishedVideos: number;
}
