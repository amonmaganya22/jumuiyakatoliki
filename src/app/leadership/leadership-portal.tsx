"use client";

type Props = {
  jumuiyaName: string;
  pending: Array<{ id: string; fullName: string; phone: string }>;
  members: Array<{ id: string; fullName: string; phone: string; role: string }>;
  approveAction: (formData: FormData) => void | Promise<void>;
  rejectAction: (formData: FormData) => void | Promise<void>;
  assignRoleAction: (formData: FormData) => void | Promise<void>;
};

const roles = [
  ["MEMBER", "Mwanachama"],
  ["VICE_CHAIR", "Mwenyekiti Msaidizi"],
  ["SECRETARY", "Katibu"],
  ["VICE_SECRETARY", "Katibu Msaidizi"],
  ["TREASURER", "Mweka Hazina"],
  ["VICE_TREASURER", "Mweka Hazina Msaidizi"],
  ["YOUTH_REP", "Mwakilishi wa Vijana"],
  ["WOMEN_REP", "Mwakilishi wa Wanawake"],
  ["COMMITTEE_MEMBER", "Mjumbe wa Kamati"],
] as const;

export function LeadershipPortal({
  jumuiyaName,
  pending,
  members,
  approveAction,
  rejectAction,
  assignRoleAction,
}: Props) {
  return (
    <div className="admin-layout">
      <section className="finance-card">
        <p className="eyebrow">Jumuiya</p>
        <h2>{jumuiyaName}</h2>
      </section>

      <section className="finance-card">
        <h2>Wanachama wanaosubiri uidhinishaji</h2>
        {pending.length ? (
          <div className="table-list">
            {pending.map((member) => (
              <div className="table-row" key={member.id}>
                <div><strong>{member.fullName}</strong><span>{member.phone}</span></div>
                <form action={approveAction}>
                  <input type="hidden" name="membershipId" value={member.id} />
                  <button type="submit" className="primary-button">Idhinisha</button>
                </form>
                <form action={rejectAction}>
                  <input type="hidden" name="membershipId" value={member.id} />
                  <button type="submit" className="secondary-button">Kataa</button>
                </form>
              </div>
            ))}
          </div>
        ) : <p>Hakuna usajili unaosubiri.</p>}
      </section>

      <section className="finance-card">
        <h2>Wanachama na majukumu</h2>
        {members.length ? (
          <div className="table-list">
            {members.map((member) => (
              <div className="table-row" key={member.id}>
                <div><strong>{member.fullName}</strong><span>{member.phone}</span></div>
                <span>{roles.find(([value]) => value === member.role)?.[1] ?? member.role}</span>
                <form action={assignRoleAction} className="role-form">
                  <input type="hidden" name="membershipId" value={member.id} />
                  <select name="role" defaultValue={member.role}>
                    {roles.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                  </select>
                  <button type="submit" className="secondary-button">Weka jukumu</button>
                </form>
              </div>
            ))}
          </div>
        ) : <p>Hakuna wanachama walioidhinishwa.</p>}
      </section>
    </div>
  );
}
