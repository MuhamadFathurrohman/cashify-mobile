# Cashify

Cashify is a personal finance app for Android built with Expo and React Native. It helps users record spending and income, follow their cash flow, plan monthly budgets, and read simple financial reports.

Transactions can be added manually in the app or sent to a WhatsApp bot, which records them automatically without opening the app.

## What the app does

- **Auth and onboarding** — email and password sign-up, login, and password recovery; guided onboarding with starting balance and WhatsApp bot linking; Android Google Sign-In is implemented for debug builds, with Register runtime verified through onboarding and remaining login scenarios still pending.
- **Dashboard** — balance, monthly income and expense summary, interactive cash flow chart, and recent transactions.
- **Transactions** — create spending or income entries with category, date, account, and notes; browse a date-grouped history with search, type, category, and date filters plus paginated loading; open a detail view, edit, or delete an entry.
- **Budgets** — one monthly budget with per-category limits, warning thresholds, and progress against actual spending.
- **Reports** — 1, 6, and 12 month views with daily and monthly trend charts, category breakdown, insights, savings ratio, and budget realization.
- **Notifications** — an in-app notification center with read state, unread filter, and pagination for daily summaries and budget alerts delivered through WhatsApp.
- **Profile** — edit name, WhatsApp link status, notification preferences, FAQ, and about screen.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Language | TypeScript (strict) |
| Routing | Expo Router |
| Styling | NativeWind 4, Tailwind CSS |
| Server state | TanStack Query |
| Client state | Zustand |
| Forms | React Hook Form, Zod |
| Local storage | Expo Secure Store (tokens, onboarding progress) |
| Animation and gestures | React Native Reanimated, React Native Gesture Handler |
| Graphics | React Native SVG |
| Lists | React Native FlatList |
| Notifications | In-app notification center over HTTP; WhatsApp delivery handled by the backend |
| UI feedback | Ionicons, sonner-native |
| Backend access | REST API, Supabase Realtime, Google Sign-In |
| Tooling | ESLint, TypeScript, Expo CLI, EAS |

The app talks to a separately maintained Cashify backend over HTTP. Supabase Realtime is used only to notify the app that transaction data changed, after which the existing REST queries refetch.
