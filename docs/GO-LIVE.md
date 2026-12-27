# Going live

How the website gets onto www.ipgexports.com without stopping the company's email. Go from top to bottom, one step at a time. Each step says what you should see before you go on.

Nothing here has been done yet. Today the address shows the domain seller's adverts.

**Three rules**

1. **The company's email runs on the same domain.** A missing line in part B can stop it. Nobody changes a record without the owner's clear yes.
2. **The two keys in part D go straight into Cloudflare.** Never put them in a chat, an email or this repository.
3. **When something doesn't look as described, stop.** Open this repository in Claude Code and write, for example: "Read docs/GO-LIVE.md. I am at step B4. Here is a screenshot."

| Part | What happens | The company's email |
|---|---|---|
| [A. Preview](#part-a-a-preview-address) | The website gets an address of its own, to try it out | Not touched |
| [B. Domain](#part-b-the-domain) | Cloudflare takes over the list of records behind ipgexports.com | **At risk. Read every line** |
| [C. Website](#part-c-the-website) | www.ipgexports.com shows the website | Not touched |
| [D. Form](#part-d-the-form) | The enquiry form starts to send | Not touched, as long as nobody changes the main MX record |
| [E. Last checks](#part-e-last-checks) | Phone, catalogue, Google | Not touched |

If something breaks, go to [When something goes wrong](#when-something-goes-wrong).

The steps follow the help pages of Cloudflare, Resend, Namecheap and GitHub as they stood on 27 December 2026. Names of menus and buttons change now and then. The website itself is tested. The steps inside these accounts can only be tried once the accounts exist.

**Have ready**

- The GitHub login that owns this repository. Cloudflare doesn't show it to anybody else.
- A company email address for the two new accounts, Cloudflare and Resend. The free plan is enough for both. Resend's covers 100 emails a day and 3,000 a month.
- The Namecheap login.
- A private Gmail address and a phone, for the tests.
- **Before part B:** items 1 to 5 in [OPEN-ITEMS.md](OPEN-ITEMS.md) are settled. Part A needs none of them.

---

## Part A. A preview address

Nothing in this part touches the domain or the email.

### A1. Open a Cloudflare account

Sign up at cloudflare.com with the company email address and turn on two-factor authentication. From part B on, this login controls the company's email settings. Keep its recovery codes in a place you can reach even when that email doesn't work.

### A2. Name the branch `main`

On GitHub, open the repository, then **Branches**. Press the three dots beside `claude/blissful-bell-zagxup`, choose **Rename branch** and type `main`.

Why: Cloudflare publishes whatever is saved on this branch. With a name of its own, later changes first arrive as a proposal, a "pull request". They go online only when you press **Merge pull request**.

### A3. Connect the repository

1. In Cloudflare: **Workers & Pages** > **Create application** > **GitHub**.
2. GitHub asks which repositories Cloudflare may see. Choose **Only select repositories** and pick this one.
3. Back in Cloudflare, pick the repository and fill in:

   | Field | Value |
   |---|---|
   | Project name | `indoprime-website`, exactly like this. With another name, publishing fails |
   | Production branch | `main` |
   | Build command | `npm run check && npm test && npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Root directory | Leave empty |

4. Press **Save and Deploy**. The first time takes about six minutes, because every picture is made in several sizes.
5. Then go to **Settings** > **Build** and switch on two things:
   - **Build cache**. Later runs are much shorter.
   - **Branch control** > **Enable Preview Builds**. Every later proposal gets an address of its own, where you can look at it before you say yes. The form doesn't send from there.

**You should see** a finished build and an address that ends in `workers.dev`. That is the preview.

The first two parts of the build command are the checks for types and numbers. If a size or weight doesn't add up, nothing is published and the old version stays online.

### A4. Try it on phones

Open the preview address on an iPhone and on an Android phone, in the normal browser and from a link in a WhatsApp chat.

- Home page: touch the towels in the picture and the weights below it.
- The menu, a towel page, **Add to enquiry**, then **Your enquiry**.
- **Send by WhatsApp** and **Send by email**: your text stands ready in the app.
- The catalogue: open a page larger, then download the PDF.

"Send enquiry" is missing here on purpose. It comes with part D. Search engines can't list this address.

---

## Part B. The domain

**This is the part that can stop the company's email.** It doesn't, if every email record stands in Cloudflare before step B5.

### B1. Copy everything that is there today

1. In Namecheap: **Domain List** > **Manage** beside ipgexports.com > **Advanced DNS**.
2. Take a screenshot of the whole page.
3. Copy every line into a document as text too: type, host, value, priority, TTL. A screenshot cuts long values off, and the value for `google._domainkey` is very long.
4. Scroll down to **Mail Settings**. The MX record stands there, apart from the other lines. Copy it too.
5. Do the email test from step B6 once now. Then you know what it looks like when everything is right.

This copy is the way back. If you ever return to Namecheap, it doesn't put the old lines back by itself.

### B2. Check DNSSEC

It is a switch on the same page. If it is off, go on. If it is on, switch it off and wait two days before step B5. Otherwise the domain stops working when it moves, and the email with it.

### B3. Add the domain to Cloudflare

1. **Domains** > **Onboard a domain**. Type `ipgexports.com`, let Cloudflare scan for the existing records, press **Continue** and choose the free plan.
2. If Cloudflare asks whether to block AI crawlers, say no. Buyers may also look for suppliers with an AI assistant.

Nothing has changed for the outside world yet.

### B4. Compare every line

Cloudflare shows the records it found. **Its scan can miss some, and `google._domainkey` is the likeliest.** These five must be there, each with the full value from your copy:

| Type | Name | The value starts with | Priority |
|---|---|---|---|
| MX | `@` | `smtp.google.com` | 1 |
| TXT | `@` | `v=spf1 include:_spf.google.com` | |
| TXT | `google._domainkey` | `v=DKIM1` | |
| TXT | `_dmarc` | `v=DMARC1` | |
| TXT | `@` | `google-site-verification=` | |

Cloudflare may write `ipgexports.com` where Namecheap writes `@`. It means the same.

1. Add what is missing with **Add record**. Leave TTL on Auto.
2. Check that the main name has one MX record and one record that starts with `v=spf1`, not two.
3. Delete the lines of the adverts page. Usually that is a CNAME for `www` that points to `parkingpage.namecheap.com`, and an A record for `ipgexports.com`. You may not find the A record in your copy, because Namecheap doesn't show it.
4. Keep any other line of your copy, with a grey cloud ("DNS only"). Ask before you leave one out.
5. Don't switch on Cloudflare's own **Email Routing**. It would replace the MX record.

**Stop here.** Let a second person compare Cloudflare's list with your copy. Go on only with the owner's clear yes.

### B5. Change the nameservers

1. Cloudflare shows two names. You also find them later on the domain's **Overview**.
2. In Namecheap: **Domain List** > **Manage** > **Nameservers** > **Custom DNS**. Enter both names and press the green tick.

It can take up to 24 hours. Until then both sides give the same answers, so the email goes on. www.ipgexports.com shows no page from now until step C1.

**You should see** an email from Cloudflare, and the word **Active** beside the domain.

### B6. Test the email

1. Write from the private Gmail address to laveena.belani@ipgexports.com.
2. Answer from there.
3. Open the answer in Gmail on a computer. Press the three dots, then **Show original**.

**You should see** both emails arrive, and PASS beside SPF, DKIM and DMARC, as in the test before the move. Go on only then. If not, go to [The email stops](#the-email-stops).

---

## Part C. The website

### C1. Attach the address

**Workers & Pages** > **indoprime-website** > **Settings** > **Domains & Routes** > **Add** > **Custom Domain**. Type `www.ipgexports.com` and press **Add Custom Domain**. Cloudflare makes the record and the certificate by itself.

**You should see** the website at https://www.ipgexports.com after a short while. From this moment it is public, and search engines may list it. Nothing else has to be switched on.

If Cloudflare refuses because a record already exists, the old CNAME for `www` is still there. Delete it (step B4) and try again.

### C2. Send the short address there

1. On the domain: **DNS** > **Records** > **Add record**. Type A, name `@`, address `192.0.2.0`, orange cloud on ("Proxied"). This address is reserved for examples. Nobody ever gets there, because the rule below answers first.
2. **Rules** > **Overview** > **Create rule** > **Redirect Rule**:

   | Field | Value |
   |---|---|
   | Rule name | Short address to www |
   | When incoming requests match | Wildcard pattern |
   | Request URL | `http*://ipgexports.com/*` |
   | Target URL | `https://www.ipgexports.com/${2}` |
   | Status code | 301 |
   | Preserve query string | On |

3. Press **Deploy**.

### C3. Always use the safe connection

On the domain: **SSL/TLS** > **Edge Certificates** > **Always Use HTTPS**, on.

### C4. Count visits

**Web Analytics** > **Add a site**, choose `www.ipgexports.com`, press **Done**. It works without cookies, as the privacy page says.

---

## Part D. The form

Until step D4 the form offers WhatsApp and email. Buyers can write to you all the time.

### D1. Set up Resend

Resend turns a sent form into an email to laveena.belani@ipgexports.com.

1. Open an account at resend.com with the company email address.
2. Add the domain `send.ipgexports.com`, with `send.` in front. Region: Ireland.
3. Choose the manual setup. Resend shows three records. Add them in Cloudflare under **DNS** > **Records**, with TTL Auto:

   | Type | Name | Value | Priority |
   |---|---|---|---|
   | MX | `send.send` | From Resend | 10 |
   | TXT | `send.send` | From Resend | |
   | TXT | `resend._domainkey.send` | From Resend | |

   If Resend shows other names, use Resend's.
4. Press **Verify DNS Records** in Resend. Mostly it is quick, but it can take up to 72 hours. Leave "Receiving" off.

All three names end in `send`. **Don't touch the MX record of the main name, `@`.** It carries the company's email.

### D2. Set up the spam check

In Cloudflare: **Turnstile** > **Add widget**.

| Field | Value |
|---|---|
| Name | Indoprime website |
| Hostnames | `www.ipgexports.com`, and the preview address without `https://` |
| Mode | Managed |
| Region | Rest of World |

Press **Create** and leave the page open. You need its two keys now.

### D3. Enter the two secret keys

1. In Resend, open **API Keys** and create a key. Name: Website form. Permission: Sending access. Domain: `send.ipgexports.com`. Resend shows the key only once.
2. In Cloudflare: **Workers & Pages** > **indoprime-website** > **Settings** > **Variables and Secrets** > **Add**. Choose the type **Secret** for both:

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | The key from Resend |
   | `TURNSTILE_SECRET_KEY` | The secret key from step D2 |

3. Press **Deploy**.

### D4. Switch the form on

1. In the same **Settings**, go to **Build** > **Build variables and secrets**. Add `PUBLIC_TURNSTILE_SITE_KEY` with the site key from step D2. This one isn't secret.
2. **Deployments** > **View build history**. Press the three dots beside the newest build, then **Retry build**.

Keep to this order. The page shows "Send enquiry" only after this step, so no buyer meets a button that doesn't work yet.

### D5. Send a real enquiry

On a phone, open https://www.ipgexports.com/enquiry/, choose a towel, and send the form with the private Gmail address as the buyer.

**You should see**

- on the page: "Enquiry sent. We will reply to …"
- in the company's mailbox: an email with the subject "Website enquiry: …". If it is in the spam folder, mark it as "Not spam".
- when you press **Reply**: the private Gmail address, not Resend's.

---

## Part E. Last checks

| Check | Right when |
|---|---|
| Type `ipgexports.com`, `www.ipgexports.com`, `http://www.ipgexports.com` and `https://ipgexports.com` on a phone | All four end at https://www.ipgexports.com |
| Look at the bottom of any page | Name, CIN, address, phone, email and contact are there. The email address can be read, and doesn't say "[email protected]" |
| Scan the QR code on the last page of the printed catalogue | A WhatsApp chat with Indoprime opens, not the website |
| Send yourself the address by WhatsApp | A picture and a title appear below it |
| Ask Claude Code: "The site is live. Check it with section 14 of docs/BRIEF.md." | It reports no problem. Its network settings must allow www.ipgexports.com |

**Google.** At search.google.com/search-console, add the domain `ipgexports.com`. Google shows a TXT record. Add it in Cloudflare beside the `google-site-verification=` line that is already there, and keep both. Then open **Sitemaps** and enter `https://www.ipgexports.com/sitemap-index.xml`.

**Namecheap.** Switch on automatic renewal for the domain. If it runs out, the website and the email stop together.

---

## After the launch

- **Changing something.** Tell Claude Code what you want. It makes a pull request with a preview address. Look at it. Then press **Ready for review**, if you see that button, and **Merge pull request**. The new version is online a few minutes later.
- **The preview address** from part A stays. It always shows the same as the live site, and search engines can't list it.
- **Every six months.** Check the duty lines on the Importing page and the company details.
- **Ideas for later** are in [BRIEF.md](BRIEF.md), section 17: short guides for buyers, photographs of real towels, an Arabic version.

---

## When something goes wrong

### The email stops

1. In Cloudflare, open **DNS** > **Records** and compare every line with your copy from step B1. Correct what is wrong or missing. That works within minutes.
2. Only if that isn't possible: in Namecheap, set **Nameservers** back to **Namecheap BasicDNS**, then type in every line of your copy again. This can take a day.

### The website shows a mistake

**Workers & Pages** > **indoprime-website** > **Deployments**. Press the three dots beside the last good version, then **Rollback**. The mistake can then be corrected without hurry.

### A new version doesn't appear

**Deployments** > **View build history**. If the newest build failed, a check has stopped it and the old version is still online. Copy the last lines of the build log into Claude Code.

### The form says "Your enquiry was not sent"

The buyer loses nothing: the same text can go by WhatsApp or email. To find the reason:

1. Is `send.ipgexports.com` verified in Resend?
2. Do the names in step D3 match letter by letter?
3. Is `www.ipgexports.com` among the hostnames in Turnstile?
4. Open **Workers & Pages** > **indoprime-website** > **Logs** > **Live** and send the form again. "enquiry email failed 401" or "403" means that Resend doesn't accept the key or the domain. "429" means that the free emails for the day or the month are used up. The log never shows what a buyer wrote.

---

## If the nameservers have to stay at Namecheap

Then part B falls away and the email isn't touched, but:

- The website runs on Cloudflare Pages instead of Workers. The form needs a small change for that. Ask Claude Code for it before you start.
- At Namecheap you add one CNAME record, for `www` only. **Never add a CNAME for `@`.** It hides the email records.
- Namecheap can't forward `https://ipgexports.com` securely. People who type the short address may see an error.
- The three records of step D1 go into Namecheap instead of Cloudflare.
