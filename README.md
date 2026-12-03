# Show Sheets

An info sheet for each show: fill it in on your first call with the PM or producer, and keep adding to it as details firm up. It's for you, not something you send out.

**Open the app:** the GitHub Pages link for this repository (Settings → Pages), or use it offline.

### Using it offline

The app is one self-contained file and loads nothing from the internet. On the **Shows** page, open **Use it offline** and click **Download app for offline use**: it saves the version you're running as `Show Sheets.html`. Double-click that file to open it in your browser, with or without internet. (Downloading `docs/index.html` from GitHub works too.)

- Keep the file in one folder (not Downloads) with the same name. The browser keeps your shows with the file's location, so moving or renaming it hides them until you open your show files again.
- To update, download the app again from the newest version (the website) and save it over your old copy, same name and folder.
- Use Chrome, Edge or Firefox; Safari is less reliable at keeping data for local files. Keep downloading your show files: they're your backup.
- If you see "Show Sheets is starting…" and it stays, the app couldn't run. Usually the file is open in a preview (Outlook, Teams, OneDrive, SharePoint or an email): save it to a folder and double-click it there. Otherwise download it again, as the copy may be incomplete.

## Install it as an app and keep everything in a folder (Windows, Chrome or Edge)

1. Open the GitHub Pages link in Chrome or Edge. Click the **install** icon at the right end of the address bar (or **Install Show Sheets as an app** on the Shows page). It now has its own window and a Start menu / desktop icon, and opens even with no internet.
2. On the Shows page, click **Choose show folder…** and pick (or create) a folder such as `Documents\Show Sheets`. Every show is saved there as its own `.json` file as you work, and any show files already in the folder are opened.
3. The next time you open the app the browser may ask you to click **Allow** once to use the folder again. That's a browser safety rule.

Deleting a show moves its file to a `Deleted shows` folder inside your show folder, so nothing is lost by accident. Back the folder up (OneDrive, a drive, etc.) like any other work files.

## Saving your work

There's no server or account. Two layers keep your work:

1. **This browser** keeps every show automatically as you type, so closing the tab is fine.
2. **Show files** are what you keep for good. On a show, click **Download show file** to save a `.json` file to your show folder. On the **Shows** page, click **Open show file** (or drag files onto the page) to bring it back, on this computer or any other.

The sidebar on each show says whether the latest changes have been downloaded, and the Shows list marks shows that haven't been. Browser storage can be cleared (IT policies, clearing history, a different computer), so download the file whenever you finish a round of edits.

- Opening a show that's already in the browser asks whether to **replace** it with the file or **keep both**.
- **Download a backup of every show** (bottom of the Shows page) saves all shows in one file; open it the same way.
- A show file carries its own questions, so it opens complete on a computer that has a different question list.

## What's on a sheet

- **Show details:** OP number, show name, client, dates.
- **Sections in three groups** (these are the same on every show):
  - **General Info:** Project Info, Schedule & Travel, Client Needs, Crew, Documents & Files
  - **Video System:** LED Walls, Projection & Screens, Monitors & DSMs, Switching & Routing, Cameras, Sources & Playback, Records & Streaming
  - **Room Setup:** FOH, Video Village, BOH, Rigging/Power/Cabling, Stage

   **What goes in each section is up to each show.** A new show starts empty: each section offers **suggestions** (☐ = a checkbox with a note, ✎ = a written answer) that you click to add, or **Add all** for the whole section, or **Add every suggestion** at the top of a new sheet. You can also add your own checkboxes and written answers. The starting suggestions come from *PM Questions and Checklist.xlsx*.
- **LED wall planner:** as many walls as the show needs, each sized by **width × height in feet** (rounded to whole panels) or by **panel count**. Shows the real size (ft-in, decimal ft, meters), resolution, aspect ratio, panel count, pixel pitch, max power and panel weight; a quantity field covers identical walls, and a totals line adds up panels by type and power.
  - **ROE Diamond 2.6**: 500 × 500 mm, 192 × 192 px, 180 W.
  - **ROE Graphite 2.6**: 500 × 1000 mm, 192 × 384 px, 320 W, plus 500 × 500 half panels (160 W).
  - **Custom panel**: enter the pixel pitch and panel size in mm (and optionally watts per panel).
  - Specs and rounding match [led-wall-calc](https://github.com/VideoStuff/led-wall-calc) and PixelPlanner, including the 9 ft → 6 panels high rule.
- **Projection screen planner:** as many screens as the show needs. Pick a common size (16:9, 16:10 or wide blend screens) or type the exact height and width in feet, then choose the projector resolution (1920 × 1080, 1920 × 1200 or 3840 × 2160). With the projector filling the screen's height, it shows the screen's **apparent width in pixels** (width × projector pixels high ÷ height), pixels per foot and aspect ratio. It also gives the **number of projectors** across and, for blends, the estimated **overlap** at each blend in pixels and feet: the fewest projectors that leave at least 15% of a projector's width at each blend, with overlap = (projectors × projector width − apparent width) ÷ (projectors − 1).
  - **+ Add projector** on a screen picks a projector (the Panasonic and Barco models from AV Calcs with their rated lumens, or custom lumens), screen gain and single or double stacking. It shows brightness in **footlamberts** (lumens × gain ÷ image area in sq ft, as in AV Calcs; for blends, the area one projector lights) and nits for one projector (double stacked also shows the pair's combined brightness), rated good at 50+ fL, fair at 30–50 and low under 30, plus the lumens per projector needed for 50 fL.
- **Not used sections:** tick **Not used** on a category's header when a show doesn't need it (e.g. no records). The header and sidebar show it as not used, it's left out of the progress counts, and the printout lists it as not used. Anything already written is kept and comes back if you untick it.
- **Print / PDF** view of the whole sheet with an LED wall table.
- **Duplicate** a show (under **More** at the bottom of a sheet) to start a similar one.

## Items and suggestions

- On a sheet, click a suggestion to add it to the show. The **×** next to an item takes it off the show: a suggestion goes back to the suggestion list (anything you wrote is kept and comes back if you add it again); your own item is deleted after you confirm.
- **+ Add your own item** under any section adds a checkbox or written answer to this show only. Tick **Also save as a suggestion for future shows** to offer it on other shows too.
- The **Suggestions** page edits the suggestion list: wording, checkbox vs. written answer, section, order, archive (archived items are no longer suggested); and add, rename, reorder or delete sections. Nothing there is added to a show until you pick it on the sheet.
- **Download list** / **Load list** on the Suggestions page move your suggestions to another computer. Loading adds and updates; it never removes any.
- Shows made before v2.0 keep every item they had.

## Versions

The version number shows next to **Show Sheets** at the top of every page, on printouts, and inside saved files.

| Version | Changes |
|---|---|
| v2.3 | **Install as an app and keep shows in a folder.** In Chrome or Edge you can install Show Sheets (own window and icon, works offline), then **Choose show folder** on the Shows page: every show is saved there as its own file as you work, and shows already in the folder open automatically. Deleted shows move to a `Deleted shows` folder inside it. Also fixed a build problem that could corrupt the page when code contained `$&`. |
| v2.2 | **Delete** button on every show in the Shows list (it asks first, and warns if the show has changes you haven't downloaded). Downloaded show files are never touched. |
| v2.1.1 | No more blank white page when the app can't start: it explains why instead (opened in a preview such as Outlook, Teams or OneDrive, an incomplete file, or a very old browser), and a problem while starting shows a message. |
| v2.1 | **Download app for offline use** on the Shows page (under **Use it offline**) saves the app as one file, `Show Sheets.html`, that works with no internet. |
| v2.0 | Items are show-specific: new shows start empty and each section offers the built-in items as **suggestions** to click (or **Add all**); add your own checkboxes or written answers to a show; remove any item from a show with **×**. The Questions page is now **Suggestions**. Existing shows and show files keep all their items. |
| v1.9 | Mark a section as **Not used** for a show (checkbox on its header): shown on the collapsed header and in the sidebar, left out of progress, printed as not used; answers are kept. |
| v1.8 | New Cameras category in Video System (the Cameras question moved there from Sources & Playback, plus camera checklist items). |
| v1.7 | Categories grouped under General Info, Video System and Room Setup on the sheet, sidebar, printout and Questions page; a category's group can be changed. |
| v1.6 | Cleaner layout: categories are collapsible panels (open ones are remembered; Expand all / Collapse all), and LED walls and projection screens collapse to a one-line summary. Double-stacked projectors show one projector's brightness, with the stacked pair's combined brightness underneath. |
| v1.5 | Projection screens: add a projector (models and lumens from AV Calcs, or custom lumens), screen gain and double stacking; shows footlamberts, nits and recommended lumens. |
| v1.4 | Projection screens show the number of projectors and the estimated blend overlap (pixels and feet) instead of a warning. |
| v1.3 | Version number shown at the top of the app and on printouts. |
| v1.2 | Projection screen planner: multiple screens, common sizes or exact size in feet, projector resolution, apparent width in pixels. |
| v1.1 | FOH and Video Village split into separate categories. |
| v1.0 | Browser-only app: shows kept in the browser, downloaded as show files and opened again on any computer. |

## For developers

Built with React + TypeScript and Vite, bundled into the single file `docs/index.html` (GitHub Pages serves `/docs`).

```bash
npm install
npm run dev     # local dev server
npm run build   # typecheck and rebuild docs/index.html (commit it)
```

```
src/App.tsx                    page switching (hash routes: #/, #/show/<id>, #/questions)
src/store.ts                   data kept in the browser (localStorage) and all edits
src/files.ts                   download and open .json show, backup and question-list files
src/offline.ts                 "Download app for offline use" (saves the running page as one file)
src/led.ts                     LED wall math and panel specs
src/projection.ts              projection screen sizes and math
src/seed.ts                    starting suggestions and sections
src/components/ShowList.tsx    shows list, new show, open files
src/components/ShowEditor.tsx  the sheet
src/components/LedWalls.tsx    LED wall planner
src/components/ProjectionScreens.tsx  projection screen planner
src/components/QuestionsPage.tsx    the Suggestions page
src/components/PrintView.tsx
```
