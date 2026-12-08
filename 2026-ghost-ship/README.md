# Ghost Ship — Trace Labs "Adrift" challenges, December 2026

**Category:** OSINT · Image geolocation / Maritime / Corporate records
**Flags solved:** 3 of 3
**Tools:** Visual analysis, ship-tracking sites, Wikipedia, Données Québec open data, `curl`, `unzip`, `ripgrep`, `7z`, a password wordlist, a spectrogram viewer, a Vigenère decoder, the Wayback Machine

> **Spoiler policy:** this write-up shows the method only. Flags, the ship's name and the other final answers are left out so the challenge stays solvable.

## Summary

A three-part investigation built around a single photo of a ship. From the image I identified the vessel and the port city where she was seized in 2010. I then traced her IMO number, the corporation that owned the cruise company that chartered her, and that corporation's Quebec business number (NEQ). For the third flag, I opened an encrypted research archive and decoded a Morse signal hidden in an audio file. That led me to archived tracking records showing two positions reported under the ship's identity after she was presumed sunk.

## Starting Evidence

> "An image recovered during a maritime investigation shows a vessel that later vanished in the North Atlantic... identify the vessel and the city where it was seized in 2010."

![Challenge image](images/00-challenge-image.png)

What I noticed first:

- **"CRUISE NORTH"** lettering on the ship's superstructure
- An oil company's storage tank on the hill behind the harbor
- Steep streets, row houses, and a working harbor right at the bottom of the street

## Flag 1 (Adrift Easy): Vessel name and city of seizure

1. **Observation:** The hull reads "CRUISE NORTH", an Arctic expedition cruise company.
2. **Pivot:** I listed the ships Cruise North chartered and looked for the one known for vanishing. One of them broke her tow line in 2013 and drifted across the North Atlantic as a "ghost ship", which matches the prompt.
3. **Geolocation:** The tank on the hill above a harbor lined with steep row-house streets is a well-known view of one North Atlantic port city.
4. **Confirmation:**
   - The ship's encyclopedia entry confirms she was seized in that city in 2010 over unpaid debts to her charterer.
   - The flag format was a check of its own: the letter counts of the ship name and city both matched exactly.

**Flag:** withheld.

## Flag 2 (Adrift Medium): IMO number, owning corporation, and NEQ

> "Find the IMO number of the vessel. Which corporation owned the cruise company that chartered her? What is the NEQ number of the corporation that owned the cruise company? Use the corporation's name as it appeared at that time."

### IMO number

1. Two ship-tracking sites (VesselFinder and VesselTracker) agreed on the IMO number.
2. **Pitfall:** Her sister ship has a near-identical IMO number and shows up in the same searches. I checked the vessel name and build year before accepting the number.

### Owning corporation

1. The cruise company was owned by an Indigenous organization in northern Quebec.
2. **Pitfall:** The organization changed the spelling of its name in 2023. The prompt asked for the name used at the time, so I used the older spelling.

### NEQ (Quebec business number)

The NEQ is the Quebec enterprise number. I couldn't get it from the usual places:

- **OpenCorporates** blocked automated requests.
- The **Registraire des entreprises** website only offers an interactive search form.

**What worked:** Quebec publishes the whole business register as open data on Données Québec. I downloaded the dump and searched its company-names file directly:

```bash
# Find the register's download link through the Données Québec API
curl -s "https://www.donneesquebec.ca/recherche/api/3/action/package_show?id=registre-des-entreprises"

# Download the register (~270 MB zip) and search the names file
curl -sL -o req.zip "https://www.registreentreprises.gouv.qc.ca/RQAnonymeGR/GR/GR03/GR03A2_22A_PIU_RecupDonnPub_PC/FichierDonneesOuvertes.aspx"
unzip -p req.zip Nom.csv | rg -i '<parent name>|cruise north'
```

The output (register snapshot dated 2026-11-16) had three matches: the parent corporation, the cruise company itself, and an unrelated company with a similar name. The cruise company's record had an end date in 2025, which is the company that "disappeared from the records". I kept its NEQ separate, because the question asked for the parent corporation.

![Données Québec: business register dataset](images/04-donnees-quebec-register.png)

### Name format

The corporation's full legal name, with "Corporation" on the end, was rejected. The short form was accepted.

**Flag:** withheld.

## Flag 3 (Adrift Hard): Tracking the ghost ship

> "We found this research folder on a radio enthusiast's blog... Find out what is hidden in the folder and answer the questions. Write the coordinates exactly as the source shows them and the date and time in UTC. The first sighting goes first."

This stage chained three different skills: breaking into the archive, decoding the radio signal, and recovering old tracking data.

### Step 1: Open the research archive

1. **Look before extracting.** Listing the archive's technical details shows what's inside without unpacking it:

   ```bash
   7z l -slt research.zip
   ```

   It held three files: `notes.txt`, `IMG4471.jpg` and `signal.wav`. Anyone could read the list of file names, but the contents were encrypted with WinZip AES-256.

2. **Recover the passphrase.** The earlier flags and ship-related guesses didn't open it. A wordlist attack using common passwords plus variations of them did. I've left the passphrase out of this write-up.

3. **Test, then extract.** I checked the passphrase against every file before unpacking, so I knew none were corrupt:

   ```bash
   7z t research.zip
   7z x research.zip
   ```

### Step 2: Decode the radio signal

1. **Read the instructions.** `notes.txt` said the key was the lighthouse's name as it appears on Google Maps, letters only, with no spaces.

2. **Identify the lighthouse.** `IMG4471.jpg` shows the view *from* the lighthouse, not the tower itself. That meant geolocating from what was visible: the coastline's shape and the red balcony railing in the foreground.

   ![The view from the lighthouse in the challenge photo](images/05-lighthouse-clue.jpg)

3. **Look at the audio.** A spectrogram of `signal.wav` showed two signals. One was a steady tone near 775 Hz, likely there as a distraction. The other was a pulsed tone around 700 Hz, with short and long bursts that looked like Morse code.

   ![Zoomed spectrogram: steady line above, pulsed Morse signal below](images/06-morse-spectrogram.png)

4. **Decode the Morse.** The timing was uneven, so I couldn't rely on fixed lengths. I sorted bursts into short (dot) and long (dash) by their relative duration, and used the longer gaps to split letters.

5. **Decrypt it.** The Morse decoded to ciphertext. A Vigenère cipher keyed with the lighthouse name turned it into the real task: find two position reports made after the ship was presumed sunk, with the coordinates and UTC time of each.

**Pitfall:** I had been looking at the 2013 drift warnings, but those were before she was presumed sunk. The decrypted task pointed to later reports.

### Step 3: Recover the original tracking records

1. **Find a preserved screenshot.** A January 2014 blog post included a VesselFinder screenshot. Its map marker put one report in the North Sea, but the screenshot didn't show exact coordinates.

   ![VesselFinder map preserved in a 2014 blog post, identifying details blacked out](images/07-vesselfinder-map-redacted.png)

2. **Go back in time.** VesselFinder's current page for the ship no longer shows old positions. I used her IMO and MMSI numbers to rebuild VesselFinder's old profile URL, then looked it up in the Wayback Machine. Two archived snapshots each kept a different last-reported position for the same ship.

3. **Copy exactly.** I copied each latitude and longitude as printed, keeping the decimal places and hemisphere letters. For the times, I used the tracker's own UTC report field, not the date the Wayback Machine took the snapshot. Then I put the earlier report first.

**Pitfall:** A Wayback snapshot date is when the page was saved, not when the ship reported. Mixing the two would give the wrong time.

**Analyst's note:** These records show what AIS transponder data reported under the ship's identity. They don't prove the ship was physically at either spot. AIS can be spoofed or wrong, and a drifting, unmanned hulk is an unlikely source of clean reports.

**Flag:** withheld.

## Lessons Learned

- **Use bulk open data when lookup sites block you.** Government registers often publish complete dumps. One `rg` over a CSV answered what two search sites wouldn't.
- **Check identifiers against a second detail.** Sister ships, renamed companies and parent/subsidiary records all produce near-miss answers. I confirmed each one with a name, date or build year.
- **Use the flag format as a check.** Letter counts confirmed both parts of flag 1 before I submitted.
- **Archives outlive live pages.** When a site drops old data, rebuild its old URL from stable identifiers (IMO, MMSI) and check the Wayback Machine.
- **Audio files can carry hidden data you can see.** A spectrogram turned a noisy WAV into readable Morse in seconds.
- **Keep timestamps straight.** When a page was saved and when an event happened are different times. Only the second answers the question.

## References

- [Registre des entreprises — Données Québec](https://www.donneesquebec.ca/recherche/dataset/registre-des-entreprises)
- [Wayback Machine](https://web.archive.org/)
