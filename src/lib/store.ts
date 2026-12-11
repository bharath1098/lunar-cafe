import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { CAFE } from "./cafe";
import { billableOrders, generateGroupCode } from "./bill";
import { readStore, writeStore } from "./db";
import { imageForMenuItem } from "./media";
import { MENU_SEED_VERSION, SEED_MENU } from "./menu-data";
import {
  assertAcceptingOrders,
  canonicalHm,
  currentOpeningMs,
  effectiveClose,
  getOrderingStatus,
  validateHoursExtension,
} from "./ordering-hours";
import type {
  AppSettings,
  CafeStore,
  CafeTable,
  CartLine,
  Feedback,
  GuestVisit,
  LoyaltyMember,
  OrderLine,
  Reservation,
  StaffAlert,
  StaffRole,
  StaffUser,
  TableSection,
  TableSession,
  VisitItem,
  OrderChannel,
} from "./types";
import { isCafeAdmin } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const LEGACY_STORE_PATH = path.join(DATA_DIR, "store.json");
const LEGACY_IMPORTED_PATH = path.join(DATA_DIR, "store.json.imported");

const DEFAULT_SETTINGS: AppSettings = {
  cgstPercent: 2.5,
  sgstPercent: 2.5,
  serviceChargePercent: 5,
  loyaltyEarnPerRupees: 100,
  loyaltyPointsPerEarn: 1,
  loyaltyRedeemPoints: 100,
  loyaltyRedeemValue: 50,
  welcomeBonusPoints: 100,
  nextBillNumber: 1,
  nextTokenNumber: 1,
  businessDayStartHour: 11,
  ordersOpen: true,
  allowAfterHours: false,
  hoursStart: CAFE.hoursStart,
  hoursEnd: CAFE.hoursEnd,
  menuSeedVersion: 0,
};

function buildTables(): CafeTable[] {
  const indoor = [
    "D1 · 4",
    "D2 · 4",
    "D3 · 4",
    "B3 · 4",
    "B4 · 4",
    "C1 · 4",
    "B2 · 4",
    "B5 · 4",
    "C2 · 4",
    "B1 · 4",
    "B6 · 4",
    "C3 · 4",
    "C4 · 10",
    "A2 · 3",
    "A3 · 3",
    "A4 · 4",
    "A1 · 2",
    "A5 · 4",
  ];
  const outdoor = ["D5 · 4", "D6 · 3", "D4 · 6"];
  const row = (label: string, section: "indoor" | "outdoor", number: number): CafeTable => {
    const code = label.split(" · ")[0].replace(/\s+/g, "");
    return {
      id: `lunar-${code}`,
      label,
      section,
      number,
      assignedWaiterId: null,
    };
  };
  const tables = [
    ...indoor.map((label, i) => row(label, "indoor", i + 1)),
    ...outdoor.map((label, i) => row(label, "outdoor", i + 1)),
  ];
  tables.sort(compareTables);
  const seen = { indoor: 0, outdoor: 0 };
  for (const table of tables) {
    seen[table.section] += 1;
    table.number = seen[table.section];
  }
  return tables;
}

function tableSortCode(table: { id: string; label: string }): string {
  const fromLabel = table.label.split("·")[0].trim().replace(/\s+/g, "");
  return fromLabel || table.id.replace(/^lunar-/, "");
}

function compareTables(a: { id: string; label: string }, b: { id: string; label: string }): number {
  const split = (code: string) => {
    const match = code.match(/^([A-Za-z]+?)(\d+)$/);
    if (!match) return { prefix: code.toLowerCase(), n: Number.MAX_SAFE_INTEGER };
    return { prefix: match[1].toLowerCase(), n: Number(match[2]) };
  };
  const left = split(tableSortCode(a));
  const right = split(tableSortCode(b));
  if (left.prefix !== right.prefix) return left.prefix < right.prefix ? -1 : 1;
  return left.n - right.n;
}

const SUPER_ADMIN_EMAIL = "bharath@lunar.cafe";
const SUPER_ADMIN_PASSWORD = "bharath@lunar.";

function ensureSuperAdmin(store: CafeStore) {
  const email = SUPER_ADMIN_EMAIL.toLowerCase();
  const existing = store.staff.find((s) => s.email.toLowerCase() === email);
  if (existing) {
    let changed = false;
    if (existing.role !== "super_admin") {
      existing.role = "super_admin";
      existing.password = SUPER_ADMIN_PASSWORD;
      changed = true;
    }
    if (!existing.active) {
      existing.active = true;
      changed = true;
    }
    if (existing.name !== "Bharath") {
      existing.name = "Bharath";
      changed = true;
    }
    return changed;
  }
  store.staff.unshift({
    id: "staff-super-admin",
    name: "Bharath",
    email: SUPER_ADMIN_EMAIL,
    password: SUPER_ADMIN_PASSWORD,
    role: "super_admin",
    active: true,
  });
  return true;
}

function buildStaff(): StaffUser[] {
  return [
    {
      id: "staff-super-admin",
      name: "Bharath",
      email: SUPER_ADMIN_EMAIL,
      password: SUPER_ADMIN_PASSWORD,
      role: "super_admin",
      active: true,
    },
    {
      id: "staff-owner",
      name: "Owner",
      email: "owner@lunar.cafe",
      password: "owner123",
      role: "owner",
      active: true,
    },
    {
      id: "staff-reception",
      name: "Reception",
      email: "reception@lunar.cafe",
      password: "reception123",
      role: "reception",
      active: true,
    },
    {
      id: "staff-waiter-1",
      name: "Waiter Asha",
      email: "waiter1@lunar.cafe",
      password: "waiter123",
      role: "waiter",
      active: true,
    },
    {
      id: "staff-waiter-2",
      name: "Waiter Rohan",
      email: "waiter2@lunar.cafe",
      password: "waiter123",
      role: "waiter",
      active: true,
    },
    {
      id: "staff-kitchen",
      name: "Kitchen",
      email: "kitchen@lunar.cafe",
      password: "kitchen123",
      role: "kitchen",
      active: true,
    },
  ];
}

/** True when the owner set a photo (uploads) instead of a stock menu placeholder. */
function isCustomMenuImage(image?: string) {
  if (!image) return false;
  if (image.startsWith("/media/uploads/")) return true;
  return !image.startsWith("/media/menu/") && !image.startsWith("/media/cafe/");
}

/** Recompute dummy images on every load so new photos apply without resetting the store. */
function withImages(menu: CafeStore["menu"]) {
  return menu.map((m) => ({
    ...m,
    image: isCustomMenuImage(m.image) ? m.image : imageForMenuItem(m.name, m.category),
  }));
}

function createSeedStore(): CafeStore {
  return {
    cafeId: CAFE.id,
    settings: { ...DEFAULT_SETTINGS, menuSeedVersion: MENU_SEED_VERSION },
    tables: buildTables(),
    staff: buildStaff(),
    menu: withImages(SEED_MENU),
    sessions: [],
    reservations: [],
    loyalty: [],
    feedback: [],
    staffAlerts: [],
    auditLog: [],
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __lunarStore: CafeStore | undefined;
}

function importLegacyJson(): CafeStore | null {
  if (!fs.existsSync(LEGACY_STORE_PATH)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(LEGACY_STORE_PATH, "utf8")) as CafeStore;
    if (!parsed?.settings || !Array.isArray(parsed.menu)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function archiveLegacyJson() {
  try {
    if (!fs.existsSync(LEGACY_STORE_PATH)) return;
    if (fs.existsSync(LEGACY_IMPORTED_PATH)) fs.unlinkSync(LEGACY_IMPORTED_PATH);
    fs.renameSync(LEGACY_STORE_PATH, LEGACY_IMPORTED_PATH);
  } catch {
    // SQLite is already the source of truth if the rename fails.
  }
}

function normalizeSettings(settings: AppSettings): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...settings,
    ordersOpen: settings.ordersOpen !== false,
    allowAfterHours: Boolean(settings.allowAfterHours),
    hoursStart: settings.hoursStart || CAFE.hoursStart,
    hoursEnd: settings.hoursEnd || CAFE.hoursEnd,
    hoursEndOverride: canonicalHm(settings.hoursEndOverride || "") || undefined,
    hoursEndOverrideDate: /^\d{4}-\d{2}-\d{2}$/.test(settings.hoursEndOverrideDate || "")
      ? settings.hoursEndOverrideDate
      : undefined,
    menuSeedVersion: Number(settings.menuSeedVersion) || 0,
  };
}

async function loadStore(): Promise<CafeStore> {
  if (global.__lunarStore) {
    global.__lunarStore.settings = normalizeSettings(global.__lunarStore.settings);
    global.__lunarStore.staffAlerts = global.__lunarStore.staffAlerts || [];
    global.__lunarStore.menu = withImages(global.__lunarStore.menu);
    if (ensureSuperAdmin(global.__lunarStore)) {
      await writeStore(global.__lunarStore);
    }
    return global.__lunarStore;
  }

  const existing = await readStore();
  if (existing) {
    existing.settings = normalizeSettings(existing.settings);
    existing.staffAlerts = existing.staffAlerts || [];
    existing.menu = withImages(existing.menu);
    const seeded = ensureSuperAdmin(existing);
    global.__lunarStore = existing;
    if (seeded) await writeStore(existing);
    return existing;
  }

  const imported = importLegacyJson();
  const seed = imported ?? createSeedStore();
  seed.settings = normalizeSettings(seed.settings);
  seed.staffAlerts = seed.staffAlerts || [];
  seed.menu = withImages(seed.menu);
  ensureSuperAdmin(seed);
  global.__lunarStore = seed;
  await writeStore(seed);
  if (imported) archiveLegacyJson();
  return seed;
}

async function persist() {
  if (!global.__lunarStore) return;
  await writeStore(global.__lunarStore);
}

async function audit(actor: string, action: string, detail?: string) {
  const store = await loadStore();
  store.auditLog.unshift({
    id: randomUUID(),
    at: new Date().toISOString(),
    actor,
    action,
    detail,
  });
  store.auditLog = store.auditLog.slice(0, 500);
}

function staffByEmail(store: CafeStore, email: string) {
  return store.staff.find((s) => s.email === email);
}

function waiterLabel(store: CafeStore, waiterId: string | null | undefined) {
  if (!waiterId) return "Unassigned";
  return store.staff.find((s) => s.id === waiterId)?.name || "Waiter";
}

function tableShortLabel(table: CafeTable) {
  return table.label || table.id.replace(/^lunar-/, "");
}

function higherRoleIds(store: CafeStore, exceptStaffId?: string) {
  return store.staff
    .filter(
      (s) =>
        s.active &&
        (isCafeAdmin(s.role) || s.role === "reception") &&
        s.id !== exceptStaffId,
    )
    .map((s) => s.id);
}

export function isDineInSession(session: { channel?: string }) {
  return !session.channel || session.channel === "dine_in";
}

function deskStaffIds(store: CafeStore) {
  return store.staff
    .filter((s) => s.active && (isCafeAdmin(s.role) || s.role === "reception"))
    .map((s) => s.id);
}

function pushStaffAlert(
  store: CafeStore,
  alert: Omit<StaffAlert, "id" | "createdAt" | "readByStaffIds">,
) {
  const recipients = [...new Set(alert.recipientStaffIds)].filter(Boolean);
  if (!recipients.length) return;
  store.staffAlerts = store.staffAlerts || [];
  store.staffAlerts.unshift({
    ...alert,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    recipientStaffIds: recipients,
    readByStaffIds: [],
  });
  store.staffAlerts = store.staffAlerts.slice(0, 200);
}

/** Guest orders still waiting for a waiter are not on the bill, and cannot be approved once the table is no longer open. */
function cancelUnacceptedOrders(session: TableSession, now: string, reason: string) {
  let cancelled = 0;
  session.orders = session.orders.map((o) => {
    if (o.status !== "pending_approval") return o;
    cancelled += 1;
    return {
      ...o,
      status: "cancelled" as const,
      rejectReason: reason,
      updatedAt: now,
    };
  });
  return cancelled;
}

function stillAwaitingApproval(session: TableSession) {
  return session.status === "active" && isDineInSession(session) && !session.billRequestedAt;
}

/** Drop a same-night extension once that service date has ended, and close leftover tables after the grace period. */
async function sweepClosingState(store: CafeStore) {
  const now = new Date();
  let dirty = false;
  const eff = effectiveClose(store.settings, now);
  if (
    store.settings.hoursEndOverrideDate &&
    store.settings.hoursEndOverrideDate !== eff.serviceDate
  ) {
    store.settings.hoursEndOverride = undefined;
    store.settings.hoursEndOverrideDate = undefined;
    dirty = true;
  }

  const status = getOrderingStatus(store.settings, now);
  const open = store.sessions.filter(
    (s) =>
      (s.status === "active" || s.status === "billing") && isDineInSession(s),
  );
  const openingMs = currentOpeningMs(status.hoursStart, now);
  const due = store.settings.allowAfterHours
    ? []
    : status.pastGrace
      ? open
      : status.withinHours
        ? open.filter((s) => Date.parse(s.createdAt) < openingMs)
        : [];
  if (due.length) {
    const iso = now.toISOString();
    for (const session of due) {
      const hasBill = billableOrders(session.orders).length > 0;
      session.status = "closed";
      session.autoClosedAt = iso;
      session.cart = [];
      session.updatedAt = iso;
      if (hasBill && !session.paidAt) {
        if (!session.billGeneratedAt) session.billGeneratedAt = iso;
        if (!session.billNumber) session.billNumber = store.settings.nextBillNumber++;
        session.settlementPending = true;
      }
    }
    store.auditLog.unshift({
      id: randomUUID(),
      at: iso,
      actor: "system",
      action: "tables_auto_closed",
      detail: `${due.length} table${due.length === 1 ? "" : "s"} closed after the 30-minute grace period`,
    });
    store.auditLog = store.auditLog.slice(0, 500);
    dirty = true;
  }

  const iso = now.toISOString();
  let stale = 0;
  for (const session of store.sessions) {
    if (stillAwaitingApproval(session)) continue;
    stale += cancelUnacceptedOrders(
      session,
      iso,
      "Left off the bill — not accepted before the table closed",
    );
  }
  if (stale) {
    store.auditLog.unshift({
      id: randomUUID(),
      at: iso,
      actor: "system",
      action: "stale_approvals_cleared",
      detail: `${stale} unaccepted order${stale === 1 ? "" : "s"} cleared from closed tables`,
    });
    store.auditLog = store.auditLog.slice(0, 500);
    dirty = true;
  }

  if (dirty) await persist();
}

export async function getStore(): Promise<CafeStore> {
  const store = await loadStore();
  await sweepClosingState(store);
  return store;
}

function menuKey(category: string, name: string) {
  return `${category.trim().toLowerCase()}::${name.trim().toLowerCase()}`;
}

/** Replace the saved menu with menu-data.ts. Startup never does this. */
export async function applyBuiltInMenu() {
  const store = await loadStore();
  const byKey = new Map(store.menu.map((item) => [menuKey(item.category, item.name), item]));
  const byName = new Map<string, CafeStore["menu"][number]>();
  for (const item of store.menu) {
    const name = item.name.trim().toLowerCase();
    if (!byName.has(name)) byName.set(name, item);
  }
  const usedIds = new Set<string>();
  const nextMenu: CafeStore["menu"] = [];
  let updated = 0;
  let added = 0;
  let unchanged = 0;

  for (const seed of withImages(SEED_MENU)) {
    const key = menuKey(seed.category, seed.name);
    const prev = byKey.get(key) || byName.get(seed.name.trim().toLowerCase());
    if (!prev) {
      let id = seed.id;
      while (usedIds.has(id)) id = `mi-${randomUUID().slice(0, 8)}`;
      usedIds.add(id);
      nextMenu.push({
        ...seed,
        id,
        history: [
          {
            at: new Date().toISOString(),
            by: "built-in-menu",
            byName: "Built-in menu",
            summary: "Added from the built-in menu",
          },
        ],
      });
      added += 1;
      continue;
    }

    usedIds.add(prev.id);
    byName.delete(prev.name.trim().toLowerCase());
    byKey.delete(menuKey(prev.category, prev.name));
    const merged = {
      ...seed,
      id: prev.id,
      available: prev.available,
      image: isCustomMenuImage(prev.image) ? prev.image : seed.image,
      history: prev.history,
    };
    const summary = menuChangeSummary(prev, merged);
    const choicesChanged =
      JSON.stringify(prev.variants ?? null) !== JSON.stringify(seed.variants ?? null) ||
      JSON.stringify(prev.choices ?? null) !== JSON.stringify(seed.choices ?? null);
    const note = [summary, choicesChanged ? "Updated the options" : null].filter(Boolean).join(" · ");
    if (note) {
      merged.history = [
        {
          at: new Date().toISOString(),
          by: "built-in-menu",
          byName: "Built-in menu",
          summary: note,
        },
        ...(prev.history || []),
      ].slice(0, 20);
      updated += 1;
    } else {
      unchanged += 1;
    }
    nextMenu.push(merged);
  }

  const removed = store.menu.length - (updated + unchanged);
  store.menu = nextMenu;
  store.settings.menuSeedVersion = MENU_SEED_VERSION;
  await persist();
  return { updated, added, unchanged, removed: Math.max(0, removed) };
}

export async function resetStore() {
  global.__lunarStore = createSeedStore();
  await persist();
  return global.__lunarStore;
}

export async function getPublicMenu() {
  const store = await loadStore();
  return store.menu
    .filter((m) => m.available)
    .map(({ price: _p, variants, discountPercent, discountPrice, history: _h, ...rest }) => ({
      ...rest,
      image: rest.image || imageForMenuItem(rest.name, rest.category),
      variants: variants?.map(({ price: _vp, ...v }) => v),
      hasDiscount: Boolean(discountPercent || discountPrice),
    }));
}

export async function getFullMenu() {
  return (await loadStore()).menu.map(({ history: _h, ...item }) => item);
}

export async function getTables() {
  return (await loadStore()).tables;
}

export async function getActiveSessionForTable(tableId: string) {
  return (await loadStore()).sessions.find(
    (s) => s.tableId === tableId && s.status === "active" && isDineInSession(s),
  );
}

export async function getSession(sessionId: string) {
  return (await loadStore()).sessions.find((s) => s.id === sessionId);
}

/** India-only: digits only, drop +91 / 91 / leading 0, keep 10-digit mobile. */
export function normalizePhone(phone: string): string {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length > 10) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }
  if (digits.length > 10) {
    digits = digits.slice(-10);
  }
  return digits;
}

export function requirePhone(phone: string): string {
  const normalized = normalizePhone(phone);
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    throw new Error("Enter a valid 10-digit mobile number");
  }
  return normalized;
}

export async function joinOrCreateSession(input: {
  tableId: string;
  displayName: string;
  phone: string;
  groupCode?: string;
}) {
  const store = await loadStore();
  const table = store.tables.find((t) => t.id === input.tableId);
  if (!table) throw new Error("Table not found");

  const phone = requirePhone(input.phone);
  const displayName = input.displayName.trim() || "Guest";
  await ensureLoyalty(phone, displayName);

  let session = store.sessions.find(
    (s) => s.tableId === input.tableId && s.status === "active" && isDineInSession(s),
  );

  if (!session) {
    assertAcceptingOrders(store.settings);
    const memberId = randomUUID();
    const now = new Date().toISOString();
    session = {
      id: randomUUID(),
      tableId: input.tableId,
      channel: "dine_in",
      groupCode: generateGroupCode(),
      status: "active",
      hostMemberId: memberId,
      members: [
        {
          id: memberId,
          displayName,
          phone,
          joinedAt: now,
          isHost: true,
        },
      ],
      cart: [],
      orders: [],
      batches: [],
      serviceChargeEnabled: true,
      discountPercent: 0,
      discountAmount: 0,
      loyaltyPhone: phone,
      loyaltyPointsRedeemed: 0,
      createdAt: now,
      updatedAt: now,
    };
    store.sessions.unshift(session);
    await audit("system", "session_created", `${table.id} code ${session.groupCode}`);
    await persist();
    return { session, memberId, created: true as const };
  }

  // Same phone already at this open table — resume without group code.
  const returning = session.members.find(
    (m) => m.phone && normalizePhone(m.phone) === phone,
  );
  if (returning) {
    returning.displayName = displayName;
    returning.phone = phone;
    session.updatedAt = new Date().toISOString();
    await persist();
    return { session, memberId: returning.id, created: false as const };
  }

  if (!input.groupCode || input.groupCode !== session.groupCode) {
    throw new Error("GROUP_CODE_REQUIRED");
  }

  const memberId = randomUUID();
  session.members.push({
    id: memberId,
    displayName,
    phone,
    joinedAt: new Date().toISOString(),
    isHost: false,
  });
  session.updatedAt = new Date().toISOString();
  await persist();
  return { session, memberId, created: false as const };
}

export async function regenerateGroupCode(sessionId: string, actor: string) {
  const session = await mustSession(sessionId);
  session.groupCode = generateGroupCode();
  session.updatedAt = new Date().toISOString();
  await audit(actor, "code_regenerated", session.tableId);
  await persist();
  return session;
}

export async function transferHost(sessionId: string, newHostId: string, actor: string) {
  const session = await mustSession(sessionId);
  const member = session.members.find((m) => m.id === newHostId);
  if (!member) throw new Error("Member not found");
  session.members = session.members.map((m) => ({
    ...m,
    isHost: m.id === newHostId,
  }));
  session.hostMemberId = newHostId;
  session.updatedAt = new Date().toISOString();
  await audit(actor, "host_transfer", newHostId);
  await persist();
  return session;
}

function promoteHostIfNeeded(session: TableSession, leavingId: string) {
  if (session.hostMemberId !== leavingId) return;
  const remaining = session.members
    .filter((m) => m.id !== leavingId)
    .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt));
  if (remaining[0]) {
    session.hostMemberId = remaining[0].id;
    session.members = session.members.map((m) => ({
      ...m,
      isHost: m.id === remaining[0].id,
    }));
  }
}

export async function leaveSession(sessionId: string, memberId: string) {
  const session = await mustSession(sessionId);
  promoteHostIfNeeded(session, memberId);
  session.members = session.members.filter((m) => m.id !== memberId);
  session.updatedAt = new Date().toISOString();
  if (session.members.length === 0 && session.orders.length === 0) {
    session.status = "closed";
  }
  await persist();
  return session;
}

export async function updateCart(
  sessionId: string,
  memberId: string,
  cart: CartLine[],
) {
  const session = await mustSession(sessionId);
  if (session.status === "billing" || session.billGeneratedAt) {
    throw new Error("Bill already generated — cart is closed");
  }
  if (!session.members.some((m) => m.id === memberId)) {
    throw new Error("Not a session member");
  }
  session.cart = cart;
  session.updatedAt = new Date().toISOString();
  await persist();
  return session;
}

export type StaffOrderDraft = {
  menuItemId: string;
  variantId?: string;
  choices?: Record<string, string>;
  notes?: string;
  qty: number;
};

/** Waiter (or floor staff) writes the order at the table. It skips guest approval and goes straight to the kitchen. */
export async function staffTakeOrder(
  tableId: string,
  drafts: StaffOrderDraft[],
  actor: string,
  guest: { name: string; phone: string },
) {
  if (!drafts.length) throw new Error("Add at least one item");
  const store = await loadStore();
  assertAcceptingOrders(store.settings);
  const table = store.tables.find((t) => t.id === tableId);
  if (!table) throw new Error("Table not found");

  const phone = requirePhone(guest.phone);
  const guestName = guest.name.trim() || "Guest";
  await ensureLoyalty(phone, guestName);

  const staffUser = staffByEmail(store, actor);
  const assignedWaiterId = table.assignedWaiterId;
  const assignedWaiterName = assignedWaiterId ? waiterLabel(store, assignedWaiterId) : undefined;
  const isCoverOrder = Boolean(staffUser && assignedWaiterId && staffUser.id !== assignedWaiterId);
  const now = new Date().toISOString();

  const prepared = drafts.map((draft) => {
    const menu = store.menu.find((m) => m.id === draft.menuItemId);
    if (!menu || !menu.available) throw new Error("That item is not available");
    const qty = Math.min(99, Math.max(1, Math.floor(Number(draft.qty) || 1)));
    const variant = draft.variantId
      ? menu.variants?.find((v) => v.id === draft.variantId)
      : undefined;
    if (menu.variants?.length && !variant) {
      throw new Error(`Choose a type for ${menu.name}`);
    }
    const choices: Record<string, string> = {};
    for (const choice of menu.choices || []) {
      const picked = draft.choices?.[choice.id];
      choices[choice.id] =
        picked && choice.options.includes(picked) ? picked : choice.options[0];
    }
    return {
      menuItemId: menu.id,
      name: menu.name,
      variantLabel: variant?.label,
      choices: Object.keys(choices).length ? choices : undefined,
      notes: draft.notes?.trim() || undefined,
      unitPrice: variant?.price ?? menu.price,
      qty,
    };
  });

  let session = store.sessions.find(
    (s) => s.tableId === tableId && s.status === "active" && isDineInSession(s),
  );
  let memberId: string;

  if (!session) {
    memberId = randomUUID();
    session = {
      id: randomUUID(),
      tableId,
      channel: "dine_in",
      groupCode: generateGroupCode(),
      status: "active",
      hostMemberId: memberId,
      members: [
        {
          id: memberId,
          displayName: guestName,
          phone,
          joinedAt: now,
          isHost: true,
        },
      ],
      cart: [],
      orders: [],
      batches: [],
      serviceChargeEnabled: true,
      discountPercent: 0,
      discountAmount: 0,
      loyaltyPhone: phone,
      loyaltyPointsRedeemed: 0,
      createdAt: now,
      updatedAt: now,
    };
    store.sessions.unshift(session);
    await audit(
      actor,
      "session_created",
      `${table.id} opened for ${guestName} by ${staffUser?.name || actor}`,
    );
  } else {
    const existing =
      session.members.find((m) => m.phone && normalizePhone(m.phone) === phone) ||
      session.members.find((m) => m.displayName === guestName);
    if (existing) {
      memberId = existing.id;
      existing.phone = phone;
      existing.displayName = guestName;
    } else {
      memberId = randomUUID();
      session.members.push({
        id: memberId,
        displayName: guestName,
        phone,
        joinedAt: now,
        isHost: false,
      });
    }
    if (!session.loyaltyPhone) session.loyaltyPhone = phone;
  }

  if (staffUser?.role === "waiter" && !table.assignedWaiterId) {
    table.assignedWaiterId = staffUser.id;
  }

  const tokenNumber = store.settings.nextTokenNumber++;
  const newItems: OrderLine[] = prepared.map((line) => ({
    id: randomUUID(),
    ...line,
    status: "queued" as const,
    tokenNumber,
    orderedByMemberId: memberId,
    tableId: session.tableId,
    takenByStaffId: staffUser?.id,
    takenByStaffName: staffUser?.name || actor,
    assignedWaiterId: assignedWaiterId || undefined,
    assignedWaiterName,
    isCoverOrder: isCoverOrder || undefined,
    createdAt: now,
    updatedAt: now,
  }));

  session.orders.push(...newItems);
  session.batches.push({
    id: randomUUID(),
    sessionId: session.id,
    tokenNumber,
    createdAt: now,
    itemIds: newItems.map((i) => i.id),
  });
  session.updatedAt = now;
  await audit(
    actor,
    isCoverOrder ? "cover_order" : "waiter_order",
    `${tableId} token ${tokenNumber}${isCoverOrder ? ` covering ${assignedWaiterName}` : ""}`,
  );

  if (isCoverOrder && assignedWaiterId && staffUser) {
    const label = tableShortLabel(table);
    const recipients = new Set(higherRoleIds(store, staffUser.id));
    recipients.add(assignedWaiterId);
    recipients.delete(staffUser.id);
    pushStaffAlert(store, {
      type: "cover_order",
      tableId: table.id,
      tableLabel: label,
      actorStaffId: staffUser.id,
      actorName: staffUser.name,
      recipientStaffIds: [...recipients],
      message: `${staffUser.name} sent token #${tokenNumber} on Table ${label} (assigned to ${assignedWaiterName}). Customisations on that ticket are under ${staffUser.name}.`,
    });
  }

  await persist();
  return { session, tokenNumber, items: newItems };
}

const DESK_CHANNEL_LABEL: Record<Exclude<OrderChannel, "dine_in">, string> = {
  takeaway: "Takeaway",
  swiggy: "Swiggy",
  zomato: "Zomato",
};

/** Reception logs a Swiggy, Zomato, or counter takeaway order. It is not a floor table. */
export async function createOnlineOrder(
  channel: Exclude<OrderChannel, "dine_in">,
  drafts: StaffOrderDraft[],
  actor: string,
  guest: { name: string; phone?: string; externalOrderId?: string; note?: string },
) {
  if (!drafts.length) throw new Error("Add at least one item");
  if (channel !== "takeaway" && channel !== "swiggy" && channel !== "zomato") {
    throw new Error("Choose Swiggy, Zomato, or Takeaway");
  }
  const store = await loadStore();
  assertAcceptingOrders(store.settings);
  const guestName = guest.name.trim();
  if (!guestName) throw new Error("Guest name is required");

  const label = DESK_CHANNEL_LABEL[channel];
  const externalOrderId = guest.externalOrderId?.trim() || "";
  if (channel !== "takeaway" && !externalOrderId) {
    throw new Error(`Enter the ${label} order number`);
  }
  if (
    externalOrderId &&
    store.sessions.some(
      (s) =>
        s.channel === channel &&
        s.externalOrderId?.toLowerCase() === externalOrderId.toLowerCase() &&
        (s.status === "active" || s.status === "billing"),
    )
  ) {
    throw new Error(`That ${label} order is already open`);
  }

  let phone: string | undefined;
  if (channel === "takeaway" || guest.phone?.trim()) {
    phone = requirePhone(guest.phone || "");
    await ensureLoyalty(phone, guestName);
  }

  const staffUser = staffByEmail(store, actor);
  const now = new Date().toISOString();
  const prepared = drafts.map((draft) => {
    const menu = store.menu.find((m) => m.id === draft.menuItemId);
    if (!menu || !menu.available) throw new Error("That item is not available");
    const qty = Math.min(99, Math.max(1, Math.floor(Number(draft.qty) || 1)));
    const variant = draft.variantId
      ? menu.variants?.find((v) => v.id === draft.variantId)
      : undefined;
    if (menu.variants?.length && !variant) {
      throw new Error(`Choose a type for ${menu.name}`);
    }
    const choices: Record<string, string> = {};
    for (const choice of menu.choices || []) {
      const picked = draft.choices?.[choice.id];
      choices[choice.id] =
        picked && choice.options.includes(picked) ? picked : choice.options[0];
    }
    return {
      menuItemId: menu.id,
      name: menu.name,
      variantLabel: variant?.label,
      choices: Object.keys(choices).length ? choices : undefined,
      notes: draft.notes?.trim() || undefined,
      unitPrice: variant?.price ?? menu.price,
      qty,
    };
  });

  const memberId = randomUUID();
  const note = guest.note?.trim().slice(0, 200) || undefined;
  const session: TableSession = {
    id: randomUUID(),
    tableId: "online",
    channel,
    externalOrderId: externalOrderId || undefined,
    orderNote: note,
    groupCode: generateGroupCode(),
    status: "active",
    hostMemberId: memberId,
    members: [
      {
        id: memberId,
        displayName: guestName,
        phone,
        joinedAt: now,
        isHost: true,
      },
    ],
    cart: [],
    orders: [],
    batches: [],
    serviceChargeEnabled: false,
    discountPercent: 0,
    discountAmount: 0,
    loyaltyPhone: phone,
    loyaltyPointsRedeemed: 0,
    createdAt: now,
    updatedAt: now,
  };

  const tokenNumber = store.settings.nextTokenNumber++;
  const newItems: OrderLine[] = prepared.map((line) => ({
    id: randomUUID(),
    ...line,
    status: "queued" as const,
    tokenNumber,
    orderedByMemberId: memberId,
    tableId: "online",
    takenByStaffId: staffUser?.id,
    takenByStaffName: staffUser?.name || actor,
    createdAt: now,
    updatedAt: now,
  }));
  session.orders.push(...newItems);
  session.batches.push({
    id: randomUUID(),
    sessionId: session.id,
    tokenNumber,
    createdAt: now,
    itemIds: newItems.map((item) => item.id),
  });
  store.sessions.unshift(session);

  const actorName = staffUser?.name || actor;
  pushStaffAlert(store, {
    type: "online_order",
    tableId: "online",
    tableLabel: label,
    actorStaffId: staffUser?.id || "desk",
    actorName,
    recipientStaffIds: deskStaffIds(store),
    message: externalOrderId
      ? `${actorName} logged a ${label} order for ${guestName} (${externalOrderId}). Token #${tokenNumber}.`
      : `${actorName} logged a takeaway for ${guestName}. Token #${tokenNumber}.`,
  });
  await audit(
    actor,
    "online_order",
    `${label} token ${tokenNumber}${externalOrderId ? ` ${externalOrderId}` : ""}`,
  );
  await persist();
  return { session, tokenNumber, items: newItems };
}

function mustDeskSession(session: TableSession) {
  if (isDineInSession(session)) throw new Error("That order is on a table");
  if (session.paidAt) throw new Error("That order is already closed");
  return session;
}

export async function cancelOnlineOrder(sessionId: string, actor: string, reason: string) {
  const trimmed = reason.trim();
  if (trimmed.length < 3) {
    throw new Error("Enter a reason (at least 3 characters) before cancelling");
  }
  const session = mustDeskSession(await mustSession(sessionId));
  if (session.billGeneratedAt && session.channel === "takeaway") {
    throw new Error("Bill already generated — settle or force-close instead");
  }
  const now = new Date().toISOString();
  // Cancel anytime until handed over or paid, including while the kitchen is preparing.
  for (const line of session.orders) {
    if (line.status !== "cancelled" && line.status !== "rejected") {
      line.status = "cancelled";
      line.rejectReason = trimmed;
      line.updatedAt = now;
    }
  }
  session.status = "closed";
  session.cart = [];
  session.cancelReason = trimmed;
  session.cancelledAt = now;
  session.cancelledBy = actor;
  session.updatedAt = now;
  const label = DESK_CHANNEL_LABEL[session.channel as Exclude<OrderChannel, "dine_in">] || "Online";
  await audit(
    actor,
    "online_order_cancelled",
    `${label} ${session.externalOrderId || session.id}: ${trimmed}`,
  );
  await persist();
  return session;
}

export async function handOverOnlineOrder(sessionId: string, actor: string) {
  const session = mustDeskSession(await mustSession(sessionId));
  if (session.channel !== "swiggy" && session.channel !== "zomato") {
    throw new Error("Takeaway is paid at the counter");
  }
  const stillCooking = session.orders.some((line) =>
    ["pending_approval", "queued", "preparing"].includes(line.status),
  );
  if (stillCooking) throw new Error("Kitchen is still preparing this order");
  const ready = session.orders.filter((line) => line.status === "ready" || line.status === "served");
  if (!ready.length) throw new Error("Nothing is ready to hand over");
  const now = new Date().toISOString();
  for (const line of session.orders) {
    if (line.status === "ready") {
      line.status = "served";
      line.updatedAt = now;
    }
  }
  const store = await loadStore();
  session.status = "closed";
  session.paidAt = now;
  session.updatedAt = now;
  if (!session.billGeneratedAt) session.billGeneratedAt = now;
  if (!session.billNumber) session.billNumber = store.settings.nextBillNumber++;
  const label = DESK_CHANNEL_LABEL[session.channel];
  await audit(actor, "online_order_handed_over", `${label} ${session.externalOrderId || session.id}`);
  await persist();
  return session;
}

export async function placeOrder(sessionId: string, memberId: string) {
  const session = await mustSession(sessionId);
  if (session.status === "billing" || session.billGeneratedAt) {
    throw new Error("Bill already generated — new orders are closed");
  }
  if (!session.members.some((m) => m.id === memberId)) {
    throw new Error("Not a session member");
  }
  if (session.cart.length === 0) throw new Error("Cart is empty");

  const store = await loadStore();
  assertAcceptingOrders(store.settings);
  const tokenNumber = store.settings.nextTokenNumber++;
  const now = new Date().toISOString();
  const newItems: OrderLine[] = session.cart.map((c) => ({
    id: randomUUID(),
    menuItemId: c.menuItemId,
    name: c.name,
    variantLabel: c.variantLabel,
    choices: c.choices,
    notes: c.notes,
    unitPrice: c.unitPrice,
    qty: c.qty,
    status: "pending_approval",
    tokenNumber,
    orderedByMemberId: memberId,
    tableId: session.tableId,
    createdAt: now,
    updatedAt: now,
  }));

  session.orders.push(...newItems);
  session.batches.push({
    id: randomUUID(),
    sessionId,
    tokenNumber,
    createdAt: now,
    itemIds: newItems.map((i) => i.id),
  });
  session.cart = [];
  session.updatedAt = now;
  await audit(memberId, "order_placed", `token ${tokenNumber}`);
  await persist();
  return { session, tokenNumber, items: newItems };
}

export async function requestBill(sessionId: string, memberId: string) {
  const session = await mustSession(sessionId);
  const member = session.members.find((m) => m.id === memberId);
  if (!member) throw new Error("Not a session member");
  if (session.billRequestedAt) {
    return {
      session,
      cancelledPending: 0,
      billedCount: session.orders.filter(
        (o) => !["pending_approval", "rejected", "cancelled"].includes(o.status),
      ).length,
    };
  }

  const now = new Date().toISOString();
  // Unaccepted items stay off the bill. Accepted kitchen orders stay on it,
  // even if they are not served yet.
  const cancelledPending = cancelUnacceptedOrders(
    session,
    now,
    "Left off the bill — not accepted before bill request",
  );

  const billedCount = session.orders.filter(
    (o) => !["pending_approval", "rejected", "cancelled"].includes(o.status),
  ).length;

  session.billRequestedAt = now;
  session.billRequestedByMemberId = member.id;
  session.billRequestedByName = member.displayName;
  session.updatedAt = now;
  await audit(
    member.displayName,
    "bill_requested",
    `${session.tableId}; billed ${billedCount}; left ${cancelledPending} unaccepted`,
  );
  await persist();
  return { session, cancelledPending, billedCount };
}

export async function approveOrderItems(
  sessionId: string,
  itemIds: string[],
  actor: string,
) {
  const session = await mustSession(sessionId);
  if (session.billRequestedAt) {
    throw new Error("Bill already requested — unaccepted items cannot be added");
  }
  const now = new Date().toISOString();
  session.orders = session.orders.map((o) =>
    itemIds.includes(o.id) && o.status === "pending_approval"
      ? { ...o, status: "queued" as const, updatedAt: now }
      : o,
  );
  session.updatedAt = now;
  await audit(actor, "order_approved", itemIds.join(","));
  await persist();
  return session;
}

export async function rejectOrderItem(
  sessionId: string,
  itemId: string,
  reason: string,
  actor: string,
) {
  const session = await mustSession(sessionId);
  const now = new Date().toISOString();
  session.orders = session.orders.map((o) =>
    o.id === itemId
      ? {
          ...o,
          status: "rejected" as const,
          rejectReason: reason,
          updatedAt: now,
        }
      : o,
  );
  session.updatedAt = now;
  await audit(actor, "order_rejected", reason);
  await persist();
  return session;
}

export async function setKitchenStatus(
  sessionId: string,
  itemIds: string[],
  status: "preparing" | "ready" | "served",
  actor: string,
) {
  const session = await mustSession(sessionId);
  const now = new Date().toISOString();
  session.orders = session.orders.map((o) =>
    itemIds.includes(o.id) ? { ...o, status, updatedAt: now } : o,
  );
  session.updatedAt = now;
  await audit(actor, `kitchen_${status}`, itemIds.join(","));
  await persist();
  return session;
}

export async function getCafeOrderingStatus() {
  const store = await loadStore();
  return getOrderingStatus(store.settings);
}

/** Owner / reception: open or close ordering, and optionally stay open after hours. */
export async function setCafeOrderingControls(
  patch: {
    ordersOpen?: boolean;
    allowAfterHours?: boolean;
    hoursStart?: string;
    hoursEnd?: string;
  },
  actor: string,
) {
  const store = await loadStore();
  const staff = store.staff.find(
    (s) => s.email.toLowerCase() === String(actor || "").toLowerCase() && s.active,
  );
  if (!staff || (!isCafeAdmin(staff.role) && staff.role !== "reception")) {
    throw new Error("Only owner or reception can open or close ordering");
  }
  if (patch.ordersOpen !== undefined) store.settings.ordersOpen = Boolean(patch.ordersOpen);
  if (patch.allowAfterHours !== undefined) {
    store.settings.allowAfterHours = Boolean(patch.allowAfterHours);
  }
  if (patch.hoursStart) {
    if (!/^\d{1,2}:\d{2}$/.test(patch.hoursStart)) throw new Error("Invalid open time");
    store.settings.hoursStart = patch.hoursStart;
    store.settings.businessDayStartHour = Number(patch.hoursStart.split(":")[0]) || 11;
  }
  if (patch.hoursEnd) {
    if (!/^\d{1,2}:\d{2}$/.test(patch.hoursEnd)) throw new Error("Invalid close time");
    store.settings.hoursEnd = patch.hoursEnd;
  }
  await audit(
    actor,
    "ordering_controls",
    JSON.stringify({
      ordersOpen: store.settings.ordersOpen,
      allowAfterHours: store.settings.allowAfterHours,
      hoursStart: store.settings.hoursStart,
      hoursEnd: store.settings.hoursEnd,
    }),
  );
  await persist();
  return getOrderingStatus(store.settings);
}

/** Owner / reception: push tonight's close later. Standing hours are unchanged. */
export async function extendCafeHours(hoursEnd: string, actor: string) {
  const store = await loadStore();
  const staff = store.staff.find(
    (s) => s.email.toLowerCase() === String(actor || "").toLowerCase() && s.active,
  );
  if (!staff || (!isCafeAdmin(staff.role) && staff.role !== "reception")) {
    throw new Error("Only the owner or reception can extend cafe hours");
  }
  const status = getOrderingStatus(store.settings);
  if (!status.closingSoon) {
    throw new Error("Cafe hours can only be extended in the last 30 minutes before closing");
  }
  const check = validateHoursExtension(store.settings, hoursEnd);
  if (!check.ok) throw new Error(check.reason);
  store.settings.hoursEndOverrideDate = check.serviceDate;
  store.settings.hoursEndOverride = check.end;
  store.settings.allowAfterHours = false;
  await audit(
    actor,
    "hours_extended",
    JSON.stringify({
      serviceDate: check.serviceDate,
      hoursEnd: check.end,
    }),
  );
  await persist();
  return getOrderingStatus(store.settings);
}

export async function updateBilling(
  sessionId: string,
  patch: Partial<
    Pick<
      TableSession,
      | "serviceChargeEnabled"
      | "discountPercent"
      | "discountAmount"
      | "loyaltyPhone"
      | "loyaltyPointsRedeemed"
    >
  >,
  actor: string,
) {
  const session = await mustSession(sessionId);
  if (session.billGeneratedAt) {
    throw new Error("Bill already generated — adjustments are locked");
  }
  if (patch.loyaltyPointsRedeemed != null) {
    const points = Math.max(0, Math.floor(Number(patch.loyaltyPointsRedeemed) || 0));
    const phone = patch.loyaltyPhone ?? session.loyaltyPhone;
    if (points > 0 && phone) {
      const member = await ensureLoyalty(phone, "Guest");
      if (points > member.points) {
        throw new Error(`Only ${member.points} loyalty points available`);
      }
    }
    patch.loyaltyPointsRedeemed = points;
  }
  Object.assign(session, patch);
  session.updatedAt = new Date().toISOString();
  await audit(actor, "billing_updated", JSON.stringify(patch));
  await persist();
  return session;
}

export async function generateBill(sessionId: string, actor: string) {
  const store = await loadStore();
  const session = await mustSession(sessionId);
  if (session.billGeneratedAt && session.billNumber) {
    return session;
  }
  if (billableOrders(session.orders).length === 0) {
    throw new Error("No items to bill yet");
  }
  const now = new Date().toISOString();
  cancelUnacceptedOrders(
    session,
    now,
    "Left off the bill — not accepted before bill request",
  );
  const staffUser = staffByEmail(store, actor);
  if (!session.billRequestedAt) {
    session.billRequestedAt = now;
    session.billRequestedByName = staffUser?.name || actor;
  }
  session.status = "billing";
  session.billGeneratedAt = now;
  session.billNumber = store.settings.nextBillNumber++;
  session.cart = [];
  session.updatedAt = now;
  await audit(actor, "bill_generated", `bill #${session.billNumber}`);
  await persist();
  return session;
}

export async function submitGuestPayment(sessionId: string, memberId: string) {
  const session = await mustSession(sessionId);
  if (!session.members.some((m) => m.id === memberId)) {
    throw new Error("Not a session member");
  }
  if (!session.billGeneratedAt || !session.billNumber) {
    throw new Error("Bill has not been generated yet");
  }
  if (session.paidAt) throw new Error("Bill already paid");
  if (session.paymentAwaitingApproval) return session;

  const now = new Date().toISOString();
  session.paymentMethod = "upi";
  session.paymentSubmittedAt = now;
  session.paymentAwaitingApproval = true;
  session.updatedAt = now;
  const who = session.members.find((m) => m.id === memberId)?.displayName || "Guest";
  await audit(who, "payment_submitted", `bill #${session.billNumber}`);
  await persist();
  return session;
}

export async function approveGuestPayment(sessionId: string, actor: string, grandTotal: number) {
  const session = await mustSession(sessionId);
  if (!session.paymentAwaitingApproval || !session.paymentSubmittedAt) {
    throw new Error("No guest payment waiting for approval");
  }
  return await finalizePaidSession(session, session.paymentMethod || "upi", actor, grandTotal);
}

export async function closeAndPay(
  sessionId: string,
  paymentMethod: "cash" | "upi" | "card",
  actor: string,
  grandTotal: number,
) {
  const session = await mustSession(sessionId);
  if (!session.billGeneratedAt) {
    // Staff can still settle without guest flow by generating first
    const store = await loadStore();
    session.billGeneratedAt = new Date().toISOString();
    if (!session.billNumber) session.billNumber = store.settings.nextBillNumber++;
    session.status = "billing";
  }
  return await finalizePaidSession(session, paymentMethod, actor, grandTotal);
}

async function finalizePaidSession(
  session: TableSession,
  paymentMethod: "cash" | "upi" | "card",
  actor: string,
  grandTotal: number,
) {
  const store = await loadStore();
  const now = new Date().toISOString();
  session.status = "closed";
  session.paidAt = now;
  session.paymentMethod = paymentMethod;
  session.paymentAwaitingApproval = false;
  session.settlementPending = false;
  if (!session.billNumber) session.billNumber = store.settings.nextBillNumber++;
  if (!session.billGeneratedAt) session.billGeneratedAt = now;
  session.updatedAt = now;

  if (session.loyaltyPhone) {
    const member = await ensureLoyalty(session.loyaltyPhone, "Guest");
    const earnUnits = Math.floor(
      grandTotal / store.settings.loyaltyEarnPerRupees,
    );
    member.points += earnUnits * store.settings.loyaltyPointsPerEarn;
    if (session.loyaltyPointsRedeemed > 0) {
      member.points = Math.max(
        0,
        member.points - session.loyaltyPointsRedeemed,
      );
    }
    member.updatedAt = now;
  }

  await audit(actor, "bill_paid", `bill #${session.billNumber}`);
  await persist();
  return session;
}

export async function forceCloseSession(sessionId: string, actor: string, reason: string) {
  const trimmed = reason.trim();
  if (trimmed.length < 3) {
    throw new Error("Enter a reason (at least 3 characters) before force closing");
  }
  const session = await mustSession(sessionId);
  const now = new Date().toISOString();
  cancelUnacceptedOrders(
    session,
    now,
    "Left off the bill — not accepted before the table closed",
  );
  session.status = "closed";
  session.forceClosedAt = now;
  session.forceCloseReason = trimmed;
  session.forceClosedBy = actor;
  session.updatedAt = now;
  await audit(actor, "force_close", `${session.tableId}: ${trimmed}`);
  await persist();
  return session;
}

const TABLE_SWITCH_ROLES = new Set(["super_admin", "owner", "reception", "waiter"]);
const MAX_SWITCH_REASON = 280;

function requireSwitchReason(reason: string) {
  const trimmed = reason.trim().replace(/\s+/g, " ");
  if (trimmed.length < 3) {
    throw new Error("Please mention the reason for the discomfort (at least 3 characters)");
  }
  if (trimmed.length > MAX_SWITCH_REASON) {
    throw new Error(`Reason must be ${MAX_SWITCH_REASON} characters or fewer`);
  }
  return trimmed;
}

function assertCanSwitchTables(store: CafeStore, actor: string) {
  const staff = staffByEmail(store, actor);
  if (!staff || !staff.active || !TABLE_SWITCH_ROLES.has(staff.role)) {
    throw new Error("Only waiter, reception, or owner can switch tables");
  }
  return staff;
}

function isTableOccupied(store: CafeStore, tableId: string, exceptSessionId?: string) {
  return store.sessions.some(
    (s) =>
      s.tableId === tableId &&
      (s.status === "active" || s.status === "billing") &&
      s.id !== exceptSessionId,
  );
}

export async function requestTableSwitch(
  sessionId: string,
  memberId: string,
  reason: string,
) {
  const session = await mustSession(sessionId);
  const member = session.members.find((m) => m.id === memberId);
  if (!member) throw new Error("Not a session member");
  if (session.status !== "active") {
    throw new Error("Table switch is only available while the table is open");
  }
  if (session.billGeneratedAt) {
    throw new Error("Bill already generated — table switch is closed");
  }
  const trimmed = requireSwitchReason(reason);
  const store = await loadStore();
  const now = new Date().toISOString();
  session.tableSwitchRequestedAt = now;
  session.tableSwitchRequestedByMemberId = member.id;
  session.tableSwitchRequestedByName = member.displayName;
  session.tableSwitchReason = trimmed;
  session.updatedAt = now;

  const table = store.tables.find((t) => t.id === session.tableId);
  const label = table ? tableShortLabel(table) : session.tableId.replace(/^lunar-/, "");
  const recipients = new Set(higherRoleIds(store));
  for (const s of store.staff) {
    if (s.active && s.role === "waiter") recipients.add(s.id);
  }
  if (table?.assignedWaiterId) recipients.add(table.assignedWaiterId);
  pushStaffAlert(store, {
    type: "table_switch_request",
    tableId: session.tableId,
    tableLabel: label,
    actorStaffId: member.id,
    actorName: member.displayName,
    recipientStaffIds: [...recipients],
    message: `${member.displayName} requested a table switch from Table ${label}: “${trimmed}”`,
  });

  await audit(member.displayName, "table_switch_requested", `${session.tableId}: ${trimmed}`);
  await persist();
  return session;
}

export async function rejectTableSwitch(sessionId: string, actor: string) {
  const store = await loadStore();
  assertCanSwitchTables(store, actor);
  const session = await mustSession(sessionId);
  if (!session.tableSwitchRequestedAt) {
    throw new Error("No pending table switch request");
  }
  const from = session.tableId;
  session.tableSwitchRequestedAt = undefined;
  session.tableSwitchRequestedByMemberId = undefined;
  session.tableSwitchRequestedByName = undefined;
  session.tableSwitchReason = undefined;
  session.updatedAt = new Date().toISOString();
  await audit(actor, "table_switch_rejected", from);
  await persist();
  return session;
}

export async function approveTableSwitch(
  sessionId: string,
  toTableId: string,
  actor: string,
  reason?: string,
) {
  const store = await loadStore();
  const staff = assertCanSwitchTables(store, actor);
  const session = await mustSession(sessionId);
  if (session.status !== "active") {
    throw new Error("Table switch is only available while the table is open");
  }
  if (session.billGeneratedAt) {
    throw new Error("Bill already generated — table switch is closed");
  }

  const target = store.tables.find((t) => t.id === toTableId);
  if (!target) throw new Error("Destination table not found");
  if (toTableId === session.tableId) {
    throw new Error("Choose a different table");
  }
  if (isTableOccupied(store, toTableId, session.id)) {
    throw new Error("That table already has an open session");
  }

  const fromGuestRequest = Boolean(session.tableSwitchRequestedAt);
  const switchReason = fromGuestRequest
    ? requireSwitchReason(session.tableSwitchReason || reason || "")
    : requireSwitchReason(reason || "");

  const fromTableId = session.tableId;
  const now = new Date().toISOString();

  for (const order of session.orders) {
    if (!order.tableId) order.tableId = fromTableId;
  }

  session.tableSwitches = session.tableSwitches || [];
  session.tableSwitches.push({
    fromTableId,
    toTableId,
    reason: switchReason,
    requestedBy: session.tableSwitchRequestedByName,
    approvedBy: staff.name || actor,
    at: now,
  });

  session.tableId = toTableId;
  session.tableSwitchRequestedAt = undefined;
  session.tableSwitchRequestedByMemberId = undefined;
  session.tableSwitchRequestedByName = undefined;
  session.tableSwitchReason = undefined;
  session.updatedAt = now;

  await audit(
    actor,
    "table_switched",
    `${fromTableId} -> ${toTableId}: ${switchReason}`,
  );
  await persist();
  return session;
}

export async function assignWaiter(tableId: string, waiterId: string | null, actor: string) {
  const store = await loadStore();
  const table = store.tables.find((t) => t.id === tableId);
  if (!table) throw new Error("Table not found");
  const previousId = table.assignedWaiterId;
  if (previousId === waiterId) return table;

  const actorUser = staffByEmail(store, actor);
  const actorName = actorUser?.name || actor;
  const fromName = waiterLabel(store, previousId);
  const toName = waiterLabel(store, waiterId);
  const label = tableShortLabel(table);

  table.assignedWaiterId = waiterId;
  await audit(actor, "assign_waiter", `${tableId}: ${fromName} -> ${toName}`);

  const recipients = new Set(higherRoleIds(store, actorUser?.id));
  if (previousId && previousId !== actorUser?.id) recipients.add(previousId);
  if (waiterId && waiterId !== actorUser?.id) recipients.add(waiterId);
  pushStaffAlert(store, {
    type: "waiter_reassigned",
    tableId: table.id,
    tableLabel: label,
    actorStaffId: actorUser?.id || "",
    actorName,
    recipientStaffIds: [...recipients],
    message: `Table ${label} waiter changed: ${fromName} → ${toName} (by ${actorName}).`,
  });

  await persist();
  return table;
}

export async function acknowledgeStaffAlert(alertId: string, actor: string) {
  const store = await loadStore();
  const user = staffByEmail(store, actor);
  if (!user) throw new Error("Staff not found");
  const alert = (store.staffAlerts || []).find((a) => a.id === alertId);
  if (!alert) return { ok: true as const };
  if (!alert.readByStaffIds.includes(user.id)) alert.readByStaffIds.push(user.id);
  await persist();
  return { ok: true as const };
}

export async function acknowledgeAllStaffAlerts(actor: string) {
  const store = await loadStore();
  const user = staffByEmail(store, actor);
  if (!user) throw new Error("Staff not found");
  for (const alert of store.staffAlerts || []) {
    if (
      alert.recipientStaffIds.includes(user.id) &&
      !alert.readByStaffIds.includes(user.id)
    ) {
      alert.readByStaffIds.push(user.id);
    }
  }
  await persist();
  return { ok: true as const };
}

function menuChangeSummary(
  prev: CafeStore["menu"][number] | undefined,
  next: CafeStore["menu"][number],
): string | null {
  if (!prev) return "Added this dish";
  const bits: string[] = [];
  if (prev.name !== next.name) bits.push(`Name “${prev.name}” → “${next.name}”`);
  if (prev.category !== next.category) bits.push(`Category ${prev.category} → ${next.category}`);
  if (Number(prev.price) !== Number(next.price)) bits.push(`Price ₹${prev.price} → ₹${next.price}`);
  if ((prev.description || "") !== (next.description || "")) bits.push("Updated the description");
  if (Boolean(prev.isVeg) !== Boolean(next.isVeg)) bits.push(next.isVeg ? "Marked veg" : "Marked non-veg");
  if (Boolean(prev.available) !== Boolean(next.available)) bits.push(next.available ? "Turned on" : "Turned off");
  if ((prev.image || "") !== (next.image || "")) bits.push(next.image ? "Changed the photo" : "Removed the photo");
  if (
    (prev.discountPrice ?? null) !== (next.discountPrice ?? null) ||
    (prev.discountPercent ?? null) !== (next.discountPercent ?? null)
  ) {
    bits.push("Updated the offer");
  }
  return bits.length ? bits.join(" · ") : null;
}

export async function upsertMenuItem(item: CafeStore["menu"][number], actor: string) {
  const store = await loadStore();
  const idx = store.menu.findIndex((m) => m.id === item.id);
  const prev = idx >= 0 ? store.menu[idx] : undefined;
  const { history: _clientHistory, ...fields } = item;
  const summary = menuChangeSummary(prev, fields);
  const editor = staffByEmail(store, actor);
  const history = summary
    ? [
        {
          at: new Date().toISOString(),
          by: actor,
          byName: editor?.name || actor,
          summary,
        },
        ...(prev?.history || []),
      ].slice(0, 20)
    : prev?.history;
  const next = { ...fields, history };
  if (idx >= 0) store.menu[idx] = next;
  else {
    const anchors =
      next.category === "All Day Breakfast · French Toast"
        ? [
            "All Day Breakfast · French Toast",
            "All Day Breakfast · Toasts",
            "All Day Breakfast · Platters",
          ]
        : next.category === "All Day Breakfast · Toasts"
          ? ["All Day Breakfast · Toasts", "All Day Breakfast · Platters"]
          : next.category === "All Day Breakfast · Platters"
            ? ["All Day Breakfast · Platters", "All Day Breakfast · Omelettes"]
            : next.category === "Plated Desserts"
              ? ["Plated Desserts", "Desserts"]
              : [next.category];
    let at = -1;
    for (const category of anchors) {
      for (let i = store.menu.length - 1; i >= 0; i--) {
        if (store.menu[i].category === category) {
          at = i;
          break;
        }
      }
      if (at >= 0) break;
    }
    if (at >= 0) store.menu.splice(at + 1, 0, next);
    else store.menu.push(next);
  }
  await audit(actor, "menu_upsert", summary ? `${next.name}: ${summary}` : next.name);
  await persist();
  return next;
}

export async function deleteMenuItem(id: string, actor: string) {
  const store = await loadStore();
  const prev = store.menu.find((m) => m.id === id);
  store.menu = store.menu.filter((m) => m.id !== id);
  await audit(actor, "menu_delete", prev?.name || id);
  await persist();
}

export async function createReservation(
  data: Omit<Reservation, "id" | "status" | "createdAt">,
) {
  const store = await loadStore();
  const reservation: Reservation = {
    ...data,
    phone: requirePhone(data.phone),
    id: randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  store.reservations.unshift(reservation);
  await persist();
  return reservation;
}

export async function updateReservation(
  id: string,
  patch: Partial<Reservation>,
  actor: string,
) {
  const store = await loadStore();
  const r = store.reservations.find((x) => x.id === id);
  if (!r) throw new Error("Reservation not found");
  Object.assign(r, patch);
  await audit(actor, "reservation_update", id);
  await persist();
  return r;
}

export async function ensureLoyalty(phone: string, name: string): Promise<LoyaltyMember> {
  const store = await loadStore();
  const normalized = normalizePhone(phone);
  let member = store.loyalty.find((l) => normalizePhone(l.phone) === normalized);
  if (!member) {
    const now = new Date().toISOString();
    member = {
      phone: normalized,
      name: name.trim() || "Guest",
      points: store.settings.welcomeBonusPoints,
      createdAt: now,
      updatedAt: now,
    };
    store.loyalty.push(member);
    await persist();
  } else if (name.trim() && member.name !== name.trim()) {
    member.name = name.trim();
    member.updatedAt = new Date().toISOString();
    await persist();
  }
  return member;
}

export async function leaveLoyalty(phone: string) {
  const store = await loadStore();
  const normalized = requirePhone(phone);
  const index = store.loyalty.findIndex((l) => normalizePhone(l.phone) === normalized);
  if (index < 0) throw new Error("No rewards profile for that number");
  const [member] = store.loyalty.splice(index, 1);
  await audit("guest", "loyalty_left", normalized);
  await persist();
  return { phone: member.phone, name: member.name };
}

export type { GuestVisit, VisitItem };

function sessionMatchesPhone(session: TableSession, phone: string): boolean {
  const normalized = normalizePhone(phone);
  if (!normalized) return false;
  if (session.loyaltyPhone && normalizePhone(session.loyaltyPhone) === normalized) {
    return true;
  }
  const host = session.members.find((m) => m.id === session.hostMemberId);
  return !!(host?.phone && normalizePhone(host.phone) === normalized);
}

/** Past visits for a guest phone (closed / billed sessions), newest first. */
export async function getVisitsByPhone(
  phone: string,
  excludeSessionId?: string,
): Promise<GuestVisit[]> {
  const store = await loadStore();
  const normalized = normalizePhone(phone);
  if (normalized.length < 10) return [];

  const visits: GuestVisit[] = [];
  for (const session of store.sessions) {
    if (excludeSessionId && session.id === excludeSessionId) continue;
    if (session.status === "active") continue;
    if (!sessionMatchesPhone(session, normalized)) continue;

    const items: VisitItem[] = session.orders
      .filter((o) => !["pending_approval", "rejected", "cancelled"].includes(o.status))
      .map((o) => ({
        menuItemId: o.menuItemId,
        name: o.name,
        variantLabel: o.variantLabel,
        choices: o.choices,
        notes: o.notes,
        unitPrice: o.unitPrice,
        qty: o.qty,
      }));
    if (!items.length) continue;

    const visitedAt = session.paidAt || session.updatedAt || session.createdAt;
    const table = store.tables.find((t) => t.id === session.tableId);
    visits.push({
      sessionId: session.id,
      date: visitedAt.slice(0, 10),
      visitedAt,
      tableId: session.tableId,
      tableLabel: table?.label || session.tableId,
      itemCount: items.reduce((sum, i) => sum + i.qty, 0),
      items,
    });
  }

  return visits.sort((a, b) => b.visitedAt.localeCompare(a.visitedAt));
}

/** Resolve prior visit lines against today's menu prices / availability for reorder. */
export async function buildReorderCartLines(
  items: VisitItem[],
  memberId: string,
): Promise<{ lines: CartLine[]; skipped: string[] }> {
  const store = await loadStore();
  const lines: CartLine[] = [];
  const skipped: string[] = [];

  for (const item of items) {
    const menu = store.menu.find((m) => m.id === item.menuItemId);
    if (!menu || !menu.available) {
      skipped.push(item.name);
      continue;
    }
    let unitPrice = menu.price;
    let variantLabel = item.variantLabel;
    if (menu.variants?.length) {
      const variant =
        menu.variants.find((v) => v.label === item.variantLabel) || menu.variants[0];
      unitPrice = variant.price;
      variantLabel = variant.label;
    }
    lines.push({
      id: randomUUID(),
      menuItemId: menu.id,
      name: menu.name,
      variantLabel,
      choices: item.choices,
      notes: item.notes,
      unitPrice,
      qty: item.qty,
      addedByMemberId: memberId,
    });
  }

  return { lines, skipped };
}

export async function submitFeedback(
  data: Omit<Feedback, "id" | "status" | "createdAt">,
) {
  const store = await loadStore();
  const fb: Feedback = {
    ...data,
    id: randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  store.feedback.unshift(fb);
  await persist();
  return fb;
}

export async function moderateFeedback(
  id: string,
  status: "published" | "removed" | "pending",
  actor: string,
) {
  const store = await loadStore();
  const fb = store.feedback.find((f) => f.id === id);
  if (!fb) throw new Error("Feedback not found");
  fb.status = status;
  await audit(actor, "feedback_moderate", `${id} ${status}`);
  await persist();
  return fb;
}

export async function loginStaff(email: string, password: string) {
  const store = await loadStore();
  const wanted = String(email || "").trim().toLowerCase();
  const user = store.staff.find(
    (s) => s.email.toLowerCase() === wanted && s.password === password && s.active,
  );
  if (!user) throw new Error("Invalid credentials");
  const { password: _p, ...safe } = user;
  return safe;
}

export async function staffEmailExists(email: string) {
  const store = await loadStore();
  const wanted = String(email || "").trim().toLowerCase();
  if (!wanted || !wanted.includes("@")) return false;
  return store.staff.some((s) => s.email.toLowerCase() === wanted && s.active);
}

export async function resetPasswordByEmail(email: string, next: string) {
  const store = await loadStore();
  const wanted = String(email || "").trim().toLowerCase();
  const user = store.staff.find((s) => s.email.toLowerCase() === wanted && s.active);
  if (!user) throw new Error("No staff account with that email");
  const password = String(next || "");
  if (password.length < 6) throw new Error("Password must be at least 6 characters");
  if (password === user.password) throw new Error("Choose a different password");
  user.password = password;
  await audit(user.email, "password_reset_forgot", user.email);
  await persist();
  return { email: user.email, name: user.name };
}

export async function changeOwnPassword(
  email: string,
  current: string,
  next: string,
  opts?: { forgotCurrent?: boolean },
) {
  const store = await loadStore();
  const wanted = String(email || "").trim().toLowerCase();
  const user = store.staff.find((s) => s.email.toLowerCase() === wanted && s.active);
  if (!user) throw new Error("Staff not found");
  if (!opts?.forgotCurrent) {
    if (user.password !== String(current || "")) {
      throw new Error("Current password is wrong");
    }
  }
  const password = String(next || "");
  if (password.length < 6) throw new Error("Password must be at least 6 characters");
  if (password === user.password) throw new Error("Choose a different password");
  user.password = password;
  await audit(
    user.email,
    opts?.forgotCurrent ? "password_reset_own" : "password_changed",
    user.email,
  );
  await persist();
}

function staffActor(store: CafeStore, actor: string) {
  return store.staff.find(
    (s) => s.email.toLowerCase() === String(actor || "").toLowerCase() && s.active,
  );
}

const BASE_STAFF_ROLES: StaffRole[] = ["waiter", "reception", "kitchen"];

function assertAssignableRole(role: StaffRole, actorRole: StaffRole | undefined) {
  if (role === "super_admin") {
    throw new Error("That role cannot be assigned");
  }
  if (role === "owner") {
    if (actorRole !== "super_admin") {
      throw new Error("You don't have permission to create or assign owner accounts");
    }
    return;
  }
  if (!BASE_STAFF_ROLES.includes(role)) {
    throw new Error("Role must be waiter, reception, kitchen, or owner");
  }
}

export async function createStaffUser(
  input: {
    name: string;
    email: string;
    password: string;
    role: StaffRole;
  },
  actor: string,
) {
  const store = await loadStore();
  const actorUser = staffActor(store, actor);
  const name = String(input.name || "").trim();
  const email = String(input.email || "").trim().toLowerCase();
  const password = String(input.password || "");
  const role = input.role;

  if (!name) throw new Error("Name is required");
  if (!email || !email.includes("@")) throw new Error("Valid email is required");
  if (password.length < 6) throw new Error("Password must be at least 6 characters");
  assertAssignableRole(role, actorUser?.role);
  if (store.staff.some((s) => s.email.toLowerCase() === email)) {
    throw new Error("That email is already in use");
  }

  const user: StaffUser = {
    id: `staff-${role}-${randomUUID().slice(0, 8)}`,
    name,
    email,
    password,
    role,
    active: true,
  };
  store.staff.push(user);
  await audit(actor, "staff_created", `${role} ${email}`);
  await persist();
  const { password: _p, ...safe } = user;
  return safe;
}

export async function setStaffActive(staffId: string, active: boolean, actor: string) {
  const store = await loadStore();
  const actorUser = staffActor(store, actor);
  const user = store.staff.find((s) => s.id === staffId);
  if (!user) throw new Error("Staff not found");
  if (user.role === "super_admin") {
    throw new Error("That account cannot be deactivated here");
  }
  if (user.role === "owner" && actorUser?.role !== "super_admin") {
    throw new Error("You don't have permission to deactivate owner accounts");
  }
  user.active = active;
  if (!active) {
    for (const table of store.tables) {
      if (table.assignedWaiterId === staffId) table.assignedWaiterId = null;
    }
  }
  await audit(actor, active ? "staff_activated" : "staff_deactivated", user.email);
  await persist();
  const { password: _p, ...safe } = user;
  return safe;
}

export async function updateStaffUser(
  staffId: string,
  patch: Partial<{
    name: string;
    email: string;
    password: string;
    role: StaffRole;
    active: boolean;
  }>,
  actor: string,
) {
  const store = await loadStore();
  const actorUser = staffActor(store, actor);
  const user = store.staff.find((s) => s.id === staffId);
  if (!user) throw new Error("Staff not found");
  if (user.role === "super_admin") {
    throw new Error("That account cannot be edited here");
  }
  if (user.role === "owner" && actorUser?.role !== "super_admin") {
    throw new Error("You don't have permission to edit owner accounts");
  }

  if (patch.name != null) {
    const name = String(patch.name).trim();
    if (!name) throw new Error("Name is required");
    user.name = name;
  }
  if (patch.email != null) {
    const email = String(patch.email).trim().toLowerCase();
    if (!email || !email.includes("@")) throw new Error("Valid email is required");
    if (store.staff.some((s) => s.id !== staffId && s.email.toLowerCase() === email)) {
      throw new Error("That email is already in use");
    }
    user.email = email;
  }
  if (patch.password != null && String(patch.password).length > 0) {
    if (String(patch.password).length < 6) {
      throw new Error("Password must be at least 6 characters");
    }
    user.password = String(patch.password);
  }
  if (patch.role != null) {
    assertAssignableRole(patch.role, actorUser?.role);
    user.role = patch.role;
  }
  if (patch.active != null) {
    user.active = Boolean(patch.active);
    if (!user.active) {
      for (const table of store.tables) {
        if (table.assignedWaiterId === staffId) table.assignedWaiterId = null;
      }
    }
  }

  await audit(actor, "staff_updated", user.email);
  await persist();
  const { password: _p, ...safe } = user;
  return safe;
}

export async function deleteStaffUser(staffId: string, actor: string) {
  const store = await loadStore();
  const actorUser = staffActor(store, actor);
  const idx = store.staff.findIndex((s) => s.id === staffId);
  if (idx < 0) throw new Error("Staff not found");
  const user = store.staff[idx];
  if (user.role === "super_admin") {
    throw new Error("That account cannot be deleted");
  }
  if (user.role === "owner" && actorUser?.role !== "super_admin") {
    throw new Error("You don't have permission to delete owner accounts");
  }
  for (const table of store.tables) {
    if (table.assignedWaiterId === staffId) table.assignedWaiterId = null;
  }
  store.staff.splice(idx, 1);
  await audit(actor, "staff_deleted", user.email);
  await persist();
  return { ok: true };
}

function tableIdFor(section: TableSection, number: number) {
  const prefix = section === "indoor" ? "I" : "O";
  return `lunar-${prefix}${number}`;
}

function tableLabelFor(section: TableSection, number: number) {
  const prefix = section === "indoor" ? "I" : "O";
  return `Lunar ${prefix}${number}`;
}

function floorCodeFromLabel(label: string): string | null {
  const code = label.split("·")[0].trim().replace(/\s+/g, "");
  if (!/^[A-Za-z][A-Za-z0-9]{0,20}$/.test(code)) return null;
  if (/^[IO]\d+$/i.test(code)) return null;
  return code;
}

export async function createTable(
  input: { section: TableSection; number?: number; label?: string },
  actor: string,
) {
  const store = await loadStore();
  const section = input.section === "indoor" ? "indoor" : "outdoor";
  const used = new Set(
    store.tables.filter((t) => t.section === section).map((t) => t.number),
  );
  let number = input.number != null ? Math.floor(Number(input.number)) : 1;
  if (!Number.isFinite(number) || number < 1) number = 1;
  if (input.number == null) {
    while (used.has(number)) number += 1;
  } else if (used.has(number)) {
    throw new Error(`Table ${section === "indoor" ? "I" : "O"}${number} already exists`);
  }

  const label = String(input.label || "").trim();
  const code = floorCodeFromLabel(label);
  const id = code ? `lunar-${code}` : tableIdFor(section, number);
  if (store.tables.some((t) => t.id === id)) {
    throw new Error("Table already exists");
  }
  const table: CafeTable = {
    id,
    label: label || tableLabelFor(section, number),
    section,
    number,
    assignedWaiterId: null,
  };
  store.tables.push(table);
  store.tables.sort(compareTables);
  await audit(actor, "table_created", table.id);
  await persist();
  return table;
}

export async function updateTable(
  tableId: string,
  patch: Partial<{ label: string; section: TableSection; number: number; assignedWaiterId: string | null }>,
  actor: string,
) {
  const store = await loadStore();
  const table = store.tables.find((t) => t.id === tableId);
  if (!table) throw new Error("Table not found");

  const open = store.sessions.some(
    (s) => s.tableId === tableId && (s.status === "active" || s.status === "billing"),
  );

  if (patch.section != null || patch.number != null) {
    if (open) throw new Error("Cannot move a table with an open session");
    const section = patch.section ?? table.section;
    const number =
      patch.number != null ? Math.floor(Number(patch.number)) : table.number;
    if (!Number.isFinite(number) || number < 1) throw new Error("Invalid table number");
    const keepFloorId = !/^lunar-[IO]\d+$/.test(table.id);
    const nextId = keepFloorId ? table.id : tableIdFor(section, number);
    if (nextId !== table.id && store.tables.some((t) => t.id === nextId)) {
      throw new Error("Another table already uses that section/number");
    }
    table.section = section;
    table.number = number;
    table.id = nextId;
    if (!keepFloorId && patch.label == null) table.label = tableLabelFor(section, number);
  }

  if (patch.label != null) {
    const label = String(patch.label).trim();
    if (!label) throw new Error("Label is required");
    table.label = label;
  }
  if (patch.assignedWaiterId !== undefined) {
    table.assignedWaiterId = patch.assignedWaiterId;
  }

  store.tables.sort(compareTables);
  await audit(actor, "table_updated", table.id);
  await persist();
  return table;
}

export async function deleteTable(tableId: string, actor: string) {
  const store = await loadStore();
  const idx = store.tables.findIndex((t) => t.id === tableId);
  if (idx < 0) throw new Error("Table not found");
  const open = store.sessions.some(
    (s) => s.tableId === tableId && (s.status === "active" || s.status === "billing"),
  );
  if (open) throw new Error("Cannot delete a table with an open session");
  const [removed] = store.tables.splice(idx, 1);
  await audit(actor, "table_deleted", removed.id);
  await persist();
  return { ok: true };
}

/** Drop the in-process cache so the next loadStore() re-reads from SQLite/Turso. */
export function invalidateStoreCache() {
  global.__lunarStore = undefined;
}

/** Wipe sessions, bills, loyalty, feedback, reservations — keep menu / tables / staff. */
export async function clearTransactionalData(actor: string) {
  const store = await loadStore();
  store.sessions = [];
  store.reservations = [];
  store.loyalty = [];
  store.feedback = [];
  store.staffAlerts = [];
  store.auditLog = [];
  store.settings.nextBillNumber = 1;
  store.settings.nextTokenNumber = 1;
  for (const table of store.tables) table.assignedWaiterId = null;
  await audit(actor, "transactional_data_cleared", "sessions/loyalty/feedback wiped");
  await persist();
  return { ok: true as const };
}

export async function getStats() {
  const store = await loadStore();
  const paid = store.sessions.filter((s) => s.paidAt && s.billNumber);
  const byHour: Record<string, number> = {};
  const byDay: Record<string, number> = {};
  const itemCounts: Record<string, { name: string; qty: number; revenue: number }> =
    {};

  for (const s of paid) {
    const d = new Date(s.paidAt!);
    const day = d.toISOString().slice(0, 10);
    const hour = `${d.getHours()}:00`;
    const lines = s.orders.filter(
      (o) => !["pending_approval", "rejected", "cancelled"].includes(o.status),
    );
    const sub = lines.reduce((a, l) => a + l.unitPrice * l.qty, 0);
    byDay[day] = (byDay[day] || 0) + sub;
    byHour[hour] = (byHour[hour] || 0) + sub;
    for (const l of lines) {
      if (!itemCounts[l.menuItemId]) {
        itemCounts[l.menuItemId] = { name: l.name, qty: 0, revenue: 0 };
      }
      itemCounts[l.menuItemId].qty += l.qty;
      itemCounts[l.menuItemId].revenue += l.unitPrice * l.qty;
    }
  }

  const topItems = Object.values(itemCounts)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 10);

  const peakDay = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0] || null;
  const peakHour = Object.entries(byHour).sort((a, b) => b[1] - a[1])[0] || null;

  const open = store.sessions.filter(
    (s) => s.status === "active" || s.status === "billing",
  );
  const openTables = open.filter(isDineInSession).length;
  const openOnline = open.filter(
    (s) => s.channel === "swiggy" || s.channel === "zomato",
  ).length;
  const openTakeaway = open.filter((s) => s.channel === "takeaway").length;
  const pendingApprovals = store.sessions.reduce((n, s) => {
    if (!stillAwaitingApproval(s)) return n;
    return n + s.orders.filter((o) => o.status === "pending_approval").length;
  }, 0);

  const channelCounts = { dine_in: 0, takeaway: 0, swiggy: 0, zomato: 0 };
  for (const s of paid) {
    const channel =
      s.channel === "takeaway" || s.channel === "swiggy" || s.channel === "zomato"
        ? s.channel
        : "dine_in";
    channelCounts[channel] += 1;
  }

  return {
    openTables,
    openOnline,
    openTakeaway,
    pendingApprovals,
    paidBills: paid.length,
    byChannel: channelCounts,
    byHour,
    byDay,
    topItems,
    peakDay,
    peakHour,
    publishedFeedback: store.feedback.filter((f) => f.status === "published")
      .length,
    pendingFeedback: store.feedback.filter((f) => f.status === "pending")
      .length,
  };
}

async function mustSession(sessionId: string) {
  const session = await getSession(sessionId);
  if (!session || session.status === "closed") {
    throw new Error("Session not active");
  }
  return session;
}
