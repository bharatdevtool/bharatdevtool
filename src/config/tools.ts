// ============================================================
// tools.ts — Master tool registry (SINGLE SOURCE OF TRUTH)
//
// All tool metadata lives here. Consumed by:
//  - SEO metadata generation (seo.ts)
//  - Footer tool list (Footer.tsx)
//  - Homepage tool directory (public/index.html)
//  - Header navigation
// ============================================================

export type ToolCategory =
  | 'JSON & Data'
  | 'Image'
  | 'PDF'
  | 'QR & Links'
  | 'Developer'
  | 'Encode & Security'
  | 'Calculators & Time'
  | 'Design & Animation';

export interface Tool {
  id: string;
  label: string;
  route: string;
  category: ToolCategory;
  description: string;
  /** Short description for footer / cards */
  shortDesc: string;
  keywords: string[];
  /** Whether this tool needs a heavy client-side lib (lazy load) */
  heavy?: boolean;
  /**
   * Static HTML tool served from public/ (derived from the route). Its title,
   * meta, FAQ and JSON-LD live in the HTML file; the registry entry only feeds
   * navigation and search.
   */
  legacy: boolean;
}

const TOOL_ENTRIES: Omit<Tool, 'legacy'>[] = [
  // ── JSON ──────────────────────────────────────────────────
  {
    id: 'json-formatter',
    label: 'JSON Formatter',
    route: '/jsonformatter/',
    category: 'JSON & Data',
    description:
      'Free JSON formatter, viewer and grid editor. Validate, repair, query with JSONPath, view as a table and export CSV. No sign-up, runs 100% in your browser.',
    shortDesc: 'Format, view as grid & query JSON',
    keywords: [
      'json formatter',
      'json viewer',
      'json grid',
      'json to table',
      'json editor',
      'jsonpath',
      'json beautifier',
      'json minifier',
      'json validator',
      'pretty print json',
      'json escape',
      'fix invalid json',
      'unexpected token in json',
      'json parse error',
      'unexpected token < in json',
      'repair json online',
      'format json without uploading',
      'trailing comma json repair'
    ],
    heavy: true,
  },
  {
    id: 'json-diff',
    label: 'JSON Diff',
    route: '/jsondiff/',
    category: 'JSON & Data',
    description:
      'Compare two JSON documents and see every added, removed and changed key in a clear diff tree. Free online JSON diff tool that runs fully in your browser.',
    shortDesc: 'Compare JSON structures side-by-side',
    keywords: ['json diff', 'json compare', 'json comparison', 'json difference'],
    heavy: true,
  },
  // ── QR ────────────────────────────────────────────────────
  {
    id: 'qr-generator',
    label: 'QR Code Generator',
    route: '/qr-generator-free.html',
    category: 'QR & Links',
    description:
      'Free QR code generator for links, Wi-Fi, UPI, WhatsApp and contacts, with logo, colours and frames. Never expires, no sign-up, no watermark, made in your browser.',
    shortDesc: 'QR codes with logo, never expire',
    keywords: ['qr code generator', 'create qr code', 'free qr generator', 'qr code maker', 'qr code with logo', 'upi qr code', 'wifi qr code', 'whatsapp qr code', 'vcard qr code'],
    heavy: true,
  },
  {
    id: 'qr-decoder',
    label: 'QR Code Decoder',
    route: '/qr-decoder.html',
    category: 'QR & Links',
    description:
      'Scan QR codes from images, screenshots or the camera. Reads links, Wi-Fi, UPI and contacts, and warns about risky links before you open them. Nothing uploaded.',
    shortDesc: 'Scan QR codes, check links',
    keywords: ['qr code decoder', 'qr scanner', 'qr reader', 'scan qr code', 'decode qr', 'qr code from screenshot', 'check qr link safe', 'wifi qr password'],
    heavy: true,
  },
  // ── Color ─────────────────────────────────────────────────
  {
    id: 'color-picker',
    label: 'Color Picker',
    route: '/color-picker.html',
    category: 'Design & Animation',
    description:
      'Pick colors and convert between HEX, RGB and HSL, explore complementary and triadic palettes, and check WCAG contrast. Free online color picker.',
    shortDesc: 'Pick & convert colors: HEX, RGB, HSL',
    keywords: ['color picker', 'hex color', 'rgb color', 'hsl color', 'color converter', 'color palette generator'],
  },
  {
    id: 'gradient-generator',
    label: 'CSS Gradient Generator',
    route: '/gradient-generator.html',
    category: 'Design & Animation',
    description:
      'Build linear, radial and conic CSS gradients with multiple color stops and a live preview, then copy the CSS. Free online CSS gradient generator.',
    shortDesc: 'Generate CSS linear, radial & conic gradients',
    keywords: ['css gradient generator', 'linear gradient', 'radial gradient', 'gradient css', 'background gradient'],
  },
  // ── API/Network ───────────────────────────────────────────
  {
    id: 'curl-tester',
    label: 'cURL Tester',
    route: '/curl-tester.html',
    category: 'Developer',
    description:
      'Parse cURL commands into method, URL, headers and body, and convert them to JavaScript fetch or Python requests code. Free and runs in your browser.',
    shortDesc: 'Run & debug cURL API requests',
    keywords: ['curl tester', 'api tester', 'curl online', 'http request tester', 'rest api tester'],
  },
  {
    id: 'curl-comparison',
    label: 'cURL Comparison',
    route: '/curl-comparison.html',
    category: 'Developer',
    description:
      'Compare two cURL commands side by side and spot differences in method, URL, query params, headers and body. Free online cURL diff tool, fully private.',
    shortDesc: 'Compare two cURL commands',
    keywords: ['curl comparison', 'compare curl commands', 'curl diff', 'api comparison'],
  },
  {
    id: 'deeplink',
    label: 'DeepLink Launcher',
    route: '/deeplink.html',
    category: 'QR & Links',
    description:
      'Parse, inspect and launch app deep links and custom URL schemes. Check scheme, host, path and query parameters before testing on device. Free tool.',
    shortDesc: 'Test Android & iOS deep links',
    keywords: ['deeplink tester', 'deep link launcher', 'android deep link', 'ios deep link', 'app link tester', 'android deep link tester', 'test intent uri', 'intent filter tester'],
  },
  // ── Encoding ──────────────────────────────────────────────
  {
    id: 'base64',
    label: 'Base64 Encoder / Decoder',
    route: '/base64.html',
    category: 'Encode & Security',
    description:
      'Encode text to Base64 and decode Base64 back to text instantly, with full Unicode support. Free online Base64 encoder and decoder, private in your browser.',
    shortDesc: 'Encode & decode Base64 strings',
    keywords: ['base64 encoder', 'base64 decoder', 'encode base64', 'decode base64', 'base64 online', 'invalid base64 string length', 'base64 decode error'],
  },
  {
    id: 'url-encoder',
    label: 'URL Encoder / Decoder',
    route: '/url-encoder.html',
    category: 'QR & Links',
    description:
      'Percent-encode URLs and query parameters, or decode and inspect encoded URLs instantly. Free online URL encoder and decoder that runs in your browser.',
    shortDesc: 'URL percent-encode & decode',
    keywords: ['url encoder', 'url decoder', 'percent encoding', 'uri encoder', 'url encode online', 'urierror uri malformed', 'url query parameter encoder'],
  },
  // ── Regex ─────────────────────────────────────────────────
  {
    id: 'regex-tester',
    label: 'Regex Tester',
    route: '/regex-tester.html',
    category: 'Developer',
    description:
      'Test JavaScript regular expressions live with highlighted matches, capture groups and flags. Free online regex tester with ready-made example patterns.',
    shortDesc: 'Test & debug regex with live highlighting',
    keywords: ['regex tester', 'regular expression tester', 'regex online', 'regex debugger', 'regex match'],
  },
  {
    id: 'regex-generator',
    label: 'Regex Generator',
    route: '/regex-generator.html',
    category: 'Developer',
    description:
      'Generate regex for emails, URLs, phone numbers, dates, UUIDs and more, or build custom patterns, then test them instantly. Free online regex generator.',
    shortDesc: 'Generate regex from descriptions',
    keywords: ['regex generator', 'generate regex', 'regular expression generator', 'regex builder'],
  },
  {
    id: 'regex-library',
    label: 'Regex Library',
    route: '/regex-library.html',
    category: 'Developer',
    description:
      'Browse a curated library of tested regular expressions for emails, URLs, phone numbers and more, with examples. Copy or test any pattern for free.',
    shortDesc: 'Browse common regex patterns',
    keywords: ['regex library', 'regex patterns', 'common regex', 'regex examples', 'regex cheatsheet'],
  },
  // ── Security ──────────────────────────────────────────────
  {
    id: 'uuid-generator',
    label: 'UUID Generator',
    route: '/uuid-generator.html',
    category: 'Encode & Security',
    description:
      'Generate UUID v1, v4 and v7 in bulk with uppercase and no-hyphen options, using secure browser randomness. Free online UUID generator, nothing stored.',
    shortDesc: 'Generate UUID v1, v4, v7',
    keywords: ['uuid generator', 'guid generator', 'uuid v4', 'uuid v7', 'random uuid', 'unique id generator'],
  },
  // ── Social ────────────────────────────────────────────────
  {
    id: 'whatsapp-link',
    label: 'WhatsApp Link Generator',
    route: '/whatsapp-link.html',
    category: 'QR & Links',
    description:
      'Create WhatsApp click-to-chat links with a pre-filled message and a scannable QR code. No need to save the number. Free WhatsApp link generator.',
    shortDesc: 'Create wa.me click-to-chat links',
    keywords: ['whatsapp link generator', 'wa.me link', 'whatsapp click to chat', 'whatsapp api link'],
  },
  {
    id: 'quickdrop',
    label: 'QuickDrop',
    route: '/quickdrop',
    category: 'QR & Links',
    description:
      'Fast, private peer-to-peer file transfer between devices over Wi-Fi. No file size limits, zero server uploads, 100% encrypted in your browser.',
    shortDesc: 'Instant P2P file share over Wi-Fi',
    keywords: [
      'quickdrop',
      'p2p file transfer',
      'pairdrop online',
      'snapdrop alternative',
      'airdrop for pc',
      'share files wifi',
      'browser to browser file share',
      'webrtc file transfer',
      'webrtc datachannel error',
      'failed to connect webrtc peer'
    ],
  },
  // ── Lottie ────────────────────────────────────────────────
  {
    id: 'lottie-player',
    label: 'Lottie Player & Editor',
    route: '/lottie-player',
    category: 'Design & Animation',
    description:
      'Play, preview and edit Lottie .json and .lottie files online, with sound. Swap colors, inspect layers, add audio and check warnings, 100% in your browser.',
    shortDesc: 'Play, preview & edit Lottie animations',
    keywords: [
      'lottie player',
      'lottie viewer online',
      'lottie previewer',
      'dotlottie player',
      'lottie editor',
      'lottie json editor',
      'lottie color editor',
      'lottie layer inspector',
      'bodymovin preview',
      'edit lottie online',
      'lottie audio not playing',
      'lottie with sound',
    ],
    heavy: true,
  },
  {
    id: 'lottie-converter',
    label: 'Lottie to dotLottie Converter',
    route: '/lottie-converter',
    category: 'Design & Animation',
    description:
      'Convert Bodymovin JSON to compressed dotLottie (.lottie) archives and unpack .lottie packages to clean JSON. 100% offline client-side compression.',
    shortDesc: 'Convert between JSON and .lottie archives',
    keywords: ['lottie converter', 'json to dotlottie', 'lottie to json', 'dotlottie converter', 'compress lottie', 'dotlottie to json'],
    heavy: true,
  },
  {
    id: 'lottie-validator',
    label: 'Lottie Validator',
    route: '/lottie-validator',
    category: 'Design & Animation',
    description:
      'Validate Lottie animation JSON structure, verify layer parent hierarchies, and detect missing asset references online. 100% client-side validation.',
    shortDesc: 'Validate Lottie structure & asset health',
    keywords: ['lottie validator', 'validate lottie json', 'lottie syntax check', 'bodymovin validator', 'lottie error checker'],
    heavy: false,
  },
  {
    id: 'lottie-optimizer',
    label: 'Lottie Optimizer & Compressor',
    route: '/lottie-optimizer',
    category: 'Design & Animation',
    description:
      'Compress Lottie files online: convert embedded images to WebP or JPG, shrink oversized images and round coordinates. Side-by-side preview, in your browser.',
    shortDesc: 'Compress Lottie images & JSON safely',
    keywords: [
      'lottie optimizer',
      'lottie compressor',
      'compress lottie json',
      'reduce lottie file size',
      'compress lottie images',
      'lottie png to webp',
      'lottie file too large',
      'clean lottie metadata',
      'bodymovin optimizer',
    ],
    heavy: true,
  },
  {
    id: 'lottie-fixer',
    label: 'Lottie Fixer',
    route: '/lottie-fixer',
    category: 'Design & Animation',
    description:
      "Fix .lottie files from Figma that won't play on Android ('Unable to parse composition'). Repairs the zip, checks images and mobile support, in your browser.",
    shortDesc: 'Fix .lottie files that fail on Android',
    keywords: [
      'lottie fixer',
      'fix lottie file',
      'lottie not working on android',
      'figma lottie not working android',
      'unable to parse composition',
      'only DEFLATED entries can have EXT descriptor',
      'dotlottie android fix',
      'lottie-react-native android not playing',
      'lottie works on ios not android',
      'repair dotlottie',
    ],
    heavy: true,
  },
  {
    id: 'add-audio-to-lottie',
    label: 'Add Audio to Lottie',
    route: '/add-audio-to-lottie',
    category: 'Design & Animation',
    description:
      'Add sound to a Lottie animation online. Embed MP3 or WAV audio, set the start frame and volume, compress it to AAC and download .json or .lottie, in-browser.',
    shortDesc: 'Embed sound in a Lottie animation',
    keywords: [
      'add audio to lottie',
      'add sound to lottie',
      'lottie with sound',
      'lottie audio',
      'embed mp3 in lottie',
      'lottie audio layer',
      'bodymovin audio',
      'dotlottie audio',
    ],
    heavy: true,
  },
  // ── PDF (one shared workspace, one URL per task) ──────────
  {
    id: 'compress-pdf',
    label: 'Compress PDF',
    route: '/compress-pdf',
    category: 'PDF',
    description:
      'Free PDF compressor: reduce PDF size or hit an exact size like 100 KB or 200 KB for forms. Keep text sharp or squeeze hard. Runs in your browser, no upload.',
    shortDesc: 'Shrink PDFs, or hit an exact KB size',
    keywords: ['compress pdf', 'reduce pdf size', 'compress pdf to 100kb', 'compress pdf to 200kb', 'pdf compressor', 'shrink pdf'],
    heavy: true,
  },
  {
    id: 'merge-pdf',
    label: 'Merge PDF',
    route: '/merge-pdf',
    category: 'PDF',
    description:
      'Free PDF merger: combine PDFs and images into one PDF, drag pages into order, rotate or remove any page. No limits, no sign-up, nothing is uploaded anywhere.',
    shortDesc: 'Combine PDFs and images into one PDF',
    keywords: ['merge pdf', 'combine pdf', 'join pdf', 'merge pdf files', 'pdf merger', 'combine pdf and images'],
    heavy: true,
  },
  {
    id: 'split-pdf',
    label: 'Split PDF',
    route: '/split-pdf',
    category: 'PDF',
    description:
      'Free PDF splitter: extract pages, split every page into its own file, or split by ranges like 1-3, 5. Pick pages from thumbnails. Runs in your browser.',
    shortDesc: 'Extract pages or split a PDF into files',
    keywords: ['split pdf', 'extract pages from pdf', 'separate pdf pages', 'pdf splitter', 'split pdf by range', 'remove pages from pdf'],
    heavy: true,
  },
  {
    id: 'organize-pdf',
    label: 'Organize PDF',
    route: '/organize-pdf',
    category: 'PDF',
    description:
      'Free PDF organizer: reorder, rotate and delete PDF pages with drag and drop, then save a clean new PDF. Works on phones too. No upload, no sign-up, no limits.',
    shortDesc: 'Reorder, rotate and delete PDF pages',
    keywords: ['organize pdf', 'rotate pdf', 'reorder pdf pages', 'delete pdf pages', 'rearrange pdf', 'rotate pdf pages'],
    heavy: true,
  },
  {
    id: 'pdf-to-jpg',
    label: 'PDF to JPG',
    route: '/pdf-to-jpg',
    category: 'PDF',
    description:
      'Free PDF to JPG converter: turn every PDF page, or just the ones you pick, into sharp JPG or PNG images at 72 to 300 DPI. Get one image or a ZIP. No upload.',
    shortDesc: 'Convert PDF pages to JPG or PNG images',
    keywords: ['pdf to jpg', 'pdf to image', 'pdf to png', 'convert pdf to jpg', 'pdf to jpeg', 'extract images from pdf'],
    heavy: true,
  },
  {
    id: 'jpg-to-pdf',
    label: 'JPG to PDF',
    route: '/jpg-to-pdf',
    category: 'PDF',
    description:
      'Free JPG to PDF converter: turn photos and scans (JPG, PNG, WebP) into one PDF. Reorder and rotate pages, pick A4, Letter or fit. No upload, no sign-up.',
    shortDesc: 'Turn JPG, PNG and WebP images into a PDF',
    keywords: ['jpg to pdf', 'image to pdf', 'png to pdf', 'convert jpg to pdf', 'photo to pdf', 'multiple images to pdf'],
    heavy: true,
  },
  {
    id: 'protect-pdf',
    label: 'Protect PDF',
    route: '/protect-pdf',
    category: 'PDF',
    description:
      'Free tool to password protect a PDF with AES-256 encryption. Choose who can print, copy or edit. Your file and password never leave your browser.',
    shortDesc: 'Add a password to a PDF',
    keywords: ['protect pdf', 'password protect pdf', 'encrypt pdf', 'lock pdf', 'add password to pdf', 'secure pdf'],
    heavy: true,
  },
  {
    id: 'unlock-pdf',
    label: 'Unlock PDF',
    route: '/unlock-pdf',
    category: 'PDF',
    description:
      'Free tool to remove a PDF password: open a protected PDF with its password and save a copy that opens without one. Restrictions removed too. Nothing uploaded.',
    shortDesc: 'Remove a PDF password you know',
    keywords: ['unlock pdf', 'remove pdf password', 'pdf password remover', 'decrypt pdf', 'remove pdf restrictions', 'unlock pdf file'],
    heavy: true,
  },
  {
    id: 'edit-pdf',
    label: 'Edit PDF',
    route: '/pdf-editor',
    category: 'PDF',
    description:
      'Free PDF editor: add text, images, signatures, white-out, highlights and shapes, or fill in form fields. Works on phones. No upload, no sign-up, no watermark.',
    shortDesc: 'Add text, images and white-out to a PDF',
    keywords: ['edit pdf', 'pdf editor', 'add text to pdf', 'fill pdf form', 'white out pdf', 'write on pdf'],
    heavy: true,
  },
  {
    id: 'sign-pdf',
    label: 'Sign PDF',
    route: '/sign-pdf',
    category: 'PDF',
    description:
      'Free tool to sign a PDF: draw, type or upload your signature, place it on any page, add the date and save. Works on phones. Your signature stays on your device.',
    shortDesc: 'Draw, type or upload your signature',
    keywords: ['sign pdf', 'add signature to pdf', 'esign pdf', 'sign pdf online free', 'digital signature pdf', 'signature on pdf'],
    heavy: true,
  },
  {
    id: 'redact-pdf',
    label: 'Redact PDF',
    route: '/redact-pdf',
    category: 'PDF',
    description:
      'Free PDF redaction: black out Aadhaar, PAN, phone numbers or any text, or mask Aadhaar to its last 4 digits. Text under the boxes is truly removed. No upload.',
    shortDesc: 'Black out sensitive info for good',
    keywords: ['redact pdf', 'black out pdf', 'mask aadhaar', 'hide text in pdf', 'remove sensitive data pdf', 'pdf redaction tool'],
    heavy: true,
  },
  {
    id: 'watermark-pdf',
    label: 'Watermark PDF',
    route: '/watermark-pdf',
    category: 'PDF',
    description:
      'Free PDF watermark: stamp \"For KYC purpose only\", Confidential, Draft or your logo on every page, then make it permanent so it cannot be removed. No upload.',
    shortDesc: 'Stamp text or a logo on every page',
    keywords: ['watermark pdf', 'add watermark to pdf', 'for kyc purpose only', 'confidential watermark', 'add logo to pdf', 'stamp pdf'],
    heavy: true,
  },
  {
    id: 'add-page-numbers',
    label: 'Add Page Numbers to PDF',
    route: '/add-page-numbers',
    category: 'PDF',
    description:
      'Free tool to add page numbers to a PDF: pick the position, a style like \"Page 1 of 10\", the starting number, and skip the cover page. Live preview. No upload.',
    shortDesc: 'Number the pages of a PDF',
    keywords: ['add page numbers to pdf', 'number pdf pages', 'pdf page numbering', 'insert page numbers pdf', 'page x of y pdf', 'paginate pdf'],
    heavy: true,
  },
  {
    id: 'grayscale-pdf',
    label: 'Grayscale PDF',
    route: '/grayscale-pdf',
    category: 'PDF',
    description:
      'Free tool to convert a colour PDF to black and white (grayscale) for printing, saving ink or smaller scans. Choose the quality. Runs in your browser, no upload.',
    shortDesc: 'Convert a PDF to black and white',
    keywords: ['grayscale pdf', 'pdf to black and white', 'convert pdf to grayscale', 'black and white pdf', 'remove color from pdf', 'pdf greyscale'],
    heavy: true,
  },
  {
    id: 'pdf-metadata',
    label: 'Edit PDF Metadata',
    route: '/pdf-metadata',
    category: 'PDF',
    description:
      'Free PDF metadata editor: see and change the title, author, subject and keywords of a PDF, or remove all hidden properties before you share it. No upload.',
    shortDesc: 'View, edit or remove PDF properties',
    keywords: ['pdf metadata', 'edit pdf properties', 'remove pdf metadata', 'change pdf title', 'pdf author', 'clean pdf metadata'],
    heavy: true,
  },
  {
    id: 'secure-share-pdf',
    label: 'Share PDF with Expiry',
    route: '/share-pdf-with-expiry',
    category: 'PDF',
    description:
      'Share a PDF that stops opening after the date and time you pick, with optional password and recipient watermark. Encrypted in your browser, viewed only in ours.',
    shortDesc: 'Share a PDF that stops opening after a date',
    keywords: ['pdf expiry date', 'share pdf with expiry', 'self destruct pdf', 'expiring pdf link', 'pdf access time limit', 'password protect pdf with expiration date'],
    heavy: true,
  },
  {
    id: 'image-to-pdf',
    label: 'Image to PDF',
    route: '/image-to-pdf',
    category: 'PDF',
    description:
      'Free image to PDF converter for JPG, PNG, WebP, AVIF, GIF and more. Reorder and rotate pages, pick A4, Letter or fit, add margins. No upload, no sign-up.',
    shortDesc: 'Turn any images into a PDF',
    keywords: ['image to pdf', 'photo to pdf', 'jpeg to pdf', 'webp to pdf', 'pictures to pdf', 'convert images to pdf'],
    heavy: true,
  },
  {
    id: 'pdf-to-image',
    label: 'PDF to Image',
    route: '/pdf-to-image',
    category: 'PDF',
    description:
      'Free PDF to image converter: turn PDF pages into JPG, PNG or WebP at 72, 150 or 300 DPI. Choose pages, download one image or a ZIP. Runs in your browser.',
    shortDesc: 'Convert PDF pages to images',
    keywords: ['pdf to image', 'pdf to png', 'pdf to webp', 'convert pdf to image', 'pdf pages to images', 'save pdf as image'],
    heavy: true,
  },
  {
    id: 'aadhaar-card-print',
    label: 'Aadhaar & ID Card Print',
    route: '/aadhaar-card-print',
    category: 'PDF',
    description:
      'Free Aadhaar card print tool: put the front and back of Aadhaar, PAN, voter ID or driving licence on one A4 sheet to cut and laminate. Runs in your browser.',
    shortDesc: 'Print ID cards front + back on one A4',
    keywords: [
      'aadhaar card print',
      'aadhaar front and back on one page',
      'print aadhaar card on a4',
      'id card print a4',
      'pan card print',
      'voter id card print',
      'print id cards to laminate',
    ],
    heavy: true,
  },
  {
    id: 'document-scanner',
    label: 'Document Scanner',
    route: '/document-scanner',
    category: 'PDF',
    description:
      'Free online document scanner: photograph a page, drag the corners to straighten it and save a clean PDF or JPG, even under a size limit. No app, no upload.',
    shortDesc: 'Photo of a page to a straight PDF scan',
    keywords: ['document scanner online', 'cam scanner online', 'scan document to pdf', 'photo to scanned pdf', 'scanner online free', 'scan with phone camera'],
    heavy: true,
  },
  {
    id: 'image-to-text',
    label: 'Image to Text (OCR)',
    route: '/image-to-text',
    category: 'Image',
    description:
      'Free image to text converter (OCR): copy the text from photos, screenshots and scanned PDFs in your browser. Save it as TXT or a searchable PDF. No upload.',
    shortDesc: 'Copy text from photos and scans',
    keywords: ['image to text', 'ocr online', 'extract text from image', 'photo to text', 'scanned pdf to text', 'screenshot to text', 'jpg to text'],
    heavy: true,
  },
  {
    id: 'passport-photo-maker',
    label: 'Passport Size Photo Maker',
    route: '/passport-size-photo-maker',
    category: 'Image',
    description:
      'Free passport size photo maker: remove the background, centre the face at 35×45 mm and print 8 on 4×6 paper or 25 on A4. Runs in your browser, no upload.',
    shortDesc: 'Passport photo with white background, ready to print',
    keywords: [
      'passport size photo maker',
      'passport size photo online',
      'passport photo 35x45',
      'passport photo white background',
      'passport size photo print 4x6',
      'remove background passport photo',
      'passport photo maker india',
    ],
    heavy: true,
  },
  {
    id: 'make-pdf-look-scanned',
    label: 'Make PDF Look Scanned',
    route: '/make-pdf-look-scanned',
    category: 'PDF',
    description:
      'Free tool to make a PDF look scanned: adds a slight tilt, grey paper tone, grain and softness like a real scan or photocopy. Optional size limit. No upload.',
    shortDesc: 'Give a digital PDF a scanned look',
    keywords: ['make pdf look scanned', 'pdf to scanned pdf', 'make document look scanned', 'jpg to scanned pdf', 'scanned effect pdf', 'look scanned online'],
    heavy: true,
  },
  // ── Static HTML tools added in Phase 2-4 ──────────────────
  {
    id: 'jwt-decoder',
    label: 'JWT Decoder',
    route: '/jwt-decoder.html',
    category: 'Encode & Security',
    description:
      'Free JWT decoder tool. Instantly decode and inspect JSON Web Tokens — view header, payload, and signature. Check expiry, claims, and token validity. No sign-up required. Runs entirely in your browser.',
    shortDesc: 'Free JWT decoder tool',
    keywords: ['jwt decoder', 'json web token decoder', 'decode jwt', 'jwt parser', 'jwt inspector', 'jwt token'],
  },
  {
    id: 'hash-generator',
    label: 'Hash Generator',
    route: '/hash-generator.html',
    category: 'Encode & Security',
    description:
      'Free online hash generator. Generate MD5, SHA-1, SHA-256, SHA-384, and SHA-512 hashes instantly. Runs entirely in your browser — no data sent to any server. No sign-up required.',
    shortDesc: 'Free online hash generator',
    keywords: ['hash generator', 'md5 generator', 'sha256 generator', 'sha-1 hash', 'sha-512 hash', 'checksum generator'],
  },
  {
    id: 'lorem-ipsum',
    label: 'Lorem Ipsum Generator',
    route: '/lorem-ipsum.html',
    category: 'Developer',
    description:
      'Free Lorem Ipsum generator. Generate paragraphs, sentences, or words of placeholder text instantly. No sign-up required. Customize length and copy with one click.',
    shortDesc: 'Free Lorem Ipsum generator',
    keywords: ['lorem ipsum generator', 'placeholder text', 'dummy text', 'lorem ipsum online', 'generate lorem ipsum', 'filler text generator'],
  },
  {
    id: 'markdown-to-html',
    label: 'Markdown to HTML',
    route: '/markdown-to-html.html',
    category: 'Developer',
    description:
      'Free Markdown to HTML converter. Paste Markdown and instantly get HTML output with live preview. No sign-up required. Runs entirely in your browser — your data stays private.',
    shortDesc: 'Free Markdown to HTML converter',
    keywords: ['markdown to html', 'markdown converter', 'markdown editor', 'markdown preview', 'md to html', 'markdown online'],
  },
  {
    id: 'diff-checker',
    label: 'Diff Checker',
    route: '/diff-checker.html',
    category: 'Developer',
    description:
      'Free online diff checker and text comparison tool. Compare two text files side-by-side, find differences instantly. Supports line-by-line and character-level diff. No sign-up required.',
    shortDesc: 'Free online diff checker and text comparison tool',
    keywords: ['diff checker', 'text compare', 'compare two texts', 'online diff tool', 'text difference', 'find differences'],
  },
  {
    id: 'html-formatter',
    label: 'HTML Formatter & Beautifier',
    route: '/html-formatter.html',
    category: 'Developer',
    description:
      'Free HTML Formatter and Beautifier. Instantly format, indent, and pretty-print messy HTML code online. No sign-up required. Runs entirely in your browser — your code never leaves your device.',
    shortDesc: 'Free HTML Formatter and Beautifier',
    keywords: ['html formatter', 'html beautifier', 'html pretty print', 'html indenter', 'format html online', 'html code formatter'],
  },
  {
    id: 'percentage-calculator',
    label: 'Percentage Calculator',
    route: '/percentage-calculator.html',
    category: 'Calculators & Time',
    description:
      'Free percentage calculator online. Calculate percentages, percentage increase/decrease, percentage difference, and what percent one number is of another. No sign-up required.',
    shortDesc: 'Free percentage calculator online',
    keywords: ['percentage calculator', 'calculate percentage', 'percent calculator', 'percentage increase calculator', 'percentage decrease calculator', 'percentage difference'],
  },
  {
    id: 'bmi-calculator',
    label: 'BMI Calculator',
    route: '/bmi-calculator.html',
    category: 'Calculators & Time',
    description:
      'Free BMI Calculator online. Calculate your Body Mass Index instantly using height and weight. Supports metric (kg/cm) and imperial (lb/in) units. No sign-up required. Instant results.',
    shortDesc: 'Free BMI Calculator online',
    keywords: ['bmi calculator', 'body mass index', 'bmi calculation', 'weight height calculator', 'obesity calculator', 'healthy weight'],
  },
  {
    id: 'gst-calculator',
    label: 'GST Calculator',
    route: '/gst-calculator.html',
    category: 'Calculators & Time',
    description:
      'Free GST Calculator for India. Calculate GST amount, CGST, SGST, IGST instantly. Add or remove GST from any price. Supports all GST slabs: 5%, 12%, 18%, 28%. No sign-up required.',
    shortDesc: 'Free GST Calculator for India',
    keywords: ['gst calculator', 'gst calculator india', 'calculate gst', 'gst amount calculator', 'cgst sgst calculator', 'igst calculator'],
  },
  {
    id: 'emi-calculator',
    label: 'EMI Calculator',
    route: '/emi-calculator.html',
    category: 'Calculators & Time',
    description:
      'Free EMI Calculator online. Calculate monthly EMI for home loan, car loan, personal loan. Get full amortization schedule, total interest, and payment breakdown instantly. No sign-up required.',
    shortDesc: 'Free EMI Calculator online',
    keywords: ['emi calculator', 'loan emi calculator', 'home loan emi', 'car loan emi', 'personal loan emi', 'emi calculation formula'],
  },
  {
    id: 'timestamp-converter',
    label: 'Unix Timestamp Converter',
    route: '/timestamp-converter.html',
    category: 'Calculators & Time',
    description:
      'Free Unix timestamp converter. Convert epoch/Unix timestamps to human-readable dates and back. Supports all timezones including IST. No sign-up required. Runs entirely in your browser.',
    shortDesc: 'Free Unix timestamp converter',
    keywords: ['unix timestamp converter', 'epoch converter', 'timestamp to date', 'date to timestamp', 'epoch time', 'unix time'],
  },
  {
    id: 'timezone-converter',
    label: 'Timezone Converter',
    route: '/timezone-converter.html',
    category: 'Calculators & Time',
    description:
      'Free online timezone converter. Convert time between any two timezones instantly — IST, UTC, EST, PST, GMT and 400+ more. No sign-up required. Works entirely in your browser.',
    shortDesc: 'Free online timezone converter',
    keywords: ['timezone converter', 'time zone converter', 'convert timezone', 'IST to UTC', 'UTC to IST', 'EST to PST'],
  },
  {
    id: 'cron-generator',
    label: 'Cron Expression Generator',
    route: '/cron-generator.html',
    category: 'Developer',
    description:
      'Free online cron expression generator. Build cron schedules visually, validate cron syntax, see next run times, and get human-readable descriptions. No sign-up required.',
    shortDesc: 'Free online cron expression generator',
    keywords: ['cron expression generator', 'cron job builder', 'cron schedule', 'cron syntax', 'cron validator', 'linux cron'],
  },
  {
    id: 'image-converter',
    label: 'PNG to JPG, WebP & AVIF Converter',
    route: '/image-converter.html',
    category: 'Image',
    description:
      'Free PNG to JPG converter that also makes WebP and AVIF. Convert many images at once, pick a quality and download a ZIP. Runs in your browser, no upload.',
    shortDesc: 'Batch convert to JPG, PNG, WebP & AVIF',
    keywords: [
      'png to jpg converter',
      'jpg to png converter',
      'png to webp',
      'jpg to webp',
      'jpg to avif',
      'png to avif',
      'webp to jpg',
      'avif to jpg',
      'batch image converter',
      'bulk image converter',
      'image converter online',
    ],
  },
  {
    id: 'image-resizer',
    label: 'Image Resizer',
    route: '/image-resizer.html',
    category: 'Image',
    description:
      'Free online image resizer. Resize JPG, PNG, WebP, and GIF images to any custom width and height instantly. No sign-up required. All processing happens in your browser — your images stay private.',
    shortDesc: 'Free online image resizer',
    keywords: ['image resizer', 'resize image online', 'free image resizer', 'resize jpg', 'resize png', 'resize webp'],
  },
  {
    id: 'image-compressor',
    label: 'Image Compressor',
    route: '/image-compressor.html',
    category: 'Image',
    description:
      'Free online image compressor. Compress JPG, PNG, and WebP images instantly in your browser — no upload to server, no sign-up required. Reduce file size while keeping quality.',
    shortDesc: 'Free online image compressor',
    keywords: ['image compressor', 'compress image online', 'compress jpg', 'compress png', 'compress webp', 'reduce image size'],
  },
  {
    id: 'resize-image-to-kb',
    label: 'Resize Image to KB',
    route: '/resize-image-to-kb.html',
    category: 'Image',
    description:
      'Resize photos and signatures to 20 KB, 50 KB or any size for SSC, IBPS, SBI, NEET, JEE and UPSC forms. Batch resize, exact KB, free, nothing uploaded.',
    shortDesc: 'Exam photo & signature to exact KB',
    keywords: ['resize image to 20kb', 'compress image to 50kb', 'resize photo in kb', 'signature resize', 'exam photo resizer', 'ssc photo resize', 'upsc photo resize', 'ibps photo resize', 'neet photo size', 'add name and date on photo', 'signature white background', 'photo size in cm'],
  },
  {
    id: 'favicon-generator',
    label: 'Favicon Generator',
    route: '/favicon-generator.html',
    category: 'Image',
    description:
      'Free favicon generator — create favicons in all sizes (16x16 to 512x512) from any image or text/emoji. Download PNG files or a complete ZIP bundle. No sign-up required. Runs entirely in your browser.',
    shortDesc: 'Free favicon generator — create favicons in all sizes (16x16',
    keywords: ['favicon generator', 'favicon creator', 'create favicon', 'free favicon', 'favicon from image', 'favicon from text'],
  },
  {
    id: 'csv-json-converter',
    label: 'CSV ↔ JSON Converter',
    route: '/csv-json-converter.html',
    category: 'JSON & Data',
    description:
      'Free CSV to JSON converter and JSON to CSV converter. Convert data instantly in your browser — no upload, no sign-up. Supports custom delimiters, header detection, and pretty-print output.',
    shortDesc: 'Free CSV to JSON converter and JSON to CSV converter',
    keywords: ['csv to json converter', 'json to csv converter', 'csv json online', 'convert csv to json free', 'parse csv javascript', 'csv json tool'],
  },
  {
    id: 'yaml-json-converter',
    label: 'YAML ↔ JSON Converter',
    route: '/yaml-json-converter.html',
    category: 'JSON & Data',
    description:
      'Free YAML to JSON and JSON to YAML converter online. Convert, validate, and format YAML and JSON data instantly in your browser. No sign-up required. 100% private — data never leaves your device.',
    shortDesc: 'Free YAML to JSON and JSON to YAML converter online',
    keywords: ['yaml to json', 'json to yaml', 'yaml converter', 'yaml json converter', 'convert yaml', 'parse yaml online'],
  },
  {
    id: 'json-to-typescript',
    label: 'JSON to TypeScript Interface',
    route: '/json-to-typescript.html',
    category: 'JSON & Data',
    description:
      'Free JSON to TypeScript interface generator. Instantly convert JSON objects to TypeScript interfaces and types online. No sign-up required. Supports nested objects, arrays, and optional fields.',
    shortDesc: 'Free JSON to TypeScript interface generator',
    keywords: ['json to typescript', 'json to typescript interface', 'json to ts', 'convert json to typescript', 'typescript interface generator', 'json types', 'json to kotlin', 'json to swift', 'json to dart'],
  },
];

// Static HTML pages end in .html or / (folder index); Next.js pages are clean paths like /pdf-editor.
export const TOOLS: Tool[] = TOOL_ENTRIES.map((t) => ({ ...t, legacy: /(\.html|\/)$/.test(t.route) }));

/** Lookup a tool by its id */
export function getToolById(id: string): Tool | undefined {
  return TOOLS.find((t) => t.id === id);
}

/** Get all tools in a category */
export function getToolsByCategory(category: ToolCategory): Tool[] {
  return TOOLS.filter((t) => t.category === category);
}

/** All unique categories in display order */
export const TOOL_CATEGORIES: ToolCategory[] = [
  'JSON & Data', 'Image', 'PDF', 'QR & Links', 'Developer', 'Encode & Security', 'Calculators & Time', 'Design & Animation',
];

/** URL-safe id for each category (used by /tools?cat=… and footer.js). */
export const CATEGORY_SLUGS: Record<ToolCategory, string> = {
  'JSON & Data': 'json',
  'Image': 'image',
  'PDF': 'pdf',
  'QR & Links': 'qr-links',
  'Developer': 'developer',
  'Encode & Security': 'security',
  'Calculators & Time': 'calculators',
  'Design & Animation': 'design',
};

