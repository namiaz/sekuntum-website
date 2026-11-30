# Tick-to-publish setup (one time)

0. **Workflow.** Copy `tools/keepsake/workflow/build-keepsake.yml` to `.github/workflows/build-keepsake.yml` in the repo. Do it on github.com (Add file > Create new file) because the saved push credential has no `workflow` permission.
1. **GitHub token.** GitHub > Settings > Developer settings > Fine-grained tokens > Generate.
   Repository: only `namiaz/sekuntum-website`. Permission: Contents, Read and write. Copy the token.
2. **Script.** In the Google Sheet: Extensions > Apps Script. Paste `Code.gs` over the default file. Save.
3. **Token in the script.** Project Settings > Script properties > Add `GH_TOKEN` = the token. Never paste it into the code.
4. **Trigger.** Triggers (clock icon) > Add Trigger: function `onKeepsakeEdit`, event source "From spreadsheet", event type "On edit". Save and allow access.
5. **Use.** Fill a row in the Keepsakes tab. Tick **Preview** to build the book at its private link (not on the homepage) and send that link to the customer. After their yes on WhatsApp, tick **Customer approved**.
   The Status cell says what happened and the Link cell gets the book address.

Ticking publishes the book to a public address, so only tick after the customer has said yes.

To take a book down, tick **Remove from site** on its row and confirm. The page and its shelf slot are removed in about 3 minutes.
