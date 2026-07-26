# Preorder proof status

Confirmed intent: exactly three Saturday boxes, two delivery windows, Google Sheets boundary, manual UPI follow-up, and no price fields while pricing is undecided.

Changed cutoff: Thursday at 8 pm Asia/Kolkata, stored in weekly configuration. Local boundary test passed one second before cutoff and rejected at exact cutoff.

Concurrency result: two simultaneous requests for last box and final window produced one success through local lock. Apps Script contains script lock for same adapter boundary.

Verification limit: fake memory adapter is tested. This is not live Google Sheets verification or public deployment.

Next action: founder creates test Sheet and runs Apps Script setup checklist when ready to connect Google.
