/** BestPlay design system components. Web previews of SwiftUI views; props mirror the Swift initializers. The cash-out components
 *  are a record: they were detached from design-system/cashout-flow.json and from Figma, and keep the words and look they had then.
 *  The cash out itself is kept in Figma, app/cashout.css and ios/Cashout/Sources/Screens/CashoutSheet.swift.
 *  bundle.js and onboarding.js are plain scripts (not modules): load React 18 first, then they add
 *  every component to `window.Cashout`. */
import type { CSSProperties, ReactNode } from "react";

export interface ButtonProps {
  /** filled = the one primary action; plain = text-only secondary action. */
  variant?: "filled" | "plain";
  fullWidth?: boolean;
  /** Fades it (Figma State=Disabled). */
  disabled?: boolean;
  /** Shows a spinner and stops it answering; it stays solid (Figma State=Loading). */
  loading?: boolean;
  /** Stops it answering but keeps its look: the sheet's other controls while it cashes out (Figma S3). */
  inactive?: boolean;
  loadingLabel?: string;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface AmountHeroProps {
  state?: "earned" | "empty" | "pending" | "success";
  /** Raw number; formatting is done with the currency and locale. */
  amount: number;
  /** ISO 4217 code, e.g. "USD", "EUR". */
  currency?: string;
  locale?: string;
  eyebrow?: string;
  subtitle?: string;
  /** Text shown instead of the formatted amount. */
  display?: string;
  className?: string;
  /** Slot under the subtitle, e.g. the History Pill. */
  children?: ReactNode;
}

export interface PillProps {
  /** Translucent white fill for use on the green hero. */
  glass?: boolean;
  icon?: string;
  /** Stops it answering but keeps its look. */
  inactive?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

export interface InfoRowProps {
  /** Seconds until stars convert; shown as "3h 45m". */
  secondsLeft?: number;
  children?: ReactNode;
}

export interface CountdownProps {
  seconds?: number;
  /** Tick every second. */
  live?: boolean;
  size?: "large" | "small" | "card";
  /** Caption above the time on the card size. */
  label?: string;
}

export interface HistoryItem {
  date: string;
  amount: number;
  currency?: string;
  status?: "success" | "pending" | "failed";
}
export interface HistoryListProps {
  items: HistoryItem[];
  currency?: string;
  locale?: string;
}

export interface HistoryHeaderProps {
  /** The Back button's label; the flow's ("Back") when left out. */
  back?: string;
  onBack?: () => void;
  /** The title; the flow's ("History") when left out. */
  children?: ReactNode;
}

export interface HistorySheetProps {
  /** The rows; the flow's history when left out. */
  items?: HistoryItem[];
  /** The payout just made, put on top as Today, Pending. */
  paid?: number;
  currency?: string;
  locale?: string;
  onBack?: () => void;
}

export interface StatTileProps {
  label: string;
  value: string;
  /** "star" for the reward star, or an image URL. */
  icon?: string;
}

export interface InlineMessageProps {
  tone?: "danger" | "info";
  children: ReactNode;
}

export interface TabBarProps {
  tabs?: { id: "home" | "cashout" | "history" | "profile"; label: string }[];
  selected?: string;
  onSelect?: (id: string) => void;
}

export interface CashoutSheetProps {
  state?: "earned" | "pending" | "empty" | "success";
  amount?: number;
  currency?: string;
  locale?: string;
  /** Seconds left on the pending countdown. */
  seconds?: number;
  /** Seconds until conversion, for InfoRow (every state but success). */
  secondsLeft?: number;
  live?: boolean;
  /** Cashing out (S3): the primary spins and stays solid; the secondary and the History pill stop answering. */
  loading?: boolean;
  /** At the cap (S2): the red message above the buttons. */
  limitReached?: boolean;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onHistory?: () => void;
}

/* ---------- onboarding ---------- */
export interface MissionRowProps {
  title: ReactNode;
  coins: number;
  state?: "go" | "progress" | "claim" | "claimed";
  progress?: number;
  total?: number;
  onAction?: () => void;
}
export interface MissionCardProps {
  title?: string;
  timer?: string;
  /** Missions done, 0 to 3. */
  done?: number;
  finished?: boolean;
  collapsed?: boolean;
  children?: ReactNode;
}
export interface CoachMarkProps {
  /** The control the hint points at; it stays lit above the dim. */
  target: ReactNode;
  children: ReactNode;
}
export interface RewardCardProps {
  tone?: "welcome" | "congrats" | "boost";
  title?: string;
  subtitle?: string;
  amount?: string;
  cta?: string;
  /** Text link under the card; defaults per tone ("Claim 1,500", "Skip"). */
  dismiss?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}
export interface PopupProps {
  size?: "compact" | "standard" | "hero";
  /** "dark" sets a dark card with white text (default background: the overlay token). */
  card?: "light" | "dark";
  /** Card background, e.g. a gradient. */
  bg?: string;
  /** Header background. */
  headBg?: string;
  head?: ReactNode;
  curve?: boolean;
  eyebrow?: string;
  /** Art that pokes out above the card. */
  over?: ReactNode;
  title?: string;
  text?: string;
  amount?: string;
  action?: string;
  tone?: "claim" | "boost" | "offer";
  /** Adds the Watch ad tag to the button. */
  ad?: boolean;
  dismiss?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
  children?: ReactNode;
}

/* ---------- 2x coins ---------- */
export interface FlipTimerProps {
  /** Seconds left, or six digits "hhmmss". */
  value?: number | string;
  size?: "large" | "small";
}
export interface TimePillProps { children?: ReactNode; }
export interface BoostButtonProps {
  size?: "popup" | "banner";
  onAction?: () => void;
  children?: ReactNode;
}
export interface EventBannerProps {
  state?: "offer" | "active";
  value?: number | string;
  label?: string;
  endsIn?: string;
  /** Offer: Start now. */
  onAction?: () => void;
  /** Active: tapping the banner opens the progress pop-up. */
  onOpen?: () => void;
}
export interface BoostPopupProps {
  state?: "offer" | "active" | "progress" | "over";
  value?: number | string;
  left?: string;
  base?: string;
  total?: string;
  label?: string;
  dismiss?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

type C<P> = (props: P) => JSX.Element;
export interface CashoutComponents {
  Button: C<ButtonProps>;
  AmountHero: C<AmountHeroProps>;
  Pill: C<PillProps>;
  InfoRow: C<InfoRowProps>;
  Countdown: C<CountdownProps>;
  HistoryList: C<HistoryListProps>;
  HistoryHeader: C<HistoryHeaderProps>;
  HistorySheet: C<HistorySheetProps>;
  StatTile: C<StatTileProps>;
  InlineMessage: C<InlineMessageProps>;
  TabBar: C<TabBarProps>;
  CashoutSheet: C<CashoutSheetProps>;
  MissionRow: C<MissionRowProps>;
  MissionCard: C<MissionCardProps>;
  CoachMark: C<CoachMarkProps>;
  RewardCard: C<RewardCardProps>;
  Popup: C<PopupProps> & { art: Record<string, string> };
  FlipTimer: C<FlipTimerProps>;
  TimePill: C<TimePillProps>;
  AdTag: C<{}>;
  BoostTag: C<{}>;
  BoostButton: C<BoostButtonProps>;
  EventBanner: C<EventBannerProps>;
  BoostPopup: C<BoostPopupProps>;
  /** Docs helpers. */
  Copy: C<{ label?: string; code: string }>;
  Demo: C<{ caption?: string; children?: ReactNode }>;
  format: { money(amount: number, currency?: string, locale?: string): string; clock(seconds: number): { text: string; spoken: string } };
  assets: Record<string, string>;
}

declare global {
  interface Window { Cashout: CashoutComponents; }
}
