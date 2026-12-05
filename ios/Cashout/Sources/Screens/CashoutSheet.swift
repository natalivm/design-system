import SwiftUI

/// The cash-out sheet, as the Figma page "Home - Cash out" draws it (frames S1 to S5 and D1). One sheet that hugs what it holds and
/// sits on the bottom of the screen: the grabber, the hero (the amount, or the clock while the stars convert), the info row, the red
/// message at the cap, and the two buttons. Its words and numbers are CashoutFlow (generated from design-system/cashout-flow.json, the
/// same ones the web app reads); this file is only how it looks.
struct CashoutSheet: View {
    enum State: String, CaseIterable, Identifiable {
        case earned, empty, limit, loading, pending, success
        var id: String { rawValue }

        var label: String {
            switch self {
            case .earned: "Earned"
            case .empty: "Nothing yet"
            case .limit: "At the cap"
            case .loading: "Cashing out"
            case .pending: "Converting"
            case .success: "Cash out successful"
            }
        }

        /// The flow's sheet for this state: at the cap and while cashing out it is the earned one.
        var sheet: CashoutFlow.Sheet {
            switch self {
            case .earned, .limit, .loading: CashoutFlow.Sheets.earned
            case .empty: CashoutFlow.Sheets.empty
            case .pending: CashoutFlow.Sheets.pending
            case .success: CashoutFlow.Sheets.success
            }
        }

        /// The flow's player for this state, as the Figma frame shows it.
        var scenario: CashoutFlow.Scenario {
            switch self {
            case .earned, .loading: CashoutFlow.Scenarios.earned
            case .limit: CashoutFlow.Scenarios.limit
            case .empty: CashoutFlow.Scenarios.empty
            case .pending, .success: CashoutFlow.Scenarios.waiting
            }
        }
    }

    let state: State
    /// The amount to show; nil shows the scenario's (the payout just made on the success sheet).
    var amount: Double? = nil
    /// The converting sheet's clock, in seconds; nil shows the scenario's.
    var secondsLeft: Int? = nil
    /// The Home's Convert in, as the info row says it.
    var convert: String = "3h 45m"
    var onPrimary: () -> Void = {}
    var onSecondary: () -> Void = {}
    var onHistory: () -> Void = {}

    private var sheet: CashoutFlow.Sheet { state.sheet }
    private var cashing: Bool { state == .loading }

    var body: some View {
        SheetBody {
            if sheet.showsClock { countdown } else { hero }
            if sheet.showsInfo { InfoRow(convert: convert) }
            if state == .limit { LimitMessage() }
            VStack(spacing: 8) {
                Button(action: onPrimary) {
                    HStack(spacing: 8) {
                        if cashing { ProgressView().tint(Color.onAccent) }
                        Text(cashing ? CashoutFlow.cashing : sheet.primary)
                    }
                    .font(.ds(.headline))
                    .foregroundStyle(Color.onAccent)
                    .frame(maxWidth: .infinity)
                    .frame(height: Size.controlHeight)
                    .background(Color.blue500, in: Capsule())
                }
                .buttonStyle(.plain)
                .disabled(cashing)   // stays solid, as Figma draws it (S3)

                if let secondary = sheet.secondary {   // the success sheet has Done alone
                    Button(secondary, action: onSecondary)
                        .font(.ds(.headline))
                        .foregroundStyle(Color.link)
                        .frame(minHeight: Size.hitTarget)
                        .padding(.horizontal, 20)
                        .buttonStyle(.plain)
                        .disabled(cashing)
                }
            }
        }
    }

    /// AmountHero: the reward gradient, or navy when there is nothing to cash out.
    private var hero: some View {
        let money = state == .success ? (amount ?? state.scenario.paid ?? 0) : (amount ?? state.scenario.balance)
        return VStack(spacing: 8) {
            Text(sheet.eyebrow)
                .font(.ds(.callout))
            Text(CashoutFlow.money(money))
                .font(.ds(.amount))
                .tracking(-0.5)
                .contentTransition(.numericText())
            if let sub = sheet.sub {
                Text(sub)
                    .font(.ds(.subheadline))
                    .opacity(0.9)
            }
            if sheet.showsHistory {
                Button(action: onHistory) {
                    HStack(spacing: 4) {
                        Image("history")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 16, height: 16)
                        Text(CashoutFlow.historyPill)
                    }
                    .font(.ds(.caption))
                    .frame(height: Size.pillHeight)
                    .padding(.horizontal, 12)
                    .background(Color.white.opacity(0.2), in: Capsule())
                    .frame(minHeight: Size.hitTarget)   // a 44 pt target around the 32 pt pill
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .disabled(cashing)
                .padding(.vertical, -6)   // the extra target does not push the hero apart: the pill sits 8 under the subtitle
            }
        }
        .foregroundStyle(Color.onAccent)
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity)
        .padding(.vertical, 24)
        .padding(.horizontal, 20)
        .background(heroFill, in: RoundedRectangle(cornerRadius: Radius.xl, style: .continuous))
    }

    private var heroFill: AnyShapeStyle {
        state == .empty ? AnyShapeStyle(Color.navy900) : AnyShapeStyle(LinearGradient.reward)
    }

    /// Countdown: the converting sheet's clock, in the Large Title style.
    private var countdown: some View {
        let left = secondsLeft ?? state.scenario.wait
        return VStack(spacing: 8) {
            Text(sheet.eyebrow)
                .font(.ds(.subheadline))
                .opacity(0.85)   // as Figma's Countdown card sets its caption
            Text(CashoutFlow.clock(left))
                .font(.ds(.largeTitle))
                .monospacedDigit()   // it ticks: the digits keep their places
                .contentTransition(.numericText(countsDown: true))
        }
        .foregroundStyle(Color.onAccent)
        .frame(maxWidth: .infinity)
        .padding(.vertical, 24)
        .padding(.horizontal, 20)
        .background(Color.navy900, in: RoundedRectangle(cornerRadius: Radius.xl, style: .continuous))
        .accessibilityElement(children: .combine)
    }
}

/// The white sheet the cash-out is drawn on: top corners of 32, the grabber inside it, 24 between its parts, and 32 under the last one.
struct SheetBody<Content: View>: View {
    @ViewBuilder var content: Content

    var body: some View {
        VStack(spacing: 24) {
            Capsule()
                .fill(Color.grabber)
                .frame(width: 36, height: 5)
                .accessibilityHidden(true)
            content
        }
        .padding(.top, 5)
        .padding(.horizontal, 16)
        .padding(.bottom, 32)
        .frame(maxWidth: .infinity)
        .background(Color.surface)
        .clipShape(UnevenRoundedRectangle(topLeadingRadius: 32, topTrailingRadius: 32, style: .continuous))
    }
}

/// InfoRow: the bulb, and when the stars next turn into rewards (the time in bold).
struct InfoRow: View {
    var convert: String = "3h 45m"

    private var text: AttributedString {
        var a = AttributedString(CashoutFlow.info(convert: convert))
        if let r = a.range(of: convert + ".") { a[r].font = .ds(.subheadline).bold() }
        return a
    }

    var body: some View {
        HStack(spacing: 12) {
            Circle()
                .fill(Color.green700)
                .frame(width: Size.iconTile, height: Size.iconTile)
                .overlay {
                    Image("tip-bulb")   // Figma's Icon/Tip
                        .resizable()
                        .scaledToFit()
                        .frame(width: 18, height: 28.2)
                }
                .accessibilityHidden(true)
            Text(text)
                .font(.ds(.subheadline))
                .foregroundStyle(Color.ink)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.vertical, 12)
        .padding(.horizontal, 16)
        .background(Color.surfaceInfo, in: RoundedRectangle(cornerRadius: Radius.lg, style: .continuous))
    }
}

/// The red message at the cap.
struct LimitMessage: View {
    var body: some View {
        HStack(alignment: .top, spacing: 8) {
            Image(systemName: "exclamationmark.circle")
                .font(.system(size: 17, weight: .medium))
                .frame(width: 20, height: 20)
                .accessibilityHidden(true)
            Text(CashoutFlow.limit)
                .font(.ds(.subheadline))
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .foregroundStyle(Color.danger)
        .padding(.vertical, 12)
        .padding(.horizontal, 16)
        .background(Color.dangerSurface, in: RoundedRectangle(cornerRadius: Radius.md, style: .continuous))
        .accessibilityElement(children: .combine)
    }
}

/// What the sheet shows behind the History pill (Figma H1, and H2 after a payout): HistoryHeader over HistoryList.
struct CashoutHistory: View {
    /// The payout just made, shown first as Today, Pending.
    var paid: Double? = nil
    var onBack: () -> Void = {}

    private var rows: [CashoutFlow.History.Entry] {
        (paid.map { [CashoutFlow.History.Entry(date: CashoutFlow.History.today, status: "pending", amount: $0)] } ?? []) + CashoutFlow.History.entries
    }

    private func tint(_ status: String) -> Color {
        switch status {
        case "paid": .success
        case "failed": .danger
        default: .inkSecondary
        }
    }

    var body: some View {
        SheetBody {
            ZStack {
                Text(CashoutFlow.History.title)
                    .font(.ds(.headline).weight(.bold))
                    .foregroundStyle(Color.ink)
                    .accessibilityAddTraits(.isHeader)
                HStack {
                    Button(CashoutFlow.History.back, action: onBack)
                        .font(.ds(.caption))
                        .foregroundStyle(Color.ink)
                        .frame(height: Size.pillHeight)
                        .padding(.horizontal, 14)
                        .background(Color.surfaceGrouped, in: Capsule())
                        .frame(minHeight: Size.hitTarget)
                        .contentShape(Rectangle())
                        .buttonStyle(.plain)
                    Spacer()
                }
            }
            .frame(height: Size.hitTarget)

            VStack(spacing: 0) {
                ForEach(Array(rows.enumerated()), id: \.offset) { index, row in
                    if index > 0 {
                        Rectangle().fill(Color.separator).frame(height: 1).padding(.leading, 16)
                    }
                    HStack(spacing: 12) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(row.date).font(.ds(.headline)).foregroundStyle(Color.ink)
                            Text(CashoutFlow.History.label(row.status)).font(.ds(.footnote)).foregroundStyle(tint(row.status))
                        }
                        Spacer(minLength: 0)
                        Text(CashoutFlow.money(row.amount))
                            .font(.ds(.headline))
                            .foregroundStyle(Color.ink)
                    }
                    .padding(.vertical, 12)
                    .padding(.horizontal, 16)
                    .accessibilityElement(children: .combine)
                }
            }
            .background(Color.surfaceGrouped, in: RoundedRectangle(cornerRadius: Radius.lg, style: .continuous))
        }
    }
}

#Preview("Earned") { VStack { Spacer(); CashoutSheet(state: .earned) }.background(Color.scrim).ignoresSafeArea(edges: .bottom) }
#Preview("At the cap") { VStack { Spacer(); CashoutSheet(state: .limit) }.background(Color.scrim).ignoresSafeArea(edges: .bottom) }
#Preview("Converting") { VStack { Spacer(); CashoutSheet(state: .pending) }.background(Color.scrim).ignoresSafeArea(edges: .bottom) }
#Preview("Success") { VStack { Spacer(); CashoutSheet(state: .success) }.background(Color.scrim).ignoresSafeArea(edges: .bottom) }
#Preview("History") { VStack { Spacer(); CashoutHistory(paid: 2.81) }.background(Color.scrim).ignoresSafeArea(edges: .bottom) }
