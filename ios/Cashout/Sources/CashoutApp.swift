import SwiftUI

@main
struct CashoutApp: App {
    var body: some Scene {
        WindowGroup { Gallery() }
    }
}

/// Every screen the design system covers, on the backdrops the prototypes use.
/// Tap one to open it full screen; tap the screen to come back.
struct Gallery: View {
    @State private var open: Screen?

    enum Screen: String, CaseIterable, Identifiable {
        case rewardWelcome, rewardCongrats, rewardBoost
        case missionCard, coachMark
        case terms, trustedBy
        case cashEarned, cashEmpty, cashLimit, cashLoading, cashPending, cashHistory, cashSuccess
        case titleEvents, titleLeaderboard

        var id: String { rawValue }

        var group: String {
            switch self {
            case .rewardWelcome, .rewardCongrats, .rewardBoost, .missionCard, .coachMark, .terms, .trustedBy:
                "Onboarding"
            case .titleEvents, .titleLeaderboard:
                "Events and Leaderboard"
            default:
                "Cash out"
            }
        }

        var title: String {
            switch self {
            case .rewardWelcome: "Welcome reward"
            case .rewardCongrats: "Missions complete"
            case .rewardBoost: "2x boost reward"
            case .missionCard: "Missions card"
            case .coachMark: "Coach mark"
            case .terms: "Terms and conditions"
            case .trustedBy: "Trusted by"
            case .cashEarned: "Sheet · Earned"
            case .cashEmpty: "Sheet · Nothing yet"
            case .cashLimit: "Sheet · At the cap"
            case .cashLoading: "Sheet · Cashing out"
            case .cashPending: "Sheet · Converting"
            case .cashHistory: "History"
            case .cashSuccess: "Sheet · Cash out successful"
            case .titleEvents: "Title · Exclusive Events"
            case .titleLeaderboard: "Title · Weekly Tournament"
            }
        }

        /// Which prototype backdrop this sits on, if any.
        var backdrop: String? {
            switch self {
            case .rewardWelcome, .rewardCongrats, .rewardBoost, .missionCard, .coachMark: "below"
            case .cashEarned, .cashEmpty, .cashLimit, .cashLoading, .cashPending, .cashHistory, .cashSuccess: "home-body"
            case .terms, .trustedBy, .titleEvents, .titleLeaderboard: nil
            }
        }
    }

    var body: some View {
        NavigationStack {
            List {
                ForEach(["Cash out", "Onboarding", "Events and Leaderboard"], id: \.self) { group in
                    Section(group) {
                        ForEach(Screen.allCases.filter { $0.group == group }) { screen in
                            Button(screen.title) { open = screen }
                                .foregroundStyle(Color.ink)
                        }
                    }
                }
            }
            .navigationTitle("Cashout")
        }
        .fullScreenCover(item: $open) { screen in
            ZStack {
                if let name = screen.backdrop {
                    Image(name)
                        .resizable()
                        .scaledToFill()
                        .ignoresSafeArea()
                        .accessibilityHidden(true)
                }
                view(for: screen)
            }
            .contentShape(Rectangle())
            .onTapGesture { open = nil }
        }
    }

    @ViewBuilder private func view(for screen: Screen) -> some View {
        switch screen {
        case .rewardWelcome: RewardCard(tone: .welcome, onDismiss: { open = nil })
        case .rewardCongrats: RewardCard(tone: .congrats, onDismiss: { open = nil })
        case .rewardBoost: RewardCard(tone: .boost, onDismiss: { open = nil })

        case .missionCard:
            MissionCard().padding(.horizontal, 7)
        case .coachMark:
            CoachMark(caption: AttributedString(OnboardingFlow.Hints.first), onContinue: { open = nil }) {
                MissionRow(reward: OnboardingFlow.missions[0].reward, task: OnboardingFlow.missions[0].title, status: .claim)
            }

        case .terms: OnboardingStep(step: .terms)
        case .trustedBy: OnboardingStep(step: .trustedBy)

        case .cashEarned: sheet(.earned)
        case .cashEmpty: sheet(.empty)
        case .cashLimit: sheet(.limit)
        case .cashLoading: sheet(.loading)
        case .cashPending: sheet(.pending)
        case .cashHistory: overHome(CashoutHistory(onBack: { open = nil }))
        case .cashSuccess: sheet(.success)

        case .titleEvents:
            VStack { header("events-header", width: 1074, title: ["Exclusive", "Events"], at: CGPoint(x: 53, y: 222), lineHeight: 1.03); Spacer() }
                .ignoresSafeArea(edges: .top)
        case .titleLeaderboard:
            VStack { header("leaderboard-header", width: 1080, title: ["Weekly", "Tournament"], at: CGPoint(x: 52, y: 222), lineHeight: 0.99); Spacer() }
                .ignoresSafeArea(edges: .top)
        }
    }

    /// A header picture with its title where the Figma frame puts it (`at`, in Figma pixels, is the letters' top left; the
    /// title's outline reaches 5 pixels past them). The frame is `width` Figma pixels wide and the picture 434 tall.
    private func header(_ picture: String, width: CGFloat, title: [String], at: CGPoint, lineHeight: CGFloat) -> some View {
        GeometryReader { g in
            let u = g.size.width / width
            ZStack(alignment: .topLeading) {
                Image(picture)
                    .resizable()
                    .scaledToFill()
                    .frame(width: g.size.width, height: 434 * u)
                    .clipped()
                    .accessibilityHidden(true)
                ScreenTitle(lines: title, lineHeight: lineHeight, unit: u)
                    .offset(x: (at.x - 5) * u, y: (at.y - 5) * u)
            }
        }
        .aspectRatio(width / 434, contentMode: .fit)
    }

    private func sheet(_ state: CashoutSheet.State) -> some View { overHome(CashoutSheet(state: state)) }

    /// As the Figma page "Home - Cash out" draws it: the Home dimmed, and the sheet on the bottom, as tall as what it holds.
    private func overHome(_ content: some View) -> some View {
        ZStack(alignment: .bottom) {
            Color.scrim.ignoresSafeArea()
            content
        }
        .ignoresSafeArea(edges: .bottom)
    }
}

#Preview { Gallery() }
