<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:ui-shadcn-rules -->
# UI Implementation Rules (shadcn-first)

- Use existing `shadcn/ui` components first.
- Do not create custom UI primitives (`Button`, `Input`, `Select`, `Dialog`, `Dropdown`, `NavigationMenu`).
- If a required primitive is missing, add it via `npx shadcn add <component>`.
- Follow existing theme tokens from `app/globals.css` (`primary`, `accent`, `radius`, spacing).
- Keep layouts modern SaaS, minimal, and consistent with current navbar/buttons.
- Before coding UI changes, list which `shadcn` components will be used.
<!-- END:ui-shadcn-rules -->

<!-- BEGIN:i18n-rules -->
# Internationalization (bilingual EL + EN)

- The app is **bilingual** (Greek `el` and English `en`) with **next-intl**; user-facing strings live in `messages/el.json` and `messages/en.json`.
- **Never** add or change visible copy in only one locale: every new key, label, CTA, error, or validation message must exist in **both** `messages/el.json` and `messages/en.json` with the same key path.
- Prefer `getTranslations` / `useTranslations` (or server props from the parent) in components; avoid hard-coded Greek or English in shared UI unless it is non-user-facing (e.g. dev-only).
- If you introduce conditional copy by locale in code (e.g. `locale === "el" ? … : …`), still keep parity: both branches must stay accurate and in sync when requirements change.
<!-- END:i18n-rules -->

<!-- BEGIN:messinian-design-branding-rules -->
# Messinian Stays - Design & Branding Rules

You are an expert Frontend Developer and UI/UX Designer. The goal is to maintain a "Boutique Property Management" aesthetic targeting traditional property owners.

## 1. Typography Style (Modern Heritage)
- **Headings (H1, H2, H3):** Always use a high-quality **Serif** font (e.g., Playfair Display, Lora, or GFS Didot). It should convey trust, authority, and luxury.
- **Body Text & UI Elements:** Use a clean, highly legible **Sans-Serif** font (e.g., Inter, Montserrat, or Open Sans).
- **Hierarchy:** Ensure a clear distinction between Serif headings and Sans-Serif body text to maintain the "Modern Heritage" look.

## 2. Color Palette
- **Primary:** Deep Navy Blue (#0A1F44 or similar) for main buttons, navigation, and core branding.
- **Background:** Stick to clean White (#FFFFFF) or very subtle Off-White (#F8F9FA) to keep the layout "airy" and premium.
- **Accents:** Use subtle greys for secondary elements. Avoid "loud" startup colors (like neon greens or bright purples).

## 3. UI Components
- **Buttons:** 
  - Primary: Solid Navy Blue with white text, slightly rounded corners (not fully pill-shaped, keeping it professional).
  - Secondary: Outlined (Ghost) buttons with a clear border.
- **Spacing:** Use generous white space (padding/margins). Traditional owners should not feel overwhelmed by dense information.
- **Tone:** The UI should feel calm, organized, and reliable.

## 4. Visual Language
- Maintain the use of high-quality isometric illustrations or professional photography.
- Avoid cluttered layouts; prioritize "scannability" and clean lines.
<!-- END:messinian-design-branding-rules -->
