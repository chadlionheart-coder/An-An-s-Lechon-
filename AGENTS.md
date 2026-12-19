# AN-AN'S LECHON MANDAUE
# CANONICAL BASELINE & COMPARTMENTALIZATION GOVERNANCE DOCUMENT

**Status:** CANONICAL BASELINE LOCKED  
**Date Established:** 2026-12-19  
**Authority:** Project Owner  
**Governing Rule:** PROTECT → INSPECT → ISOLATE → AUTHORIZE → MODIFY → VERIFY → PRESERVE → DOCUMENT

---

## 1. CANONICAL BASELINE SPECIFICATION

The application is locked in its verified working state:
- **Framework & Runtime:** React 19 SPA with Vite, Tailwind CSS v4, TypeScript.
- **Backend & Database:** Google Cloud Firestore (`ai-studio-ananslechon-76bcf15d-b6a8-4832-bfaf-1f995f6d67cc`) with real-time snapshot listeners, local offline fallbacks, and security rules.
- **Mapping & Order Tracking:** Google Maps Platform via `@vis.gl/react-google-maps` with kitchen origin, route polylines, and live courier tracking.
- **Landing Architecture:** True clean ONE-PAGE landing layout (Hero showcase with crispy lechon centerpiece, minimized 1-2-3 steps, clean footer).
- **Secondary Flows:** Accessible through dedicated overlay modals (`MenuModal`, `OrderWizardModal`, `CustomerOrderTracker`, `CustomerProfileModal`, `AuthModal`).
- **Header:** Decluttered 3-zone Top Bar Contract (Brand, clean navigation links, Date/Time, Register/Account with cart count, Order Now).

---

## 2. COMPARTMENTALIZED DIRECTORY BOUNDARIES

Every folder, subfolder, and file has a strict single responsibility. Code must remain within its assigned domain boundary.

### `/src/components/layout/`
- **Responsibility:** Global persistent shell components (Header, Navigation).
- **Files:**
  - `Navbar.tsx`: 3-zone top bar contract (Brand wordmark, single-line navigation links, Philippine standard time clock, Register/Account button, and Order Now CTA).
- **Rules:**
  - Do NOT re-introduce dense telemetry pills, duplicate phone pills, or unstyled role selectors into the header.
  - Keep responsive breakpoints aligned with mobile drawer patterns.

### `/src/components/customer/`
- **Responsibility:** All customer-facing features, browsing, ordering, and self-service tracking.
- **Files:**
  - `HeroSection.tsx`: Landing centerpiece presenting the authentic wood-roasted lechon photo, value proposition, direct kitchen call/Viber hotline, and primary Order Now CTA.
  - `MenuModal.tsx`: Tabbed modal catalog integrating product browsing (Whole Lechon, Fiesta Packages, Belly & Lechon Roll, Party Trays), Wood-Roasted Craftsmanship, Rush Service protocol, and Metro Cebu delivery zones.
  - `MenuCatalog.tsx`: Searchable and filterable food menu with size calculators and quick-order actions.
  - `OrderWizardModal.tsx`: Streamlined 3-step ordering wizard (1. Schedule & Additional Orders, 2. Review & RA 11967 Policy Acceptance, 3. Payment selection for Cash in Person, GCash, and Bank Transfer with 50% downpayment calculation).
  - `OrderTrackingMap.tsx`: Interactive Google Maps component displaying Mandaue kitchen origin, destination coordinates, and live simulated rider dispatch.
  - `CustomerOrderTracker.tsx`: Dedicated tracking interface for active orders with real-time status pills and live Google Maps tracking.
  - `CustomerProfileModal.tsx`: Customer profile drawer containing user contact information, delivery address book, and order history.
  - `AuthModal.tsx`: Customer registration and SMS login modal with Google reCAPTCHA bot-protection integration.
  - `CartDrawer.tsx`: Slide-over basket drawer for reviewing selected sizes, party trays, and downpayment terms.
  - `CraftsmanshipTrustSection.tsx`: Preserved reference module containing detailed roasting heritage and dispatch protocol.
- **Rules:**
  - Keep ordering logic synchronized with `OrderContext`.
  - Maintain RA 11967 consumer protection clauses and downpayment calculations.

### `/src/components/admin/`
- **Responsibility:** Internal kitchen, roasting pit, courier dispatch, and store management.
- **Files:**
  - `StaffOperationsDashboard.tsx`: Comprehensive operations dashboard with live queue filters, status transitions, courier dispatch manifests, product photo uploads (device photo gallery with client-side compression), and RA 10173 privacy-compliant CSV exports.
- **Rules:**
  - Preserve staff access controls and data masking (RA 10173).
  - Never alter operational status transitions without prior authorization.

### `/src/components/common/`
- **Responsibility:** Reusable, domain-agnostic UI and infrastructure primitives.
- **Files:**
  - `ErrorBoundary.tsx`: React error boundary catching runtime render exceptions.
  - `OfflineIndicator.tsx`: Unobtrusive connectivity notice with automatic reconnection listeners.
  - `ReCaptchaWidget.tsx`: Interactive checkbox verification widget ensuring bot-proof registration and order submission.
  - `PWAInstallButton.tsx`: Browser PWA install prompt handler.
- **Rules:**
  - No domain or business-specific state inside common primitives.

### `/src/context/`
- **Responsibility:** Global application state providers and persistence synchronization.
- **Files:**
  - `AuthContext.tsx`: User session state, role-based access control (`customer`, `operations_manager`, `super_admin`), simulated SMS OTP verification, and profile management.
  - `OrderContext.tsx`: Firestore real-time collection synchronization, offline state fallbacks, cart management, downpayment calculations, and order status transitions.
- **Rules:**
  - Maintain zero-breakage interfaces for `useAuth` and `useOrders`.
  - Preserve Firestore snapshot subscriptions and error recovery.

### `/src/services/`
- **Responsibility:** Canonical business constants, pricing structures, and seed datasets.
- **Files:**
  - `seedData.ts`: Business contact information (phone numbers, physical address, operating hours), native pig size tiers, delivery rates, and initial menu items.
- **Rules:**
  - Changes to base pricing or delivery fees require project owner authorization.

### `/src/lib/`
- **Responsibility:** Third-party SDK initialization and platform adapters.
- **Files:**
  - `firebase.ts`: Firebase client app and Firestore database initialization.
  - `firestoreErrors.ts`: Firestore security rules error parser and permission diagnostics.
- **Rules:**
  - Protect database configuration and credential loading logic.

### `/src/hooks/`
- **Responsibility:** Reusable React custom hooks.
- **Files:**
  - `useOnlineStatus.ts`: Browser online/offline event listener.
  - `usePWAInstall.ts`: PWA `beforeinstallprompt` lifecycle management.

### `/src/utils/`
- **Responsibility:** Pure functional utilities.
- **Files:**
  - `imageCompressor.ts`: Client-side HTML5 Canvas image resizer and compressor preventing Firestore document quota overflow.

### `/src/types/`
- **Responsibility:** Single source of truth for TypeScript types and interfaces.
- **Files:**
  - `index.ts`: Data models for `Product`, `Order`, `OrderItem`, `CustomerProfile`, `UserRole`, `DeliveryZone`, and payment types.

---

## 3. ZERO-REGRESSION RULES FOR FUTURE ITERATIONS

Before making any future modifications, the engineer MUST:
1. **Inspect before Touching:** Review existing imports and consumers of the target component.
2. **Preserve One-Page Constraint:** Keep the home customer landing view limited to the Hero section and minimized 1-2-3 steps. Do not add sprawling content sections below the steps.
3. **Preserve 3-Step Wizard:** Keep the checkout flow contained to Schedule → Review → Payment.
4. **Preserve Real Integrations:** Keep Firestore real-time persistence and Google Maps order tracking functional.
5. **Preserve Zero-Pill Restraint:** Adhere to clean typographic metadata and uncrowded top bar contracts.

---

## 4. CHANGE LOG

| Date | Change | Scope | Files/Modules | Authorization | Verification | Result |
|---|---|---|---|---|---|---|
| 2026-12-18 | Converted 4-step wizard to 3-step checkout with add-more-orders dropdown | Customer Checkout | `OrderWizardModal.tsx` | Approved | `compile_applet`, `lint_applet` | Verified |
| 2026-12-18 | Integrated Google Maps live order tracking with route polylines | Order Tracking | `OrderTrackingMap.tsx`, `CustomerOrderTracker.tsx` | Approved | `compile_applet`, `lint_applet` | Verified |
| 2026-12-18 | Consolidated menu catalog and heritage details into tabbed modal | Landing Architecture | `MenuModal.tsx`, `MenuCatalog.tsx`, `App.tsx` | Approved | `compile_applet`, `lint_applet` | Verified |
| 2026-12-18 | Established single-page landing layout and removed `section#menu-and-ordering` | Landing Layout | `App.tsx` | Approved | `compile_applet`, `lint_applet` | Verified |
| 2026-12-18 | Decluttered top navigation header and aligned with 3-zone contract | Layout / Header | `Navbar.tsx` | Approved | `compile_applet`, `lint_applet` | Verified |
| 2026-12-19 | Established canonical baseline and compartmentalization protection governance | Project Governance | `AGENTS.md` | Requested | `compile_applet`, `lint_applet` | **BASELINE LOCKED** |
| 2026-12-19 | Implemented 2FA SMS OTP registration, phone biometrics, duplicate account detection, and Super Admin multi-account approval & deletion | Security & Auth | `AuthContext.tsx`, `AuthModal.tsx`, `StaffOperationsDashboard.tsx`, `types/index.ts`, `firestore.rules` | Requested | `compile_applet`, `lint_applet`, `DeployRules` | **VERIFIED** |
