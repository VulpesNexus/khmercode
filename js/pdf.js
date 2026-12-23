/* Text-layer import only. The browser loads the local PDF.js build on first use.
 * Source bytes never become URLs. Forms, attachments, actions, and scripts are not opened. */
(function (root) {
  "use strict";
  const node = typeof module !== "undefined" && module.exports;
  const src = !node && document.currentScript.src;
  let pending;
  async function library() {
    if (node) require("../vendor/pdf.js");
    else if (!pending) {
      pending = new Promise((resolve, reject) => {
        const tag = document.createElement("script");
        tag.src = new URL("../vendor/pdf.js", src).href;
        tag.onload = resolve;
        tag.onerror = () => { pending = null; reject(new Error("Local PDF library unavailable")); };
        document.head.appendChild(tag);
      });
    }
    await pending;
    if (root.pdfjsLib?.version !== "6.5.438" || !root.pdfjsWorker) throw new Error("Missing PDF library");
    return root.pdfjsLib;
  }

  // GIDs from the Washington forms. Zero and unobserved IDs deliberately have no reading.
  // The simple WinAnsi subsets have ordinary cmap keys. Identity-H/V subsets carry GID tokens.
  const signs = [null, null, null, " ", "!", "៉", "់", "(", ")", null, ",", "-", "។", "អ", "០", null, null, "៣", null, null, null, "៧", null, null, "ៈ", ";", null, "?", "ៗ", "ៅ", "ព", "ជ", "ឌ", "ែ", null, "ឯ", "ះ", "ី", "ញ", "គ", "ឡ", "ំ", "ណ", "ឱ", "ភ", "ឈ", "ស៊", "ទ", "ូ", null, "ឺ", "ឃ", "ួ", "ធ", "អ៊", "ៀ", "ឿ", null, "ា", "ប", "ច", "ដ", "េ", "ឋ", "ង", "ហ", "ិ", "ញ", "ក", "ល", "ម", "ន", "ឧ", "ផ", "ឆ", "រ", "ស", "ត", "ុ", "វ", "ឹ", "ខ", "យ", "ថ", null, "ៀ", null, "ប៉", "្ឋ", null, "ឬ", "្ត", "័", "្ណ", null, "្ទុ", "្ឈ", null, "៍", null, "៖", "៍", "ំ", null, "្ឆ", null, null, "័", "្យ", "ុ", "្ង", "ៀ", "្ល", "្រ", null, "៏", null, "ៃ", "្ម", "៌", "ៀ", "/", "ួ", "្រ", "ញ", "ឪ", null, "្ជ", null, "្ទ", "ូ", null, null, "្ឌ", "្ឍ", "្ប", "ហ៊", "្ញ", "ឲ", "្ឈ", null, "្ធ", "្ស", null, "ខ្ញុំ", "ដ្ឋ", "ញ", null, null, "ឮ", "្ច", null, null, "ម៉", null, null, "្ន", "រ៉", null, "្អ", "ឪ", "វ៉", null, "ឥ", null, "្ត", null, "្ភ", null, "្ប", "្ថ", "្វ", "្ខ", "្ញ", "បា", "ៈ", "៊", "្គ", "្ព", null, "្ហ", "្ក"];
  const keys = {"32": 3, "33": 4, "34": 5, "39": 6, "40": 7, "41": 8, "44": 10, "45": 11, "173": 11, "46": 12, "47": 13, "48": 14, "51": 17, "55": 21, "58": 24, "59": 25, "894": 25, "63": 27, "64": 28, "65": 29, "66": 30, "67": 31, "68": 32, "69": 33, "71": 35, "72": 36, "73": 37, "74": 38, "75": 39, "76": 40, "77": 41, "78": 42, "79": 43, "80": 44, "81": 45, "83": 46, "84": 47, "85": 48, "87": 50, "88": 51, "89": 52, "90": 53, "91": 54, "92": 55, "93": 56, "97": 58, "98": 59, "99": 60, "100": 61, "101": 62, "102": 63, "103": 64, "104": 65, "105": 66, "106": 67, "107": 68, "108": 69, "109": 70, "110": 71, "111": 72, "112": 73, "113": 74, "114": 75, "115": 76, "116": 77, "117": 78, "118": 79, "119": 80, "120": 81, "121": 82, "122": 83, "124": 85, "126": 87, "402": 88, "8230": 90, "8224": 91, "8225": 92, "710": 93, "8249": 95, "338": 96, "8220": 98, "8211": 100, "8212": 101, "732": 102, "339": 104, "164": 107, "165": 108, "168": 109, "169": 110, "171": 111, "172": 112, "174": 113, "176": 115, "180": 117, "181": 118, "956": 118, "183": 119, "187": 120, "191": 121, "193": 122, "194": 123, "195": 124, "197": 125, "199": 127, "202": 129, "203": 130, "206": 133, "207": 134, "210": 135, "211": 136, "212": 137, "216": 138, "217": 139, "219": 141, "223": 142, "225": 144, "226": 145, "227": 146, "230": 149, "231": 150, "236": 153, "241": 156, "242": 157, "247": 159, "248": 160, "249": 161, "8804": 163, "8706": 165, "8719": 167, "8747": 169, "8486": 170, "8730": 171, "8776": 172, "8710": 173, "9674": 174, "8260": 175, "64258": 176, "305": 178, "729": 180, "730": 181};
  // Additional readings from the supplemental and Washington PDF tables.
  for (const [gid, code, sign] of [
    [9, 0x2b, "+"], [126, 0xc6, "ឭ"], [151, 0xe8, "ញ៉"],
    [15, 0x31, "១"], [16, 0x32, "២"], [18, 0x34, "៤"], [19, 0x35, "៥"], [20, 0x36, "៦"],
    [22, 0x38, "៨"], [23, 0x39, "៩"], [26, 0x3d, "="], [57, 0x60, "យ៉"], [84, 0x7b, "ប៊"],
    [86, 0x7d, "ឿ"], [128, 0xc8, "ី"], [147, 0xe4, "ិ"], [152, 0xeb, "ី"], [158, 0xf6, "ឺ"],
    [162, 0xff, "្យ"], [168, 0x3c0, "្ជ"]
  ]) {
    signs[gid] = sign;
    keys[code] = gid;
  }
  // Nonstandard keys attested in the extended sample. Keep contextual
  // readings out of the single-sign table. In particular V is not always វ.
  for (const [gid, code] of [
    [34, 0x46], [49, 0x56], [97, 0x2019], [99, 0x201d], [116, 0xb1],
    [131, 0xcc], [132, 0xcd], [140, 0xda], [166, 0x2211], [179, 0x2d8]
  ]) keys[code] = gid;
  // Local GIDs can move even within one family. Index the exact embedded
  // programs in aksarjhar-renumbered.tsv. Zero means no attested drawing.
  const remapped = new Map([
    // Two CID-keyed CFFs use CID 1 for space. The worker keeps CID 3 intact.
    ["706876bf5ddd174a69e0d3fe025cffcc8a5e38f65af6590bee7e269dec23bd68", [
      0,3,0,0,6,0,0,0,10,0,12,13,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,28,29,30,31,0,33,0,35,36,37,38,39,40,41,
      42,0,44,0,0,47,48,0,50,0,52,53,0,55,0,0,58,59,60,61,
      62,0,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,
      82,83,0,0,0,0,0,127,0,0,0,0,0,0,150,0,0,0,0,0,
      156,0,0,0,91,115,142,113,110,117,109,0,138,0,0,0,108,118,0,0,
      0,0,169,170,0,0,121,112,171,88,172,173,0,0,90,0,0,96,104,100,
      101,0,0,0,159,174,0,0,175,107,0,0,0,92,119,0,0,0,129,0,
      130,0,0,0,0,0,0,137,0,0,0,141,0,0,0,0,0,0,180
    ]],
    ["27683b1b1193a54affcc95dd8a206412b0dec4d10fbd3f67ec81015f9dfeee86", [
      0,3,0,5,6,7,8,0,10,0,12,13,0,0,0,0,0,0,0,0,
      0,0,24,0,0,27,0,29,30,31,0,33,0,35,36,37,38,39,40,41,
      42,0,44,45,0,47,48,0,50,0,52,53,0,0,56,0,58,59,60,61,
      62,0,64,65,66,67,68,69,70,71,0,73,0,75,76,77,78,79,80,81,
      82,83,0,85,0,0,0,127,144,0,0,0,0,0,150,0,0,0,0,0,
      156,0,0,0,0,0,142,113,0,117,109,0,0,0,0,0,108,118,165,0,
      0,0,0,170,0,0,0,112,171,0,172,0,0,0,90,0,0,0,104,0,
      101,0,0,0,0,174,0,0,0,0,0,0,0,92,0,0,0,0,129,0,
      0,0,0,0,0,0,0,0,177,135,0,0,139,0,0,0,0,0,180,181
    ]],
    ["c22f96126324f8f7668491f36c155e681ab5239cfdeff14df1d3f3627f803739", [
      0,0,0,3,4,0,6,7,8,10,11,12,13,14,15,16,17,18,19,20,
      21,22,23,24,0,26,27,28,29,30,31,32,33,0,35,36,37,38,39,40,
      41,42,43,44,45,46,47,48,49,50,51,52,53,0,55,56,57,58,59,60,
      61,62,0,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,
      81,82,83,84,0,0,87,107,108,109,110,111,112,113,115,0,117,118,119,120,
      121,122,123,0,0,127,0,129,130,0,133,134,0,136,137,0,0,0,141,142,
      144,145,0,0,149,150,0,153,156,157,0,159,0,161,0,178,96,104,0,93,
      0,180,181,0,0,100,101,0,98,99,91,0,90,0,0,170,165,173,167,0,
      171,169,172,163,174
    ]],
    ["5916cc68249fee3b48b83d4df915aa1baaa87a6d04ec840dbc6a2fbbbf8e72ad", [
      0,0,0,3,0,0,0,0,0,0,0,0,13,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,29,30,31,0,0,0,0,36,37,0,39,0,
      0,0,0,44,0,0,0,0,0,50,0,0,0,0,55,0,0,58,0,60,
      0,62,0,0,0,0,0,68,0,70,71,0,0,0,75,76,0,78,79,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,113,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,178,0,0,0,0,
      0,0,0,0,0,100,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,174
    ]]
  ]);
  // Identity-H subsets verified against the chart in the original order.
  const originalOrder = new Set([
    "004737accb8a058bb0a8cdb850829122acef78abcfba5f4500512f5aba9a61f0",
    "03f05e13bf6c7584c80fa1bc8743a400ed825df88617f2f947c30fd87ed20f25",
    "08159d0ed4fc1e5ef216c2244066a349d9ae73fd57ed015a794432bd6ef8d63a",
    "08c6c49173f188b847a45a2df9a532be7cb549b9e3c7a984a715fe217bae6b7d",
    "0b2c32f195df6053a5de8aa6f91f634b4cce67a0d82ee6365c88dbda8f93a447",
    "0ded8b0e97a53e9a3d45add506f84225a72adb894bf65a075dafb4d48b62892e",
    "0f7ae5e3134271c05ee6c85ec2cf05d42b639197c10ffa1828147d295300dbf2",
    "10b86896c6904445f212c185b6ad24acaa41d7dea9c5e214deee858eece0ac9c",
    "1235bd64a6f854ed41df1c188c75f58ff326adc22128c75f1aad3376c55febfd",
    "12f5ed234682646aca7542f7779ce19c4dd5abaed2b38b72874a07ef1a3f98de",
    "19a05901387da4572f514f5963664a89d36f39cb02616dd05403a445ccdc689d",
    "1a7689a7cb5a0529d2e052f7ea002b2505fce9cd8358759d96fd888aa1a0e35a",
    "1b23a25ab38c9527b29f36db344de8fa79809417c5d5dbae7bf6b60a524a9ccf",
    "1ba0c967976a145cad3cbd25176b7b8b4b5e8185feb30e0979e5536d2def7178",
    "1bc50a1e8595b6052fbdcc23d22956b8f10bf869ecc470bcecae3729d6c2f2e4",
    "258f33f4e9220d7f9c8a0195d3d7cdc4a57b5d5e0384abf61858a305239ee855",
    "273361c2f265a4a783422f06ccfddab8439299b9cb79134efc3b0d1154272cc4",
    "27f7dd36b00c3527a6c98a334a5bd46d3fee51b4a90f014613a575aa69ad41da",
    "2b6435cdff76fdc01d17edb75f6243a02c1eb8e26fa96ce5ee4fe24581418c06",
    "35c9c42b83d46d0f9e399b12e67b80d608ba0b6a8929aa540bcd47fd90fbcace",
    "36b8667bca31d5c2ff6a486cf817407680802df4659b5a658fe301fea03717cc",
    "3f14c014b76e5b7b4de66c79a0d07bf3601c62b7f30ee44a83808ec4a4fa128a",
    "40d72d906f007fd20ed25823b97ea8b76089245d14bf3c3403fd06e59e8b0824",
    "476d1bb0026ab42592d83befadabfd42a193adb930086004e4c1ae022dc20d3c",
    "4c75d54e7abb6389c7b928e5ae4bfe9149630524f18e451f4bb97d37d8c1b808",
    "4d7df59007268ed483e854cf5ff0158d0a30c433d895563c53d96ba4eff466d9",
    "502ab685406ba80d79af59d2802059d0aec4185007b7847fca588cd78e90a082",
    "51b0437985a59807a462c1baf43ec95217e4ff3faa9b63f67e8f1ed63c6b153c",
    "54b11206c96c13e872962873fcaadbe21fa9fd611899eacb9e1ab92484eb818b",
    "5a6cba6544b69bc86b668bcca11f37460ae9f8f60b6f49d94294045be1bffb2d",
    "626bf4d5c5e29f3f52971cebb4843000f76bd3aa2d758ec4dec7aaa4466f47b0",
    "665351f4437d224833fd54e1a3135fbde7ef16da748955daa8334e5b28d6a313",
    "68bd94eb50fbbdd9e62319837741f5360a2363c63f04a2a6c3bfed825d993b25",
    "6a16c0c7c0bd36902751d56d7433c4bb7d9ac1a15d16c6b5d28fd347c6eab609",
    "6ed47b25dee310ead48ddb7da0418c09b1aa760155e57014f9033cfe1e6adf25",
    "7146ea2d9a439266bbdb9de66fd1d22db185742e7a520fb8c9bb8d738c313a34",
    "75e65ddff457845f29f403e55b8d3ae2472d0bd0d8ea27d404ebf9d56b271c9f",
    "7915e1267f11b304b4b1982efa4b0eddc677524bead96cf9a713b3de7e801bff",
    "7dbebe8ac019c3fb07577d15b67594b3750934eaa99269a0d069e26d3e6a5fa7",
    "7e1213eaf3d559b9b063f0a2baebda47c94da4cd50b17b5a64d95949eaad1ae1",
    "82af6737741c5e1998299a3ca6feef608683871e1a04e7d5ab75432f51e8f931",
    "8939eefb40b527340a16123de0b44e2ec7b8357cc917bf64f538e6bab270f6d3",
    "8f62336731a41bd129def39faa3b40f09f645c867f1186b01ca0816d31766ea1",
    "9326803e207611aed7bcb6e0e53cdea2c7863b415cae45515224e99c75965151",
    "939d74878d972468ef0eae15fbed7fe47ef78173dd3abc89273466e597c28062",
    "9847730f49a4fc927f40398901de17eb229c00d47ae1d30c10b2d5edff2e48a9",
    "a00c1eebd1ce1c48717515bff8e61f195846b1e143fa654cc6e421effa097c63",
    "a027be54be355d87268af01250f619a30ef07828cdc809ca21adaf2c6110e389",
    "a2589124a89a7bed583dbe7a2326e11e4a76efe3e1398396d73d80bc5d150117",
    "ad58bb3303448f63eefa849979b67170ac3824b4a08eb9adf027d22fe040064e",
    "adf610bfc002648e71dc28a466abd5184d27f0d1117ff285690e9b433f06e0d8",
    "b18a0482d1820c9681b35e287ea7d5b24c8ac51f671be33701592877c8a4adf7",
    "b935d50e36b7480f91b3535e09938a51f4c253eb2cc6f3246458b10c6e664cc4",
    "bc3227329ab5bda62a319e5d56c684ab444a7793ec8de4752aacc89c046aeef0",
    "bc9c85d60e00eaacee85c17c1ac4eb2c12131b69c9c0883eaae01eb581e33158",
    "c22c572d5e095bbd04b9232115fd6b1564718c543d71875606b07209d3253bb8",
    "c6b360a4addcce318750dbdaf3dfbe4d25f4ce7486641e5a96fa7e7ae5cb0180",
    "cfe62228c1e52a1bddf37d475563564708b438cc395850807580cc594d90a2e4",
    "d3a47ddf9d076ae2d4c26ef2e083661c450938745ce54d85218e9176e567e8c9",
    "d8b9628b949a55f34e53beffd1d5477cd0647546699a8c13b8ce23cc84531cba",
    "ddf38a51aed9f567ce6f58c7e75e7f5c3a359acd28ede9ba62b0ac1f1e29b3d7",
    "e1ace8a04da27449969558ecf12e3175fa0b8c00be0ddc9c80deeb9647c5a7f6",
    "e6f8a0c88a446d8fff1fc2ed83765f1c84e9064ba6d8c9126044969e57224915",
    "e881e7d379bb6d06bb46fe31ba48c47b202ab80b49090acb428c8484bd1a27d7",
    "eacca25e459ba86693e5df4f959c09a922e7bfa787ca4602ef60b9bd25731290",
    "ecd2529333cfedeb513d2f706c24357daad3f29367621ff85cbea66e2e4942e8",
    "f85278e0e01a118dd4981f31bdceb82f57a1ce031cb0fb2b4b048273b42b85cf",
    "fa28eb77da747d44ab83dab1dbeb539ee3d29bc641915260bfc166cbfd78ef46",
    "fb288ebe5721ee677d5536da728ec56f3d0c0998ab8e6e50672e3f05193082c2",
    "0a1de9c8580aab116b8ca69d91f618cdb7d8cb066a9c6a22d772e35cf7d0c8d7",
    "0e7f9b22ad6479470952bf9dba342bd087bf594620c2ee2de538f865f2372289",
    "0ef5a079f2ee931b46114d51efc0547999026083144dc00b642726ec76af5a1e",
    "3fad1aa68d4810cd9b0cc8942e2f58cad55b37e93abe38530a9b2200e5df749d",
    "40e936a5fd65670b0b2696bf89a5a96dcab50fca3a329cf16e41e6a815401d09",
    "4e8097077e0b3d65e440a752fcec38e796445247fe8f2fbddf8ec8820cd10f8f",
    "4f9b54ca4f6d5e6e6d006895f29e2c5268c5bdb3a5c7cdde4c9dda48ca408712",
    "5e1e1affa1206df90533500daf700cfb3e282be601241775659b7bd48362ece1",
    "74ce2ab846bccec17d1b31fdb5cc49837c6a3048e795e39b9788e8b79d8ef715",
    "7d19b04bdcfabaa02b3de01039d09ce5d00f11d010d775006f1030f93e6965f4",
    "882d105dab923182dc355d318f1d79333d4e422eccc0590e9d19e880e48bee67",
    "9942348eeec7c64362e7f46fb59a034e0af8558e3ca9a57cb11510e65f4b6ce5",
    "9d5f90702c7b25a93033e8ce65346dff10dd71879403881a5f23819766bbb729",
    "a0dba2c381457f2f970bf83ac9e7e9a6c553922fc828b19c3e81b8b7ced07aca",
    "a929f15e9100039a4e27bc742b25b37c54700ee17cf696eb413537106d119fa5",
    "b57a131af2e9f0c08d13f97c09da91d83c208ad74e336b03fcd533403d26cf70",
    "bb0446d0b7e40472b0a76d61b2d9b0539602efef461d7788c24c1ab941bae48a",
    "c137c09ad42f32fc45080f8255459ac6568bfd692db5491b099f76ada0076633",
    "c40521e59b684fc3ec1674a378f20900c48dbed4f2f1c2a08ae11810a40ffa3c",
    "c4175a839b6747421d64b6b22bcd28f91e6957a787f6b029fcd03f5567dd132c",
    "ceb8dc0195915fa661d24e8c6bafb0ff35f66beed76b16228b6c9122b203f5a1",
    "cf8dda8d4b6ced9c617fa29daba64c4f36063e65393f4498daa4dacfc8123c36",
    "debb8affcdecc021dd47e699f83aff1563c898aa3661bbb8412e60b4fc628c17",
    "f91e9dcf7831466a21237392d9b643c353b18a6d2f05e2d4d7ed39bd4b6a109e"
  ]);
  // A two-character companion interrupts Moolkhom words in Antelme (2005).
  // The worker also checks the encoding and the two ToUnicode entries.
  const moolCompanion = "6c3b126f33034c5f7837c8d227f3622ba5e578699b375873c75a5ec36ba6fee9";
  // Match canonical GIDs after subset translation. A Latin word has to be
  // recovered as a unit because even the neighbours of F and V are repurposed.
  const sequences = new Map([
    [62, [[[62, 49, 5], "ប៉ៅ"], [[62, 49], "បៅ"]]],
    [50, [[[50, 72, 75, 68, 34, 66, 75, 76, 77], "WorkFirst"],
      [[50, 3, 72, 75, 68, 34, 66, 75, 76, 77], "WorkFirst"]]],
    [7, [[[7, 37, 31, 34, 13, 37, 37, 32, 8], "(ICF/IID)"], [[7, 31, 49, 29, 8], "(CVA)"]]],
    [44, [[[44, 36, 34, 76], "PHFs"]]],
    [34, [[[34, 72, 69, 62, 82], "Foley"]]],
    [31, [[[31, 36, 34], "CHF"]]],
    [48, [[[48, 3, 31, 46, 34], "U CSF"]]],
    [18, [[[18, 15, 115, 34], "41°F"]]],
    // These are spelling inferences, confined to the attested sequences.
    [72, [[[72, 59, 76, 131, 165], "ឧបសគ្គ"]]],
    [59, [[[59, 62, 64, 181, 132, 77], "បង្កើត"]]],
    [13, [[[13, 37, 166, 171], "អ្វី"]]],
    [53, [[[53, 37, 166, 171], "ធ្វើ"]]],
    [84, [[[84, 166, 62, 68, 165, 29], "ប៊ឺក្តៅ"]]]
  ]);
  // Two all-caps headings in the caregiving manual have undamaged parallels
  // elsewhere in the same edition. The second also needs a repaired final រ.
  // Neither an isolated V nor the last subscript establishes those readings.
  const headings = new Map([
    ["13,37,171,33,32,40,113,47,48,49,33,31,111,46,49,29,35", "អ្វីដែលត្រូវចៀសវាង"],
    ["49,37,53,37,30,35,181,29,165", "វិធីបង្ការ"]
  ]);
  function aksar(K, s, nextLatin = "") {
    const ids = Array.from(s, c => {
      const n = c.charCodeAt(0);
      // The Omega glyph in a Type 1C subset uses the canonical form of U+2126.
      return n >= 0xe100 && n <= 0xe1ff ? n - 0xe100 : keys[n === 0x03a9 ? 0x2126 : n] || 0;
    });
    if (ids.length === 17 || ids.length === 9) {
      const heading = headings.get(ids.join(","));
      if (heading) return heading;
    }
    // In the vocational rehabilitation leaflet the R is in a Latin font.
    if (ids.length === 11 && /^R(?:\s|$)/.test(nextLatin) &&
        ids.join(",") === "12,3,68,70,118,79,66,53,37,3,49") return "។ កម្មវិធី V";
    let quoted = false, until = 0;
    const visual = ids.map((id, i) => {
      if (i < until) return "";
      if (!id) return /\s|[\u1780-\u17ff]/.test(s[i]) ? s[i] : "\ufffd";
      const choices = sequences.get(id);
      if (choices) for (const [pattern, text] of choices) {
        if (pattern.every((value, offset) => ids[i + offset] === value)) {
          until = i + pattern.length;
          return text;
        }
      }
      if (id === 179) return ".";
      if (id === 140) return "ឬ";
      if (id === 49 && (ids[i + 1] === 58 || (ids[i + 1] === 66 && ids[i + 2] === 69))) return "វ";
      // A right bracket and a raised cross occur for bantak after specific
      // stems. Preserve the actual bracket when the spelling is unclear.
      if (id === 97 || id === 116) {
        const stem = ids.slice(Math.max(0, i - 5), i).join(",");
        if (id === 97) return /(?:^|,)(?:47,41,71,58,68|76,113,70,58,59|75,59,76)$/.test(stem) ? "់" : "]";
        if (/(?:^|,)(?:75,59,76|83,156,58,68|75,58,69)$/.test(stem)) return "់";
      }
      // High ៍ after ណ (អារម្មណ៍, ឧទាហរណ៍), also used as an opening quote.
      if (id === 98 && ids[i - 1] === 42) return "៍";
      if (id === 98) { quoted = true; return "“"; }
      if (id === 99 && quoted) { quoted = false; return "”"; }
      if (id === 99 && i === 0 && ids[1] === 75 && ids[2] === 48 && ids[3] === 59) return "[";
      if (id === 116 && ids[i - 2] === 60 && ids[i - 1] === 58 && ids[i + 1] === 36) return "៎";
      if ((id === 38 || id === 124) &&
          ((ids[i - 1] === 62 && ids[i + 1] === 36) ||
           (ids[i - 3] === 68 && ids[i - 2] === 58 && ids[i - 1] === 75 && ids[i + 1] === 75))) return "ពា";
      return signs[id] || "\ufffd";
    }).join("");
    // In the affirmative particle the kakabat precedes the final visarga.
    return K.reorder(visual).replaceAll("ចាះ៎", "ចា៎ះ");
  }

  // Visual components in the four program hashes selected by the worker.
  // Feed the split vowels and preposed RO through the same cluster builder
  // as the legacy layouts. Other Noto fonts keep their standard Unicode text.
  const notoSigns = {
    3: " ", 18: "/", 47: "“", 48: "”", 49: "ក", 50: "ខ", 51: "គ", 52: "ឃ", 53: "ង",
    54: "ច", 55: "ឆ", 56: "ជ", 57: "ឈ", 58: "ញ", 59: "ញ", 60: "ដ", 61: "ឋ", 62: "ឌ",
    64: "ណ", 65: "ត", 66: "ថ", 67: "ទ", 68: "ធ", 69: "ន", 70: "ប", 73: "ផ", 74: "ព",
    75: "ភ", 76: "ម", 77: "យ", 78: "រ", 79: "ល", 80: "វ", 83: "ស", 84: "ហ", 85: "ឡ",
    86: "អ", 89: "ឥ", 91: "ឧ", 95: "ឫ", 96: "ឬ", 98: "ឮ", 99: "ឯ", 101: "ឱ", 102: "ឲ",
    105: "ិ", 106: "ិ", 107: "ិ៍", 109: "ី", 110: "ី", 111: "ឹ", 112: "ឹ", 113: "ឺ", 115: "ុ",
    116: "ុ", 117: "ូ", 118: "ូ", 119: "ួ", 120: "ួ", 123: "ឿ", 124: "ឿ", 127: "ៀ", 129: "ៀ",
    131: "េ", 132: "ែ", 133: "ៃ", 137: "ំ", 138: "ំ", 139: "ះ", 140: "ៈ", 141: "៉", 143: "៉",
    144: "៊", 146: "់", 148: "៌", 150: "៍", 154: "៏", 156: "័", 162: "។", 164: "៖", 165: "ៗ",
    183: "្ក", 184: "្ខ", 185: "្គ", 186: "្ឃ", 188: "្ង", 189: "្ច", 190: "្ឆ", 191: "្ជ", 192: "្ឈ",
    194: "្ញ", 195: "្ញ", 196: "្ដ", 198: "្ឋ", 199: "្ឌ", 200: "្ឍ", 202: "្ណ", 204: "្ត", 206: "្ថ",
    207: "្ទ", 208: "្ធ", 209: "្ន", 210: "្ប", 213: "្ព", 214: "្ភ", 216: "្ម", 218: "្យ", 220: "្រ",
    221: "្រ", 222: "្ល", 223: "្វ", 227: "្ស", 229: "្ហ", 231: "្អ", 236: "កា", 237: "កៅ", 238: "ខា",
    239: "ខៅ", 240: "គា", 242: "ឃា", 244: "ងា", 246: "ចា", 248: "ឆា", 249: "ឆៅ", 250: "ជា", 251: "ជៅ",
    252: "ឈា", 254: "ញា", 256: "ញា", 258: "ដា", 259: "ដៅ", 266: "ណា", 268: "តា", 270: "ថា", 272: "ទា",
    273: "ទៅ", 274: "ធា", 276: "នា", 277: "នៅ", 278: "បា", 279: "បា", 280: "បៅ", 282: "ផា", 283: "ផៅ",
    284: "ពា", 285: "ពៅ", 286: "ភា", 287: "ភៅ", 288: "មា", 289: "មៅ", 290: "យា", 292: "រា", 294: "លា",
    296: "វា", 302: "សា", 303: "សៅ", 304: "ហា", 305: "ហៅ", 306: "ឡា", 308: "អា", 322: "្បា", 326: "្យា",
    334: "្សា", 336: "្សៅ"
  };
  // A reviewed edition can have a faulty PDF character map or an inferred reading.
  // Check the exact bytes passed to PDF.js, including when the caller used a
  // view into a larger buffer. Unavailable Web Crypto leaves the raw reading.
  const editions = new Map([
    [1556572, ["cksSiksacakr", "77789aff4707aca66af5c2d7eac3865dbb872cf545830bb47c34f1448e0411df"]],
    [1556570, ["cksSiksacakr", "c347b416a3d5a4a5a3b23b0eef05b3e5cb52072663de6b4bd59228fb3750741b"]],
    [828804, ["cksNation", "05c251541baaaf4c642a49f2b1f38293b17ce86888e5b0dcf23a1789d887081b"]],
    [1347073, ["cksSiksacakr", "037dea9e5dbfe1a0af13484a347fbccd6a98b809356843ea6b4d1788c23cfe25"]],
    [1589833, ["cksSiksacakr", "e807e34ca4e1b1073d730f75944871c351e1e99e0b859b9b0f36dbde252fe2c5"]],
    [1409459, ["cksThai", "a53632a37e3f192a0ef6cbfa901d5739ebe4778d63c8e1a1f256bef7b990bf6b"]],
    [454505, ["batch6", "87be43b2ade2fc2c4a6fc89adfb61786f0dd7274a4ac6c140bcff8aa3620cd14"]],
    [1826789, ["ncdd12398", "ec40fdf3e410b90446abfdb43d85bfc451c7ccd1e41a7cce6994ba508582e35a"]],
    [3396400, ["ncdd1504", "b262780569c81d93bd0bf09ab1d50a42b4ee0ca7688c329a1323a6534bab7585"]],
    [1751929, ["ncdd15858", "1bce0f31cfe71995907ef2350f4a42663ade545b04ef414787fe39649b8d19d0"]],
    [958618, ["ncdd4467", "4c56bbe1665ab142e2727cebe44657a822d65ea3af00b33b77aad27fa0dedca3"]],
    [800674, ["ncdd7745", "3d66d3555914dee0a45e9e9e5e17f1ac36e10e22f7d91c6b927912df6e78ec08"]],
    [759620, ["ncdd843", "6ebe2821ef821e8670260677ec08c9ccf8000ac368d2f18cb487702d95575e2a"]],
    [120727, ["ncdd12308", "a47ac1920205c88daa7889872a93246bd56110598a11e5abf07b05e78694a55c"]],
    [145869, ["ncdd4494", "fa361442a8f62ded08dc4f50f89e94df7eb59eabab88c96aa83ec4ce672f0b7b"]],
    [120736, ["ncdd7943", "d632fbe00263e2fcae4c9e9e74691b0a2b01eba7b3031150a7d7d1a1238368bb"]],
    [8107942, ["wa1974", "f1c3b83a7176e02745117ecaaa5caa3c86491507dfe1ceea882980090aeb005a"]],
    [21794204, ["d21", "46db9bd51afa56b1b233fafff29051355f2fbc2231b75c952e8c0bdcf702cfd0"]],
    [20299577, ["d23", "1d198a77f0b0c71e79e157f3dccdbdd0a1da6a359407adcd4be54a262b778849"]],
    [15049465, ["d24", "25c3e3d6d415a97e4d47669953e6b7b83e32238a43ed9892094f1a48daa9e2bf"]]
  ]);
  async function editionOf(data) {
    const entry = editions.get(data.byteLength);
    if (!entry) return "";
    try {
      const api = root.crypto?.subtle || (node && require("node:crypto").webcrypto.subtle);
      if (!api) return "";
      const digest = new Uint8Array(await api.digest("SHA-256", data));
      return Array.from(digest, b => b.toString(16).padStart(2, "0")).join("") === entry[1] ? entry[0] : "";
    } catch { return ""; }
  }

  // The same glyph IDs in the WinAnsi subsets identify five off-by-one
  // ToUnicode entries. Limit repairs to the observed face and keys per file.
  const rangeErrors = new Map([
    ["batch6", ["Limon S1", "è"]],
    ["ncdd12398", ["Limon S1", "àè¨ò"]],
    ["ncdd1504", ["Limon S2", "à¨ò"]],
    ["ncdd15858", ["Limon S5", "àè"]],
    ["ncdd4467", ["Limon S1", "àè¨"]],
    ["ncdd7745", ["Limon S1", "à¨ò"]],
    ["ncdd843", ["Limon S1", "àÈè¨"]],
    ["ncdd12308", ["Limon S1", "è¨"]],
    ["ncdd4494", ["Limon S1", "è¨"]],
    ["ncdd7943", ["Limon S1", "è¨"]]
  ]);
  // Thai in Khom script. A single word can alternate between two faces
  // several times. Bars mark actual font changes (base | supplement | base).
  // These are readings from the facing Thai examples, not Khmer key mappings.
  const khom = [
    ["41/26", "hV|² !|c", "หัวใจ"],
    ["42/1", "Cayhñú´m ", "ชายหนุ่ม"],
    ["42/9", "s|I“|eep´nDin ", "สี่แผ่นดิน"],
    ["42/11", "hμ |© |´ mraCvgÙ Kwk¬T§# RáemaC¢ ", "หม่อมราชวงศ์ คึกฤทธิ์ ปราโมช"],
    ["42/25", "k|©|gesW|©Â´‰a ", "กองเสือป่า"],
    ["46/7", "RkmesW|©Â´‰am=ahøÜ|g", "กรมเสือป่าม้าหลวง"],
    ["46/12", "bTelçanBUt|er©W“|g r¿t¿l¿ n®nÞI", "บทละครพูด เรื่อง ร.ต.ล. นนทรี"],
    ["46/13", "|ee|l¼mhatμ ¼", "และมหาตมะ"],
    ["46/13", "hV|² !|cn&krb", "หัวใจนักรบ"],
    ["46/31", "eem´Bø|©|y", "แม่พลอย"],
    ["48/10", "p|=|aCi|“‰|n", "ผ้าซิ่น"],
    ["48/11", "p|=|anu´g", "ผ้านุ่ง"],
    ["48/24", "nagsav «ér BrrN|o|sPN", "นางสาว อุไร พรรณโสภณ"],
    ["49/9", "|o|rgerIün|–|wkh&teÏ|=|aCU|=", "โรงเรียนฝึกหัดเจ้าชู้"],
    ["51/13", "hV|² |n|© |k", "หัวนอก"]
  ];
  // In the notes, a Thai font supplies the raised mai tho between Khmer runs.
  const khomNotes = [
    ["102/33", "RB¼áTsemÐ¾cRB¼mg;údeîø|(|aeÏ|(|aGüÚ´h&V", "พระบาทสมเด็จพระมงกุฎเกล้าเจ้าอยู่หัว"],
    ["103/1", "RB¼mg;údeîø|(|a", "พระมงกุฎเกล้า"],
    ["103/1", "eîø|(|a", "เกล้า"],
    ["103/2", "eÏ|(|a", "เจ้า"],
    ["103/2", "GüÚ´hV&", "อยู่หัว"],
    ["104/17", "RB¼Gg:eÏ|(|a", "พระองค์เจ้า"],
    ["105/9", "CumnumniTannay}®nÞ RB¼raCniBn§|º|nRB¼áTsemÐ¾cRB¼mg;údeîø|( |aeÏ|( |aGü´Úh&V",
      "ชุมนุมนิทานนายอินทร์ พระราชนิพนธ์ในพระบาทสมเด็จพระมงกุฎเกล้าเจ้าอยู่หัว", "MoulKonthanittes"]
  ];

  // Only the observed keys in the two accompanying Siksacakr Thai faces.
  const thaiKeys = {
    "6": "๖", "!": "็", "$": "ษ", "%": "ใ", "&": "ั", "(": "้", "A": "ะ", "B": "ภ",
    "D": "ธ", "E": "แ", "F": "ฝ", "G": "อ", "I": "ี", "J": "ซ", "L": "ฬ", "N": "ณ",
    "P": "ผ", "R": "ฎ", "S": "ศ", "U": "ู", "W": "ื", "Y": "ญ", "a": "า", "b": "พ",
    "c": "จ", "d": "ท", "e": "เ", "g": "ง", "h": "ห", "i": "ิ", "j": "ช", "k": "ก",
    "l": "ล", "m": "ม", "n": "น", "o": "โ", "p": "ป", "q": "ค", "r": "ร", "s": "ส",
    "t": "ต", "u": "ุ", "v": "ว", "w": "ึ", "x": "บ", "y": "ย", "z": "ด", "{": "(",
    "}": ")", "¡": "่", "£": "๊", "§": "่", "®": "ฤ", "¶": "่", "Æ": "่", "à": "์",
    "ä": "์", "ç": "็", "é": "่", "ù": "ไ", "’": "่", "‹": "ึ", "™": "ฐ",
    "#": "ฑ", "C": "ฉ", "K": "ข", "M": "ํ", "O": "ฒ", "T": "ถ", "Ö": "๋", "è": "้",
    "ô": "์", "ï": "ี", "1": "๑", "3": "๓", "5": "๕", "7": "๗", "9": "๙", "-": "–",
    ":": ":", ".": ".", " ": " "
  };
  function readThai(edition, pieces) {
    if (!["cksThai", "cksNation", "cksSiksacakr"].includes(edition)) return false;
    let found = false;
    function apply(entries, base, supplement) {
      for (const [para, raw, reading, firstSupplement = supplement] of entries) {
        const parts = raw.split("|").map((text, k) => ({ text, font: k === 1 ? firstSupplement : k % 2 ? supplement : base })).filter(p => p.text);
        const at = pieces.findIndex((p, i) => p.para === para && parts.every(({ text, font }, k) => {
          const r = pieces[i + k];
          if (!r || r.para !== para || r.font !== font || r.fixed) return false;
          if (parts.length === 1) return r.text.includes(text);
          if (font === base) {
            if (!k) return r.text.endsWith(text);
            if (k === parts.length - 1) return r.text.startsWith(text);
          }
          return r.text === text;
        }));
        if (at < 0) continue;
        const runs = pieces.slice(at, at + parts.length);
        const start = parts.length === 1 ? runs[0].text.indexOf(raw) : runs[0].text.length - parts[0].text.length;
        const before = runs[0].text.slice(0, start);
        const after = runs.at(-1).text.slice(parts.length === 1 ? start + raw.length : parts.at(-1).text.length);
        const bracketed = !before && !after && pieces[at - 1]?.text.endsWith("[") && pieces[at + parts.length]?.text.startsWith("]");
        const display = bracketed ? reading : "[" + reading + "]";
        const replacement = runs.map((r, k) => ({
          ...r, fixed: true, mode: "khomThai", rawText: parts[k].text,
          text: k ? "" : display + (raw.endsWith(" ") ? " " : "")
        }));
        if (before) replacement.unshift({ ...runs[0], text: before });
        if (after) replacement.push({ ...runs.at(-1), text: after });
        pieces.splice(at, parts.length, ...replacement);
        found = true;
      }
    }
    if (edition === "cksThai") {
      apply(khom, "Mo.Kha.Sa.Chrieng", "Khomsiamois");
      apply(khomNotes, "EkasarYong", "ThaichhorSiksacakr");
    }
    for (const p of pieces) {
      if (p.fixed || !/^Thai(?:italic|chhor)Siksacakr$/.test(p.font) || !/[a-zA-Z{}]/.test(p.text)) continue;
      if (![...p.text].every(c => Object.hasOwn(thaiKeys, c))) continue;
      p.rawText = p.text;
      // A justified title on page 43 has artificial word-internal gaps.
      const raw = edition === "cksNation" && p.para === "43/25" &&
        p.text.trim() === "xrrNanu krm eGejI y Gaqenyà Sw k$a %n prAedS ùdy" ? p.text.trimEnd().replaceAll(" ", "") + " " : p.text;
      // Two leading vowels can form AE. The ring and AA form AM.
      // In visual order a tone can precede the vowel below the baseline.
      p.text = [...raw].map(c => thaiKeys[c]).join("")
        .replaceAll("เเ", "แ").replaceAll("ํา", "ำ").replace(/([่้])([ุู])/g, "$2$1");
      p.fixed = true;
      p.mode = "thai";
    }
    return found;
  }

  function reviewedLine(edition, { font, mode, para, text }) {
    if (!edition) return text;
    const scope = rangeErrors.get(edition);
    if (scope && !mode && font === scope[0])
      return text.replace(/[àÈè¨ò]/g, c => scope[1].includes(c) ? String.fromCharCode(c.charCodeAt(0) + 1) : c);
    if (edition === "d21" && font === "SymbolMT" && (para === "313/12" || para === "313/30"))
      return text.replace(/^\ufffd(?= *$)/, "☐");
    if (mode !== "aksar" || font !== "AksarJhar") return text;
    if (edition === "wa1974")
      return para === "1/8" && text === "ការថែទាំបុគល\ufffd" ? "ការថែទាំបុគ្គល" : text;

    if (edition === "d21") {
      if (para === "112/37") text = text.replace(/^\ufffd(?=ស្ថានភាពគ្រួសារ)/, "");
      if (para === "263/6") text = text.replace(/^\ufffd(?=មូលដ្ឋានគ្រឹះនៃការថែទាំ)/, "");
      if (para === "43/1") text = text.replace("ទទួលស្តាល]ការ", "ទទួលស្គាល់ការ");
      if (para === "139/33") text = text.replace("ជាមួយ]អ្នកជំងឺ", "ជាមួយអ្នកជំងឺ");
      if (para === "142/31") text = text.replace("ជួយ]អ្នកជំងឺ", "ជួយអ្នកជំងឺ");
    }
    if (edition === "d23" && para === "91/19")
      text = text.replace("មួកពណ\ufffdទឹកក្រូច", "មួកពណ៌ទឹកក្រូច");
    if (edition === "d24" && (para === "20/50" || para === "20/52"))
      text = text.replace("បុគ\ufffdលដែល", "បុគ្គលដែល");
    // The printed subscript TA occurs in place of several different marks.
    return text.replaceAll("បុគ្តល", "បុគ្គល").replaceAll("ឧបសគ្ត", "ឧបសគ្គ")
      .replaceAll("ស្តាល់", "ស្គាល់").replaceAll("ពណ្តទឹកក្រូច", "ពណ៌ទឹកក្រូច");
  }

  // Some browser PDFs spell a Khmer cluster once in ActualText and use
  // several drawing glyphs with incomplete character maps beneath it.
  // Keep geometry-generated spaces and line ends. Use only short Khmer
  // replacements and leave specialized legacy decoders in charge of their runs.
  function* textItems(content) {
    let depth = 0, span = null;
    for (const item of content.items) {
      if (item.type === "beginMarkedContentProps" || item.type === "beginMarkedContent") {
        depth++;
        if (!span && /^[\u1780-\u17ff][\u1780-\u17ff\u200c\u200d]{0,31}$/.test(item.actualText))
          span = { depth, text: item.actualText, used: false };
      } else if (item.type === "endMarkedContent") {
        if (span?.depth === depth) span = null;
        if (depth) depth--;
      } else if (typeof item.str === "string") {
        if (!span || !item.str.trim()) { yield item; continue; }
        const style = content.styles[item.fontName];
        if (style?.legacyMode || /^AksarJhar$/i.test(style?.sourceFont)) {
          span = null;
          yield item;
          continue;
        }
        const str = item.str.replace(/\S[\s\S]*\S|\S/u, span.used ? "" : span.text);
        span.used = true;
        if (str || item.hasEOL) yield { ...item, str, places: null };
      }
    }
  }

  // Some files print a letter twice, a hair apart, to make it bold, or a whole word or line again over itself. It is read
  // once. Two letters are one when they are the same letter of the same font, and begin and end on the same spot: a
  // subscript that a font names as its plain letter begins where the next letter does, and has no width. In real files the
  // two prints are within 0.02 of the letter size, and the closest letters that are meant twice, the dots of a narrow font,
  // from 0.045 on. A word is left out only when each of its letters is there already, for new text can be laid over old.
  function printedOnce(item, drawn) {
    const { places, str } = item;
    if (!places || !str.trim()) return item;
    const cell = (Math.hypot(item.transform[2], item.transform[3]) || 1) * 0.03, letters = [];
    const same = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < cell);
    let at = 0;
    for (let i = 0; i < places.length; i += 6) {
      const c = str.slice(at, at + places[i]), spot = places.slice(i + 1, i + 5);
      at += places[i];
      letters.push({ c, i, spot, gone: false, wide: Math.hypot(spot[2] - spot[0], spot[3] - spot[1]) > cell / 3, set: !!c.trim() && spot.every(Number.isFinite) });
    }
    if (at !== str.length) return item;
    // Letter by letter: each stands twice in a row, also from one item to the next. One with no width can be a sign typed
    // twice, unless others are doubled.
    for (const doubled of [false, true]) {
      if (doubled && !letters.some(l => l.gone)) break;
      let last = drawn.last;
      for (const l of letters) {
        if (l.gone) continue;
        if (l.set && last?.set && l.c === last.c && last.font === item.fontName && (l.wide || doubled) && same(l.spot, last.spot)) l.gone = true;
        else { last = l; l.font = item.fontName; }
      }
      if (doubled || !letters.some(l => l.gone)) drawn.last = last;
    }
    const key = (l, a, b) => item.fontName + " " + l.c + " " + (Math.round(l.spot[0] / cell) + a) + " " + (Math.round(l.spot[1] / cell) + b);
    const there = l => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (drawn.get(key(l, a, b))?.some(p => same(p, l.spot))) return true; return false; };
    for (let s = 0; s < letters.length;) {
      let e = s;
      while (e < letters.length && letters[e].c.trim()) e++;
      const word = letters.slice(s, e).filter(l => !l.gone);
      if (word.some(l => l.wide) && word.every(l => l.set && there(l))) for (const l of word) l.gone = true;
      else for (const l of word) if (l.set) { const k = key(l, 0, 0); if (drawn.has(k)) drawn.get(k).push(l.spot); else drawn.set(k, [l.spot]); }
      s = e + 1;
    }
    const kept = letters.filter(l => !l.gone);
    if (kept.length === letters.length) return item;
    return kept.some(l => l.c.trim()) ? { ...item, str: kept.map(l => l.c).join(""), places: kept.flatMap(l => places.slice(l.i, l.i + 6)) } : { ...item, str: "", places: null };
  }

  // Whether two pieces of text run in different directions, or one is the mirror of the other.
  const turned = (p, q) => [0, 2].some(i => p[i] * q[i] + p[i + 1] * q[i + 1] < 0.98 * Math.hypot(p[i], p[i + 1]) * Math.hypot(q[i], q[i + 1]));

  function extract(K, content, num, state) {
    let line = 0, run = null, previous = null;
    // A copy corrected here (pdf-write.js) spells each corrected page in a layer of its own. The drawing under it is
    // left out, and has nothing to say: what it still says is counted, for the check made before a copy is saved.
    const face0 = item => content.styles[item.fontName]?.sourceFont || "";
    const layered = Object.values(content.styles).some(s => s.sourceFont === "KhmerLayer");
    if (layered) {
      for (const i of content.items) if (i.str?.trim() && face0(i) !== "KhmerLayer" && !content.styles[i.fontName]?.legacyMode) state.leaks += i.str.trim().length;
      content = { ...content, items: content.items.filter(i => i.str === undefined || face0(i) === "KhmerLayer") };
    }
    const flush = nextLatin => {
      if (!run) return;
      // The text as drawn, one character for each glyph: the marks count along it.
      run.source = run.mode === "meps" ? run.tokens.map(t => t.space ? " " : "x").join("") : run.text;
      if (run.mode === "meps") {
        const meps = node ? require("./meps.js") : root.KhmercodeMeps;
        run.text = meps.decode(K, run.tokens).text;
        state.meps = true;
        delete run.tokens;
      } else if (run.mode === "aksar") {
        run.text = aksar(K, run.text, nextLatin);
        state.aksar = true;
      } else if (run.mode === "notoKhmer") {
        // Some positioning gaps split a base from a dependent mark. Keep
        // spaces before preposed vowels and RO, which start the next cluster.
        const visual = run.text.replace(/[\ue200-\ue350]/g, ch => notoSigns[ch.charCodeAt(0) - 0xe200] || "\ufffd")
          .replace(/([\u1780-\u17d1]) +(?=[\u17b6-\u17c0\u17c4-\u17d1]|្(?!រ))/gu, "$1");
        run.text = K.reorder(visual);
        state.notoKhmer = true;
      }
      if (run.text) {
        if (state.edition) {
          const revised = reviewedLine(state.edition, run);
          if (revised !== run.text) {
            run.rawText = run.text;
            if (rangeErrors.has(state.edition)) state.rangeRepair = true;
            else state.revised = true;
            if (run.text.includes("\ufffd") && !revised.includes("\ufffd")) {
              const action = run.font === "SymbolMT" ? "Inferred empty checkbox" :
                state.edition === "d21" ? "Omitted uncertain initial" : "Inferred missing sign";
              state.notes.add(action + " on page " + run.page + ".");
            }
            run.text = revised;
          }
        }
        state.missing += (run.text.match(/\ufffd/g) || []).length;
        if (layered || /[\u1780-\u17ff]/.test(run.text) && !/[A-Za-z\u00c0-\u00ff]/.test(run.text)) run.fixed = true;
        state.pieces.push(run);
      }
      run = null;
    };
    const drawn = new Map();
    for (const whole of textItems(content)) {
      const item = layered ? whole : printedOnce(whole, drawn), style = content.styles[item.fontName] || {};
      const face = (style.sourceFont || "").replace(/^[A-Z]{6}\+/, "");
      const mode = style.legacyMode || (/^AksarJhar$/i.test(face) ? "aksar" : "");
      if (style.legacyMode === "aksar" && !originalOrder.has(style.legacyProgram) &&
          !remapped.has(style.legacyProgram)) state.unverifiedOrder = true;
      const companion = face === "Moolkhom-a" && style.legacyProgram === moolCompanion;
      const font = mode === "meps" ? "Watch Tower" : companion ? "Moolkhom" : face;
      const half = mode === "meps" && Number(face.match(/^Wt(?:LC)?Ca\w+?0([12])/i)?.[1]);
      // A raised MEPS mark can be 0.8 em above its consonant. PDF.js flags
      // this as a line end. Only a real carriage return or vertical jump
      // should separate the pending mark from the following base.
      if (run?.mode === "meps" && mode === "meps" && item.str.trim() && previous) {
        const em = Math.max(previous.height, item.height, 1);
        if (previous.transform[4] + previous.width - item.transform[4] > 2 * em ||
            Math.abs(previous.transform[5] - item.transform[5]) > 1.25 * em) {
          flush(); line++;
        }
      }
      if (item.str) {
        state.length += item.str.length;
        if (state.length > 10000000 || state.pieces.length >= 200000 || ++state.items > 2000000) throw new state.Error("limit", "Too much PDF text");
        if (run && (run.font !== font || run.mode !== mode || turned(run.at, item.transform))) flush(mode ? "" : item.str);
        run ||= { font, mode, fixed: !!mode, page: num, x: item.transform[4], y: item.transform[5],
          para: num + "/" + line, soft: false, text: "", tokens: mode ? [] : undefined,
          at: item.transform, width: 0, marks: [], xs: [], ends: [] };
        // Where the characters stand along the baseline, for the corrected copy (pdf-write.js).
        // A run can go on from one printed line to the next: a mark holds its height over the first baseline, and its size.
        const [a, b, , , x, y] = run.at, wide = Math.hypot(a, b) || 1, dx = item.transform[4] - x, dy = item.transform[5] - y;
        const from = (dx * a + dy * b) / wide, up = (dy * a - dx * b) / wide;
        run.marks.push([mode === "meps" ? run.tokens.length : run.text.length, from, from + item.width, up, Math.hypot(item.transform[2], item.transform[3])]);
        run.width = Math.max(run.width, from + item.width);
        // Where each character begins and ends, along the first baseline. NaN where the library does not say.
        const xs = [], ends = [], put = (list, u, v) => list.push(((u - x) * a + (v - y) * b) / wide);
        for (let i = 0, p = item.places || []; i < p.length; i += 6) {
          // A line can begin with a space of another size, which the library then gives for all of it.
          const mark = run.marks.at(-1);
          if (mode !== "meps" && xs.length < item.str.length && p[i + 5] && Math.abs(p[i + 5] - mark[4]) > mark[4] * 0.1)
          {
            const start = ((p[i + 1] - x) * a + (p[i + 2] - y) * b) / wide;
            run.marks.push([run.text.length + xs.length, start, mark[2], ((p[i + 2] - y) * a - (p[i + 1] - x) * b) / wide, p[i + 5]]);
            mark[2] = start;
          }
          put(xs, p[i + 1], p[i + 2]); put(ends, p[i + 3], p[i + 4]);
          for (let k = 1; k < p[i]; k++) { xs.push(NaN); ends.push(NaN); }
        }
        if (xs.length !== item.str.length) for (const list of [xs, ends]) { list.length = item.str.length; list.fill(NaN); }
        if (mode !== "meps") for (let i = 0; i < xs.length; i++) { run.xs.push(xs[i]); run.ends.push(ends[i]); }
        if (mode === "meps") {
          let at = -1;
          for (const c of item.str) {
            at++;
            const byte = c.charCodeAt(0) - 0xe000;
            if (byte >= 0 && byte <= 255) run.tokens.push({ half, byte, name: style.glyphNames?.[byte] || "" });
            else if (/\s/.test(c)) {
              // Intra-cluster kerning often creates synthetic space characters.
              if (item.str.length === 1 && item.width > (previous?.height || 10) * 0.2) run.tokens.push({ space: true });
            }
            else run.tokens.push({ half, byte: -1, name: ".notdef" });
            if (run.xs.length < run.tokens.length) { run.xs.push(xs[at]); run.ends.push(ends[at]); }
          }
        } else if (companion) {
          run.text += item.str.replaceAll("R", "€").replaceAll("b", "∂");
        } else if (mode === "aksar" && remapped.has(style.legacyProgram)) {
          const ids = remapped.get(style.legacyProgram);
          run.text += item.str.replace(/[\ue100-\ue1ff]/g, c =>
            String.fromCharCode(0xe100 + (ids[c.charCodeAt(0) - 0xe100] || 0)));
        } else {
          run.text += item.str;
        }
      }
      if (item.height && item.str.trim()) previous = item;
      if (item.hasEOL && (mode !== "meps" || !item.str)) { flush(); line++; }
    }
    flush();
  }

  async function read(bytes, name, DocError, K) {
    let lib;
    try { lib = await library(); }
    catch { throw new DocError("library", "Could not load the local PDF reader"); }
    const state = { pieces: [], length: 0, items: 0, missing: 0, leaks: 0, Error: DocError };
    const warnings = [], emptyPages = [];
    let task;
    try {
      const data = Uint8Array.from(bytes);
      state.edition = await editionOf(data);
      state.notes = new Set();
      task = lib.getDocument({ data, disableFontFace: true, useSystemFonts: false,
        useWasm: false, useWorkerFetch: false, isEvalSupported: false, enableXfa: false, verbosity: 0 });
      const pdf = await task.promise;
      if (pdf.numPages > 2500) throw new DocError("limit", "Too many PDF pages");
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n), start = state.pieces.length;
        try {
          extract(K, await page.getTextContent({ disableNormalization: true, includeMarkedContent: true }), n, state);
          if (!state.pieces.slice(start).some(p => p.text.trim())) emptyPages.push(n);
        } finally { page.cleanup(); }
        if (n % 4 === 0) await new Promise(r => setTimeout(r));
      }
      if (emptyPages.length === pdf.numPages) throw new DocError("scan", "No extractable PDF text");
      if (emptyPages.length) {
        const pages = emptyPages.slice(0, 12).map(String);
        if (emptyPages.length > 12) pages.push((emptyPages.length - 12) + " more");
        const list = new Intl.ListFormat("en-US", { type: "conjunction" }).format(pages);
        warnings.push("No text on " + (emptyPages.length === 1 ? "page " : "pages ") + list + ". Scans need OCR.");
      }
      if (readThai(state.edition, state.pieces)) warnings.push("Khom Thai passages are shown in Thai script in square brackets. Check the original for the letterforms.");
      if (state.missing) warnings.push(state.missing + (state.missing === 1 ? " unreadable character." : " unreadable characters.") + " Check the text against the PDF.");
      if (state.rangeRepair) warnings.push("Corrected shifted Limon character codes in this PDF. Check the original page.");
      if (state.revised) warnings.push(["Some spellings were inferred from context.", ...state.notes].join(" "));
      if (state.aksar) warnings.push("Provisional AksarJhar readings. Check ញ, ពា, ឬ, punctuation, and inferred spellings against the page.");
      if (state.unverifiedOrder) warnings.push("Unverified AksarJhar glyph numbering. Compare the text with the original PDF.");
      if (state.meps) warnings.push("Watch Tower glyphs decoded. Check spacing and reading order.");
      if (state.notoKhmer) warnings.push("Damaged Noto Sans Khmer text recovered from glyphs. Check vowels, subscripts, and spacing against the page.");
      return { pieces: state.pieces, pages: pdf.numPages, emptyPages, warnings, leaks: state.leaks };
    } catch (e) {
      if (e instanceof DocError) throw e;
      if (e.name === "PasswordException") throw new DocError("password", "Protected PDF");
      throw new DocError("corrupt", "Could not read PDF text");
    } finally { if (task) await task.destroy(); }
  }
  const api = { read };
  root.KhmercodePDF = api;
  if (node) module.exports = api;
})(globalThis);
