'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { TagPill } from '@/components/ui/TagPill';
import type { Project } from '@/types';

const ALL = 'All';

function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  );
}

export function ProjectsClient({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const initialized = useRef(false);

  const allTags = useMemo(() => {
    const techs = projects.flatMap((p) => p.techStack ?? []);
    return Array.from(new Set(techs)).sort();
  }, [projects]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') ?? '';
    const tags = parseTags(params.get('tags'));
    /* eslint-disable react-hooks/set-state-in-effect -- seed client state from the URL once on mount */
    if (q) setSearch(q);
    if (tags.length) setSelectedTags(tags);
    /* eslint-enable react-hooks/set-state-in-effect */
    initialized.current = true;
  }, []);

  // Keep the URL in sync so filters + search survive a refresh / share.
  useEffect(() => {
    if (!initialized.current) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (selectedTags.length) params.set('tags', selectedTags.join(','));
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [search, selectedTags, pathname, router]);

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }, []);

  const clearAll = useCallback(() => {
    setSearch('');
    setSelectedTags([]);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      // AND logic: a project must include every selected tag.
      const matchTags =
        selectedTags.length === 0 ||
        selectedTags.every((t) => p.techStack?.includes(t));
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary?.toLowerCase().includes(q) ||
        p.techStack?.some((t) => t.toLowerCase().includes(q));
      return matchTags && matchSearch;
    });
  }, [projects, selectedTags, search]);

  const hasFilters = selectedTags.length > 0 || search.trim().length > 0;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="relative w-full sm:w-96 lg:w-md">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
          />
          <input
            type="text"
            aria-label="Search projects"
            placeholder="Search by name or tech…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-border bg-surface-card text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent-500/60 focus:bg-accent-500/4 transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <p
          aria-live="polite"
          className="text-xs font-mono text-ink-faint sm:ml-auto"
        >
          {filtered.length} project{filtered.length !== 1 ? 's' : ''}
          {selectedTags.length > 0 &&
            ` using ${selectedTags.map((t) => `"${t}"`).join(' + ')}`}
          {search.trim() && ` matching "${search.trim()}"`}
        </p>
      </div>

      {/* Tag filters - separate row, wrap freely. Selecting multiple narrows with AND. */}
      <div className="flex flex-wrap gap-2">
        <TagPill
          label={ALL}
          active={selectedTags.length === 0}
          onClick={() => setSelectedTags([])}
        />
        {allTags.map((tag) => (
          <TagPill
            key={tag}
            label={tag}
            active={selectedTags.includes(tag)}
            showRemove
            onClick={() => toggleTag(tag)}
          />
        ))}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 xl:gap-x-10">
          {filtered.map((project) => (
            <div key={project._id} className="reveal reveal-pop">
              <ProjectCard project={project} className="h-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="reveal reveal-fade py-24 text-center">
          <p className="font-display text-2xl text-ink-muted mb-2">
            No projects found.
          </p>
          <p className="text-sm text-ink-faint">
            Try a different search or filter.
          </p>
          {hasFilters && (
            <button
              onClick={clearAll}
              className="btn btn-outline mt-4 text-sm"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
