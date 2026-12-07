/* Where a Help part is drawn here, as in the app: the frame is a .screen.hp (help.css), so --u is a Figma pixel of the 1080-wide
   screens, on the page's white (the Help's pages are white, not grey). The parts open other screens in the app; here they do nothing (nav). */
export const HP = { screen: "hp fig go" };   // go: the cards' entrance (events.css, .enter) has played
export const nav = { go() {}, back() {}, replace() {}, path: "/profile/help" };
// the questions' pictures, as the Icon swap of Help/Question card and Help/Answer head offers them
export const ICONS = ["review", "accounts", "phone", "face", "coins", "provider", "games", "amazon", "legit", "details", "hotdeals", "referral"];
