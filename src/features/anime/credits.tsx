import { ArrowUpRight, CakeSlice } from "lucide-react";
import type { CharacterCredit, PersonCredit } from "@/domain";
import { SectionHeading } from "@/components/section-heading";
import { CharacterAvatar } from "@/components/character-avatar";

function AccountLinks({ accounts }: { accounts: PersonCredit["accounts"] }) {
  if (accounts.length === 0) return null;

  return (
    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
      {accounts.map((account) => (
        <a
          className="inline-flex items-center gap-0.5 text-xs text-muted hover:text-accent"
          key={account.id}
          href={account.url}
          title={account.handle ?? undefined}
          target="_blank"
          rel="noreferrer"
        >
          {account.platform}
          <ArrowUpRight size={11} />
        </a>
      ))}
    </div>
  );
}

function groupByRole(staff: PersonCredit[]): [role: string, people: PersonCredit[]][] {
  const roles = new Map<string, PersonCredit[]>();

  for (const credit of staff) {
    roles.set(credit.role, [...(roles.get(credit.role) ?? []), credit]);
  }

  return [...roles];
}

export function StaffSection({ staff }: { staff: PersonCredit[] }) {
  if (staff.length === 0) return null;

  return (
    <section id="staff">
      <SectionHeading title="制作" />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3 xl:grid-cols-4">
        {groupByRole(staff).map(([role, people]) => (
          <div className="border-t border-line pt-3" key={role}>
            <dt className="text-xs text-muted">{role}</dt>
            {people.map((credit) => (
              <dd className="mt-1.5" key={credit.id}>
                <span className="text-sm font-semibold">{credit.name}</span>
                {credit.nameNative && credit.nameNative !== credit.name && (
                  <span className="mt-0.5 block text-xs text-muted">{credit.nameNative}</span>
                )}
                <AccountLinks accounts={credit.accounts} />
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  );
}

function CharacterCard({ credit }: { credit: CharacterCredit }) {
  const { characterName, characterNameNative, personName, personNameNative } = credit;
  const showPersonNative =
    personNameNative && personNameNative !== personName && personNameNative !== characterNameNative;

  return (
    <article className="flex items-start gap-4">
      <CharacterAvatar
        className="size-20 rounded-2xl"
        src={credit.portraitUrl}
        name={characterName}
        topAlignTall
      />
      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="text-[15px] leading-6 font-semibold">{characterName}</h3>
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted">
          {characterNameNative && characterNameNative !== characterName && (
            <span>{characterNameNative}</span>
          )}
          {credit.birthdayVerified && credit.birthdayMonth && credit.birthdayDay && (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <CakeSlice size={12} aria-label="生日" />
              {credit.birthdayMonth}/{credit.birthdayDay}
            </span>
          )}
        </p>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 text-[13px]">
          <span className="text-xs text-muted">CV</span>
          <span className="font-medium">{personName}</span>
          {showPersonNative && <span className="text-xs text-muted">{personNameNative}</span>}
        </p>
        <AccountLinks accounts={credit.accounts} />
      </div>
    </article>
  );
}

export function CastSection({ cast }: { cast: CharacterCredit[] }) {
  if (cast.length === 0) return null;

  return (
    <section id="cast">
      <SectionHeading title="角色 / 声优" />
      <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {cast.map((credit) => (
          <CharacterCard key={credit.id} credit={credit} />
        ))}
      </div>
    </section>
  );
}
