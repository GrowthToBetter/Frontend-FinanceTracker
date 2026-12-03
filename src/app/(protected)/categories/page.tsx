"use client";

import { FormEvent, useEffect, useState } from "react";
import { categoryService } from "@/service/category.service";
import { Category } from "@/type/category.type";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const reload = async () => setCategories(await categoryService.list());

  useEffect(() => {
    let active = true;
    categoryService
      .list()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load categories");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await categoryService.create({ name: name.trim() });
      setName("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: FormEvent, id: number) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await categoryService.update(id, { name: editName.trim() });
      setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setError("");
    try {
      await categoryService.remove(category.id);
      if (editingId === category.id) setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete category");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between border-b border-(--rule) pb-4">
        <h1 className="font-serif text-2xl font-semibold text-(--ink) sm:text-3xl">
          Categories
        </h1>
        <span className="font-mono text-xs text-(--ink-muted)">
          {categories.length} total
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-(--error-border) bg-(--error-bg) px-4 py-3 text-sm text-(--error-ink)"
        >
          Error: {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        <section className="h-fit rounded-lg border border-(--rule) border-t-2 border-t-(--accent) bg-(--surface) p-5">
          <h2 className="font-serif text-lg font-semibold text-(--ink)">
            Add category
          </h2>
          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div className="space-y-1">
              <label htmlFor="category-name" className="block text-sm font-medium text-(--ink)">
                Name
              </label>
              <input
                id="category-name"
                type="text"
                required
                maxLength={100}
                placeholder="Category name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={saving}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
            >
              {saving ? "Saving..." : "Create category"}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-(--rule) bg-(--surface) p-5">
          <h2 className="border-b border-(--rule) pb-3 font-serif text-lg font-semibold text-(--ink)">
            Category list
          </h2>

          {loading ? (
            <p className="mt-4 text-sm text-(--ink-muted)">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="mt-4 text-sm text-(--ink-muted)">
              No categories yet. Add one using the form.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-(--rule)">
              {categories.map((category) =>
                editingId === category.id ? (
                  <li key={category.id} className="py-3">
                    <form
                      onSubmit={(e) => handleUpdate(e, category.id)}
                      className="flex flex-col gap-2 sm:flex-row"
                    >
                      <input
                        aria-label="Category name"
                        type="text"
                        required
                        autoFocus
                        maxLength={100}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        disabled={saving}
                        className="min-h-11 flex-1 rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="min-h-11 rounded-md bg-(--accent) px-4 text-xs font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-11 rounded-md border border-(--control-border) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </li>
                ) : (
                  <li
                    key={category.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <span className="text-sm font-medium text-(--ink)">
                      {category.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setEditingId(category.id);
                          setEditName(category.name);
                        }}
                        className="min-h-11 rounded-md border border-(--control-border) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        className="min-h-11 rounded-md border border-(--error-border) px-3.5 text-xs font-medium text-(--error-ink) hover:bg-(--error-bg)"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                )
              )}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
