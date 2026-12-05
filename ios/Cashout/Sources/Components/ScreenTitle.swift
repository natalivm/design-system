import SwiftUI

/// The big title at the top of Events, the Leaderboard, Tasks and the Money Safe ("Exclusive Events", "Weekly Tournament"):
/// the Figma component "Screen title", and HeadTitle in the web app (app/src/ui/screen-head.js, .head-title in
/// app/events.css). It is text, not a picture, drawn the same way as on the web:
///
/// - Baloo 2 ExtraBold, white, 72 Figma pixels, a line per item of `lines` (Figma's Line 1 and Line 2), the lines 82 Figma
///   pixels apart, each line's letters where Figma's box of 113 (Baloo 72's own line height) puts them.
/// - A 5 px black outline outside the letters (palette black).
/// - A hard shadow 4 px down in #0c23cf (palette navy/200): the outlined letters again, in that colour.
///
/// SwiftUI has no outline for text, so the outline is the letters drawn sixteen times around a circle as wide as the outline,
/// in black, and the white letters on top. Sizes are in Figma pixels times `unit`, points per
/// Figma pixel: the screens are 1074 wide in Figma, so on a 393-point-wide phone a pixel is 0.366 points.
struct ScreenTitle: View {
    let lines: [String]
    var unit: CGFloat = 393.0 / 1074.0

    private static let font = "Baloo2-ExtraBold"   // the PostScript name of Baloo2-ExtraBold.ttf, see Info.plist
    private static let shadow = Color(red: 12 / 255, green: 35 / 255, blue: 207 / 255)       // #0c23cf, navy/200

    private var size: CGFloat { 72 * unit }
    private var line: CGFloat { 82 * unit }
    private var lead: CGFloat { (113 - 82) / 2 * unit }   // a line 82 tall starts this far below Figma's box of 113
    private var outline: CGFloat { 5 * unit }
    private var drop: CGFloat { 4 * unit }

    var body: some View {
        ZStack(alignment: .topLeading) {
            outlined.foregroundStyle(Self.shadow).offset(y: drop)
            outlined.foregroundStyle(.black)
            letters.foregroundStyle(.white)
                .padding(outline)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(lines.joined(separator: " "))
        .accessibilityAddTraits(.isHeader)
    }

    /// The lines, each in a box `line` tall with the letters centred in it, as CSS sets a line-height, from `lead` down.
    private var letters: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(lines.enumerated()), id: \.offset) { _, text in
                Text(text)
                    .font(.custom(Self.font, fixedSize: size))
                    .fixedSize()
                    .frame(height: line, alignment: .leading)
            }
        }
        .padding(.top, lead)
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

}

#Preview {
    VStack(alignment: .leading, spacing: 40) {
        ScreenTitle(lines: ["Exclusive", "Events"])
        ScreenTitle(lines: ["Weekly", "Tournament"])
    }
    .padding()
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Color(red: 0.36, green: 0.62, blue: 0.94))
}
