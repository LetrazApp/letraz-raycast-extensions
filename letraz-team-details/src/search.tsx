import { Action, ActionPanel, Cache, Detail, Icon, Image, List, getPreferenceValues } from "@raycast/api";
import { useEffect, useMemo, useState } from "react";
import { ADMIN_BASE_URL } from "../constants";

type Preferences = {
  apiToken: string;
};

type TeamMember = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  department: string;
  position: string | null;
  photoUrl: string | null;
  bio?: string | null;
  joiningDate: string;
};

const useDebounced = (value: string, delayMs: number) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
};

export default function Command() {
  const { apiToken } = getPreferenceValues<Preferences>();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounced(query, 250);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<TeamMember[]>([]);
  const [allMembers, setAllMembers] = useState<TeamMember[]>([]);
  const [error, setError] = useState<string | undefined>(undefined);
  const cacheStore = new Cache({ namespace: "letraz-team" });
  const CACHE_TTL_MS = 5 * 60 * 1000;

  useEffect(() => {
    let cancelled = false;
    const fetchResults = async () => {
      const q = debouncedQuery.trim();
      const cacheKey = q ? `q:${q}` : "all";
      // Try disk cache first
      const raw = cacheStore.get(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number; data: TeamMember[] };
        if (Date.now() - parsed.ts < CACHE_TTL_MS) {
          setResults(parsed.data);
          if (!q) setAllMembers(parsed.data);
          setIsLoading(false);
          setError(undefined);
          return; // fresh cache, skip network
        }
      }

      // Fallback to in-memory list for empty search while fetching
      if (!q && allMembers.length) {
        setResults(allMembers);
      }

      setIsLoading(true);
      setError(undefined);
      try {
        const url = new URL("/api/team/search", ADMIN_BASE_URL);
        if (q) url.searchParams.set("q", q);
        const resp = await fetch(url.toString(), {
          headers: { Authorization: `Bearer ${apiToken}` },
        });
        if (!resp.ok) throw new Error(`Request failed (${resp.status})`);
        const contentType = resp.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          const text = await resp.text();
          throw new Error(`Unexpected content-type: ${contentType}; body starts with: ${text.slice(0, 80)}`);
        }
        const data = (await resp.json()) as { results: TeamMember[] };
        if (!cancelled) {
          const list = data.results ?? [];
          setResults(list);
          if (q) {
            // write to disk cache
            cacheStore.set(cacheKey, JSON.stringify({ ts: Date.now(), data: list }));
          } else {
            setAllMembers(list);
            cacheStore.set(cacheKey, JSON.stringify({ ts: Date.now(), data: list }));
          }
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    fetchResults();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, apiToken]);

  return (
    <List
      isLoading={isLoading}
      searchText={query}
      onSearchTextChange={setQuery}
      searchBarPlaceholder="Search by name, email, or position"
      throttle
    >
      {error ? (
        <List.EmptyView title="Failed to load results" description={error} icon={Icon.ExclamationMark} />
      ) : results.length === 0 && query.trim() ? (
        <List.EmptyView title="No team members found" description="Try a different query" />
      ) : (
        (isLoading && !query.trim() ? allMembers : results).map((member) => (
          <TeamMemberListItem key={member.id} member={member} />
        ))
      )}
    </List>
  );
}

function TeamMemberListItem({ member }: { member: TeamMember }) {
  const accessories = useMemo(() => {
    const acc: { text?: string; icon?: Image.ImageLike; tooltip?: string }[] = [];
    if (member.position) acc.push({ text: member.position, tooltip: "Position" });
    acc.push({ text: member.department, tooltip: "Department" });
    return acc;
  }, [member.position, member.department]);

  return (
    <List.Item
      title={member.name}
      subtitle={member.email}
      icon={member.photoUrl ? { source: member.photoUrl, mask: Image.Mask.Circle } : Icon.Person}
      accessories={accessories}
      actions={<TeamMemberActions member={member} />}
    />
  );
}

function TeamMemberActions({ member }: { member: TeamMember }) {
  return (
    <ActionPanel>
      <Action.Push
        title="View Details"
        icon={Icon.Eye}
        shortcut={{ modifiers: [], key: "enter" }}
        target={<MemberDetail member={member} />}
      />
      <Action.CopyToClipboard
        title="Copy Email"
        content={member.email}
        shortcut={{ modifiers: ["cmd"], key: "enter" }}
      />
      {member.phone && (
        <Action.CopyToClipboard
          title="Copy Phone"
          content={member.phone}
          shortcut={{ modifiers: ["cmd", "shift"], key: "p" }}
        />
      )}
    </ActionPanel>
  );
}

function MemberDetail({ member }: { member: TeamMember }) {
  const joined = new Date(member.joiningDate).toLocaleDateString();
  const headline = member.position ? `**${member.position}** · ${member.department}` : `**${member.department}**`;
  const avatar = member.photoUrl ? `![Avatar](${member.photoUrl}#40x40)\n\n` : "";
  const md = `# ${member.name}\n\n${headline}\n\n${avatar}` + (member.bio ? `\n${member.bio}\n` : "");

  return (
    <Detail
      navigationTitle={member.name}
      markdown={md}
      metadata={
        <Detail.Metadata>
          {member.position && <Detail.Metadata.Label title="Position" text={member.position} icon={Icon.Person} />}
          <Detail.Metadata.TagList title="Department">
            <Detail.Metadata.TagList.Item text={member.department} color="purple" />
          </Detail.Metadata.TagList>
          <Detail.Metadata.Separator />
          <Detail.Metadata.Link title="Email" text={member.email} target={`mailto:${member.email}`} />
          {member.phone && <Detail.Metadata.Link title="Phone" text={member.phone} target={`tel:${member.phone}`} />}
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label title="Joined" text={joined} icon={Icon.Calendar} />
        </Detail.Metadata>
      }
    />
  );
}
