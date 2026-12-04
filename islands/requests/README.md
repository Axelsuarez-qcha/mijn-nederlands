# Approved Dutch Language Islands

Each approved island is one JSON file named `slug.json`. ChatGPT translates the user's Spanish phrases into natural Netherlands Dutch, shows a preview, and creates the file only after explicit approval.

Example:

```json
{
  "title": "Bij de bakker",
  "description": "Pedir pan en una panadería",
  "phrases": [
    {"es": "¿Tienen pan sin gluten?", "nl": "Hebben jullie glutenvrij brood?"},
    {"es": "¿Me das dos de esos?", "nl": "Mag ik er daar twee van?"}
  ]
}
```

The GitHub workflow generates a Maarten Neural MP3 at +10% speed, twice per phrase, with five-second pauses. It updates `generated-islands.js`, which is automatically loaded by the mobile app. Imported data and study history in localStorage are not erased.

ChatGPT web subscriptions do not provide an API key to this site. The app copies the Spanish drafts for translation inside ChatGPT; after approval, connected GitHub tools can create these JSON files. No API credentials should be placed in browser JavaScript or in the repository.
