// ============================================================
// hubs.ts — category landing pages (/pdf-tools, /lottie-tools, …)
//
// A hub lists every tool of a category on one crawlable page, with its own
// title, description, intro and FAQs. Google cannot see the homepage filter
// (/#cat=pdf is the same URL as /), so these pages are what a search like
// "bharat dev tools pdf" or "free lottie tools" lands on.
//
// The tools come from the registry (src/config/tools.ts); a hub never lists
// tools by hand except for the Lottie hub, which is a subset of a category.
// ============================================================

import type { ToolFaq } from './faqs';
import { TOOLS, type Tool, type ToolCategory } from './tools';
import { VARIANTS } from './variants';

export interface HubLink {
  label: string;
  route: string;
}

export interface ToolHub {
  id: string;
  /** Clean root path, e.g. /pdf-tools */
  route: string;
  /** H1, breadcrumb and link text, e.g. "PDF tools" */
  label: string;
  /** <title> without the brand (the layout appends " | Bharat Dev Tools"); ≤ 60 with it */
  title: string;
  /** Meta description: 140–160 characters */
  description: string;
  /** Visible intro paragraph under the H1 */
  intro: string;
  keywords: string[];
  /** Tools of these categories are listed… */
  categories?: ToolCategory[];
  /** …or exactly these tools, in this order */
  toolIds?: string[];
  /** Popular landing pages that are not registry tools (generated static pages) */
  extraLinks?: HubLink[];
  /** At least three; shown on the page and mirrored in FAQPage JSON-LD */
  faqs: ToolFaq[];
}

const PRIVATE_NOTE = 'Nothing is uploaded: the tools run in your browser, on your own device.';

export const HUBS: ToolHub[] = [
  {
    id: 'pdf-tools',
    route: '/pdf-tools',
    label: 'PDF tools',
    title: 'Free PDF Tools: Compress, Merge, Edit',
    description:
      'Free PDF tools that run in your browser: compress, merge, split, edit, sign, unlock and convert PDFs. No upload, no sign-up and no watermark on your files.',
    intro:
      'Every PDF tool here works inside your browser. Your PDF is never uploaded, so marksheets, ID proofs and bank statements stay on your device. Compress a PDF to an exact size like 100 KB for an exam form, merge or split pages, edit and sign, or turn photos into a PDF.',
    keywords: ['free pdf tools', 'pdf tools online', 'compress pdf', 'merge pdf', 'edit pdf', 'pdf tools no upload', 'bharat dev tools pdf'],
    categories: ['PDF'],
    faqs: [
      {
        question: 'Are these PDF tools really free?',
        answer: 'Yes. Every PDF tool is free to use, with no sign-up, no daily limit and no watermark added to your files.',
      },
      {
        question: 'Are my PDFs uploaded to a server?',
        answer:
          'No. The PDF is opened and processed by your browser on your own device. Nothing is sent to a server, so confidential documents such as ID proofs and statements stay private.',
      },
      {
        question: 'Which tool reduces a PDF to the size a form asks for?',
        answer:
          'Use Compress PDF. Choose an exact size such as 100 KB, 200 KB or 500 KB and it finds the sharpest quality that still fits under the limit, which is what most exam, job and government forms ask for.',
      },
    ],
  },
  {
    id: 'image-tools',
    route: '/image-tools',
    label: 'Image tools',
    title: 'Free Image Tools: Convert & Resize',
    description:
      'Free image tools in your browser: convert JPG, PNG, WebP and AVIF, resize to an exact KB, compress photos, make passport photos and copy text from images.',
    intro:
      'Convert, resize and compress images without uploading them. Make a photo and signature fit an exam form’s KB limit, create passport size photos, batch convert to WebP or AVIF, or copy the text out of a screenshot. Everything runs on your own device.',
    keywords: ['free image tools', 'image converter', 'resize image to kb', 'compress image', 'passport size photo', 'bharat dev tools image'],
    categories: ['Image'],
    extraLinks: [
      { label: 'Resize image to 20 KB', route: '/resize-image-to-20kb.html' },
      { label: 'Resize image to 50 KB', route: '/resize-image-to-50kb.html' },
      { label: 'Resize image to 100 KB', route: '/resize-image-to-100kb.html' },
      { label: 'UPSC photo and signature', route: '/upsc-photo-signature-resize.html' },
      { label: 'SSC signature', route: '/ssc-signature-resize.html' },
      { label: 'Add name and date on photo', route: '/add-name-and-date-on-photo.html' },
    ],
    faqs: [
      {
        question: 'Are my photos uploaded anywhere?',
        answer: `No. ${PRIVATE_NOTE} That matters for ID photos, signatures and personal documents.`,
      },
      {
        question: 'How do I make a photo fit an exam form’s KB limit?',
        answer:
          'Open Resize Image to KB, pick the exam or type the size, and add your photo. It sets the pixel size the form asks for and finds the best quality under the limit, so the upload is accepted the first time.',
      },
      {
        question: 'Can I convert images to AVIF or WebP?',
        answer:
          'Yes. The Image Converter turns JPG, PNG, WebP and AVIF into each other, many files at once, with quality presets and one ZIP download for all results.',
      },
    ],
  },
  {
    id: 'qr-code-tools',
    route: '/qr-code-tools',
    label: 'QR code & link tools',
    title: 'Free QR Code Generator & Link Tools',
    description:
      'Free QR code tools: make QR codes with your logo, scan a QR from an image, create WhatsApp links and visiting card QR codes. Runs in your browser, no sign-up.',
    intro:
      'Make QR codes for links, UPI payments, Wi-Fi and contact cards, add your logo and download them as PNG or SVG. Scan a QR code from a photo or screenshot and see where it leads before you open it. Plus WhatsApp click-to-chat links, deep link testing and URL encoding.',
    keywords: ['qr code generator', 'free qr code generator with logo', 'qr code scanner from image', 'whatsapp link generator', 'bharat dev tools qr'],
    categories: ['QR & Links'],
    extraLinks: [{ label: 'Visiting card QR code', route: '/visiting-card-qr-code.html' }],
    faqs: [
      {
        question: 'Do the QR codes expire?',
        answer:
          'No. The QR codes are static: the link or text is stored in the code itself, so it keeps working forever and does not depend on this website.',
      },
      {
        question: 'Can I add my logo to a QR code?',
        answer:
          'Yes. In the QR Code Generator, add or drop a logo image. The code uses the highest error correction so it still scans with the logo in the middle. Test it with your phone camera before printing.',
      },
      {
        question: 'Is my data sent anywhere when I make or scan a QR code?',
        answer: 'No. Codes are made and read in your browser. The links, text and images you use never leave your device.',
      },
    ],
  },
  {
    id: 'lottie-tools',
    route: '/lottie-tools',
    label: 'Lottie tools',
    title: 'Free Lottie Tools: Player, Optimizer',
    description:
      'Free Lottie tools: preview and edit Lottie JSON, optimize and compress animations, convert to dotLottie, validate, fix errors and add audio. In your browser.',
    intro:
      'Everything for Lottie and dotLottie animations in one place. Play and inspect an animation, change its colours, shrink its file size, pack JSON into a .lottie file, find out why it will not play and fix it, or add a sound track. Your animation files stay on your device.',
    keywords: ['lottie tools', 'lottie player', 'lottie optimizer', 'lottie to dotlottie', 'lottie editor online', 'bharat dev tools lottie'],
    toolIds: ['lottie-player', 'lottie-optimizer', 'lottie-converter', 'lottie-validator', 'lottie-fixer', 'add-audio-to-lottie'],
    faqs: [
      {
        question: 'What is the difference between Lottie JSON and dotLottie?',
        answer:
          'A Lottie is a JSON file exported from After Effects with Bodymovin. A .lottie (dotLottie) file is a zip that packs one or more animations with their images and sounds, and is usually much smaller. The Lottie Converter turns one into the other.',
      },
      {
        question: 'How do I make a Lottie file smaller?',
        answer:
          'Open it in the Lottie Optimizer. It rounds numbers, removes unused data and can compress embedded images to WebP, JPG or AVIF, and it shows the size before and after so you can choose the level.',
      },
      {
        question: 'Are my animation files uploaded?',
        answer: 'No. All Lottie tools run in your browser, so unreleased animations and client work never leave your device.',
      },
    ],
  },
  {
    id: 'json-tools',
    route: '/json-tools',
    label: 'JSON tools',
    title: 'Free JSON Tools: Format, Diff, Convert',
    description:
      'Free JSON tools: format and validate JSON, compare two files, convert CSV and YAML to JSON, and generate TypeScript, Kotlin, Swift and Dart types. No upload.',
    intro:
      'Format, validate and repair JSON, view it as a table, compare two JSON files key by key, convert between JSON, CSV and YAML, and turn a JSON sample into typed code. Nothing is uploaded, so API responses with tokens or customer data stay private.',
    keywords: ['json tools', 'json formatter', 'json diff', 'json to typescript', 'csv to json', 'bharat dev tools json'],
    categories: ['JSON & Data'],
    extraLinks: [
      { label: 'JSON to Kotlin', route: '/json-to-kotlin.html' },
      { label: 'JSON to Swift', route: '/json-to-swift.html' },
      { label: 'JSON to Dart', route: '/json-to-dart.html' },
    ],
    faqs: [
      {
        question: 'Is my JSON sent to a server?',
        answer: 'No. Formatting, comparing and converting all happen in your browser. API keys, tokens and customer data in your JSON stay private.',
      },
      {
        question: 'Can it fix invalid JSON?',
        answer:
          'Yes. The JSON Formatter repairs common mistakes such as trailing commas, single quotes and unquoted keys, and points to the exact line of anything it cannot fix.',
      },
      {
        question: 'How do I compare two JSON files?',
        answer: 'Open JSON Diff and paste or drop the two files. It lists every added, removed and changed key in a tree.',
      },
    ],
  },
  {
    id: 'developer-tools',
    route: '/developer-tools',
    label: 'Developer tools',
    title: 'Free Online Developer Tools',
    description:
      'Free developer tools in your browser: test cURL requests and regex, generate cron expressions, diff text, format HTML and convert Markdown. No sign-up needed.',
    intro:
      'Everyday tools for developers: run and compare cURL requests, test and generate regular expressions, build cron schedules in plain English, diff two texts, format HTML and convert Markdown to HTML. They open instantly and keep your code on your machine.',
    keywords: ['developer tools online', 'curl tester', 'regex tester', 'cron expression generator', 'diff checker', 'bharat dev tools'],
    categories: ['Developer'],
    extraLinks: [
      { label: 'Cron every 5 minutes', route: '/cron-every-5-minutes.html' },
      { label: 'AWS cron expression', route: '/aws-cron-expression.html' },
      { label: 'GitHub Actions cron', route: '/github-actions-cron.html' },
      { label: 'Kubernetes CronJob schedule', route: '/kubernetes-cronjob-schedule.html' },
    ],
    faqs: [
      {
        question: 'Do these developer tools send my code anywhere?',
        answer:
          'No. They run in your browser. The cURL Tester sends only the request you ask it to send, straight from your browser to that API, never through our server.',
      },
      {
        question: 'Which cron formats does the Cron Generator support?',
        answer:
          'Standard 5-field cron, plus the formats used by AWS, GitHub Actions, Kubernetes, Jenkins, Spring and Azure Functions, with the next run times shown so you can check the schedule.',
      },
      {
        question: 'Do I need an account?',
        answer: 'No. Every tool is free with no sign-up and no usage limit.',
      },
    ],
  },
  {
    id: 'encoding-tools',
    route: '/encoding-tools',
    label: 'Encoding & security tools',
    title: 'Free Encoding & Security Tools',
    description:
      'Free encoding and security tools: Base64 encode and decode, JWT decoder, MD5 and SHA-256 hash generator, and UUID generator. All run in your browser, no upload.',
    intro:
      'Decode a JWT to read its claims and expiry, encode or decode Base64, hash text or files with MD5, SHA-1, SHA-256 and SHA-512, and generate UUIDs in bulk. Tokens and secrets never leave your browser, which is exactly where they should stay.',
    keywords: ['base64 decode', 'jwt decoder', 'sha256 hash generator', 'uuid generator', 'bharat dev tools'],
    categories: ['Encode & Security'],
    faqs: [
      {
        question: 'Is it safe to paste a JWT here?',
        answer:
          'The token is decoded in your browser and never sent anywhere. Still treat production tokens as secrets and do not share screenshots of them.',
      },
      {
        question: 'Can it hash files as well as text?',
        answer: 'Yes. Drop a file on the Hash Generator to get its checksum, for example to check a download against its published SHA-256.',
      },
      {
        question: 'Are the generated UUIDs random?',
        answer: 'Yes. Version 4 UUIDs come from your browser’s cryptographic random generator, so they are safe to use as unique IDs.',
      },
    ],
  },
  {
    id: 'calculators',
    route: '/calculators',
    label: 'Calculators & time tools',
    title: 'Free Online Calculators & Time Tools',
    description:
      'Free calculators and time tools: GST, EMI, BMI and percentage calculators, a Unix timestamp converter and a time zone converter with IST. Fast, in your browser.',
    intro:
      'Quick calculators for everyday use in India: GST with the CGST and SGST split, loan EMI with a repayment schedule, BMI and percentages. Plus a Unix timestamp converter and a time zone converter that shows IST next to other cities.',
    keywords: ['gst calculator', 'emi calculator', 'unix timestamp converter', 'ist time zone converter', 'bharat dev tools calculator'],
    categories: ['Calculators & Time'],
    faqs: [
      {
        question: 'Do the calculators save my numbers?',
        answer: 'No. Calculations run in your browser and nothing is stored or sent anywhere.',
      },
      {
        question: 'How do I convert a Unix timestamp to IST?',
        answer: 'Paste the timestamp into the Timestamp Converter. It accepts seconds or milliseconds and shows the date in IST, UTC and your local time.',
      },
      {
        question: 'Are the calculators free?',
        answer: 'Yes. All of them are free to use, with no sign-up and no limit on how often you use them.',
      },
    ],
  },
  {
    id: 'design-tools',
    route: '/design-tools',
    label: 'Design & animation tools',
    title: 'Free Design & Animation Tools',
    description:
      'Free design and animation tools: colour picker with contrast check, CSS gradient generator, and a full Lottie toolkit to play, optimize and fix animations.',
    intro:
      'Pick colours from a palette or an image and check their contrast, build CSS gradients and copy the code, and work with Lottie animations: play them, edit colours, optimize, convert to dotLottie, validate and fix them.',
    keywords: ['color picker', 'css gradient generator', 'lottie tools', 'design tools online', 'bharat dev tools design'],
    categories: ['Design & Animation'],
    faqs: [
      {
        question: 'Can I pick a colour from an image?',
        answer: 'Yes. Drop an image on the Color Picker and click anywhere on it to get the HEX, RGB and HSL values, or extract its main colours.',
      },
      {
        question: 'Which Lottie tools are there?',
        answer: 'A player and editor, an optimizer, a dotLottie converter, a validator, a fixer and a tool to add audio. All of them are on the Lottie tools page.',
      },
      {
        question: 'Are my files uploaded?',
        answer: 'No. Images and animations are processed in your browser on your own device.',
      },
    ],
  },
];

/** The hub that lists each category (the Lottie hub is an extra, narrower hub). */
export const CATEGORY_HUB: Record<ToolCategory, string> = {
  'JSON & Data': 'json-tools',
  Image: 'image-tools',
  PDF: 'pdf-tools',
  'QR & Links': 'qr-code-tools',
  Developer: 'developer-tools',
  'Encode & Security': 'encoding-tools',
  'Calculators & Time': 'calculators',
  'Design & Animation': 'design-tools',
};

export function getHub(id: string): ToolHub | undefined {
  return HUBS.find((h) => h.id === id);
}

/** Registry tools listed on a hub, in registry order (or toolIds order). */
export function hubTools(hub: ToolHub): Tool[] {
  if (hub.toolIds) return hub.toolIds.map((id) => TOOLS.find((t) => t.id === id)).filter((t): t is Tool => !!t);
  return TOOLS.filter((t) => hub.categories?.includes(t.category));
}

/** Landing pages linked from a hub: variants of its tools, then its extra static pages. */
export function hubPopular(hub: ToolHub): HubLink[] {
  const ids = new Set(hubTools(hub).map((t) => t.id));
  const variants = VARIANTS.filter((v) => ids.has(v.parentToolId)).map((v) => ({ label: v.label, route: v.route }));
  return [...variants, ...(hub.extraLinks ?? [])];
}

/** The most specific hub for a tool: the Lottie hub for Lottie tools, else its category hub. */
export function hubForTool(tool: Tool): ToolHub {
  const specific = HUBS.find((h) => h.toolIds?.includes(tool.id));
  return specific ?? getHub(CATEGORY_HUB[tool.category])!;
}
