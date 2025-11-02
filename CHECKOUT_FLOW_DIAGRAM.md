# Shopping Cart & Checkout Flow

## 🗂️ Page Structure & Order

```
┌─────────────────────────────────────────────────────────────┐
│                     WEBSITE BUILDER                         │
│                                                             │
│  Tab Bar:                                                   │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌─────────┐ ┌─────────┐ ┌──┐ │
│  │Main🔒│ │About │ │Other │ │Cart 🔒  │ │Checkout│ │TY│ │+│ │
│  └──────┘ └──────┘ └──────┘ └─────────┘ └────────┘ └──┘ │
│     ↑        ↑         ↑          ↑           ↑       ↑    │
│   LOCKED  MOVABLE   MOVABLE   LOCKED     LOCKED  DELETABLE│
│   FIRST   (custom   (custom   2ND LAST   LAST   AFTER CHKT│
│           pages)    pages)                                  │
└─────────────────────────────────────────────────────────────┘

Order Enforcement:
  Main 🔒 → [Custom Pages...] → Shopping Cart 🔒 → Checkout 🔒 → [Thank You ❌]
    1              2-N               N-1              N           N+1 (optional)
```

---

## 🛒 Shopping Cart Page Layout

```
┌──────────────────────────────────────────────────────────────┐
│                      🛒 Shopping Cart                        │  ← EDITABLE HEADING
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐ │
│  │  📦  Product Name                        [-] 1 [+]  $99 │ │  ← FIXED LAYOUT
│  │      Variant: Default                              🗑️  │ │     (NOT EDITABLE)
│  ├────────────────────────────────────────────────────────┤ │
│  │  📦  Another Product                     [-] 2 [+] $149 │ │
│  │      Variant: Blue                                 🗑️  │ │
│  ├────────────────────────────────────────────────────────┤ │
│  │                                    Subtotal:  $249.97  │ │
│  │  ┌──────────────────────────────────────────────────┐ │ │
│  │  │      Proceed to Checkout →                        │ │ │
│  │  └──────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│                    [Optional Sections]                       │  ← EDITABLE SECTIONS
│  - About, Gallery, CTA, Testimonials, Image                 │     (Business owner adds)
│  - NO Forms, File Uploads, Stripe sections allowed          │
└──────────────────────────────────────────────────────────────┘
```

---

## 💳 Checkout Page Layout

```
┌──────────────────────────────────────────────────────────────┐
│                      💳 Checkout Page                        │
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐ │
│  │  📝 Customer Information Form                          │ │  ← FORM SECTION
│  │  Name:     [_______________]                           │ │
│  │  Email:    [_______________]                           │ │
│  │  Phone:    [_______________]                           │ │
│  │  Message:  [_______________]                           │ │
│  └────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐ │
│  │  📤 Upload Payment Proof                               │ │  ← FILE UPLOAD SECTION
│  │  [Choose File] receipt.jpg                             │ │
│  └────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐ │
│  │  💳 Stripe Payment Integration                         │ │  ← STRIPE SECTION
│  │  ✅ Connected (Test Mode)                              │ │
│  └────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│                    [More Sections...]                        │
├══════════════════════════════════════════════════════════════┤
│  ┌────────────────────────────────────────────────────────┐ │
│  │                                                        │ │
│  │          🚀 SUBMIT ORDER (customizable)               │ │  ← SINGLE SUBMIT BUTTON
│  │                                                        │ │     (Always at bottom)
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Collects ALL:                                               │
│  ✓ Form data (name, email, phone, message, etc.)            │
│  ✓ File uploads (payment proofs, receipts, etc.)            │
│  ✓ Cart items (products, quantities, prices)                │
│  ✓ Creates Order in database                                │
│  ✓ Saves FormSubmission record                              │
│  ✓ Redirects to Thank You page                              │
└──────────────────────────────────────────────────────────────┘
```

---

## ✅ Thank You Page Layout

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                         ┌────┐                               │
│                         │ ✅ │                               │
│                         └────┘                               │
│                                                              │
│        Thank You for Your Order!  ← EDITABLE TITLE          │
│                                                              │
│  We've received your order and will    ← EDITABLE MESSAGE   │
│  process it shortly. You'll receive                          │
│  a confirmation email soon.                                  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Order Summary                    ← FIXED (NOT EDITABLE)│ │
│  │  Order Number: #ORD-12345                              │ │
│  │  Date: Jan 15, 2025                                    │ │
│  │  Total: $249.97                                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│         ┌────────────────────────────┐                      │
│         │  Continue Shopping →       │                      │
│         └────────────────────────────┘                      │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## 📊 Form Submissions Dashboard

```
┌──────────────────────────────────────────────────────────────┐
│  📝 Form Submissions                         [📥 Export CSV] │
├──────────────────────────────────────────────────────────────┤
│  Date        Customer Info      Order Details    Files       │
├──────────────────────────────────────────────────────────────┤
│  Jan 15      John Doe           #ORD-12345       📎 receipt  │
│  10:30 AM    john@email.com     Product A x2     📎 proof    │
│              +1 555-0100        $249.97                      │
├──────────────────────────────────────────────────────────────┤
│  Jan 14      Jane Smith         #ORD-12344       (No files)  │
│  3:45 PM     jane@email.com     Product B x1                 │
│              +1 555-0200        $99.99                       │
└──────────────────────────────────────────────────────────────┘
```

---

## 🔄 Customer Purchase Flow

```
     START
       ↓
  ┌──────────┐
  │  Main    │  Browse products, click "Add to Cart"
  │  Page    │
  └────┬─────┘
       ↓
  ┌──────────┐
  │ Custom   │  (Optional) Read About, Contact, etc.
  │  Pages   │
  └────┬─────┘
       ↓
  ┌──────────┐
  │Shopping  │  View cart, adjust quantities, see total
  │  Cart    │  Click "Proceed to Checkout" →
  └────┬─────┘
       ↓
  ┌──────────┐
  │ Checkout │  Fill forms (name, email, phone, message)
  │  Page    │  Upload files (payment proof)
  │          │  Click "SUBMIT ORDER" →
  └────┬─────┘
       ↓
  ┌──────────┐
  │Thank You │  See success message & order summary
  │  Page    │  Click "Continue Shopping" → Back to Main
  └──────────┘
       ↓
      END
```

---

## 🔐 Security & Validation

### Page Order Enforcement
```javascript
// Locked pages (cannot delete or move)
main      🔒 - Always first
cart      🔒 - Always 2nd last
checkout  🔒 - Always last (before thank you)

// Flexible pages
custom    ✏️  - Can move (only between main and cart)
thankyou  ❌  - Can delete (always after checkout if exists)
```

### Tab Drag Rules
```javascript
if (draggedPage.type === 'main' || 'cart' || 'checkout') {
  return; // Don't allow reordering
}

if (newIndex <= mainIndex || newIndex >= cartIndex) {
  return; // Custom pages can only be between Main and Cart
}
```

### Section Restrictions
```javascript
// Shopping Cart Page - NO submission sections
const cartAllowedTypes = [
  'hero', 'about', 'testimonials', 'gallery', 'cta', 'image'
];

// Checkout Page - ALL sections allowed
const checkoutAllowedTypes = [
  'hero', 'about', 'testimonials', 'gallery', 'cta', 'image',
  'form', 'fileupload', 'stripe', 'thankyou' // ✅ Submission sections
];
```

---

## 📦 Data Flow

### Checkout Submission
```
[Customer fills form + uploads files]
           ↓
[Clicks "Submit Order"]
           ↓
[POST /api/checkout/submit]
           ↓
   ┌──────────────────┐
   │ Create Order     │ → Orders table
   │ Create OrderItems│ → OrderItems table
   │ Save FormSubmission│→ FormSubmissions table
   └──────────────────┘
           ↓
[Redirect to Thank You page]
```

### CSV Export
```
[Business owner clicks "Export CSV"]
           ↓
[GET /api/forms/export?shopId=xxx]
           ↓
   ┌──────────────────┐
   │ Fetch all        │
   │ FormSubmissions  │
   │ for shop         │
   └──────────────────┘
           ↓
   ┌──────────────────┐
   │ Dynamically      │
   │ determine        │
   │ columns from     │
   │ form fields      │
   └──────────────────┘
           ↓
   ┌──────────────────┐
   │ Generate CSV     │
   │ with headers:    │
   │ - Date           │
   │ - Order ID       │
   │ - Customer fields│
   │ - File URLs      │
   │ - Cart items     │
   └──────────────────┘
           ↓
[Download form-submissions-{shopId}-{timestamp}.csv]
```

---

## 🎯 Key Takeaways

1. **Page order is enforced**: Main → Custom → Cart → Checkout → Thank You
2. **Locked pages** cannot be deleted or moved (Main, Cart, Checkout)
3. **Thank You page** is deletable and always appears after Checkout
4. **Shopping Cart** has fixed cart display + optional sections (no forms)
5. **Checkout** has single submit button that collects everything
6. **Form Submissions** dashboard shows all customer data
7. **CSV export** has dynamic columns based on your form fields
8. **Auto-save** every 2 seconds prevents data loss

---

**Built with ❤️ for CartGenie** 🚀

