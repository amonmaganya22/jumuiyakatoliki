"use client";

import { Church, Landmark, ReceiptText } from "lucide-react";

type Props = {
  parishName: string;
  activeSeason: string;
  hierarchy: Array<{
    id: string;
    name: string;
    zones: Array<{ id: string; name: string; jumuiya: Array<{ id: string; name: string }> }>;
  }>;
  remittances: Array<{
    id: string;
    campaignName: string;
    jumuiyaName: string;
    targetAmountTzs: number;
    submittedAmountTzs: number;
    status: string;
  }>;
  auditLogs: Array<{ id: string; action: string; entityType: string; createdAt: Date }>;
  canManageSeason: boolean;
  setSeasonAction: (formData: FormData) => void | Promise<void>;
  confirmRemittanceAction: (formData: FormData) => void | Promise<void>;
};

const seasons = [
  ["ORDINARY_TIME", "Kipindi cha Kawaida"],
  ["ADVENT", "Majilio"],
  ["LENT", "Kwaresima"],
  ["CHRISTMAS", "Krismasi"],
  ["EASTER", "Pasaka"],
  ["PENTECOST", "Pentekoste"],
] as const;

function formatTzs(amount: number) {
  return `TZS ${new Intl.NumberFormat("en-TZ").format(amount)}`;
}

export function ParishAdmin({
  parishName,
  activeSeason,
  hierarchy,
  remittances,
  auditLogs,
  canManageSeason,
  setSeasonAction,
  confirmRemittanceAction,
}: Props) {
  return (
    <div className="admin-layout">
      <section className="finance-card">
        <div className="card-heading">
          <div><p className="eyebrow">Parokia</p><h2>{parishName}</h2></div>
          <Church size={24} />
        </div>
      </section>

      {canManageSeason ? (
        <section className="finance-card">
          <h2>Mwaka wa Kiliturujia</h2>
          <form action={setSeasonAction} className="season-form">
            <label>
              <span>Msimu unaotumika</span>
              <select name="season" defaultValue={activeSeason}>
                {seasons.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </label>
            <button type="submit" className="primary-button">Weka Msimu</button>
          </form>
        </section>
      ) : null}

      <section className="finance-card">
        <div className="card-heading"><h2>Muundo wa Parokia</h2><Landmark size={24} /></div>
        <div className="hierarchy-list">
          {hierarchy.map((outstation) => (
            <details key={outstation.id}>
              <summary>{outstation.name}</summary>
              {outstation.zones.map((zone) => (
                <div className="hierarchy-zone" key={zone.id}>
                  <strong>{zone.name}</strong>
                  {zone.jumuiya.map((community) => <span key={community.id}>{community.name}</span>)}
                </div>
              ))}
            </details>
          ))}
        </div>
      </section>

      <section className="finance-card">
        <div className="card-heading"><h2>Uwasilishaji unaosubiri uthibitisho</h2><ReceiptText size={24} /></div>
        {remittances.length ? (
          <div className="table-list">
            {remittances.map((record) => (
              <div className="table-row" key={record.id}>
                <div><strong>{record.jumuiyaName}</strong><span>{record.campaignName}</span></div>
                <strong>{formatTzs(record.submittedAmountTzs)}</strong>
                <span>{record.status}</span>
                {canManageSeason && record.status === "SUBMITTED_TO_PARISH" ? (
                  <form action={confirmRemittanceAction}>
                    <input type="hidden" name="remittanceId" value={record.id} />
                    <button type="submit" className="primary-button">Thibitisha Upokeaji</button>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        ) : <p>Hakuna uwasilishaji uliowasilishwa.</p>}
      </section>

      <section className="finance-card">
        <h2>Rekodi za ukaguzi</h2>
        {auditLogs.length ? (
          <div className="table-list">
            {auditLogs.map((log) => (
              <div className="table-row" key={log.id}>
                <strong>{log.action}</strong>
                <span>{log.entityType}</span>
                <time>{new Intl.DateTimeFormat("sw-TZ", { dateStyle: "medium", timeStyle: "short" }).format(new Date(log.createdAt))}</time>
              </div>
            ))}
          </div>
        ) : <p>Hakuna rekodi za ukaguzi.</p>}
      </section>
    </div>
  );
}
