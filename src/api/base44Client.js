import { supabase } from "@/lib/supabaseClient";

function ensureArray(val) {
  if (Array.isArray(val)) return val;
  if (!val || typeof val !== "string") return [];
  const trimmed = val.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [trimmed];
    } catch {
      return [];
    }
  }
  return trimmed ? trimmed.split(",").map((s) => s.trim()).filter(Boolean) : [];
}

function normalizeRow(row) {
  if (!row) return null;
  const raw = row.data || {};
  const normalized = {
    ...raw,
    id: row.id,
    created_date: row.created_date,
    updated_date: row.updated_date,
    created_by: row.created_by,
  };
  if ("genres" in raw) normalized.genres = ensureArray(raw.genres);
  if ("cast" in raw) normalized.cast = ensureArray(raw.cast);
  if ("tags" in raw) normalized.tags = ensureArray(raw.tags);
  return normalized;
}

function sortRows(rows, sortBy) {
  if (!sortBy || typeof sortBy !== "string") return rows;
  const desc = sortBy.startsWith("-");
  const field = desc ? sortBy.slice(1) : sortBy;
  return [...rows].sort((a, b) => {
    const va = a?.[field];
    const vb = b?.[field];
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    if (va < vb) return desc ? 1 : -1;
    if (va > vb) return desc ? -1 : 1;
    return 0;
  });
}

function matchesFilter(item, criteria) {
  if (!criteria || typeof criteria !== "object") return true;
  return Object.entries(criteria).every(([key, val]) => {
    if (val === undefined) return true;
    const itemVal = item?.[key];
    if (val !== null && typeof val === "object" && !Array.isArray(val)) {
      if ("$in" in val && Array.isArray(val.$in)) return val.$in.includes(itemVal);
      if ("$ne" in val) return itemVal !== val.$ne;
      if ("$gt" in val) return itemVal > val.$gt;
      if ("$gte" in val) return itemVal >= val.$gte;
      if ("$lt" in val) return itemVal < val.$lt;
      if ("$lte" in val) return itemVal <= val.$lte;
    }
    return itemVal === val;
  });
}

function attachPaginationProps(arr, total) {
  arr.items = arr;
  arr.total = total;
  arr.hasMore = false;
  return arr;
}

function createEntityClient(entityType) {
  return {
    async list(sortOrOptions = "-created_date", limitArg = 500) {
      const isOpts = sortOrOptions && typeof sortOrOptions === "object";
      const sortBy = isOpts ? sortOrOptions.sort : sortOrOptions;
      const limit = isOpts ? (sortOrOptions.limit || 500) : limitArg;

      const { data, error } = await supabase
        .from("chip_entities")
        .select("*")
        .eq("entity_type", entityType)
        .limit(limit);
      if (error) throw error;
      const sorted = sortRows((data || []).map(normalizeRow), sortBy);
      return attachPaginationProps(sorted, sorted.length);
    },

    async filter(criteria = {}, sortOrOptions = "-created_date", limitArg = 500) {
      const isOpts = sortOrOptions && typeof sortOrOptions === "object";
      const sortBy = isOpts ? sortOrOptions.sort : sortOrOptions;
      const limit = isOpts ? (sortOrOptions.limit || 500) : limitArg;

      const all = await this.list(sortBy, 1000);
      const filtered = all.filter((item) => matchesFilter(item, criteria));
      const sliced = limit ? filtered.slice(0, limit) : filtered;
      return attachPaginationProps(sliced, filtered.length);
    },

    async get(id) {
      const { data, error } = await supabase
        .from("chip_entities")
        .select("*")
        .eq("entity_type", entityType)
        .eq("id", id)
        .single();
      if (error) throw error;
      return normalizeRow(data);
    },

    async create(payload = {}) {
      const { data: sessionData } = await supabase.auth.getSession();
      const email = sessionData?.session?.user?.email || null;
      const { id, created_date, updated_date, created_by, ...cleanData } = payload;
      const insertRow = {
        entity_type: entityType,
        data: cleanData,
        created_by: created_by || email,
      };
      if (id) insertRow.id = String(id);

      const { data, error } = await supabase
        .from("chip_entities")
        .insert(insertRow)
        .select()
        .single();
      if (error) throw error;
      return normalizeRow(data);
    },

    async bulkCreate(items = []) {
      const results = [];
      for (const item of items) {
        results.push(await this.create(item));
      }
      return results;
    },

    async update(id, patch = {}) {
      const current = await this.get(id);
      const { id: _i, created_date: _c, updated_date: _u, created_by: _cb, ...prevData } = current || {};
      const { id: _pi, created_date: _pc, updated_date: _pu, created_by: _pcb, ...patchData } = patch;
      const merged = { ...prevData, ...patchData };

      const { data, error } = await supabase
        .from("chip_entities")
        .update({ data: merged, updated_date: new Date().toISOString() })
        .eq("entity_type", entityType)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return normalizeRow(data);
    },

    async delete(id) {
      const { error } = await supabase
        .from("chip_entities")
        .delete()
        .eq("entity_type", entityType)
        .eq("id", id);
      if (error) throw error;
      return { success: true };
    },
  };
}

const entitiesProxy = new Proxy(
  {},
  {
    get(_, prop) {
      return createEntityClient(String(prop));
    },
  },
);

export const base44 = {
  entities: entitiesProxy,
  auth: {
    async me() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw { status: 401, message: "Not authenticated" };
      const u = session.user;
      const isAdmin = u.email?.toLowerCase() === "capcake2.rec.blox@gmail.com";
      return {
        id: u.id,
        email: u.email,
        full_name: u.user_metadata?.full_name || u.email?.split("@")[0] || "משתמש",
        role: isAdmin ? "admin" : "user",
      };
    },
    hasToken: () => true,
    logout: async () => {
      await supabase.auth.signOut();
      window.location.href = "/login";
    },
    redirectToLogin: () => {
      window.location.href = "/login";
    },
  },
  integrations: {
    Core: {
      async UploadFile({ file }) {
        const ext = file.name?.split(".").pop() || "bin";
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabase.storage.from("media").upload(path, file);
        if (error) throw error;
        const { data } = supabase.storage.from("media").getPublicUrl(path);
        return { file_url: data.publicUrl, file_uri: data.publicUrl };
      },
      async UploadPrivateFile({ file }) {
        return this.UploadFile({ file });
      },
      async CreateFileSignedUrl({ file_uri }) {
        return { signed_url: file_uri };
      },
    },
  },
  functions: {
    async invoke() {
      return { data: null };
    },
  },
};

