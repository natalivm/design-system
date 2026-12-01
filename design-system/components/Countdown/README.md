# Countdown

Live timer for the wait before stars convert.

- Format 3:14:03, not 03h:14m:03s
- VoiceOver reads "3 hours, 14 minutes, 3 seconds" (the label is on the `<time>` inside the `role="timer"` wrapper)

Two formats. The test is whether the number counts:

| | Use | Where |
|---|---|---|
| Clock | `3:14:03` | It counts in front of the player: Countdown, FlipTimer, the TimePill on the boost, the event banner’s "Ends in" (`23:14:00`), the 15:00 boost. No padding on the first unit, no unit letters, tabular digits, and `role="timer"` with the spoken form as its label (Countdown puts the label on the `<time>` inside). |
| Time left | `3h 45m`, `3d 8h` | It is a span that sits still: InfoRow, the missions card. Two units at most, largest first, no padding, no colons. |

