# Creating Results - Common Errors & Solutions

## 🔴 Error: "Must specify which registrations qualify for next round"

### What causes this?
When creating results for a **non-final round** (like Round 1, Round 2, Semi-Final, etc.), you MUST tell the system which teams qualify to advance to the NEXT round.

### Why?
The system needs to know:
- Which teams advance to Round 2? (when creating Round 1 results)
- Which teams advance to the Final? (when creating Round 2 results)
- For the Final round, NO `qualifiedRegistrations` needed (winners are auto-determined)

---

## ✅ How to Fix

### Payload Structure for NON-FINAL Rounds:

```json
{
  "results": [
    {
      "registrationId": "603f2d...",
      "rank": 1,
      "score": "95/100"
    },
    {
      "registrationId": "603f2e...",
      "rank": 2,
      "score": "87/100"
    },
    {
      "registrationId": "603f2f...",
      "rank": 3,
      "score": "78/100"
    }
  ],
  "qualifiedRegistrations": [
    "603f2d...",
    "603f2e...",
    "603f2f..."
  ]
}
```

### Payload Structure for FINAL Round:

```json
{
  "results": [
    {
      "registrationId": "603f2d...",
      "rank": 1,
      "score": "95/100"
    },
    {
      "registrationId": "603f2e...",
      "rank": 2,
      "score": "87/100"
    },
    {
      "registrationId": "603f2f...",
      "rank": 3,
      "score": "78/100"
    }
  ]
}
```
**Note**: `qualifiedRegistrations` is NOT needed for Final round (leave it empty or omit it).

---

## 🔑 Key Points

| Round Type | Results? | qualifiedRegistrations? | Notes |
|-----------|----------|----------------------|-------|
| Round 1 (First) | ✅ Required | ✅ Required | Specify teams advancing to Round 2 |
| Round 2 | ✅ Required | ✅ Required | Specify teams advancing to Final |
| Final (Last) | ✅ Required | ❌ NOT needed | Top 3 auto become winners |

---

## 🚀 Updated Error Format

The error response now includes clear guidance:

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Qualification list required for non-final rounds",
  "data": null,
  "error": {
    "code": "MISSING_REQUIRED_DATA",
    "details": [
      {
        "field": "qualifiedRegistrations",
        "message": "Array of registration IDs that qualify for next round",
        "expected": ["reg_id_1", "reg_id_2", "reg_id_3"]
      }
    ],
    "hint": "For non-final rounds, specify which teams qualify using registrationId values from your results"
  },
  "timestamp": "2025-01-23T10:30:00Z"
}
```

---

## 📋 Debugging Checklist

- [ ] Is this a Final round? If YES, omit `qualifiedRegistrations`
- [ ] Is this Round 1? If YES, `qualifiedRegistrations` must list team IDs
- [ ] Are all `registrationId` values in results valid? Check they exist in the database
- [ ] Is the `qualifiedRegistrations` array non-empty? (except for Final)
- [ ] Do `qualifiedRegistrations` IDs match IDs in your results? (or at least exist in DB)
