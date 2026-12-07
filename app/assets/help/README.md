# Help artwork

The pictures of the Profile, the Help home, All questions, the answers and the chat with Besty (`app/src/screens/help-ui.js`), exported
from the design file's Chatbot page and re-encoded as WebP. They are pictures (shaded art), not vectors, and carry no tokens. The four
icons are SVG and drawn as a mask, so they take the colour of the text around them (`.hp-ic` in `app/help.css`); the arrow, the chevron,
the tick and send are drawn in `help-ui.js` itself (`HelpIcon`).

| File | Where it is used |
|---|---|
| `hero-bg.webp` | the blue picture behind the Help home's hero (Help/Hero) |
| `fox-think.webp` | the thinking fox with its question bubble in the hero |
| `fox-hmm.webp` | the fox of No questions match (Help/No results), on All questions and on an answer that is not there any more |
| `fox-yes.webp`, `fox-no.webp` | the answer's YES! and NO (Help/Feedback, State = Yes and No) |
| `besty.webp` | Besty's face beside its bubbles and the dots, and big in the chat's header (Help/Besty) |
| `profile-head.webp` | the wave picture at the top of the Profile (Help/Profile head) |
| `q-<id>.webp` | each question's picture (Help/Question icon/…): review, accounts, phone, face, coins, provider, games, amazon, legit, details, hotdeals, referral, the ids of `QUESTIONS` in `app/src/core/help.js` |
| `chat.svg` | the speech bubble of Chat now, of the chat button and of Need a hand? Ask Besty (Help/Icon/Chat) |
| `bubble.svg` | the question bubble over the thinking fox, with its ? (Help/Icon/Bubble) |
| `rocket.svg` | the rocket of Learn how to maximize your earnings? (Help/Icon/Rocket) |
| `search.svg` | the magnifier of the search box (Help/Icon/Search) |
