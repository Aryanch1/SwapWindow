# SwapWindow design

## Identity

"The deadline ribbon after the holidays." Deep plum (#3B1032) and
coral (#FF6B57) on warm cream (#FFF8F0), Archivo 700 and 800 display
type, a horizontal calendar ribbon hero with deadline pins, a
timeline list sorted by days left, gift cards with a plum ribbon
strip and coral deadline pin, and top segmented tabs (Windows, Plan,
Coach, History, Settings).

Deliberately distinct from ShovelShare (deep pine and orange,
Bricolage Grotesque, street map board, bottom dock with raised centre
action) and from PipeGuard: no photo hero, no bottom dock, no map or
dashboard grid. The core interaction is time, so the hero is a date
ribbon and every card leads with a big days left number.

## Tokens and components

- Palette: plum primary, coral accent and primary CTA gradient,
  cream surfaces, ribbon pink highlights, semantic ok, warn and
  error soft pairs. One theme color discipline: coral only for
  actions, pins, selected urgency and highlights.
- Type: Archivo display for headlines and big day numbers, system
  body, small quiet uppercase labels.
- Cards 30px radius, sheets 38px, pill buttons and chips, circular
  step bubbles and deadline pins. Two layer frosted glass (outer
  shadow view, inner overflow hidden clip around the blur) so
  Android never paints a hard plate.
- Press: spring scale to about 0.95 with overshoot settle, haptic
  tap on primary actions and chip selection, chips pop when
  selected, bouncing dots plus skeleton lines while the coach
  drafts.
- Custom refresh motif: gift box lid lifting as the ribbon unties.
  Native pull uses the themed control; on web the header gift button
  triggers the same animation.
- Entrance: staggered spring rises on timeline and plan cards.

## Screen inventory and flow

1. Welcome: gift mark, bold headline, exactly four options
   (Continue with Google, Create account with name, email, password
   and confirm match check, Log in with forgot password, Continue
   without an account). Guest is per visit only.
2. Windows: calendar ribbon hero (next 90 days, tappable pins
   highlight the gift in the timeline), add gift form (item, store,
   date, 30/60/90 window, receipt, tags, opened, outcome), deadline
   timeline sorted by days left with mark sorted and remove.
3. Plan: one trip summary grouped by store, ordered action cards
   with step numbers and a per item bring list checklist.
4. Coach: gift chips, message kind chips, optional note, skeleton
   while drafting, result card with LIVE or DEMO badge and tips.
5. History: all gifts plus past actions, one tap reuse highlights
   the gift and shows a notice in place, clear history.
6. Settings: profile picture, display name, email, sign in method,
   password reset, sign out; guest card routes to Welcome; demo
   clear and load; clear history; About reads the version from
   app.json/package.json only.
7. Help: deadline, urgency, bring list, no receipt, overdue and
   demo answers, plus the planning aid disclaimer.

Transitions: tab changes replace with a fade, cards rise with a
stagger, pins and reuse highlight in place so feedback is visible
where the user is looking, checklist rows toggle with a filled
check, the refresh lid lifts and settles with a spring.

## Responsive

Breakpoints at 600 (foldable folded), 840 (tablet and foldable
unfolded, two pane: form beside timeline on Windows, two column
plan grid) and 1280 (desktop shell, max width 1160). Phones 360,
390 and 430 are single column with full width cards. Tap targets at
least 44px, no horizontal scrolling; the ribbon is proportional
inside its card, never a scroll strip.

## Quality and distinctness check

- Welcome: premium (bold display, restraint, pill CTAs); distinct
  (plum gift mark, deadline headline, no photo hero).
- Windows: premium (data hero ribbon, big day numbers, glass form,
  ribbon strip cards); distinct (calendar ribbon plus timeline is
  the identity, unlike a street board or dashboard grid).
- Plan: premium (step bubbles, checklist micro interactions, trip
  summary card); distinct (ordered return queue, not a feed).
- Coach: premium (chips pop, skeleton, badge); distinct (message
  kinds are exchange specific).
- History and Settings: premium glass cards and clear reuse
  feedback; distinct plum and coral treatment throughout.
