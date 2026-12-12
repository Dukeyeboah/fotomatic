// Run: node --experimental-vm-modules scripts/test-studio-profile-save.mjs
// Exercises the real save + public projection against an in-memory Firestore boundary.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
const root = process.cwd();
let current, listing, commits, written, failCommit, failRead;
const context = vm.createContext({
  console: { error() {} },
  Set,
  Number,
  Math,
  JSON,
});
const cache = new Map();
const firestore = {
  doc: (_db, collection, id) => `${collection}/${id}`,
  getDoc: async () => {
    if (failRead) throw Error("offline");
    return { exists: () => !!listing, data: () => listing };
  },
  serverTimestamp: () => "server-time",
  setDoc: async (ref, payload) => written.push({ ref, payload }),
  writeBatch: () => {
    const staged = [];
    return {
      set: (ref, payload) => staged.push({ ref, payload }),
      commit: async () => {
        if (failCommit) throw Error("permission-denied");
        commits++;
        written.push(...staged);
      },
    };
  },
};
async function synthetic(name, exports) {
  if (cache.has(name)) return cache.get(name);
  const m = new vm.SyntheticModule(
    Object.keys(exports),
    function () {
      for (const [k, v] of Object.entries(exports)) this.setExport(k, v);
    },
    { context, identifier: name },
  );
  cache.set(name, m);
  return m;
}
async function load(file) {
  if (cache.has(file)) return cache.get(file);
  const code = ts.transpileModule(await fs.readFile(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const m = new vm.SourceTextModule(code, { context, identifier: file });
  cache.set(file, m);
  await m.link(async (spec, from) => {
    if (spec === "firebase/firestore") return synthetic(spec, firestore);
    let resolved = spec.startsWith("@/")
      ? path.join(root, spec.slice(2))
      : path.resolve(path.dirname(from.identifier), spec);
    if (!path.extname(resolved)) resolved += ".ts";
    if (resolved.endsWith("/firebase/config.ts"))
      return synthetic(resolved, { db: {} });
    if (resolved.endsWith("/firebase/user-profile.ts"))
      return synthetic(resolved, { getUserData: async () => current });
    return load(resolved);
  });
  return m;
}
const module = await load(
  path.join(root, "lib/firebase/save-studio-profile.ts"),
);
await module.evaluate();
const { saveStudioProfile } = module.namespace;
function reset() {
  current = {
    uid: "alice",
    role: "photographer",
    displayName: "Old",
    username: "alice-photo",
    email: "a@example.test",
    photographer: {
      directoryId: "p-alice",
      bio: "Old bio",
      instagram: "old",
      profileImageUrl: "old.jpg",
      startingPrice: 100,
      publicEmailOnProfile: false,
      stripeConnectAccountId: "acct_keep",
      phone: "private",
      galleryImageUrls: ["old.jpg"],
    },
  };
  listing = { applicantUserId: "alice", listed: true, status: "approved" };
  commits = 0;
  written = [];
  failCommit = false;
  failRead = false;
}
function changes() {
  return {
    displayName: "New name",
    photographer: {
      bio: "",
      city: "Accra",
      state: "",
      country: "Ghana",
      photographyFocuses: ["Portraits"],
      startingPrice: 450,
      eventPricing: [
        { focus: "Portraits", startingPrice: 500, notes: "Two looks" },
      ],
      pricingNotes: "",
      instagram: "",
      website: "",
      profileImageUrl: "new.jpg",
      bannerImageUrl: "",
      galleryImageUrls: Array.from({ length: 20 }, (_, i) => `photo-${i}.jpg`),
    },
  };
}
reset();
await saveStudioProfile("alice", changes());
assert.equal(commits, 1);
assert.equal(written.length, 2);
let pub = written.find((w) => w.ref === "photographers/p-alice").payload;
assert.equal(pub.bio, "");
assert.equal(pub.instagram, "");
assert.equal(pub.photoUrl, "new.jpg");
assert.equal(pub.startingPrice, 450);
assert.equal(pub.eventPricing[0].startingPrice, 500);
assert.equal(pub.galleryImageUrls.length, 20);
assert.equal(pub.publicEmailOnProfile, false);
assert.equal(written[0].payload.role, undefined);
assert.equal(written[0].payload.photographer.stripeConnectAccountId, undefined);
reset();
current.photographer.directoryId = "legacy-owned";
await saveStudioProfile("alice", changes());
assert.ok(written.some((w) => w.ref === "photographers/legacy-owned"));
reset();
listing.applicantUserId = "someone-else";
await assert.rejects(saveStudioProfile("alice", changes()));
assert.equal(commits, 0);
reset();
failCommit = true;
await assert.rejects(saveStudioProfile("alice", changes()));
assert.equal(written.length, 0);
reset();
failRead = true;
await assert.rejects(saveStudioProfile("alice", changes()));
assert.equal(commits, 0);
reset();
listing.listed = false;
await saveStudioProfile("alice", changes());
assert.equal(written.length, 1);
assert.equal(written[0].ref, "users/alice");
reset();
const invalid = changes();
invalid.photographer.startingPrice = 0;
await assert.rejects(saveStudioProfile("alice", invalid));
assert.equal(commits, 0);
reset();
current.role = "user";
await assert.rejects(saveStudioProfile("alice", changes()));
assert.equal(commits, 0);
console.log(
  "8 profile save checks passed: atomic writes, clearing, pricing, media, ownership, legacy listing, delisting, and failure handling.",
);
