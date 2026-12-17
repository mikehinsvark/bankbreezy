# BankBreezy business funding

One static landing page serves all agents. No build step is required.

## Agent links

Use `https://bankbreezy.loans/AA0233` with your assigned code in place of AA0233. Keep leading zeros. All five Apply Now buttons open `https://davidallencapital.com/business-capital-apply/AA0233` with the same code. Check the destination before sharing. David Allen Capital manages agent assignments and application attribution.

The page accepts either AA followed by 4 to 8 digits (ignoring case) or an exact nine-digit DAC ID. For a numeric ID, use the nine digits as the path without adding AA. The site preserves leading zeros for both formats. A path code wins over a conflicting query value. Old links such as `/?refid=AA0233` and `/?refid=0233` also work. This landing page does not store IDs between visits. On DBR Products, agents with a separate nine-digit DAC ID can save it in section 07 for links #21 and #22 only. Clearing the separate ID returns those links to the DREAMS ID.

The BankBreezy footer link opens the agent’s company page, e.g. `https://bankbreezy.com/aa0233`. If a code is missing or malformed, or JavaScript is disabled, this footer link stays hidden and has no destination. The application and program links still default to AA0233 when no valid code is supplied. Check the agent name on the company page before sharing; this site checks the code format, not agent registration.

## GitHub Pages

Use **Settings > Pages > Deploy from a branch** with **main** and **/ (root)**. Set the custom domain to `bankbreezy.loans` and enable HTTPS when the certificate is ready. Preserve the custom domain setting when making future updates.

GitHub Pages is a static host. AA0233 has a physical directory. Other valid codes use the custom `404.html` handler to open the homepage and restore the clean link in the browser. Keep that file at the published root. Invalid paths stay on the error page.

For automated link checkers that do not run JavaScript, use the homepage with `?refid=AA0233`, replacing the code as needed. To give a specific agent a physical path as well, copy the AA0233 directory to their code and change both code references inside the new index file.

## Checking an update

Open a new agent link in a fresh browser tab. Refresh and switch themes, use the calculator and open the video. Verify each application link ends with the expected code. Use a second code in the same browser to confirm the previous code is gone. No application submission is needed.
