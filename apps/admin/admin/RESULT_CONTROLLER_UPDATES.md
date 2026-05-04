# Result Controller - Updated Error Handling

## Location: src/controllers/result.controller.js

### Change: createResults function (lines ~4397-4515)

Replace the error checking section with this improved version:

```javascript
// ==========================================
// 4. CREATE & SAVE RESULTS (Draft Mode)
// ==========================================
export const createResults = asyncHandler(async (req, res) => {
  const { eventId, roundId } = req.params;
  const { results, qualifiedRegistrations } = req.body;
  const userId = req.user._id;

  // 🔴 Validate results array
  if (!results || !Array.isArray(results) || results.length === 0) {
    throw new ApiError(400, "Results list cannot be empty", {
      code: "MISSING_RESULTS",
      details: [{ 
        field: "results", 
        message: "Array of result objects required" 
      }],
      hint: "Provide at least one result with registrationId, rank, and score"
    });
  }

  // 🔴 Validate Event & Round
  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, "Event not found", {
    code: "NOT_FOUND"
  });

  const round = event.rounds.find(r => r._id.toString() === roundId);
  if (!round) throw new ApiError(404, "Round not found in this event", {
    code: "NOT_FOUND"
  });

  if (!round.isActive) {
    throw new ApiError(400, "Can only create results for the active round", {
      code: "INVALID_STATE",
      hint: `Please activate ${round.name} first before creating results`
    });
  }

  // =========================================================
  // 🛡️ QUALIFICATION GATE FOR NON-FINAL ROUNDS
  // =========================================================
  const isFinalRound = round.name.toLowerCase() === "final" && round.sequenceNumber === event.rounds.length;
  
  if (!isFinalRound && round.sequenceNumber > 1) {
    // For non-final rounds (except first round), verify qualified teams participated
    const previousRound = event.rounds.find(r => r.sequenceNumber === round.sequenceNumber - 1);
    
    if (previousRound) {
      const prevResult = await Result.findOne({
        event: eventId,
        roundId: previousRound._id,
        published: true
      });

      if (!prevResult) {
        throw new ApiError(400, 
          `Results for '${previousRound.name}' must be published first`, 
          {
            code: "DEPENDENCY_NOT_MET",
            details: [{
              field: "previousRoundResults",
              message: `Publish ${previousRound.name} results before proceeding`
            }],
            hint: `Go back and publish ${previousRound.name} results first`
          }
        );
      }

      // Get list of qualified registration IDs
      const qualifiedIds = prevResult.qualifiedForNextRound.map(id => id.toString());

      // Validate that all registrations in results are qualified
      const registrationIds = results.map(r => r.registrationId);
      const unqualifiedIds = registrationIds.filter(id => !qualifiedIds.includes(id.toString()));

      if (unqualifiedIds.length > 0) {
        throw new ApiError(403, 
          `${unqualifiedIds.length} team(s) did not qualify from ${previousRound.name}`,
          {
            code: "QUALIFICATION_FAILED",
            details: [{
              field: "results",
              message: `Only qualified teams can participate in ${round.name}`
            }],
            hint: `Remove teams: ${unqualifiedIds.slice(0, 2).join(", ")}${unqualifiedIds.length > 2 ? "..." : ""}`
          }
        );
      }
    }
  }

  // Validate Registrations exist and are active
  const registrationIds = results.map(r => r.registrationId);
  const validRegistrations = await Registration.find({
    _id: { $in: registrationIds },
    event: eventId,
    status: "active"
  });

  if (validRegistrations.length !== registrationIds.length) {
    throw new ApiError(400, "Invalid or inactive registrations detected", {
      code: "INVALID_REGISTRATION",
      details: [{
        field: "results",
        message: "All registration IDs must be valid and active"
      }],
      hint: "Check that all registrations exist and are not cancelled"
    });
  }

  // Format results
  const formattedResults = results.map((r, idx) => ({
    rank: r.rank || idx + 1,
    registration: r.registrationId,
    score: r.score || "",
    won: r.rank && r.rank <= 3 && isFinalRound // Top 3 only in final round
  }));

  // =========================================================
  // 🛡️ QUALIFICATION REQUIREMENT FOR NON-FINAL ROUNDS
  // =========================================================
  let qualified = [];
  if (isFinalRound) {
    // Top 3 are winners (no next round after final)
    qualified = [];
  } else {
    // For non-final rounds, admin MUST specify who qualifies for next round
    if (!qualifiedRegistrations || qualifiedRegistrations.length === 0) {
      const nextRound = event.rounds.find(r => r.sequenceNumber === round.sequenceNumber + 1);
      
      throw new ApiError(400, 
        `Qualification list required for ${round.name}`, 
        {
          code: "MISSING_REQUIRED_DATA",
          details: [{
            field: "qualifiedRegistrations",
            message: `Specify which teams advance to ${nextRound?.name || "next round"}`,
            expected: registrationIds.slice(0, 3) // Show example of first 3 IDs
          }],
          hint: `Select teams qualifying for ${nextRound?.name || "the next round"}. You can pick from your results list.`
        }
      );
    }
    qualified = qualifiedRegistrations;
  }

  // Find or create result document (in DRAFT/UNPUBLISHED state)
  let resultDoc = await Result.findOne({ event: eventId, roundId });

  if (resultDoc) {
    resultDoc.results = formattedResults;
    resultDoc.qualifiedForNextRound = qualified;
    resultDoc.published = false; // Keep unpublished
    resultDoc.publishedBy = null;
    resultDoc.publishedAt = null;
    resultDoc.createdBy = userId;
    resultDoc.createdAt = new Date();
    await resultDoc.save();
  } else {
    resultDoc = await Result.create({
      event: eventId,
      roundId,
      roundName: round.name,
      roundSequenceNumber: round.sequenceNumber,
      results: formattedResults,
      qualifiedForNextRound: qualified,
      published: false, // Create in DRAFT state
      publishedBy: null,
      publishedAt: null,
      createdBy: userId,
      createdAt: new Date()
    });
  }

  return res.status(201).json(
    new ApiResponse(201, resultDoc, "Results created successfully (unpublished)")
  );
});
```

---

## Key Improvements

✅ **Clearer error messages** - tells user exactly what's missing  
✅ **Actionable hints** - suggests what to do next  
✅ **Field-level details** - shows which field is problematic  
✅ **Context-aware** - mentions the actual round names  
✅ **Examples** - shows expected structure when needed  

---

## Error Response Example

For non-final round without `qualifiedRegistrations`:

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Qualification list required for Round 2",
  "data": null,
  "error": {
    "code": "MISSING_REQUIRED_DATA",
    "details": [
      {
        "field": "qualifiedRegistrations",
        "message": "Specify which teams advance to Final",
        "expected": ["603f1a...", "603f1b...", "603f1c..."]
      }
    ],
    "hint": "Select teams qualifying for the Final. You can pick from your results list."
  },
  "timestamp": "2025-01-23T10:30:00Z"
}
```
