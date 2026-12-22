# Product Verification System — Implementation Specification

## 1. Overview

The product verification system allows customers to verify individual physical product units using:

- A public QR URL identifying a segment.
    
- A unique six-character security code printed on each physical unit.
    

All units belonging to the same segment share the same QR URL, but each unit has its own security code.

The system must support:

- Verifying a physical unit.
    
- Preventing a unit from being claimed more than once.
    
- Invalidating individual units.
    
- Invalidating entire segments.
    
- Replacing compromised or accidentally exposed security codes using reserve codes.
    
- Recording verification attempts and claims.
    
- Awarding loyalty points when applicable.
    

**Important:** The database models are documented in `../Data Model.md`. Treat that document as the source of truth for the existing entities and fields. Do not independently redefine them.

---

## 2. Shared Configuration

Create a shared configuration directory:

`/shared/config/`

Keep system-wide verification constants there rather than scattering magic numbers throughout the application.

Suggested structure:

```
shared/
└── config/
    └── verification.ts
```

Initial configuration:

```
export const verificationConfig = {
  maxSegmentSize: 50_000,
  redundancyPercentage: 10,
  securityCodeLength: 6,
  securityCodeAlphabet: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  securityCodeRadix: 36,
} as const;
```

These values are initial defaults and should be easy to change later.

### Segment size

Maximum physical units per segment: **50,000**.

A segment is a technical subdivision of an item. Each segment has its own QR identity and cryptographic context.

### Redundancy

Initial redundancy percentage: **10%**.

For every segment, generate additional reserve security codes.

Calculation:

```
const reserveQuantity = Math.ceil(
  quantity * verificationConfig.redundancyPercentage / 100
);

const codeQuantity = quantity + reserveQuantity;
```

Example:

|Property|Value|
|---|---|
|Physical units|50,000|
|Redundancy|10%|
|Reserve codes|5,000|
|Total security codes|55,000|

The maximum segment size refers to physical units, not the total number of generated codes.

---

## 3. Security Code Generation

### Requirements

Every physical unit must have a unique, six-character security code.

The code must:

- Contain only `A-Z` and `0-9`.
    
- Always be exactly six characters.
    
- Look random and have no visible sequential relationship to the physical unit number.
    
- Be deterministic, allowing the same code to be regenerated when needed.
    
- Be unique within its segment.
    
- Be verifiable without storing every generated security code in the database.
    

The total available code space is:

```
36^6 = 2,176,782,336 possible codes
```

### Algorithm

Use a vetted implementation of **AES-FF1 Format-Preserving Encryption (FPE)**.

Do not implement the FF1 algorithm yourself.

FF1 allows us to transform a number into a fixed-length string using a specified alphabet and radix.

Conceptually:

```
Physical/code slot number
        |
        v
    AES-FF1
        |
        v
Six-character security code
```

For example, a sequential number such as `0001` could produce a code like `K8Q2M4`, while `0002` produces an entirely different-looking code.

The output remains six characters and belongs to the same base-36 alphabet.

### Mapping rules

Use the full six-character base-36 domain as the FPE domain.

Do not truncate encrypted values, use modulo operations, or implement a custom conversion that can introduce collisions or bias.

The valid input range for a segment is:

```
1 .. codeQuantity
```

For a segment containing 50,000 physical units and 10% redundancy:

```
1 .. 55,000
```

FF1 encrypts these values into unique six-character codes.

When decrypting, the resulting number must be checked against the segment's valid code range.

### Key management

Use a master secret stored in environment configuration or a secret manager. Never store the master secret in the database or commit it to source control.

Derive a separate key for each segment using HKDF-SHA256.

Conceptually:

```
Master secret
    |
    +-- Segment A -> Derived key A
    |
    +-- Segment B -> Derived key B
    |
    +-- Segment C -> Derived key C
```

Use the segment ID as part of the derivation context.

The segment's `key_version` and `algorithm_version` fields determine which key and algorithm configuration must be used.

Old key versions must remain available for verification and regeneration of previously printed products.

### Deterministic generation

The same inputs must always produce the same codes:

- Master key version.
    
- Segment ID.
    
- Algorithm version.
    
- Code slot number.
    
- FPE configuration.
    

This allows us to regenerate a printer's CSV/XLSX file without storing the generated codes.

### Administrative printer exports

Staff with `batches_generate_tokens` can generate exports through:

```
GET /api/admin/segments/:segmentId/codes
GET /api/admin/items/:itemId/codes
```

The server returns JSON containing each segment's public QR URL, an SVG QR image, and a CSV of deterministic security codes for physical code slots `1..quantity`. Reserve slots are excluded from printer exports because they do not represent physical units. Codes are never stored permanently.

The browser bundles the response into a ZIP archive. Each segment folder contains `qr.svg`, `security-codes.csv`, and `manifest.json`. The item export contains all segments under one item archive. The CSV includes segment ID, unit number, code slot, security code, QR URL, key version, and algorithm version.

The QR URL uses `PUBLIC_SITE_URL` when configured (preserving any optional base path); when unset, it falls back to the origin of the incoming administrative API request. Exports are generated server-side and bundled into ZIP archives in the browser.

---

## 4. Reserve Codes and Replacement

Reserve codes exist to replace compromised security codes.

Examples:

- A retailer accidentally opens or exposes a security code.
    
- A product is returned with its security code already revealed.
    
- A security code is suspected of being copied.
    
- An individual unit needs a new security code.
    

Reserve codes must not represent additional physical products.

### Code slot allocation

Use two logical ranges:

|Range|Purpose|
|---|---|
|`1 .. quantity`|Original codes|
|`quantity + 1 .. codeQuantity`|Reserve codes|

For example, with 50,000 physical units:

```
1 .. 50,000       Original code slots
50,001 .. 55,000  Reserve code slots
```

### Replacement process

Suppose physical unit `120` has a compromised security code.

1. Invalidate the original code for unit `120`.
    
2. Select an unused reserve code slot.
    
3. Assign that reserve slot to physical unit `120`.
    
4. Generate the replacement code from that reserve slot.
    
5. Print and attach the replacement security code.
    
6. The original code must no longer authenticate successfully.
    

The replacement code still resolves to physical unit `120`.

Administrative replacement accepts the printed security code as input and resolves it to the physical unit (including an active earlier replacement code). Inputs resolve distinctly: malformed, unassigned, or out-of-range codes are invalid security codes; previously active codes that were replaced or revoked are revoked security codes; deactivated segments are revoked/inactive segments. Batch replacement accepts a text/CSV file with one security code per line; blank lines and `//` or `#` comments are ignored and hyphens/spaces inside codes are optional. A template can be downloaded and the per-line results (input code, resolved unit, replacement code, reserve slot, error) can be downloaded as CSV.

### Reserve-code assignment model

Reserve-code assignments are implemented in the `code_assignments` table documented in `../Data Model.md` (`id`, `segment_id`, `code_slot`, `unit_number`, `status` active/revoked, `created_at`, `created_by`, nullable `revoked_at`, `revoked_by`; unique `(segment_id, code_slot)` and unique active `(segment_id, unit_number)`).

Enforce that:

- A code slot can only be assigned once.
- A physical unit can have only one active security code at a time.
- Previously invalidated codes cannot become active again accidentally.
- Revoked assignments remain as history and are never reactivated.

The original code slots map directly to physical unit numbers by default. Reserve assignments are tracked explicitly; verification resolves only the active assignment for a physical unit and never assumes the decrypted reserve slot is the unit number.

---

## 5. Customer Verification Flow

### Public route

```
/verify/:segmentId
```

The segment ID is already present in the URL.

This page is a lightweight customer-facing product-information page. It should display basic product information retrieved through the segment's item and product relationships.

The customer can navigate to `/products` for full product information. That functionality is outside the scope of this verification implementation.

### Verification interaction

The customer enters their six-character security code.

The application submits it to the verification endpoint.

Conceptually:

```
POST /api/verify/:segmentId

{
  "securityCode": "K8Q2M4"
}
```

### Verification sequence

1. Resolve the segment from the URL.
    
2. Check that the segment exists.
    
3. Check that the segment is active and not invalidated.
    
4. Validate the security code format:
    
    - Exactly six characters.
        
    - Only characters from `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ`.
        
5. Load the segment's key and algorithm versions.
    
6. Derive the segment-specific encryption key.
    
7. Decrypt the submitted code using AES-FF1.
    
8. Check that the decrypted code slot is within `1 .. codeQuantity`.
    
9. Resolve the code slot to its physical unit:
    
    - Original code slot: direct mapping.
        
    - Reserve code slot: look up its active assignment.
        
10. Check whether the physical unit has been invalidated.
    
11. Record the verification attempt.
    
12. Return the appropriate result, including whether the unit is already claimed and its successful scan count and scan dates.
    

All verification attempts that pass rate limiting are recorded, including unsuccessful attempts. Rate-limited requests are rejected before verification and are not recorded.

### Verification outcomes

Possible failure reasons:

- `invalid_security_code`
    
- `invalid_segment`
    
- `invalidated_segment`
    
- `invalidated_unit`
    

A successful verification should identify the physical unit internally.

Verification is independent from claiming. A claimed unit still verifies successfully any number of times. The successful result reports that the unit is claimed so the interface can hide the claiming process, but claiming never affects whether verification succeeds.

### Scan history

Every successful verification of a resolved physical unit is part of that unit's scan history. The public verification result shows:

- The number of successful scans for the unit.
- The date of each successful scan.

The scan history is derived from the `verifications` records; it is not stored separately.

The verification result escalates with the scan count:

- Up to 10 scans: normal success.
- More than 10 scans: warning that the product is still original but the unit has been scanned many times.
- More than 50 scans: error that the product might be original but the excessive scans suggest a fake product using a stolen code.

Do not expose internal cryptographic details, code slot numbers, or other implementation information to customers.

### Rate limiting and failed-attempt lockout

Public verification endpoints are protected by the in-memory sliding-window limiter (`server/utils/rate-limit.ts`, configured in `shared/config/rate-limits.ts`, applied by `server/middleware/public-rate-limit.ts`):

- General verification attempts: 60/min per IP.
- Failed attempts: 10 failures per IP+segment per 10 minutes and 30 failures per IP per 10 minutes.
- Successful verification resets the IP+segment failure bucket.
- Blocked requests return `429 RATE_LIMITED` with `Retry-After`, `data.retryAfterSeconds`, and `X-RateLimit-*` headers.
- All rate limiters are disabled when `NODE_ENV=development`; production/staging environments enforce them.

### Claims rate limiting and OTP cooldown

Claim request OTP is limited to 10 requests/15 minutes per IP; claim verify OTP is limited to 30 requests/15 minutes per IP and 10 requests/15 minutes per phone. Claim OTP resend has the same server-enforced two-minute cooldown as login OTP, returns `429 AUTH_OTP_RESEND_COOLDOWN` with `Retry-After`, and maintains a five-attempt OTP maximum.

---

## 6. Claims and Loyalty Points

A successful verification does not necessarily mean a unit has been claimed.

Anyone can verify a unit any number of times at any time. Only one customer can claim it, and once it is claimed the public interface no longer shows the claiming process. Verification itself stays available and successful.

If the item's loyalty program is disabled, verification still succeeds, but the claim flow is unavailable and claim requests are rejected.

A claim represents a customer successfully claiming a physical product unit.

The claim operation must:

1. Verify the submitted code.
    
2. Resolve the physical unit.
    
3. Confirm the unit is not invalidated.
    
4. Confirm the unit has not already been claimed.
    
5. Create the claim.
    
6. Award loyalty points if the item's loyalty program is enabled.
    
7. Record the points awarded.
    

The claim and loyalty-points transaction must happen atomically.

Enforce a unique database constraint:

```
UNIQUE (segment_id, unit_number)
```

This prevents the same physical unit from being claimed twice, including when concurrent requests arrive.

The points awarded should be stored on the claim as a snapshot of the points awarded at that time.

### Claim identity and sign-in

Claiming requires phone OTP confirmation:

1. The customer submits the segment, security code, and Saudi mobile number.
    
2. The backend rechecks code/unit eligibility, normalizes the phone number, rejects inactive accounts and staff phone numbers, and issues a six-digit OTP challenge bound to the segment and code.
    
3. When the customer submits the OTP, the backend verifies it and then runs one database transaction to recheck the code/unit, find or create the provisional customer, insert the claim, and award loyalty points and its ledger entry.
    
4. If any step in that transaction fails, the transaction rolls back so a newly created customer is not left behind.
    
5. The customer session is established only after the claim transaction commits.

Conceptually:

```
POST /api/claims/request-otp

{
  "segmentId": "<segment-id>",
  "securityCode": "K8Q2M4",
  "phone": "+9665XXXXXXXX"
}

POST /api/claims/verify-otp

{
  "phone": "+9665XXXXXXXX",
  "code": "123456"
}
```

The OTP challenge context is stored server-side; the client does not resubmit the security code when verifying the OTP. Successful OTP verification clears the resend cooldown, and OTP emails are localized from `auth.otpEmail`; development logs codes.

---

## 7. Individual Unit Invalidation

Invalidations apply to individual physical units. The administrative invalidation form accepts the printed six-character security code; the server resolves the code (including active reserve assignments) to the physical unit number before creating the record. Codes that do not resolve to an active code in the segment are rejected.

Examples:

- Stolen product.
    
- Excessive scans.
    
- Suspected counterfeit.
    
- Manual administrative invalidation.
    

When a unit is invalidated:

1. Create an invalidation record.
    
2. Identify the physical unit using its segment and unit number.
    
3. Reject future verification and claim attempts for that unit.
    
4. If necessary, assign a reserve code to replace its compromised security code.
    

Invalidation must not delete the unit's historical verification attempts or claims.

An invalidated unit must remain invalidated even if it receives a replacement security code. Replacement changes the active code, not the unit's validity.

---

## 8. Segment-Wide Invalidation

A segment can be invalidated as a whole.

This is handled through the segment's own status field.

When a segment is invalidated:

- All its physical units become invalid.
    
- All original and reserve security codes stop working.
    
- Future verification attempts must fail.
    
- Future claims must be rejected.
    

There is no need to create individual invalidation records for every unit in the segment.

---

## 9. Verification History

The `verifications` entity records every submitted security-code verification attempt.

Record:

- Segment.
    
- Resolved physical unit number, when available.
    
- Success or failure.
    
- Attempt timestamp.
    
- User agent.
    
- IP address.
    
- Failure reason.
    

The unit number should be nullable because an invalid or malformed security code might not resolve to a physical unit.

Keep verification history separate from claims. A unit can be verified multiple times, but it can only be claimed once. Successful verifications remain recorded and visible as scan history after a claim.

---

## 10. Important Implementation Rules

- Keep verification constants in `/shared/config/`.
    
- Treat `../Data Model.md` as the authoritative model reference and update it when adding the code-assignment structure.
    
- Use AES-FF1 from a vetted library; never implement the cryptographic algorithm yourself.
    
- Never store the master secret in the database.
    
- Never generate a new random key each time codes are generated.
    
- Preserve old key and algorithm versions.
    
- Generate security codes deterministically.
    
- Never store the entire generated security-code list in the database.
    
- Keep reserve codes separate from actual production quantity.
    
- A reserve code must map to an existing physical unit.
    
- Invalidating a code must prevent it from authenticating, even if the physical unit has a replacement code.
    
- Invalidating a physical unit must prevent all codes assigned to that unit from authenticating.
    
- Segment-wide invalidation must invalidate all codes in the segment.
    
- Use database transactions for claims and loyalty-point awards.
    
- Enforce uniqueness at the database level, not only in application code.
    
- Never allow the same physical unit to be claimed twice.
    

---

## 11. Initial Configuration Summary

|Configuration|Initial value|
|---|---|
|Maximum physical units per segment|50,000|
|Redundancy percentage|10%|
|Maximum generated codes per segment|55,000|
|Security code length|6 characters|
|Alphabet|`A-Z`, `0-9`|
|Radix|36|
|Total possible codes|2,176,782,336|
|Code-generation algorithm|AES-FF1|
|Key derivation|HKDF-SHA256|

**Implementation priority:** Start with configuration, code generation/decryption, segment resolution, and the basic verification flow. Then implement invalidations, reserve-code assignments/replacements, claims, and loyalty-point transactions.