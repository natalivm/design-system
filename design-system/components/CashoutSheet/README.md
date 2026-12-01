# CashoutSheet

The cash-out screen as a system sheet, in six states.

- Earned: Cash out / Keep playing
- Pending and Empty: Play games / Back to home. Pending shows the live countdown only: the conversion row is left out, because it would give the same wait a second time, and it would not follow the clock
- Success: Done (the web sheet also shows Back to home under it; the SwiftUI `CashoutSuccess` does not)
- Cashing out disables the button; Limit reached explains the block
