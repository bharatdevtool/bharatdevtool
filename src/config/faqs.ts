// ============================================================
// faqs.ts — Per-tool FAQ content
// Rendered as a visible FAQ section and FAQPage JSON-LD by ToolLayout.
// Next.js tools only: static HTML tools keep their FAQs in their own HTML file.
// Every Next.js tool must have an entry; static tools must not (enforced in tests).
// ============================================================

export interface ToolFaq {
  question: string;
  answer: string;
}

const PRIVACY_ANSWER =
  'No. Everything runs locally in your browser. Your input is never uploaded, stored, or sent to any server.';

export const TOOL_FAQS: Record<string, ToolFaq[]> = {
  // ── Lottie ────────────────────────────────────────────────
  'lottie-player': [
    {
      question: 'How do I preview a Lottie animation online?',
      answer:
        'Upload a Lottie .json or .lottie file, or paste the Bodymovin JSON into the editor. The animation plays instantly, and you can control speed, looping, direction, and switch between the SVG and Canvas renderers.',
    },
    {
      question: 'Can I change the colors of a Lottie animation?',
      answer:
        'Yes. The Colors panel lists every fill, stroke, and solid color used in the animation. Pick a color to replace it everywhere, then download the updated JSON.',
    },
    {
      question: 'Does the player support .lottie (dotLottie) files?',
      answer:
        'Yes. dotLottie archives are unpacked in your browser, and any bundled images or audio are inlined so the animation plays exactly as packaged.',
    },
    {
      question: 'Why does my Lottie play without sound?',
      answer:
        'Three common reasons. Browsers block sound until you click on the page, so press "Click to turn on sound". The JSON may only name a sound file (for example audio/aud_0.mp3) that is not inside it: open the .lottie file instead, or add the sound again in the Audio tab to embed it. And many players, including the Android and iOS Lottie libraries, ignore audio layers; this player plays them.',
    },
    {
      question: 'Can I add audio to a Lottie animation?',
      answer:
        'Yes. Open the Audio tab (or the Add Audio to Lottie page), choose an MP3, WAV or M4A file, and set the start frame and volume. The sound is compressed to AAC, cut at the end of the animation and embedded, so you can download a .json or .lottie with sound.',
    },
    {
      question: 'Are After Effects expressions supported?',
      answer:
        'No. Expressions are JavaScript embedded in the file, so they are deliberately not executed for your safety. Animations that rely on expressions play using their static values.',
    },
    { question: 'Is my animation uploaded to a server?', answer: PRIVACY_ANSWER },
  ],
  'lottie-converter': [
    {
      question: 'What is a .lottie (dotLottie) file?',
      answer:
        'dotLottie is a ZIP-based format that packages Lottie JSON together with its images and a manifest. It is usually much smaller than the raw JSON and is supported by the official Lottie players.',
    },
    {
      question: 'How do I convert Lottie JSON to .lottie?',
      answer:
        'Paste or upload your Lottie JSON, optionally set the animation ID, playback speed, and looping, then download the compressed .lottie archive. The size reduction is shown before you download.',
    },
    {
      question: 'How do I extract JSON from a .lottie file?',
      answer:
        'Switch to .lottie → JSON and upload the archive. The animation JSON is extracted with any bundled images inlined as data URIs, and you can copy or download it as pretty or minified JSON.',
    },
    { question: 'Are my files uploaded during conversion?', answer: PRIVACY_ANSWER },
  ],
  'lottie-validator': [
    {
      question: 'What does the Lottie validator check?',
      answer:
        'It checks the Bodymovin structure: required root properties, frame rate and frame ranges, layer types and parenting, asset references, and other issues that make animations fail or render incorrectly on web and mobile players.',
    },
    {
      question: 'What is the difference between errors, warnings, and info?',
      answer:
        'Errors are likely to break playback, warnings may cause rendering differences across players, and info items are suggestions. Use the filter tabs to focus on one severity.',
    },
    {
      question: 'What should I do if my Lottie JSON is not valid JSON?',
      answer:
        'Send it to the JSON Formatter with the Repair action to fix syntax problems such as trailing commas or comments, then validate it again.',
    },
    { question: 'Is my animation sent to a server for validation?', answer: PRIVACY_ANSWER },
  ],
  // ── PDF ───────────────────────────────────────────────────
  'compress-pdf': [
    {
      question: 'How do I compress a PDF to 100 KB or 200 KB?',
      answer:
        'Choose "Exact size", pick 100 KB, 200 KB or type your own limit, and click Compress. The tool tries the sharpest quality that still fits and tells you if a file cannot get that small. This is the mode to use for exam and government form uploads.',
    },
    {
      question: 'What is the difference between "Keep text" and "Exact size"?',
      answer:
        '"Keep text" only recompresses the photos inside the PDF, so text stays sharp, selectable and searchable. "Exact size" turns each page into an image to reach a specific size, so text can no longer be selected. Try "Keep text" first.',
    },
    {
      question: 'Is there a file size or daily limit?',
      answer:
        'No. There is no daily limit and no upload, so large files are limited only by your device memory. Phones handle PDFs of several hundred pages; very large scans are faster on a computer.',
    },
    { question: 'Is my PDF uploaded to a server?', answer: PRIVACY_ANSWER },
  ],
  'merge-pdf': [
    {
      question: 'How do I merge PDF files?',
      answer:
        'Drop or choose all your PDFs, drag the page thumbnails into the order you want, and click Merge. You can add more files at any time, and remove or rotate single pages before saving.',
    },
    {
      question: 'Can I combine PDFs and images in one file?',
      answer:
        'Yes. JPG, PNG and WebP images become pages next to your PDF pages, so you can put a scanned photo between two PDF documents and save everything as one PDF.',
    },
    {
      question: 'Does merging reduce quality?',
      answer:
        'No. PDF pages are copied as they are, with text, links and images unchanged. To make the merged file smaller afterwards, click "Compress this result".',
    },
    { question: 'Are my files uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'split-pdf': [
    {
      question: 'How do I extract pages from a PDF?',
      answer:
        'Open the PDF, click the page thumbnails you want (Shift-click selects a range) and choose "Selected pages → one PDF". You can also type ranges such as 1-3, 5, 8-.',
    },
    {
      question: 'Can I split every page into its own PDF?',
      answer:
        'Yes. Choose "Every page → separate PDFs" and you get a ZIP with one PDF per page. "Custom ranges" makes one PDF per range, for example 1-3 and 4-6.',
    },
    {
      question: 'Does splitting change the pages?',
      answer: 'No. Pages are copied exactly, with text, images and links intact.',
    },
    { question: 'Is my PDF uploaded to a server?', answer: PRIVACY_ANSWER },
  ],
  'organize-pdf': [
    {
      question: 'How do I rotate pages in a PDF?',
      answer:
        'Open the PDF, select one or more pages and click Rotate (or press R). Rotate all pages at once with Select all, then save. The rotation is stored in the PDF, so it shows the same way everywhere.',
    },
    {
      question: 'How do I reorder or delete PDF pages?',
      answer:
        'Drag a page by its handle to a new place, or use the arrow buttons on touch screens. Select pages and press Delete or click the bin to remove them, then click Save.',
    },
    {
      question: 'Can I undo a change?',
      answer:
        'Nothing is changed in your original file. Until you save, you can re-add the file to start over; the new PDF is only created when you click Save.',
    },
    { question: 'Is my PDF uploaded to a server?', answer: PRIVACY_ANSWER },
  ],
  'pdf-to-jpg': [
    {
      question: 'How do I convert a PDF to JPG?',
      answer:
        'Open the PDF, choose JPG or PNG and a quality (150 DPI suits screens, 300 DPI suits printing), then click Convert. One page downloads as an image; several pages download as a ZIP.',
    },
    {
      question: 'Can I convert only some pages?',
      answer: 'Yes. Select the pages you want in the thumbnail grid first; only those are converted.',
    },
    {
      question: 'Should I choose JPG or PNG?',
      answer:
        'JPG makes much smaller files and is best for scans and photos. PNG is lossless and keeps text and line drawings perfectly sharp, at a larger size.',
    },
    { question: 'Is my PDF uploaded to a server?', answer: PRIVACY_ANSWER },
  ],
  'jpg-to-pdf': [
    {
      question: 'How do I convert JPG images to a PDF?',
      answer:
        'Drop or choose your images, drag them into order, rotate any that are sideways, pick a page size and click Create PDF. Each image becomes one page.',
    },
    {
      question: 'Which page size should I choose?',
      answer:
        'A4 is the standard for India and most forms; Letter is common in the US. "Fit to image" makes each page exactly the size of its image with no white border.',
    },
    {
      question: 'Which image formats are supported?',
      answer:
        'JPG, PNG and WebP, plus GIF, BMP and AVIF where your browser can open them. iPhone HEIC photos should be exported as JPG first.',
    },
    { question: 'Are my photos uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'protect-pdf': [
    {
      question: 'How do I password protect a PDF?',
      answer:
        'Open the PDF, type a password twice and click Protect PDF. The saved copy asks for that password every time it is opened, in any PDF reader on phone or computer.',
    },
    {
      question: 'How strong is the protection?',
      answer:
        'The file is encrypted with AES-256, the strongest standard PDF encryption. Without the password the content cannot be read. Use a long password that you do not use anywhere else.',
    },
    {
      question: 'What if I forget the password?',
      answer:
        'It cannot be recovered: we never see or store your password, and AES-256 cannot be bypassed. Keep the original unprotected file or write the password down somewhere safe.',
    },
    {
      question: 'Can I stop people from printing or copying?',
      answer:
        'Yes. Untick printing, copying, editing, comments, form filling or page changes. Most PDF readers respect these limits; some apps ignore them. Add an admin password if you want to lift the limits later.',
    },
    { question: 'Is my PDF or password uploaded?', answer: 'No. Encryption happens in your browser. Neither the file nor the password is ever sent anywhere.' },
  ],
  'unlock-pdf': [
    {
      question: 'How do I remove a password from a PDF?',
      answer:
        'Open the PDF, type its password when asked, and click Unlock PDF. The saved copy opens without a password. You need to know the password; this tool does not crack or guess passwords.',
    },
    {
      question: 'My PDF opens without a password but will not let me print or copy. Can this help?',
      answer:
        'Yes. Some PDFs, such as bank statements, only restrict printing or copying. Open the file and click Unlock PDF to save a copy without those restrictions.',
    },
    {
      question: 'Is the content changed?',
      answer: 'No. Pages, text, images and links are kept exactly; only the encryption is removed.',
    },
    { question: 'Is my PDF or password uploaded?', answer: 'No. Unlocking happens in your browser. Neither the file nor the password is ever sent anywhere.' },
  ],
  'edit-pdf': [
    {
      question: 'How do I add text to a PDF?',
      answer:
        'Open the PDF, choose Text and click where you want to type. Drag text to move it, and change its size, colour or boldness from the toolbar. Click Save edited PDF when you are done.',
    },
    {
      question: 'Can I change existing text in a PDF?',
      answer:
        'Use White-out to cover the old words, then Text to type the new words on top. Changing words in place is unreliable in every PDF tool because PDFs store letters at fixed positions.',
    },
    {
      question: 'Can I fill in PDF forms?',
      answer:
        'Yes. If the PDF has fillable fields, they are listed above the pages so you can type your answers. Tick “Lock the answers” to flatten the form so nobody can change them.',
    },
    {
      question: 'Does it work in Hindi and other languages?',
      answer:
        'Yes. Text in Hindi and other scripts, and symbols like ₹, is added exactly as you see it on screen.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'sign-pdf': [
    {
      question: 'How do I sign a PDF?',
      answer:
        'Open the PDF, click Signature and draw, type or upload your signature. Click the page to place it, drag to move it and use the corner handle to resize. Add the date with the Date tool, then save.',
    },
    {
      question: 'Can I upload a photo of my signature?',
      answer:
        'Yes. Sign on white paper, take a photo and upload it. “Remove the white paper background” makes it transparent so it looks natural on the page.',
    },
    {
      question: 'Is this a legally valid digital signature?',
      answer:
        'It adds an image of your signature, which is accepted for many everyday documents. It is not a certificate-based digital signature (DSC) or Aadhaar eSign, which some government and legal filings require.',
    },
    {
      question: 'Is my signature saved?',
      answer:
        'Only if you tick “Remember on this device”. It is then kept in this browser only and you can delete it any time.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'redact-pdf': [
    {
      question: 'How do I mask my Aadhaar number in a PDF?',
      answer:
        'Open the PDF, tick “Mask Aadhaar (first 8 digits only)” and click Find and mark. Only the last 4 digits stay visible, like UIDAI’s masked Aadhaar. Check the boxes and save.',
    },
    {
      question: 'Is the hidden text really gone?',
      answer:
        'Yes. Pages with black boxes are saved as images, so the text underneath cannot be copied, searched or recovered. Simply drawing a black box in other tools often leaves the text behind.',
    },
    {
      question: 'Why did it not find anything?',
      answer:
        'Scanned PDFs are pictures with no text layer, so automatic finding cannot read them. Draw boxes by hand with the Redact box tool instead.',
    },
    {
      question: 'Can I redact a name or address?',
      answer:
        'Yes. Type it in “Also find this text” to mark every occurrence, or draw boxes by hand.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'watermark-pdf': [
    {
      question: 'Why should I watermark my Aadhaar or PAN copy?',
      answer:
        'A copy stamped “For KYC purpose only” with the date and who it is for is much harder to misuse for anything else. It is a simple habit that protects ID copies you send to banks, landlords or employers.',
    },
    {
      question: 'Can someone remove the watermark?',
      answer:
        'A normal watermark can be removed with a PDF editor. Tick “Make it permanent” and pages become images with the watermark baked in, so it cannot be removed.',
    },
    {
      question: 'Can I use my company logo?',
      answer:
        'Yes. Add a PNG or JPG logo; it is placed in the middle of each page with the opacity you choose, alone or with text.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'add-page-numbers': [
    {
      question: 'How do I add page numbers to a PDF?',
      answer:
        'Open the PDF, choose the position, style and first number, check the preview and click Add page numbers.',
    },
    {
      question: 'Can I skip the cover page?',
      answer:
        'Yes. Tick “Don’t number the first page”; numbering then starts on page 2 with the number you choose.',
    },
    {
      question: 'Will it cover my content?',
      answer:
        'Numbers sit in the page margin. If your pages have content near the edge, choose a top position or a smaller size.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'grayscale-pdf': [
    {
      question: 'How do I make a PDF black and white?',
      answer:
        'Open the PDF, pick a quality and click Make black & white. Every page is converted to grayscale.',
    },
    {
      question: 'Will the text still be selectable?',
      answer:
        'No. Pages are converted to grayscale images, so text can no longer be selected or searched. Keep the original if you need that.',
    },
    {
      question: 'Which quality should I pick?',
      answer:
        'Standard suits screens and most uploads. High is better for printing. Smaller file is useful when a form limits the size.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'pdf-metadata': [
    {
      question: 'What is PDF metadata?',
      answer:
        'Hidden properties stored in the file: title, author, the software used, and dates. They show in the document properties of any PDF reader and can reveal more than you intend.',
    },
    {
      question: 'How do I remove it?',
      answer:
        'Open the PDF, tick “Remove all properties” and save. The document information and the hidden XMP block are removed.',
    },
    {
      question: 'Why change the title?',
      answer:
        'Browsers and many viewers show the PDF title in the tab. A clear title looks more professional than “Microsoft Word - final_v3.docx”.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'secure-share-pdf': [
    {
      question: 'How does the expiry work?',
      answer:
        'Your PDF is encrypted and hidden inside a new PDF whose only page explains how to open it. Our viewer checks the time against our server clock, not the phone’s, and refuses to open it after the expiry.',
    },
    {
      question: 'How does the recipient open it?',
      answer:
        'They tap the button on the PDF’s first page (or go to bharatdevtool.com/open) and choose the file. Nothing to install; it works on phones and computers. You decide whether they can print it.',
    },
    {
      question: 'Is this completely secure?',
      answer:
        'No tool without a server can be. It stops normal viewing after the expiry, but it cannot stop screenshots, cannot limit to a single view, and a determined expert could bypass it. Add a password for strong protection, and share it separately.',
    },
    {
      question: 'Is my file uploaded?',
      answer:
        'No. Encryption happens in your browser and you send the file yourself, so it never touches our servers.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'image-to-pdf': [
    {
      question: 'Which image formats work?',
      answer:
        'JPG, PNG, WebP, AVIF, GIF and BMP. Drop them together; each becomes one page. iPhone HEIC photos open in Safari; in other browsers, export them as JPG first.',
    },
    {
      question: 'Can I convert iPhone photos?',
      answer:
        'Yes. When you pick photos for upload, iPhones usually send them as JPG automatically. HEIC files also work directly in Safari. In other browsers, export them as JPG first (Settings → Camera → Formats → Most Compatible).',
    },
    {
      question: 'How do I put the images in order?',
      answer:
        'Drag the thumbnails by their handle, or use the arrows on phones, before clicking Create PDF.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'aadhaar-card-print': [
    {
      question: 'How do I print the Aadhaar card front and back on one page?',
      answer:
        'Open your e-Aadhaar PDF (its password is the first 4 letters of your name in capitals plus your birth year, such as RAHU1990) or add photos of both sides. Drag the corners onto each side and download the A4 PDF: front and back are placed side by side at real card size.',
    },
    {
      question: 'Can I put Aadhaar, PAN, voter ID and driving licence on one A4 sheet?',
      answer:
        'Yes. The sheet has four rows, one card per row with its front and back next to each other. Print it once on photo paper, cut out each pair, fold it along the dashed line and laminate it to get a wallet-size copy of every card.',
    },
    {
      question: 'What size will the cards print at?',
      answer:
        'Every card is placed at the standard ID card size of 85.6 × 54 mm, the same as Aadhaar PVC, PAN and ATM cards. Print at 100% or "Actual size", never "Fit to page", and check that the line at the bottom of the sheet measures 50 mm.',
    },
    {
      question: 'Is a printed or laminated copy accepted?',
      answer:
        'A printout is a copy. UIDAI accepts a printout of e-Aadhaar, but hotels, banks and offices can still ask for the original card or the DigiLocker version, so carry those when it matters. Never print bank or ATM cards: a printed card number and CVV can be misused.',
    },
    {
      question: 'Are my ID cards uploaded anywhere?',
      answer:
        'No. The photos are cropped and placed inside your browser and never leave your device. Nothing is saved: the cards disappear when you press Clear all or close the page.',
    },
  ],
  'document-scanner': [
    {
      question: 'How do I scan a document with my phone without an app?',
      answer:
        'Open this page on your phone and tap Take photo. Drag the four corners onto the edges of the page, tap Use this, and add the next page the same way. Then download one PDF with all the pages, or JPG images.',
    },
    {
      question: 'How do I straighten a crooked photo of a page?',
      answer:
        'Drag each corner handle onto a corner of the paper. The tool corrects the angle so the page comes out flat and rectangular, as if it had been put through a scanner, and cuts away the table or background around it. Then pick Black & white, Magic colour or Remove shadows for a clean, even page.',
    },
    {
      question: 'Can I make the scanned PDF smaller than 200 KB?',
      answer:
        'Yes. Turn on "Fit under a maximum size" and pick 100 KB, 200 KB, 500 KB or 1 MB. If the PDF comes out bigger, it is fitted under that size at the sharpest quality that still fits, which suits government and exam portals.',
    },
    {
      question: 'Can I scan the front and back of an ID card?',
      answer:
        'Choose the ID card shape, scan the front and then the back, and press Send to ID card print. Both sides are placed at real card size on an A4 sheet that you can print, cut and laminate.',
    },
    {
      question: 'Are my scans uploaded?',
      answer:
        'No. The photos are straightened and turned into a PDF inside your browser and never leave your device. Nothing is saved: the pages are gone when you close the page.',
    },
  ],
  'image-to-text': [
    {
      question: 'How do I extract text from an image?',
      answer:
        'Add a photo or screenshot, or paste one with Ctrl+V, and press Read text. The text appears below, ready to copy or download as a TXT file. Clear, straight photos of printed text give the best result.',
    },
    {
      question: 'Can it read scanned PDFs?',
      answer:
        'Yes. Add the PDF and every page (up to 20) is read in order. You can also download a searchable PDF: the same pages with an invisible text layer, so you can search and copy text in any PDF reader.',
    },
    {
      question: 'Which languages and handwriting does it read?',
      answer:
        'This version reads English printed text. Handwriting works poorly, and other scripts such as Hindi are not read yet. Small, blurry or tilted text also lowers accuracy, so straighten photos with the Document Scanner first.',
    },
    {
      question: 'Why is the first run slower?',
      answer:
        'The first time, the browser downloads the text-recognition engine and the English model (about 7 MB) from this site. After that they are cached and reading starts quickly, even offline.',
    },
    {
      question: 'Are my images uploaded?',
      answer:
        'No. Text recognition runs inside your browser and your images never leave your device. Nothing is saved after you close the page.',
    },
  ],
  'make-pdf-look-scanned': [
    {
      question: 'How do I make a PDF look scanned?',
      answer:
        'Add the PDF (or JPG/PNG pages), choose grey, black & white or colour, and adjust tilt, grain and softness while you watch the preview. Then download: every page gets its own small tilt, like sheets fed through a real scanner.',
    },
    {
      question: 'Can I still select or search the text afterwards?',
      answer:
        'No. Each page is turned into an image, exactly like a real scan, so the text can no longer be selected or searched. Keep your original PDF if you need the text.',
    },
    {
      question: 'Can I keep the scanned PDF under 200 KB?',
      answer:
        'Yes. Turn on "Fit under a maximum size" and pick 100 KB, 200 KB, 500 KB or 1 MB. The file is fitted under that size at the sharpest quality that still fits.',
    },
    {
      question: 'Does it keep the page size of my PDF?',
      answer:
        'Yes. Pages from a PDF keep their original size, such as A4. Images are placed on A4 pages.',
    },
    {
      question: 'Is my PDF uploaded?',
      answer:
        'No. The scanned look is drawn inside your browser and your file never leaves your device. Nothing is saved after you close the page.',
    },
  ],
  'pdf-to-image': [
    {
      question: 'Which format should I choose?',
      answer:
        'JPG for photos and scans, PNG for sharp text and drawings, WebP for the smallest files on the web.',
    },
    {
      question: 'Can I convert only some pages?',
      answer:
        'Yes. Select pages in the thumbnail grid first; only those are converted.',
    },
    {
      question: 'What resolution do I need?',
      answer:
        '150 DPI suits screens and most uploads; 300 DPI suits printing.',
    },
    { question: 'Is my file uploaded anywhere?', answer: PRIVACY_ANSWER },
  ],
  'lottie-optimizer': [
    {
      question: 'How does the Lottie optimizer reduce file size?',
      answer:
        'Images are usually most of a Lottie file, so it can re-save embedded PNGs as WebP or JPG at a quality you pick and shrink images stored much larger than they are shown. It also rounds keyframe values, minifies whitespace, and can remove layer names, markers and hidden layers. Timing values are kept exact so playback does not drift.',
    },
    {
      question: 'Can I compress the images inside a Lottie file?',
      answer:
        'Yes. Turn on "Compress images" and pick a quality: Looks the same, Excellent, Good or Smallest. The size each choice gives is measured on your file before you download, an image is only replaced when the new version is smaller, and PNGs with transparency are never turned into JPG.',
    },
    {
      question: 'Do WebP images in a Lottie work on Android and iOS?',
      answer:
        'WebP works in browsers, in lottie-android and on iOS 14 and later. JPG and PNG work everywhere. AVIF is for web players only: lottie-android only reads .png, .webp and .jpg images and would show nothing, so pick WebP if the animation ships in an app.',
    },
    {
      question: 'Will optimizing change how my animation looks?',
      answer:
        'The default settings are conservative and visually lossless. A side-by-side preview of the original and optimized animation lets you confirm the result before downloading.',
    },
    {
      question: 'When should I not remove hidden layers?',
      answer:
        'Keep hidden layers if your app toggles their visibility at runtime with code. Otherwise they only add weight and are safe to remove.',
    },
    {
      question: 'Can I see exactly what changed?',
      answer:
        'Yes. Compare in JSON Diff opens the original and optimized JSON side by side, and the result can be downloaded as JSON or as a .lottie file, with images and sound stored as separate files the way Android, iOS and dotLottie players expect.',
    },
    { question: 'Is my animation uploaded to optimize it?', answer: PRIVACY_ANSWER },
  ],
  'add-audio-to-lottie': [
    {
      question: 'How do I add sound to a Lottie animation?',
      answer:
        'Load your .json or .lottie file, then choose or drop an MP3, WAV or M4A file. Set the frame where the sound starts and its volume, play it to check the timing, and download the animation as .json or .lottie. The sound is stored inside the file as an audio layer.',
    },
    {
      question: 'Will the sound play on Android and iOS?',
      answer:
        'Not with the standard libraries: lottie-android and lottie-ios ignore audio layers, so play the sound from your app code there. Sound plays in web players that support Lottie audio, such as lottie-web with an audio handler, which is what this page uses.',
    },
    {
      question: 'How is the audio made smaller?',
      answer:
        'The sound is cut at the end of the animation, mixed to mono for effects and voice, and encoded as AAC at 48, 64 or 128 kbps. A 128 kbps MP3 usually ends up less than half its size. Firefox cannot encode AAC, so there the original file is used as it is.',
    },
    {
      question: 'Why does the sound not start until I click?',
      answer:
        'Browsers block sound on a page until the visitor interacts with it. Click "Click to turn on sound" here; on your own site, start the animation from a click or tap if the sound matters.',
    },
    { question: 'Is my animation or sound uploaded?', answer: 'No. The animation and the sound are read, compressed and combined inside your browser and never leave your device. Nothing is stored after you close the page.' },
  ],
  'lottie-fixer': [
    {
      question: 'Why does my Figma .lottie play in the browser and on iOS but not on Android?',
      answer:
        'A .lottie file is a zip archive. Figma stores some files in it uncompressed with their sizes written after the data (a "data descriptor"). Android\'s lottie-android, which lottie-react-native also uses, reads the zip front to back with java.util.zip.ZipInputStream and stops with "only DEFLATED entries can have EXT descriptor". Browsers and iOS read the zip index at the end instead, so the same file works there. The Lottie Fixer re-packs the files with the sizes in every header so Android can open it.',
    },
    {
      question: 'What does "Unable to parse composition" mean on Android?',
      answer:
        'lottie-android could not find a usable animation inside the file. For .lottie files the usual causes are the Figma zip format above, a theme or state machine .json that Android reads as the animation (it parses every .json in the archive and keeps the last one), or an animation file named .JSON in capitals. Drop the file in the Lottie Fixer to see which one applies and fix it.',
    },
    {
      question: 'Does fixing the file change my animation?',
      answer:
        'No. The animation, images and manifest are copied byte for byte into a standard zip. The only content changes are removing an invisible byte-order mark from the start of a JSON file and rebuilding a broken or missing manifest.json, and both are listed. After fixing, the tool re-reads the new file and confirms every entry matches the original. Everything happens in your browser; the file is never uploaded.',
    },
    {
      question: 'My .lottie loads from a URL on iOS but not on Android. Why?',
      answer:
        'lottie-android only treats a download as a .lottie archive when the Content-Type contains application/zip or the URL path ends in .lottie. Files on S3 or a CDN are often served as application/octet-stream from signed URLs, so Android tries to read the zip as JSON and fails. Serve the file with Content-Type: application/zip, or make sure the URL path ends in .lottie.',
    },
    {
      question: 'Why do some effects look different on Android and iOS?',
      answer:
        'Native Lottie players do not support every After Effects feature. Expressions, most effects, layer styles, 3D layers and some blend and mask modes are skipped, and merge paths are off on Android unless the app enables them (enableMergePathsAndroidForKitKatAndAbove in lottie-react-native). The fixer lists these per platform; they need a change in After Effects or in the app, not in the file.',
    },
  ],

  'passport-photo-maker': [
    {
      question: 'What is the size of a passport size photo in India?',
      answer:
        'A passport size photo in India is 35 × 45 mm (3.5 × 4.5 cm). The head, from the top of the hair to the chin, should take up about 32 to 36 mm of that height, facing the camera, on a plain white or light background. This tool sizes and places the photo to those measurements.',
    },
    {
      question: 'How do I make a passport size photo at home?',
      answer:
        'Stand facing the camera in good, even light with your shoulders in view, and take the photo from about a metre away. Open it here: the background is replaced with white or light blue and the face is centred at the right size. Adjust the position if needed, then download the photo or a print sheet.',
    },
    {
      question: 'How many passport photos fit on 4×6 photo paper or an A4 sheet?',
      answer:
        'Eight 35 × 45 mm photos fit on one 4×6 inch photo paper, and 25 fit on an A4 sheet with cut lines. Print at 100% or Actual size, not Fit to page. The A4 sheet has a line that should measure exactly 50 mm, so you can check the scale with a ruler.',
    },
    {
      question: 'Is my photo uploaded to a server?',
      answer:
        'No. The background removal and face detection run inside your browser. The first time, the page downloads the AI model (about 28 MB) from this website; after that it is cached. Your photo never leaves your device.',
    },
    {
      question: 'Why is part of the background left behind or part of my hair missing?',
      answer:
        'The AI separates you from the background by contrast. A busy background, a background the same colour as your hair or clothes, or dim light makes the edge harder to find. Retake the photo in front of a plain wall in good light for the cleanest result.',
    },
  ],
  'quickdrop': [
    {
      question: 'What is QuickDrop and how does it work?',
      answer:
        'QuickDrop is a free, in-browser peer-to-peer file transfer tool. Open it on two devices on the same Wi-Fi and they show up on each other\'s screen, with no PIN or sign-up. Tap a device to send; the other device taps Accept once. Files stream directly between the devices over WebRTC.',
    },
    {
      question: 'Are my files uploaded to or stored on any server?',
      answer:
        'No. Unlike cloud storage or email, your files are never uploaded to, processed by, or stored on any server. Data flows directly between the two browser sessions, end-to-end encrypted via WebRTC (DTLS/SCTP).',
    },
    {
      question: 'Is there any file size limit in QuickDrop?',
      answer:
        'No. Because files stream directly between devices in 64KB binary chunks without passing through server memory, there is no file size limit. You can transfer gigabyte-sized videos, zip archives, or high-res photos freely.',
    },
    {
      question: 'How do I fix "Failed to connect to peer" or WebRTC connection errors?',
      answer:
        'If a device does not show up or fails to connect, the network may block devices from seeing each other (client isolation on office, college or cafe Wi-Fi) or the two devices may be on different networks. Tap "PIN / QR" and scan the QR code or type the PIN from the other device, and make sure WebRTC is not disabled in the browser\'s privacy settings.',
    },
    {
      question: 'Does QuickDrop work across different operating systems?',
      answer:
        'Yes. QuickDrop runs entirely in modern web browsers (Chrome, Safari, Firefox, Edge) and works seamlessly across Android, iOS, Windows, macOS, Linux, and ChromeOS with no app installation required.',
    },
  ],
};

/** FAQs for a tool, or an empty list when none are defined */
export function getToolFaqs(toolId: string): ToolFaq[] {
  return TOOL_FAQS[toolId] ?? [];
}
