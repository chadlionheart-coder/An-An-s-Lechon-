# An-An’s Lechon — Ordering Website / Mobile App Planning Prompt
**Working draft for review and iteration — not yet an implementation request**

## 1. Purpose and workflow

Use this document as the initial product brief for Google AI Studio. First, analyze and refine the requirements, identify missing business decisions, and propose a phased plan. **Do not generate or modify a production app until the owner approves the plan.**

The goal is a clean, modern, fast, mobile-first ordering website/app for An-An’s Lechon, with a responsive desktop dashboard for the Super Admin and Operations Manager.

### Strict preservation / approval protocol
- Do not change, remove, refactor, or add functionality to an existing codebase unless explicitly authorized.
- If an existing project is supplied, inspect its current architecture, files, features, data model, and integrations first.
- Before implementation, present a concise plan listing proposed features, affected files, data flow, security/privacy considerations, risks, and testing.
- Stop and wait for approval before coding.
- Keep new features modular. Preserve unrelated functionality and existing records.
- Never claim a feature is tested or working unless it was actually tested.

## 2. Public-source information found so far

The provided Facebook URL is a **Facebook group media URL**:
https://www.facebook.com/groups/4275439872770437/media

Directly extracting every post, photo, caption, menu, and price from that media tab was not possible in this research pass. Facebook may require login or group membership. Do not represent the following as a verified complete scrape of that group.

A public indexed listing titled **“An-Ans Lechon - CEBU”** appears to match the business. It lists:

- Business name: An-Ans Lechon - CEBU / An-An’s Lechon
- Marketing phrase: “The Crispiest and Tastiest Lechon in MANDAUE CITY, CEBU!”
- Location: FBS Compound, Admacor, Maguikay, Mandaue City, Cebu
- Publicly listed mobile numbers: 0922 693 8209; 0956 265 7888; 0927 607 3317; 0969 270 0815
- Publicly listed landline numbers: 239 6094; 516 2651; 516 2920 (confirm formatting and validity)
- Listed Facebook contact/name: Mary Ann C. Seno; Meta Business: An-An’s Lechon
- Posts mention whole lechon and lechon packages for daily booking, rush orders, early bookings, bulk orders/discounts, and available kakanin/snacks.
- Indexed snack/menu mentions include bilao ₱800, banana cake ₱200, puto cheese ₱100, and putchenta ₱100. These are **unverified, possibly time-sensitive listings** and must not automatically become live app prices.
- A public listing also shows a whole lechon order worth ₱12,000 and ₱7,000 in a customer/event post; these are examples of past orders, not a price list.

**Source for this preliminary listing:** https://www.foodbevg.com/PH/Mandaue-City/113629341338480/An-Ans-Lechon---CEBU

### Verification required before launch
Ask the business owner to confirm:
- Official display name, logo, tagline, brand colors, current product/menu photos
- Current whole lechon sizes, weights, prices, serving estimates, and availability
- Current lechon package sets, inclusions, portion counts, customization options, and prices
- Snacks, kakanin, food trays, add-ons, bulk discounts, and seasonal pricing
- Rush-order minimum preparation time, cut-off times, maximum rush capacity, and rush fee if any
- Delivery coverage, delivery fee rules, pickup point, and pickup instructions
- Official business contact numbers, email, payment accounts, and customer support hours
- Whether displayed prices include taxes, packaging, delivery, and other charges
- Whether the Facebook group and public listing are in fact the business’s official pages

Do not scrape, publish, or import private customer information, personal payment screenshots, or identifiable customer photos/reviews without appropriate permission. Public-source material should be reviewed by the owner before publication.

## 3. Customer ordering form

Build a short, guided, mobile-friendly order form. Include the following requested fields and make them clear, required/optional as appropriate:

- **Name** — customer account name and/or recipient name; clarify which is being entered
- **Price** — calculated from the selected menu item, options, quantity, and delivery fee; do not allow customers to freely overwrite the official price
- **Whole Lechon alone or Lechon Package** — product type selector, followed by relevant product/size/set choices
- **Date** — order date / event date
- **Time** — requested pickup or delivery time; show available time slots and preparation limits
- **Address** — saved customer address and order-specific destination
- **Pick-up or Deliver** — selection; if delivery, capture full delivery address, landmark, recipient, and recipient contact number
- **Contact no.** — verified primary cellphone number plus optional additional numbers

Also capture:
- Full customer name
- Personal email address
- Customer’s complete default address
- “Ordering for someone else?” toggle; if yes, collect recipient full name, delivery address, landmark, and recipient cellphone number
- Product, size/package/set, quantity, add-ons, notes, and any approved customization
- Order type: rush order, reservation, or advance booking
- Requested date/time and confirmed date/time
- Pickup/delivery method and delivery fee
- Item subtotal, fees, required deposit, amount paid, balance due, and final total
- Payment method and payment reference
- Payment proof upload
- Required policy acknowledgement and order summary confirmation

## 4. Customer accounts and loyalty experience

### Account access
- Customers register and sign in using their personal cellphone number.
- Use secure OTP/SMS verification where a suitable provider and budget are approved. Do not treat a phone number alone as secure authentication.
- Allow one customer profile to hold multiple verified cellphone numbers, with one designated primary number.
- Include personal email, full name, default address, saved delivery addresses, order history, receipts, and account settings.
- Allow customers to update their own profile and addresses while keeping order snapshots intact.
- Do not expose one customer’s personal data, orders, reviews, or payment records to another customer.
- Provide account recovery, number-change verification, session logout, and basic account protection.

### Loyal customers
- Dedicated loyalty/repeat-customer area with order history and easy reordering.
- Customer reviews and testimonials section, with moderation and permission controls.
- Show verified-purchase indicators where technically possible.
- Optional future loyalty points, repeat-order perks, referral codes, or birthday/event reminders. Treat these as proposed enhancements, not initial required features.

### New customers
- Clear registration/onboarding flow using verified cellphone number.
- Collect only information needed for account creation, order processing, delivery, payment confirmation, customer support, and lawful recordkeeping.
- Explain the privacy notice and obtain required acknowledgements before collecting personal information.

## 5. Menu and product browsing

Create an attractive menu catalog with:
- Whole lechon by size/weight and current price
- Whole lechon packages with itemized inclusions
- Lechon belly or other products only if the owner confirms they are offered
- Food trays, kakanin, snacks, add-ons, and bulk orders only if confirmed
- Product photographs, short descriptions, servings/portion guidance, price, availability, and lead-time
- Clear “Starting at” labels only when the lowest applicable price and conditions are accurate
- Search/filter by product type, budget, servings, date availability, and package
- “Build a package” or dish substitution only if operations can support and price it accurately
- Availability calendar or time-slot selection, connected to production capacity
- Holiday/event pricing and temporary menu notices controlled by admin

Do not invent product names, sizes, ingredients, serving counts, or prices. Use editable admin-managed menu data.

## 6. Order types, priority, and status tracking

Support three order types:

1. **Rush / emergency order** — requested within a short time window; show preparation requirements and availability. The system should flag it for staff review, not automatically promise fulfillment.
2. **Reservation** — an order held for a specified future date/time.
3. **Advance booking** — an order placed well ahead of the requested date/time.

The system must calculate urgency based on time remaining, order type, payment status, preparation lead time, delivery/pickup, and staff-defined priority. Use clear priority labels, not just color.

### Customer order status
Suggested statuses:
- Draft / Cart
- Submitted — Awaiting Review
- Awaiting Payment / Deposit
- Payment Proof Submitted
- Payment Under Review
- Confirmed
- Scheduled / Reserved
- Preparing
- Ready for Pickup
- Out for Delivery
- Delivered / Picked Up
- Completed
- Cancellation Requested
- Cancelled
- Rebooking Requested
- Rebooked
- Needs Customer Response
- Issue / Support Review

Only authorized staff should move an order into confirmed, preparation, delivery, completion, cancellation, or refund states. Keep a timestamped order-status history.

## 7. Payment confirmation and proof upload

- Offer owner-configured payment methods such as GCash, bank transfer, or other approved online payment systems.
- Display the official payment account name and payment instructions clearly.
- Provide a dedicated secure upload field for the customer’s payment screenshot/receipt.
- Capture payment amount, date/time, transaction/reference number, payment method, and related order ID.
- Show a clear upload success state and allow a customer to replace proof while payment is still under review.
- Staff must manually verify proof unless a genuine payment gateway integration is implemented.
- Never mark an order as paid merely because an image was uploaded.
- Store payment proof privately; do not expose it in public reviews, customer pages, or Google Sheets.
- Limit access to payment evidence to authorized roles and retain it only as long as needed under an approved retention policy.
- Maintain a payment ledger with submitted, verified, rejected, refunded, and balance statuses, plus reviewer and timestamps.

## 8. Reservation, advance-booking, deposit, cancellation, and rebooking rules

The business wants customers to pay **100% or at least 50% of the order total** to confirm reservations and advance bookings. Configure the deposit requirement per order type or product, subject to owner approval.

Proposed clear customer-facing wording for review:

> **Reservation and Advance Booking Payment Policy**
>
> A reservation or advance booking is confirmed only after the required payment has been received and verified. The required payment may be the full order amount or a deposit of at least 50% of the confirmed total, as stated in the order summary.
>
> Lechon and food packages are prepared to order. Confirmed bookings require ingredient purchasing, preparation scheduling, staffing, and other operating commitments. Cancellation or rebooking may therefore result in a charge for documented, reasonable costs already incurred or a clearly disclosed cancellation/rebooking fee agreed to at the time of booking.
>
> Before submitting payment, please review your order details, event date, time, pickup/delivery method, and address carefully. A request to cancel or change a confirmed order must be submitted through your account and will be reviewed by the business.
>
> Any amount retained or refunded will be determined under the displayed order terms and applicable law. The business will not apply this policy to avoid its own responsibility for an unfulfilled, defective, or non-conforming order.

### Important policy design / legal review
The owner’s desired rule is that customers who cancel or rebook lose their payment because the business incurs operating costs. Do **not** implement an unconditional “all payments are forfeited in every circumstance” clause without local legal review. Philippine e-commerce law recognizes cancellation conditions and fees in certain cases, while also preserving consumer remedies where the merchant fails to fulfill or conform to the order. A more defensible system should:
- Clearly disclose the cutoff times, deposit requirement, cancellation/rebooking fee or cost basis, and refund conditions before payment
- Require a separate checkbox acknowledgement and store its timestamp and policy version with the order
- Distinguish customer-initiated cancellation from business-initiated cancellation, non-fulfillment, delivery failure, and product defects
- Allow staff to record actual committed costs and approve any amount retained/refunded
- Provide an accessible support/complaint route and a written decision
- Have the final policy reviewed by a Philippine legal professional before launch

Relevant reference: Internet Transactions Act, RA 11967, Sections 19–20: https://lawphil.net/statutes/repacts/ra2023/ra_11967_2023.html

## 9. Required customer acknowledgement

Use an unchecked required checkbox before placing a reservation or advance booking:

> I confirm that I have reviewed the product, price, order date and time, pickup/delivery details, payment requirement, and the Reservation, Cancellation, and Rebooking Policy. I understand that a confirmed made-to-order food booking may involve preparation and operating costs, and that cancellation or rebooking may incur the disclosed fee or reasonable costs under the agreed terms and applicable law. I understand that my order is not confirmed until the business verifies the required payment and confirms the booking.

Store policy version, customer ID, order ID, timestamp, and acknowledgement result. Display the exact policy accepted by the customer in their order details.

## 10. Super Admin and Operations Manager dashboards

### Roles and permissions
- **Super Admin:** full system configuration, staff accounts/roles, menu/prices, order oversight, payment review, policy settings, reporting, integrations, audit log, and business settings.
- **Operations Manager:** daily order and customer service operations, order review/status updates, payment proof review if authorized, issue resolution, customer communication, delivery/pickup coordination, and operational reports.
- Super Admin can create, assign, deactivate, or revoke Operations Manager access.
- Use least-privilege permissions and server-side access enforcement. Hiding a button in the interface is not sufficient security.
- Log sensitive actions: staff identity, action, order/customer record, timestamp, and old/new values where appropriate.

### Dashboard tabs and work queues
Create dedicated tabs/filters for:
- **Emergency / Rush Orders** — top priority, ordered by urgency and time remaining
- **Reservations**
- **Advance Bookings**
- **New Orders / Awaiting Review**
- **Awaiting Payment**
- **Payment Proof Submitted / Payment Verification**
- **Confirmed Orders**
- **Ongoing / Preparing**
- **Ready for Pickup**
- **Out for Delivery**
- **Delivered / Picked Up**
- **Completed Orders**
- **Cancellation / Rebooking Requests**
- **Customer Concerns / Support Issues**
- **Customers / Loyal Customers**
- **Reviews / Moderation**
- **Menu / Product Availability**
- **Reports / Google Sheets**
- **Staff / Roles** (Super Admin only)
- **Settings / Audit Log** (Super Admin only)

### Order priority display
- Put urgent orders and deadlines first.
- Show order ID, customer name, primary contact, order type, date/time, time remaining, product/package, total, payment status, pickup/delivery, address summary, and current status.
- Use priority labels and accessible visual cues (e.g. Critical, Due Soon, Scheduled, Normal); do not rely on color alone.
- Make customer/order details open in a dedicated record view with a timeline and staff notes.
- Provide filters, search, sorting, pagination, and quick actions.
- Dashboard must work well on laptops/desktops and remain usable on tablets.

## 11. Customer support and operational tools

- Internal notes separate from customer-visible messages.
- Customer issue categories: order details, payment, timing, delivery, product, cancellation/rebooking, account, other.
- Track assigned staff member, severity, status, last response, and resolution.
- Customer contact history tied to the order/customer profile.
- Notifications for order submission, payment proof, payment verification/rejection, confirmation, schedule changes, preparing, ready, delivery, completion, and support replies.
- Notifications may use in-app/email/SMS channels only after provider, cost, consent, and deliverability are confirmed.
- Include templated messages but allow staff to review before sending.
- Add an order capacity / production calendar to prevent accepting more orders than the business can reasonably fulfill.

## 12. Google Sheets reporting integration

Provide an admin-controlled integration setup for weekly, monthly, and yearly records.

### Setup
- Connect to a designated Google account/Sheet through secure Google OAuth or an approved Google API method.
- Do not ask users to paste passwords or expose service-account secrets in browser code.
- Super Admin configures integration; Operations Manager can access reports only if permission is granted.
- Show connection status, last successful sync, errors, and a “Sync now” option.
- Use a backend/server-side integration for credentials and access tokens; never put private credentials in client-side code.
- Provide CSV export as a fallback if Sheets integration is not configured.

### Suggested report tabs
- Orders
- Payments and Balances
- Weekly Summary
- Monthly Summary
- Yearly Summary
- Product / Package Performance
- Rush Orders
- Reservations and Advance Bookings
- Delivery / Pickup Summary
- Cancellation / Rebooking Summary
- Customer Repeat Orders
- Customer Issues / Resolution
- Revenue and Order Counts

### Metrics
- Order count and gross sales by period
- Amount received, balance due, refunds, and payment verification status
- Product/package mix and quantities
- Rush vs reservation vs advance-booking volumes
- Pickup vs delivery mix and delivery charges
- Average order value
- Repeat-customer count and reorder rate
- Cancellation/rebooking counts and approved fees/costs
- On-time completion rate, if the system captures reliable timestamps
- Support issues and resolution time

Google Sheets should receive only the minimum necessary business/reporting data. Avoid exporting phone numbers, full addresses, payment screenshots, or unnecessary personal data by default. Allow an owner-approved detailed export only where there is a legitimate business need and appropriate access control.

## 13. Design, brand, and user experience

- First inspect the supplied Facebook page/group visuals and owner-provided logo/photos; do not guess the brand palette if the source is inaccessible.
- Match the existing business identity and use subtle pastel accents suitable for a warm, appetizing food brand.
- Proposed visual direction: warm cream/off-white background, restrained pastel peach or blush, muted sage/green, soft golden accent, dark readable text, and food photography with natural color. Treat this as a proposal until actual brand colors are confirmed.
- Clean, modern, welcoming, trustworthy, uncluttered interface.
- Mobile-first layout, thumb-friendly buttons, short forms, clear progress steps, and minimal typing.
- Customer flow should be fast: Browse → Choose product → Date/time → Pickup/delivery → Customer details → Payment → Confirmation.
- Show a persistent order summary and total before payment.
- Use responsive layouts for customer mobile screens and admin desktop screens.
- Optimize image sizes, lazy-load menu photos, avoid unnecessary animation, and keep interactions snappy.
- Include accessible contrast, readable text, keyboard navigation, clear error messages, loading indicators, and empty states.
- Provide a friendly landing page with menu, ordering CTA, how it works, business story, customer reviews, delivery/pickup information, FAQs, and contact/support.
- Use tasteful pastel styling without reducing readability or making food photography look unnatural.

## 14. Security, privacy, and reliability requirements

- Follow the principles of transparency, legitimate purpose, proportionality, and security for customer data under the Philippine Data Privacy Act (RA 10173).
- Provide a clear Privacy Notice explaining what is collected, why, who can access it, retention, customer rights, and contact for privacy concerns.
- Collect only necessary customer data and define a retention/deletion process.
- Secure authentication, role-based authorization, server-side validation, protected uploads, file type/size limits, and safe handling of payment evidence.
- Never store passwords in plain text.
- Avoid public URLs for private payment screenshots or sensitive customer records.
- Protect against unauthorized access, duplicate orders, accidental double payment records, and duplicate report rows.
- Keep order and payment audit trails.
- Back up business records and test restoration.
- Show clear error and retry states; never silently discard an order or payment upload.
- Make the order submission idempotent where possible so a customer tapping twice does not create duplicate orders.
- Do not claim background notifications, SMS OTP, payment gateway, or Google Sheets sync works unless the relevant service is configured and tested.

## 15. Suggested implementation phases

1. **Discovery and owner confirmation:** confirm business identity, menu, prices, policies, delivery areas, payment methods, capacity, and branding.
2. **Prototype / UI design:** mobile customer flow, desktop admin dashboard, order tabs, status model, and policy screens; use sample data only.
3. **Core ordering MVP:** menu, customer account/OTP plan, order form, order summary, order submission, admin review, order status, payment proof upload.
4. **Operations workflow:** rush/reservation/advance booking queues, customer support, status timeline, role permissions, cancellation/rebooking workflow, audit log.
5. **Reporting:** CSV first if useful; then secure Google Sheets integration and weekly/monthly/yearly summaries.
6. **Hardening and testing:** privacy/security, mobile responsiveness, load/performance, order duplication, payment review, role access, policy acknowledgement, report sync, backups, and restore test.
7. **Launch preparation:** owner approval of menu/policies, staff training, privacy notice, support contacts, and production readiness checklist.

## 16. Acceptance tests

Before launch, test at least:
- Customer can register/login using verified phone; multiple verified numbers can be attached safely.
- Customer can save default and alternate delivery addresses.
- Customer can order for another recipient.
- Prices and delivery fees are calculated from admin-approved settings.
- Rush order is flagged and does not auto-confirm beyond capacity.
- Reservation/advance booking requires the configured deposit/full payment and acknowledgement.
- Payment screenshot uploads privately and remains pending until staff review.
- Super Admin can assign/revoke Operations Manager permissions.
- Operations Manager cannot access Super Admin-only settings or data.
- Dashboard sorts emergency orders ahead of ordinary bookings according to rules.
- Order progresses through preparing, ready, out for delivery, delivered/picked up, and completed states.
- Cancellation/rebooking is recorded and handled according to the disclosed policy.
- Customer can see only their own profile, orders, and payment records.
- Google Sheets sync is secure, records the sync status, and does not create duplicate rows.
- Mobile customer experience and desktop admin experience are responsive and snappy.
- Failed network requests, uploads, and syncs show recoverable errors and do not silently lose data.

## 17. Questions to resolve before implementation

1. Is the business’s official brand name **An-An’s Lechon**, **An-Ans Lechon - CEBU**, or another exact spelling?
2. Can the owner provide the current price list/menu photos and logo, or confirm the public listing above?
3. Which products are available: whole lechon, lechon packages, belly, food trays, snacks, kakanin, or others?
4. What is the minimum preparation time and rush-order cutoff?
5. Which locations are deliverable, and how is delivery cost calculated?
6. Should booking deposits be 50% by default, 100% for rush orders, or configurable by product/date/order type?
7. What exact cancellation/rebooking cutoff and fee/cost formula will the owner approve after legal review?
8. Which payment methods and official accounts will be accepted?
9. Which SMS OTP provider, email service, and notification channels are affordable and approved?
10. Will the app use Firebase or another existing backend? If an existing codebase is supplied, inspect it before recommending any migration.
11. Which Google account owns the reporting Sheets, and who may see customer-level data?
12. Is this a website/PWA first, or does the owner require a native Android/iOS app from the first release?

## 18. Initial instruction to Google AI Studio

> Read and analyze this product brief. First produce a structured requirements review, identify contradictions and missing decisions, propose a safe technical architecture, outline the customer and staff workflows, recommend a minimal MVP, and provide a phased implementation plan. Clearly distinguish confirmed requirements, preliminary public-source information, assumptions, and recommendations. Do not invent business menu items, prices, policies, brand details, or integrations. Do not begin coding or modify any existing project until the owner explicitly approves the plan. Preserve existing code and features, and list all proposed changes before implementation.


## 19. Facebook product-photo, menu-image, and price extraction workflow

Before finalizing the menu or implementing the catalog, perform a source-review workflow to collect the business's product imagery and associated pricing.

### Sources and access
- Start with the business's official Facebook page/group and the supplied media URL:
  https://www.facebook.com/groups/4275439872770437/media
- Review other official business Facebook posts, albums, pinned posts, menu posts, and owner-provided materials if the owner confirms they are official.
- If Facebook requires login, group membership, or blocks access, do not bypass access controls. Report the limitation and ask the owner to provide screenshots, downloaded images, a menu album, or authorized access.
- Do not claim that all posts or images have been extracted unless the review was actually completed.
- Do not scrape private member/customer posts, comments, personal photos, or personal information that is unrelated to the business menu.

### Product catalog extraction
For each product or package visible in an official source, create a structured catalog entry with:
- Product name exactly as shown
- Product category (whole lechon, package, snack, kakanin, food tray, add-on, etc.)
- Listed price and currency
- Size, weight, serving count, package inclusions, and options if explicitly shown
- Date of post or menu image, when available
- Source post/album URL or source description
- Product image filename or source reference
- Image description / image quality notes
- Whether price and product details are current, old, unclear, or owner-confirmed
- Extraction confidence: confirmed, source-listed but unverified, unclear, or missing
- Owner verification status and date

### Image handling
- Collect product photos in an organized, owner-approved catalog folder.
- Preserve original images and filenames when possible; do not overwrite originals.
- Create optimized web/mobile copies only after retaining the original, and maintain a link between the optimized image and its source.
- Use image compression, responsive sizes, and lazy loading to keep the website fast.
- Do not use customer faces, event photos, or third-party images as menu product images unless the owner has permission and confirms they are appropriate.
- Do not fabricate product photos or use generic stock food photos as if they depict An-An’s actual products.
- Do not remove watermarks or misrepresent the source/ownership of images.
- Confirm the business has the right to use each image on its ordering website/app.

### Price verification
- Extract visible prices from captions, menu graphics, posters, and product photos where legible.
- If an image is blurry, partially covered, or price is ambiguous, mark the price as unclear and request confirmation; do not guess.
- If sources show different prices, record each source and date, flag the discrepancy, and ask the owner which price is current.
- Treat old promotional prices and past customer order amounts as historical evidence, not current menu prices.
- Never publish an extracted price as the active ordering price until the owner approves it.
- Build a review spreadsheet/table for the owner with columns: Product, Category, Image, Listed Price, Source, Post Date, Product Details, Confidence, Conflicts/Notes, Owner-Approved Price, Approved for Website.
- Use owner-approved menu data as the app's live catalog source. Admin should be able to update prices and availability without changing code.

### Required deliverable before implementation
Produce a **Menu and Image Extraction Report** containing:
1. All accessible official product photos/images with source references
2. All product names and package names found
3. All visible prices with source/date and verification status
4. Product descriptions, sizes, inclusions, and options supported by the source
5. Conflicting, outdated, or unreadable prices
6. Missing product details requiring owner confirmation
7. A proposed organized product catalog and image folder structure
8. A clear statement of which sources were actually reviewed and which could not be accessed

Do not proceed to use extracted imagery or prices in the production app until the owner approves the catalog and image usage.

## 20. Final Firebase backend connection and deployment instruction

Firebase is the proposed backend for authentication, database, private payment-proof storage, and operational synchronization. This is a **final integration phase**, after the UI, workflows, and data model are reviewed and approved. If an existing project already uses Firebase, inspect and reuse its current setup where appropriate; do not replace or recreate it without explicit approval.

### Required Firebase services — confirm before enabling
- **Firebase Authentication:** cellphone-number sign-in with SMS OTP, subject to Firebase configuration, SMS delivery, quotas, billing, abuse protection, and supported country/number settings. Include email as a profile/contact field; do not assume email/password login unless separately approved.
- **Cloud Firestore:** customers, verified phone numbers, addresses, menu/products, orders, order status history, payment records/verification state, staff profiles/roles, support issues, reviews, policy versions/acknowledgements, settings, and audit events.
- **Cloud Storage for Firebase:** private payment proof images and any approved product images that are uploaded/admin-managed. Public menu images may use a controlled public-read strategy only if approved; payment proof and customer documents must remain private.
- **Cloud Functions or a trusted backend service:** privileged actions such as role assignment, order confirmation, payment verification, policy-controlled cancellation/rebooking, secure report generation, and Google Sheets synchronization. Do not rely on client-side UI checks for security.
- **Firebase App Check and appropriate abuse protections:** enable and configure where supported by the chosen app platform and Firebase services.
- **Monitoring, logs, backups/export, and recovery plan:** establish before production launch.

### Proposed data structure — review before creating
Use a documented, consistent schema. Example collection structure (not a command to implement without approval):

- `customers/{customerId}`
  - full name, email, primary verified phone, profile status, created/updated timestamps
  - saved address references or structured addresses with customer-controlled labels
  - do not store unnecessary sensitive information

- `customers/{customerId}/phoneNumbers/{phoneId}`
  - normalized phone number, verification status, primary flag, verified timestamp
  - number ownership and changes must be verified; enforce uniqueness safely

- `products/{productId}`
  - name, category, description, image references, price, size/options, availability, lead time, owner approval status, updated timestamp

- `orders/{orderId}`
  - customer ID, customer/order contact snapshot, recipient snapshot if different, items and price snapshots, order type, requested/confirmed date and time, pickup/delivery, delivery address snapshot, subtotal, fees, total, required deposit, paid amount, balance, payment status, order status, policy version, acknowledgement timestamp, created/updated timestamps

- `orders/{orderId}/statusHistory/{eventId}`
  - previous/new status, staff or system actor, timestamp, reason, customer-visible note where applicable

- `orders/{orderId}/payments/{paymentId}`
  - payment method, amount, reference, proof storage path, submission timestamp, verification state, reviewer, review timestamp, rejection/refund notes
  - never store payment screenshots as public URLs

- `staff/{staffId}`
  - verified identity, role, active status, permissions, created/updated timestamps
  - Super Admin role assignment must be restricted to trusted server-side logic

- `supportTickets/{ticketId}`
  - customer/order reference, issue category, priority, assigned staff, status, internal notes, customer-visible messages, timestamps

- `reviews/{reviewId}`
  - customer/order reference as appropriate, rating, text, moderation status, consent/display status, timestamps
  - prevent exposing customer phone/address or private order/payment data

- `policyVersions/{policyId}`
  - approved policy text, effective date, version, owner/legal approval reference

- `auditLogs/{auditId}`
  - actor, action, target record, timestamp, reason, and permitted before/after metadata
  - access to audit logs restricted to authorized management roles

Schema may be adjusted after the architecture review, but order and payment records must preserve historical snapshots and auditability.

### Security rules and authorization
- Customers may read/update only their own permitted profile fields and read only their own orders, payment status, support tickets, and relevant order messages.
- Customers may submit orders and payment proof only through validated paths.
- Customers cannot set their own role, payment-verified status, confirmed order status, refund status, staff permissions, or admin settings.
- Operations Manager permissions must be explicitly defined and enforced by backend authorization.
- Super Admin privileges must not be assigned by an editable client-side field or a public registration flow.
- Menu management, payment verification, order confirmation, staff management, reports containing sensitive data, and policy changes require appropriate staff authorization.
- Storage rules must restrict payment proof access to the submitting customer and specifically authorized staff, subject to business workflow.
- Validate document fields, types, amounts, allowed status transitions, file types/sizes, and ownership.
- Deny access by default where a rule is not explicitly granted.
- Do not use permissive test rules such as public read/write in production.
- Never embed Firebase Admin credentials, service-account keys, Google Sheets secrets, or privileged tokens in browser or mobile client code.

### Firebase configuration and connection workflow
1. Review the approved architecture, existing app, and current Firebase project before touching configuration.
2. Confirm the business owner controls the Firebase project and Google account.
3. Confirm required domains/platforms, billing plan, authentication providers, Firestore region, Storage availability, quotas, and expected monthly costs.
4. Create or verify development, staging, and production environments where feasible.
5. Register the web app and/or mobile app in Firebase; use the correct configuration for each platform.
6. Place public Firebase client configuration in the approved environment configuration mechanism. Treat private service credentials and privileged secrets separately and keep them server-side.
7. Configure phone authentication, authorized domains, SMS country settings, OTP limits, abuse prevention, and account recovery/number-change flow.
8. Implement the approved Firestore schema and indexes.
9. Write and test Firestore Security Rules and Storage Security Rules before loading real customer data.
10. Implement server-side trusted functions for role assignment, payment/order transitions, cancellation/rebooking decisions, and integrations.
11. Connect customer ordering screens and staff dashboards to the backend using typed data access modules/services; keep UI components separate from backend logic.
12. Add loading, offline/network error, retry, duplicate-submission prevention, and clear success/failure feedback.
13. Set up private payment-proof uploads with authenticated access, metadata, file-size/type validation, and review workflow.
14. Configure authorized staff accounts and initial Super Admin securely; do not make a public “become admin” option.
15. Configure audit logs, backups/export, monitoring, and incident/recovery procedure.
16. Connect Google Sheets through a trusted server-side function or service using the owner-approved Google authorization method. Store credentials securely, apply minimum required scopes, and record sync results.
17. Test with fake/demo customer data first; do not use real customer details or payment screenshots during development unless necessary and properly authorized.
18. Run the security, workflow, role, mobile, desktop, and data-recovery acceptance tests.
19. Review all Firebase rules and deployment settings for production; remove test configuration and temporary access.
20. Obtain owner approval before deploying the live ordering system or importing the approved product catalog and real customer data.

### Final Firebase acceptance checklist
- Phone OTP registration/login works under approved provider settings and test numbers.
- A customer can link additional verified phone numbers without account takeover or duplicate identity problems.
- Customer data and orders are isolated correctly.
- Super Admin can securely assign/revoke Operations Manager access.
- Operations Manager can only perform authorized tasks.
- Customers cannot change order/payment/admin states by modifying requests.
- Payment proof is private, uploaded successfully, and reviewed by authorized staff.
- Prices are calculated and stored as order-time snapshots; later menu price changes do not alter old orders.
- Order submission prevents accidental duplicates and records reliable timestamps.
- Status transitions and corrections are audited.
- Google Sheets sync uses server-side credentials, reports failures, and avoids duplicate rows.
- Backup and restore have been tested.
- Firebase costs, quotas, SMS charges, and Storage usage have been reviewed by the owner.
- No production secrets are exposed in client code or repository.
- The app has been tested on representative Android phones, mobile browsers, and desktop browsers.

### Instruction to Google AI Studio for the Firebase phase

> When the owner approves the Firebase integration phase, inspect the current app and Firebase configuration first. Reuse existing Firebase services and architecture where safe. Present the exact files/modules/configuration that must change, the approved schema, authentication plan, backend functions, Firestore and Storage security rules, Google Sheets integration method, deployment steps, estimated service dependencies/cost risks, and test plan. Do not expose privileged credentials in client code. Do not use public read/write test rules in production. Do not migrate, delete, overwrite, or restructure existing records without explicit approval and a backup plan. Implement only the approved scope, in modular changes, and verify each feature before reporting completion.


---

# 🟨 ADD — CUSTOMER LOYALTY MANAGEMENT, OCCASION DATES, AND PRIVACY

> **ADD caption / verification marker:** The following requirements are additions to the original brief. The original sections above remain unchanged.

## ADD — Admin controls for Loyal Customers

- Add controls for both the **Super Admin** and authorized **Operations Manager** to designate an existing customer as a **Loyal Customer**, remove that designation, and view/manage the Loyal Customer list.
- Keep a record of who made the designation and when; log changes in the audit history.
- Do not let staff create duplicate customer profiles merely to mark someone as loyal. Link the designation to the existing customer account.
- Add optional staff-only notes or a loyalty reason/category if the owner approves. Do not expose internal notes to customers.
- The Loyal Customer section should support search, filters, customer order history, repeat-order shortcuts, and appropriate loyalty benefits if the business later approves them.
- Clearly distinguish an admin-designated loyalty status from any future automated loyalty program or points system.

## ADD — Optional customer date of birth and special occasions

- Add an **optional Date of Birth** field to the customer profile.
- Customers must be able to register, log in, and order without providing their date of birth.
- Explain the optional purpose: the business may use the date to send a birthday greeting, gift, special offer, or other customer appreciation message.
- Provide a separate optional consent choice for receiving birthday/occasion greetings or offers. A customer who declines must still be able to use the account and order normally.
- Do not display date of birth publicly or in customer reviews. Restrict access to authorized staff and only show it where needed for an approved customer-care purpose.
- Allow customers to edit or remove this optional information and withdraw occasion-message consent.
- Avoid exposing full DOB in routine reports. Use only the minimum necessary information for the approved occasion workflow.
- Define retention and access controls for DOB and occasion preferences in the Privacy Notice.

---

# 🟨 ADD — ORDER CONFIRMATION, CANCELLATION & REFUND POLICY (OWNER / LEGAL REVIEW REQUIRED)

> **ADD caption / verification marker:** The policy below is added as requested for review and checkout integration. It must not be treated as legally validated or automatically published. Have a Philippine legal professional review the exact wording, fee schedule, statutory references, and consumer-remedy provisions before launch. The system must support lawful exceptions and business-side remedies.

## ADD — 1. Order Confirmation & Agreement

All orders for lechon, food trays, and catering packages are made-to-order and perishable. An order is considered binding and confirmed once the customer approves the itemized order summary and settles the required downpayment (or selects Cash-on-Delivery, where applicable). By confirming an order, the customer agrees to the terms outlined in this policy in accordance with Republic Act No. 11967 (Internet Transactions Act of 2023).

**System behavior to add:**
- Show the complete itemized order summary, price, order date/time, pickup/delivery choice, address, payment method, and applicable deposit before the customer confirms.
- Record whether the customer accepted the policy, the policy version, timestamp, order ID, and customer/account reference.
- Do not treat an order as confirmed merely because the customer submitted a form or uploaded payment proof; apply the approved confirmation and payment-verification workflow.
- Make the policy available to the customer again in the order details and confirmation receipt.

## ADD — 2. Cancellation Policy (Pre-Dispatch)

Because food preparation and roasting require advance sourcing and labor, cancellations are subject to the following schedule:

**More than 48 hours before scheduled dispatch:** Cancellations are permitted subject to a **60% administrative and restocking fee** (or forfeiture of the reservation downpayment).

**Within 48 hours of scheduled dispatch:** Once food preparation or roasting has commenced, **orders cannot be cancelled**. Any downpayment made will be forfeited in full, and for unpaid/COD orders, the customer remains liable for the full order amount as a cancellation fee under Section 19(c) of RA 11967.

**Rescheduling:** Requests to change the delivery date or time must be made at least **48 hours** prior to the original dispatch schedule and are subject to kitchen availability.

**System behavior to add:**
- Display the applicable cancellation and rebooking conditions before checkout and again in the order details.
- Record scheduled dispatch time, cancellation/rebooking request time, preparation status, and staff decision.
- Route cancellation/rebooking requests to staff for review instead of automatically applying a fee or forfeiture in every case.
- Record the reason, calculation, decision-maker, and amount retained/refunded.
- Support business-side cancellation, non-fulfillment, product defects, and other cases where consumer remedies may apply; do not apply customer-cancellation penalties to these cases automatically.
- Have the owner and legal reviewer confirm whether the 60% fee, downpayment forfeiture, and full COD cancellation charge are lawful, fair, properly disclosed, and appropriate for each order type before activating them.

## ADD — 3. Orders in Transit & Unjustified Refusals

Under Section 19 of RA 11967, customers are strictly prohibited from cancelling confirmed perishable orders once they have been paid for, handed over to a third-party delivery service, or are otherwise in transit.

Refusing a confirmed Cash-on-Delivery (COD) order at the point of delivery without a valid, verifiable defect constitutes a violation of Section 19 and exposes the buyer to full payment liability plus applicable statutory fines under Section 29(d) of RA 11967.

Customers are responsible for ensuring an authorized recipient is available at the delivery address during the agreed delivery window.

**System behavior to add:**
- Capture the agreed delivery window, recipient name/contact, delivery address, dispatch time, delivery status, and delivery attempt records.
- Provide a staff workflow to document an attempted delivery, customer contact, refusal reason, evidence, and follow-up.
- Do not automatically assess statutory fines or declare legal liability in the app. Any legal claim, charge, or penalty must be reviewed and handled by the business under applicable law.
- Provide a clear process for valid product defects, incorrect orders, delivery problems, or other customer complaints.

## ADD — 4. Quality Guarantee, Complaints & Returns

We inspect, weigh, and document all orders prior to dispatch. Under Section 20 of RA 11967, customers are entitled to a replacement, price reduction, or refund only in cases of verified spoilage, contamination, wrong items, or short delivery.

**Reporting Window:** Due to the perishable nature of cooked food, any quality or quantity issues must be reported to our customer service team within **30 minutes** of delivery, accompanied by clear photos or videos of the items and packaging.

**Return of Goods for Inspection:** To process a refund or replacement for an alleged defect or spoilage, we reserve the right to retrieve the original, unconsumed food items for inspection at no delivery cost to the customer.

**Reimbursement for Consumed Goods:** Pursuant to Section 20 of RA 11967, if a refund or replacement is requested or issued, but the food items cannot be returned because they were already consumed or disposed of by the customer, the customer shall be liable to reimburse the value of the unreturned goods.

**System behavior to add:**
- Add a post-delivery issue/claim form with order reference, issue category, description, date/time reported, and photo/video evidence upload.
- Route claims to authorized staff and preserve a case history, evidence, customer communications, inspection notes, and resolution.
- Support resolution options such as replacement, price adjustment, refund, or rejection with documented reasons, subject to applicable law and owner-approved procedures.
- Display the proposed 30-minute reporting window clearly, but have it legally reviewed and do not configure it to automatically extinguish consumer rights or reject a complaint that may be valid under law.
- Have legal review confirm the wording on inspection, return of food, and reimbursement for consumed/disposed goods before it is published or enforced.

## ADD — 5. Customer Support & Dispute Resolution

For order modifications, delivery concerns, or post-delivery claims, customers must contact our official support channels at **[Insert Phone Number / Email / Messaging Handle]** prior to filing external complaints, in accordance with our internal redress mechanism under Section 24 of RA 11967.

**System behavior to add:**
- The business must configure and verify its official phone number, email, and/or messaging channel before launch. Do not publish the placeholder.
- Provide a support form and order-linked case tracking in the customer account.
- Display support hours, expected response time, and escalation method once approved by the owner.
- Do not block a customer from exercising legal rights or filing an external complaint where permitted by law.

## ADD — Checkout integration and verifiable consent

Ensure the system captures an explicit timestamped action, such as an **“I Agree to the Order Confirmation & Cancellation Policy”** checkbox at checkout, or a required **“Confirmed”** reply via chat, so there is verifiable proof of consent under Section 19(c).

**Required implementation details:**
- Use an unchecked, required checkbox at checkout, with the full policy accessible before acceptance.
- The customer must affirmatively accept; do not pre-check the box.
- Store customer/account reference, order ID, policy version, policy text or immutable policy reference, acceptance timestamp, and checkout confirmation event.
- Include the accepted policy version and a link/copy of the policy in the order receipt and account order details.
- If policy terms change, use a new version and obtain fresh acknowledgement for applicable future orders; do not silently rewrite terms accepted for older orders.
- If chat confirmation is later added, preserve the exact message, sender/account identity, order reference, timestamp, and policy version; do not treat an ambiguous message as consent.

---

# 🟨 ADD — GOOGLE SHEETS REPORTING: CUSTOMER DETAILS

> **ADD caption / verification marker:** This expands the existing Google Sheets reporting requirements. The original reporting section remains unchanged.

- Add report columns for **customer full name, primary contact number, recipient/contact number when different, and delivery address** for order operations and fulfillment.
- Include these fields only in the owner-approved, access-restricted operational report or worksheet where they are needed to prepare, deliver, and service an order.
- Keep summary/analytics worksheets free of direct identifiers by default. Use order IDs or aggregated data for weekly, monthly, and yearly business-performance summaries.
- Do not include payment proof images, OTP codes, passwords, authentication tokens, or unnecessary personal details in Google Sheets.
- Restrict the connected Google Sheet to authorized business accounts and staff; review sharing permissions regularly.
- Use secure server-side integration, minimum necessary Google API scopes, and a documented access/retention policy.
- If a customer’s order is for another recipient, clearly distinguish the account holder’s contact details from the recipient’s contact details and delivery address.
- Make the report fields configurable so the owner can select operational columns while protecting personal data in broader management reports.
- Include a privacy notice explaining that contact and delivery information may be processed or shared with authorized staff and service providers for order fulfillment, customer support, and business recordkeeping.

---

# 🟨 ADD — SEAMLESS BACKGROUND UPDATES / FAST USER EXPERIENCE

> **ADD caption / verification marker:** These requirements extend the original performance and Firebase sync instructions without removing them.

- The customer-facing website/app should perform routine data updates, status refreshes, and permitted background synchronization quietly and automatically wherever the browser/platform and backend support it.
- Avoid exposing technical labels such as **“Syncing,” “Uploading,” or “Synchronizing data”** during ordinary successful background operations, as requested, so the customer experience remains seamless.
- Do not hide important user actions or failures: show a clear, concise confirmation when an order is submitted, payment proof is received, a payment is verified, or an order status changes.
- If an upload or network operation fails, provide a discreet but understandable error and a retry option. Never silently lose an order, payment proof, or customer-entered information.
- Use optimistic UI only for safe, reversible actions. For order submission, payment records, cancellation requests, and other consequential actions, show a truthful pending/confirmed state based on the backend result.
- Use efficient data fetching, caching, pagination, image optimization, and targeted updates rather than repeatedly downloading the entire database.
- Keep staff dashboards refreshed in the background where feasible, while showing the actual last-updated time or a subtle stale-data indicator when staff need to know that information may be out of date.
- Do not promise continuous background activity when a mobile browser or operating system may suspend it. Design robust foreground refresh, retry, and server-driven notifications as platform capabilities permit.
- Test background refresh and uploads on common mobile browsers and networks, including slow or intermittent connectivity.

---

# 🟨 ADD — WEBSITE / PWA FIRST, NATIVE MOBILE APP LATER

> **ADD caption / verification marker:** This clarifies the initial platform strategy.

- The first release should be a **responsive website / Progressive Web App (PWA)**.
- Prioritize mobile browser usability, installability where supported, fast loading, and responsive customer ordering.
- The Super Admin and Operations Manager dashboards must also work on laptops and desktop computers.
- Do not build or package a native Android or iOS app in the initial phase unless the owner separately approves it.
- Structure the frontend, authentication, data access, and backend services in modular layers so the approved website/PWA can later be adapted to Android and iOS without unnecessarily rewriting business logic or duplicating the backend.
- Document platform-specific limitations, especially phone OTP, file upload, notifications, offline behavior, and background processing.
- Future native Android/iOS development is a separate phase requiring owner approval and a compatibility review.

---

# 🟨 ADD — FINAL REVIEW INSTRUCTION FOR GOOGLE AI STUDIO

> Review the additions marked **ADD** in this document and integrate them into the product requirements and implementation plan while preserving every original requirement. Do not delete, rewrite, or silently replace original content. Clearly identify conflicts, legal or privacy risks, and dependencies. Treat the supplied cancellation/refund policy as owner-proposed wording pending Philippine legal review, not as verified legal advice. Produce an updated requirements matrix, data-model additions, role/permission changes, UI/workflow additions, Firebase backend implications, Google Sheets privacy controls, test cases, and phased implementation plan. Do not begin coding until the owner explicitly approves the revised plan.
