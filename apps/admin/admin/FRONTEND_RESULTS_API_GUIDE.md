# Frontend: Creating Results - Request Format Guide

## Endpoint
```
POST /api/v1/results/{eventId}/round/{roundId}
```

---

## ✅ REQUEST PAYLOAD

### For Non-Final Rounds (Round 1, Round 2, Semi-Final, etc.)

```javascript
const payload = {
  results: [
    {
      registrationId: "603f2d5a1e2c3b4a5f6g7h8i",  // Team ID
      rank: 1,
      score: "95/100"  // Optional
    },
    {
      registrationId: "603f2e6b2f3d4c5b6g7h8i9j",
      rank: 2,
      score: "87/100"
    },
    {
      registrationId: "603f2f7c3g4e5d6c7h8i9j0k",
      rank: 3,
      score: "78/100"
    },
    {
      registrationId: "603f30_8d4h5f6e7d8i9j0k1l",
      rank: 4,
      score: "72/100"
    }
  ],
  qualifiedRegistrations: [
    "603f2d5a1e2c3b4a5f6g7h8i",  // Top 3 advance
    "603f2e6b2f3d4c5b6g7h8i9j",
    "603f2f7c3g4e5d6c7h8i9j0k"
  ]
};
```

### For Final Round

```javascript
const payload = {
  results: [
    {
      registrationId: "603f2d5a1e2c3b4a5f6g7h8i",
      rank: 1,
      score: "95/100"
    },
    {
      registrationId: "603f2e6b2f3d4c5b6g7h8i9j",
      rank: 2,
      score: "87/100"
    },
    {
      registrationId: "603f2f7c3g4e5d6c7h8i9j0k",
      rank: 3,
      score: "78/100"
    }
  ]
  // ❌ DO NOT INCLUDE qualifiedRegistrations for Final
};
```

---

## 📊 Response Success (201)

```json
{
  "statusCode": 201,
  "success": true,
  "message": "Results created successfully (unpublished)",
  "data": {
    "_id": "603f3a9e5h6i7j8k9l0m1n2o",
    "event": "603f2d5a...",
    "roundId": "603f2e6b...",
    "roundName": "Round 1",
    "roundSequenceNumber": 1,
    "results": [
      {
        "rank": 1,
        "registration": "603f2d5a...",
        "score": "95/100",
        "won": false
      }
    ],
    "qualifiedForNextRound": [
      "603f2d5a...",
      "603f2e6b...",
      "603f2f7c..."
    ],
    "published": false,
    "createdAt": "2025-01-23T10:30:00Z"
  },
  "error": null,
  "timestamp": "2025-01-23T10:30:00Z"
}
```

---

## ❌ Response Error (400)

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Qualification list required for Round 1",
  "data": null,
  "error": {
    "code": "MISSING_REQUIRED_DATA",
    "details": [
      {
        "field": "qualifiedRegistrations",
        "message": "Specify which teams advance to Round 2",
        "expected": ["603f2d5a...", "603f2e6b...", "603f2f7c..."]
      }
    ],
    "hint": "Select teams qualifying for Round 2. You can pick from your results list."
  },
  "timestamp": "2025-01-23T10:30:00Z"
}
```

---

## 🔑 Field Definitions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `results` | Array | ✅ | Array of result objects |
| `results[].registrationId` | String | ✅ | MongoDB ID of the team/solo registration |
| `results[].rank` | Number | ✅ | Ranking (1, 2, 3, etc.) |
| `results[].score` | String | ❌ | Score or performance (optional) |
| `qualifiedRegistrations` | Array | ⚠️ | **Required for non-final, optional for final** |
| `qualifiedRegistrations[]` | String | - | Registration IDs that advance to next round |

---

## 🚀 Implementation Example (JavaScript)

```javascript
async function createResults(eventId, roundId, results, qualifiedTeams = null) {
  const payload = {
    results: results.map(r => ({
      registrationId: r.id,
      rank: r.rank,
      score: r.score || ""
    }))
  };

  // Add qualifiedRegistrations only if not final round
  if (qualifiedTeams && qualifiedTeams.length > 0) {
    payload.qualifiedRegistrations = qualifiedTeams.map(t => t.id);
  }

  try {
    const response = await fetch(
      `/api/v1/results/${eventId}/round/${roundId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }
    );

    const json = await response.json();

    if (json.success) {
      console.log("Results created:", json.data);
      return json.data;
    } else {
      // Handle error with detailed feedback
      if (json.error?.details) {
        json.error.details.forEach(detail => {
          console.error(`${detail.field}: ${detail.message}`);
        });
      }
      throw new Error(json.error?.hint || json.message);
    }
  } catch (error) {
    console.error("Failed to create results:", error);
    throw error;
  }
}
```

---

## 🎯 Key Takeaways

- **Non-Final Rounds**: MUST include `qualifiedRegistrations`
- **Final Round**: DO NOT include `qualifiedRegistrations`
- **Registration IDs**: Must be exact MongoDB ObjectIDs
- **Qualified List**: Can include subset of participating teams or even exclude some
- **Status**: Results are created as "draft" until published
- **Publishing**: Use `/api/v1/results/{eventId}/round/{roundId}/publish` to publish

---

## 📋 Checklist Before Submitting

- [ ] `results` array is not empty
- [ ] Each result has `registrationId` and `rank`
- [ ] Is this the Final round?
  - ✅ If YES: omit `qualifiedRegistrations`
  - ✅ If NO: include `qualifiedRegistrations` array
- [ ] All registration IDs are valid (copy-paste carefully!)
- [ ] Qualified registrations are a subset of the event's participants
- [ ] Ranks are in logical order (1, 2, 3...)
