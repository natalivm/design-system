import SwiftUI

/// The big title at the top of Events and the Leaderboard ("Exclusive Events", "Weekly Tournament"): the Figma component
/// "Screen title", and HeadTitle in the web app (app/src/ui/screen-head.js, .head-title in app/events.css). It is text, not a
/// picture, drawn the same way as on the web:
///
/// - Baloo 2 ExtraBold, white, 82 Figma pixels, a line per item of `lines`, the lines `lineHeight` apart (1.03 on Events,
///   0.99 on the Leaderboard).
/// - A 5 px outline outside the letters in a gradient, #0c9abd at the top to #1e3191 at the bottom (Figma's #09e2fa to
///   #253db5 under its 20% black), at CSS's 164 degrees.
/// - A hard shadow 4 px down in #0c23cf: the outlined letters again, in that colour.
///
/// SwiftUI has no outline for text, so the outline is the letters drawn sixteen times around a circle as wide as the outline,
/// with the gradient showing through them, and the white letters on top. Sizes are in Figma pixels times `unit`, points per
/// Figma pixel: the screens are 1074 wide in Figma, so on a 393-point-wide phone a pixel is 0.366 points.
struct ScreenTitle: View {
    let lines: [String]
    var lineHeight: CGFloat = 1.03
    var unit: CGFloat = 393.0 / 1074.0

    private static let font = "Baloo2-ExtraBold"   // the PostScript name of Baloo2-ExtraBold.ttf, see Info.plist
    private static let shadow = Color(red: 12 / 255, green: 35 / 255, blue: 207 / 255)       // #0c23cf
    private static let stops: [Gradient.Stop] = [
        .init(color: Color(red: 12 / 255, green: 154 / 255, blue: 189 / 255), location: 0.08), // #0c9abd
        .init(color: Color(red: 30 / 255, green: 49 / 255, blue: 145 / 255), location: 0.82),  // #1e3191
    ]

    private var size: CGFloat { 82 * unit }
    private var outline: CGFloat { 5 * unit }
    private var drop: CGFloat { 4 * unit }

    var body: some View {
        ZStack(alignment: .topLeading) {
            outlined.foregroundStyle(Self.shadow).offset(y: drop)
            outlined.foregroundStyle(Color.clear)
                .overlay {
                    GeometryReader { g in
                        let ends = Self.cssGradient(degrees: 164, in: g.size)
                        LinearGradient(stops: Self.stops, startPoint: ends.start, endPoint: ends.end)
                    }
                    .mask { outlined }
                }
            letters.foregroundStyle(.white)
                .padding(outline)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(lines.joined(separator: " "))
        .accessibilityAddTraits(.isHeader)
    }

    /// The lines, each in a box `lineHeight` tall with the letters centred in it, as CSS sets a line-height.
    private var letters: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(lines.enumerated()), id: \.offset) { _, line in
                Text(line)
                    .font(.custom(Self.font, fixedSize: size))
                    .tracking(-0.01 * size)
                    .fixedSize()
                    .frame(height: size * lineHeight, alignment: .leading)
            }
        }
    }

    /// The letters with the outline round them: copies of the letters around a circle `outline` wide, and the letters.
    private var outlined: some View {
        ZStack(alignment: .topLeading) {
            ForEach(0..<16, id: \.self) { i in
                let a = Double(i) * .pi / 8
                letters.offset(x: outline * cos(a), y: outline * sin(a))
            }
            letters
        }
        .padding(outline)
    }

    /// CSS's linear-gradient(<degrees>deg, …) over a box this size, as SwiftUI's start and end points: 0 degrees points up,
    /// 90 to the right, and the gradient line is as long as the box needs for its corners to meet the first and last stop.
    static func cssGradient(degrees: Double, in box: CGSize) -> (start: UnitPoint, end: UnitPoint) {
        guard box.width > 0, box.height > 0 else { return (.top, .bottom) }
        let a = degrees * .pi / 180, dx = sin(a), dy = -cos(a)
        let half = (abs(box.width * dx) + abs(box.height * dy)) / 2
        func at(_ k: Double) -> UnitPoint {
            UnitPoint(x: (box.width / 2 + dx * half * k) / box.width, y: (box.height / 2 + dy * half * k) / box.height)
        }
        return (at(-1), at(1))
    }
}

#Preview {
    VStack(alignment: .leading, spacing: 40) {
        ScreenTitle(lines: ["Exclusive", "Events"])
        ScreenTitle(lines: ["Weekly", "Tournament"], lineHeight: 0.99)
    }
    .padding()
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Color(red: 0.36, green: 0.62, blue: 0.94))
}
