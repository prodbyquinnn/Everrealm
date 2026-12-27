# Test Everrealm locally

Everrealm is a public pre-alpha browser game. The live GitHub Pages build is at https://prodbyquinnn.github.io/Everrealm/ and reflects `main`; in-progress feature branches are not visible there until merged and deployed. You can also run the game locally.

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
- Use the available time controls, including month advancement, and confirm the calendar and monthly systems update.
- Try studying, magic practice, rest, and exploring.
- Open Education and enroll in a course; complete three study sessions.
- Open Career and apply for a job; advance a day to check wages.
- Open World & Travel and visit a second location.
- Open People & Groups and interact with an NPC or join an organization.
- Export a save, refresh the page, and confirm local progress remains.
- Import the exported save and verify the character returns.

## Current limitations
- Guest saves are stored in the current browser/device. Supabase account and cloud-save flows exist in code, but require deployment credentials and successful live API/Supabase verification.
- This is a pre-alpha prototype, not a complete simulation.
- Compatible original Vaeldorn lore is marked separately from established manhwa canon.
- A successful local build does not mean the public site has been deployed. The public Pages site tracks `main`, not an unmerged development branch.

Report bugs with the page, action taken, expected result, and actual result.
