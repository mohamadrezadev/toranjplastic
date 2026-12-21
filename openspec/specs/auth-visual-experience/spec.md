# auth-visual-experience Specification

## Purpose
TBD - created by archiving change redesign-public-and-auth-experience. Update Purpose after archive.
## Requirements
### Requirement: Branded authentication screens
Login, OTP login, registration, password recovery, password reset, and profile completion screens SHALL use the Hybrid #4 visual layout with clear form hierarchy, labels, input help, generic errors, and links between the flows. On desktop (`> 48rem`), the form panel (`0.9fr`) SHALL appear at the inline-start (right in RTL) and the brand showcase (`1.1fr`) SHALL appear at the inline-end (left in RTL); on mobile (`<= 48rem`, including `360px` and `390px`), the showcase SHALL render first as a compact header (`~156px`) with its frosted glass card hidden and the Canvas sphere positioned in the inline-end corner (`~0.48` opacity) so the form and primary CTA remain immediately usable. The showcase SHALL render an engineering Blueprint grid, pointer spotlight halo, lightweight Canvas 3D Fibonacci dot sphere, 3D tilt frosted glass portal workflow card (`ثبت استعلام مشتری` ← `بررسی فنی و قیمت‌گذاری` ← `دریافت پیش‌فاکتور PDF اختصاصی`), mode-specific Persian copy (`login`, `otp`, `register`, `forgot`, `reset`, `profile`), and an `a[href="/"]` home link, without any location badge («کهریزک، تهران · پورتال B2B»). Branded copy MUST NOT claim unverified services or imply that registration grants privileged access.

#### Scenario: Visitor opens registration
- **WHEN** an unauthenticated visitor opens `/auth/register`
- **THEN** the page SHALL explain the customer account purpose with registration-specific showcase copy, show the existing form fields without a role selector, and provide a clear route to login

#### Scenario: Visitor switches between light and dark themes on auth screens
- **WHEN** `/auth/login`, `/auth/register`, or `/auth/forgot-password` is rendered in `light` or `dark` theme at `360`, `390`, `768`, or `1280` pixel widths
- **THEN** the showcase SHALL use theme-aware `tokens.css` variables (warm slate-teal with dark ink `#1b3135` in Light mode and deep teal with `#f4f3ef` ink in Dark mode, never forced inverse in Light mode) and pass color-contrast checks in both themes

### Requirement: Private, accessible responsive authentication
Authentication pages SHALL stay `noindex, nofollow` and `no-store`, support keyboard and focus-visible interaction, remain Persian RTL in light and dark themes, and fit `360`, `390`, `768`, and `1280` pixel widths without unintended horizontal scrolling. Interactive navigation and recovery links on auth screens SHALL provide at least `36px` (`2.25rem`) touch target height while primary form inputs and submit buttons maintain at least `44px` height. When `prefers-reduced-motion: reduce` is active, the showcase Canvas SHALL draw one static frame on mount, resize, or theme change with zero `requestAnimationFrame` loop, zero pointer tilt, and zero pulse animation.

#### Scenario: Login shows a failure
- **WHEN** a password login fails
- **THEN** the generic error SHALL remain clearly visible and understandable without color alone, while private information and account status remain undisclosed

#### Scenario: Reduced-motion visitor opens auth screen
- **WHEN** a visitor with `prefers-reduced-motion: reduce` opens `/auth/login`
- **THEN** the Canvas dot sphere SHALL render one static frame without a continuous animation loop, and the frosted glass card SHALL have `transform: none` without pointer tilt

#### Scenario: Mobile visitor opens login at 360px or 390px
- **WHEN** an unauthenticated visitor opens `/auth/login` at `360x800` or `390x844`
- **THEN** the compact showcase header (`<= 190px`), form fields, submit button, and `>= 36px` auth links SHALL render without horizontal overflow and with the frosted glass card hidden

