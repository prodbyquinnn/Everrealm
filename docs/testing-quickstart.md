# Test Everrealm locally

Everrealm is currently a pre-alpha browser game. The repository is private, so a public Pages URL is not available yet. You can run the game locally without publishing the repository.

## Requirements
- Node.js 22 or newer
- Git

## Run it
1. Clone the repository:
   `git clone https://github.com/prodbyquinnn/Everrealm.git`
2. Enter the project:
   `cd Everrealm`
3. Install dependencies:
   `npm install`
4. Run the automated checks:
   `npm run check`
5. Start the local game:
   `npm run dev -- --host 0.0.0.0`
6. Open the local URL Vite prints, usually `http://localhost:5173/`.

## What to test manually
- Create a character and confirm the opening location is Vaeldorn.
- Advance one day and confirm the date changes.
- Try studying, magic practice, rest, and exploring.
- Open Education and enroll in a course; complete three study sessions.
- Open Career and apply for a job; advance a day to check wages.
- Open World & Travel and visit a second location.
- Open People & Groups and interact with an NPC or join an organization.
- Export a save, refresh the page, and confirm local progress remains.
- Import the exported save and verify the character returns.

## Current limitations
- Saves are stored in the current browser/device; cloud sync is not implemented.
- This is a pre-alpha prototype, not a complete simulation.
- Compatible original Vaeldorn lore is marked separately from established manhwa canon.
- A successful local build does not mean the public site has been deployed.

Report bugs with the page, action taken, expected result, and actual result.
