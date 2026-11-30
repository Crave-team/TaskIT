import { useEffect, useRef, useState } from 'react';
import { usePersistedState } from '../hooks/usePersistedState';
import { useSearchParams } from 'react-router-dom';
import { Plus, KeyRound, Users2, Clock, X } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/common/Button';
import Tabs from '../components/common/Tabs';
import EmptyState from '../components/common/EmptyState';
import GroupCard from '../components/groups/GroupCard';
import CreateGroupModal from '../components/groups/CreateGroupModal';
import JoinGroupModal from '../components/groups/JoinGroupModal';
import PickRoleModal from '../components/groups/PickRoleModal';
import TeamPickCard from '../components/teams/TeamPickCard';
import TeamWorkspace from '../components/teams/TeamWorkspace';
import { useGroups, isAdminOf } from '../context/GroupContext';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';

/**
 * Team hub. Opening it first asks *which team* — your teams are shown as
 * cards (plus a "Discover" tab for public teams). Click a team to open its
 * full-width workspace; "All teams" brings you back to the picker. Creating
 * a team makes you its owner.
 *
 * Joining a team (by code, link or Discover) only sends a request; a group
 * admin approves it from the team's Members tab.
 *
 * Deep links: `?team=<id>` opens that team directly, `?code=<invite>` opens
 * the join dialog pre-filled (so old /groups links keep working).
 */
export default function TeamPage() {
  const { groups, joinRequests, createGroup, updateGroup, joinByCode, joinPublicGroup, cancelJoinRequest } = useGroups();
  const { currentUser } = useAuth();
  const { allProjects, logAccess } = useTasks();
  const [searchParams, setSearchParams] = useSearchParams();

  const myTeams = groups.filter((g) => g.memberIds.includes(currentUser?.id));
  const publicTeams = groups.filter((g) => g.visibility === 'public' && !g.memberIds.includes(currentUser?.id));
  const myPending = joinRequests.filter((r) => r.accountId === currentUser?.id);
  const isPending = (groupId) => myPending.some((r) => r.groupId === groupId);
  const [notice, setNotice] = useState('');
  // Set while someone is choosing their role for a team they are joining: { teamName, roles, submit(roleId) }.
  const [rolePick, setRolePick] = useState(null);

  // The team you opened lives in the address (/team?team=<id>), so a refresh stays inside it.
  const openTeamId = searchParams.get('team');
  const setOpenTeamId = (id, options) => setSearchParams(id ? { team: id } : {}, options);
  // Which list is showing and the create / join windows survive a refresh.
  const [listTab, setListTab] = usePersistedState('teamHub.listTab', 'mine');
  const [createOpen, setCreateOpen] = usePersistedState('teamHub.createOpen', false);
  const [joinOpen, setJoinOpen] = usePersistedState('teamHub.joinOpen', false);
  const [joinPrefill, setJoinPrefill] = usePersistedState('teamHub.joinPrefill', '');

  useEffect(() => {
    // An invite link (?code=) opens the join window once, then the code leaves the address.
    const code = searchParams.get('code');
    if (!code) return;
    const next = new URLSearchParams(searchParams);
    setJoinPrefill(code);
    setJoinOpen(true);
    next.delete('code');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Only open a team you actually belong to; anything else falls back to the picker.
  const team = myTeams.find((g) => g.id === openTeamId) || null;

  // Tell the admin's Activity Log which team this person opened.
  const loggedTeam = useRef(null);
  const teamId = team?.id ?? null;
  const teamName = team?.name ?? '';
  useEffect(() => {
    if (!teamId) {
      loggedTeam.current = null;
      return;
    }
    if (loggedTeam.current === teamId) return;
    loggedTeam.current = teamId;
    logAccess('opened team', teamName, 'team');
  }, [teamId, teamName, logAccess]);

  const openJoin = () => { setJoinPrefill(''); setJoinOpen(true); };

  const handleCreate = async (data) => {
    const created = await createGroup(data);
    setCreateOpen(false);
    if (created) setOpenTeamId(created.id);
  };

  // Joining only sends a request — a group admin has to approve it before you're in.
  const afterJoinAttempt = (result) => {
    if (!result.success) return;
    if (result.alreadyMember) {
      setOpenTeamId(result.group.id);
    } else {
      setListTab('mine');
      setNotice(`Request sent to ${result.group.name}. A group admin needs to approve it before you can join.`);
    }
  };

  const handleJoin = async (code) => {
    const result = await joinByCode(code);
    if (result.success) setJoinOpen(false);
    if (result.success && result.roleRequired) {
      // The team has roles: nothing was filed yet. Ask which one, then send the request with it.
      setRolePick({ teamName: result.group.name, roles: result.roles, submit: (roleId) => joinByCode(code, roleId) });
      return result;
    }
    afterJoinAttempt(result);
    return result;
  };

  const handleJoinPublic = async (g) => {
    if ((g.roles || []).length > 0) {
      setRolePick({ teamName: g.name, roles: g.roles, submit: (roleId) => joinPublicGroup(g.id, roleId) });
      return;
    }
    afterJoinAttempt(await joinPublicGroup(g.id));
  };

  const handlePickRole = async (roleId) => {
    const result = await rolePick.submit(roleId);
    if (result.success) {
      setRolePick(null);
      afterJoinAttempt(result);
    }
    return result;
  };

  const roleOf = (g) => (g.ownerId === currentUser?.id ? 'Owner' : isAdminOf(g, currentUser?.id) ? 'Group admin' : 'Member');

  const subtitle = team
    ? `${team.name} · ${team.memberIds.length} member${team.memberIds.length === 1 ? '' : 's'}`
    : 'Choose a team to open';

  return (
    <AppLayout
      title="Team"
      hideHeader={Boolean(team)}
      subtitle={subtitle}
      action={
        <div className="flex items-center gap-2">
          <Button data-tour="team-join" variant="secondary" size="sm" icon={<KeyRound size={15} />} onClick={openJoin}>Join with code</Button>
          <Button data-tour="team-create" size="sm" icon={<Plus size={15} />} onClick={() => setCreateOpen(true)}>Create team</Button>
        </div>
      }
    >
      {team ? (
        <TeamWorkspace key={team.id} group={team} onBackToList={() => setOpenTeamId(null)} onGone={() => setOpenTeamId(null, { replace: true })} />
      ) : (
        <div data-tour="team-hub" className="space-y-5">
          <Tabs
            tabs={[
              { key: 'mine', label: 'My teams', icon: Users2, count: myTeams.length },
              { key: 'discover', label: 'Discover', count: publicTeams.length },
            ]}
            active={listTab}
            onChange={setListTab}
          />

          {notice && (
            <div role="status" className="flex items-start gap-3 rounded-xl bg-brand-500/10 px-4 py-3 text-fluid-sm text-ink-900 dark:text-white">
              <Clock size={16} className="text-brand-600 mt-0.5 shrink-0" />
              <p className="flex-1">{notice}</p>
              <button onClick={() => setNotice('')} aria-label="Dismiss" className="p-0.5 text-ink-500 hover:text-ink-900 dark:hover:text-white"><X size={15} /></button>
            </div>
          )}

          {listTab === 'mine' && myPending.length > 0 && (
            <div className="space-y-2">
              <p className="text-fluid-xs font-semibold uppercase tracking-wider text-ink-500">Waiting for approval</p>
              <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {myPending.map((r) => {
                  const g = groups.find((x) => x.id === r.groupId);
                  if (!g) return null;
                  return (
                    <li key={r.id} className="flex items-center gap-3 rounded-xl border border-dashed border-ink-500/25 dark:border-white/15 px-4 py-3">
                      <Clock size={16} className="text-ink-500 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-fluid-sm font-medium text-ink-900 dark:text-white truncate">{g.name}</span>
                        <span className="block text-fluid-xs text-ink-500">Request pending</span>
                      </span>
                      <Button size="sm" variant="ghost" onClick={() => cancelJoinRequest(g.id)}>Cancel</Button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {listTab === 'mine' &&
            (myTeams.length === 0 ? (
              <EmptyState
                icon={Users2}
                title="You're not in a team yet"
                description="Create your own team, join one with an invite code, or discover public teams."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button size="sm" icon={<Plus size={15} />} onClick={() => setCreateOpen(true)}>Create team</Button>
                    <Button size="sm" variant="secondary" icon={<KeyRound size={15} />} onClick={openJoin}>Join with code</Button>
                    <Button size="sm" variant="ghost" onClick={() => setListTab('discover')}>Discover teams</Button>
                  </div>
                }
              />
            ) : (
              <>
                <p className="text-fluid-sm text-ink-500">
                  {myTeams.length === 1 ? 'You belong to one team. Open it to continue.' : `You belong to ${myTeams.length} teams. Pick the one you want to work in.`}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {myTeams.map((g) => (
                    <TeamPickCard
                      key={g.id}
                      group={g}
                      role={roleOf(g)}
                      memberCount={g.memberCount ?? g.memberIds.length}
                      projectCount={allProjects.filter((p) => p.groupId === g.id && !p.archived).length}
                      pendingCount={isAdminOf(g, currentUser?.id) ? joinRequests.filter((r) => r.groupId === g.id).length : 0}
                      canEditVisibility={g.ownerId === currentUser?.id}
                      onChangeVisibility={(visibility) => updateGroup(g.id, { visibility })}
                      onOpen={() => setOpenTeamId(g.id)}
                    />
                  ))}
                </div>
              </>
            ))}

          {listTab === 'discover' &&
            (publicTeams.length === 0 ? (
              <EmptyState
                icon={Users2}
                title="No public teams to join right now"
                description="Check back later, or ask for an invite link or code to a private team."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {publicTeams.map((g) => (
                  <GroupCard
                    key={g.id}
                    group={g}
                    memberCount={g.memberCount ?? g.memberIds.length}
                    isOwner={false}
                    isMember={false}
                    pending={isPending(g.id)}
                    onOpen={() => {}}
                    onJoin={() => handleJoinPublic(g)}
                  />
                ))}
              </div>
            ))}
        </div>
      )}

      <CreateGroupModal open={createOpen} onClose={() => setCreateOpen(false)} onCreate={handleCreate} />
      <PickRoleModal key={rolePick ? `${rolePick.teamName}-open` : 'closed'} open={Boolean(rolePick)} teamName={rolePick?.teamName ?? ''} roles={rolePick?.roles ?? []} onPick={handlePickRole} onClose={() => setRolePick(null)} />
      <JoinGroupModal open={joinOpen} onClose={() => setJoinOpen(false)} initialCode={joinPrefill} onJoin={handleJoin} />
    </AppLayout>
  );
}
