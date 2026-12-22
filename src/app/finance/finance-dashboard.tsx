"use client";

import { Wallet } from "lucide-react";

type Props = {
  isLeadership: boolean;
  personalContributions: Array<{
    id: string;
    campaignName: string;
    amountTzs: number;
    paymentDate: Date;
    fundType: "JUMUIYA_INTERNAL" | "PARISH_REMITTANCE";
  }>;
  aggregated: { internalTzs: number; remittanceTzs: number };
  expenses: Array<{ id: string; description: string; amountTzs: number; expenseDate: Date }>;
  members: Array<{ id: string; fullName: string }>;
  remittances: Array<{
    id: string;
    campaignName: string;
    targetAmountTzs: number;
    submittedAmountTzs: number;
    status: string;
  }>;
  recordContributionAction: (formData: FormData) => void | Promise<void>;
  submitRemittanceAction: (formData: FormData) => void | Promise<void>;
};

function formatTzs(amount: number) {
  return `TZS ${new Intl.NumberFormat("en-TZ").format(amount)}`;
}

export function FinanceDashboard({
  isLeadership,
  personalContributions,
  aggregated,
  expenses,
  members,
  remittances,
  recordContributionAction,
  submitRemittanceAction,
}: Props) {
  return (
    <div className="finance-layout">
      <section className="finance-card">
        <div className="card-heading">
          <div>
            <p className="eyebrow">Eneo Langu</p>
            <h2>Historia yangu ya michango</h2>
          </div>
          <Wallet size={24} />
        </div>
        {personalContributions.length ? (
          <div className="table-list">
            {personalContributions.map((record) => (
              <div className="table-row" key={record.id}>
                <div>
                  <strong>{record.campaignName}</strong>
                  <span>{record.fundType === "JUMUIYA_INTERNAL" ? "Mfuko wa Jumuiya" : "Uwasilishaji wa Parokia"}</span>
                </div>
                <strong>{formatTzs(record.amountTzs)}</strong>
                <time>{new Intl.DateTimeFormat("sw-TZ", { dateStyle: "medium" }).format(new Date(record.paymentDate))}</time>
              </div>
            ))}
          </div>
        ) : (
          <p>Hakuna michango iliyorekodiwa kwa jina lako.</p>
        )}
      </section>

      {isLeadership ? (
        <>
          <section className="finance-card" id="finance">
            <p className="eyebrow">Muhtasari wa Jumuiya</p>
            <div className="ledger-grid">
              <article><span>Mfuko wa Jumuiya</span><strong>{formatTzs(aggregated.internalTzs)}</strong></article>
              <article><span>Uwasilishaji wa Parokia</span><strong>{formatTzs(aggregated.remittanceTzs)}</strong></article>
            </div>
          </section>

          <section className="finance-card">
            <h2>Rekodi mchango</h2>
            <form action={recordContributionAction} className="finance-form">
              <label><span>Mwanachama</span>
                <select name="memberId" required>
                  {members.map((member) => <option key={member.id} value={member.id}>{member.fullName}</option>)}
                </select>
              </label>
              <label><span>Aina ya fedha</span>
                <select name="fundType" required>
                  <option value="JUMUIYA_INTERNAL">Mfuko wa Jumuiya</option>
                  <option value="PARISH_REMITTANCE">Uwasilishaji wa Parokia</option>
                </select>
              </label>
              <label><span>Jina la kampeni</span><input name="campaignName" required minLength={2} /></label>
              <label><span>Kiasi (TZS)</span><input name="amountTzs" type="number" min="1" step="1" required /></label>
              <label><span>Tarehe ya malipo</span><input name="paymentDate" type="date" required /></label>
              <label><span>Nambari ya risiti</span><input name="receiptRef" /></label>
              <button type="submit" className="primary-button">Hifadhi</button>
            </form>
          </section>

          <section className="finance-card">
            <h2>Matumizi ya mfuko wa Jumuiya</h2>
            {expenses.length ? (
              <div className="table-list">
                {expenses.map((expense) => (
                  <div className="table-row" key={expense.id}>
                    <strong>{expense.description}</strong>
                    <strong>{formatTzs(expense.amountTzs)}</strong>
                    <time>{new Intl.DateTimeFormat("sw-TZ", { dateStyle: "medium" }).format(new Date(expense.expenseDate))}</time>
                  </div>
                ))}
              </div>
            ) : <p>Hakuna matumizi yaliyorekodiwa.</p>}
          </section>

          <section className="finance-card">
            <h2>Tuma uwasilishaji</h2>
            <form action={submitRemittanceAction} className="finance-form">
              <label><span>Jina la kampeni</span><input name="campaignName" required minLength={2} /></label>
              <label><span>Lengo (TZS)</span><input name="targetAmountTzs" type="number" min="1" step="1" required /></label>
              <label><span>Kiasi kilichotumwa (TZS)</span><input name="submittedAmountTzs" type="number" min="0" step="1" required /></label>
              <label><span>Kumbukumbu ya malipo</span><input name="paymentRef" /></label>
              <button type="submit" className="primary-button">Tuma kwa Parokia</button>
            </form>

            {remittances.length ? (
              <div className="table-list">
                {remittances.map((remittance) => (
                  <div className="table-row" key={remittance.id}>
                    <div><strong>{remittance.campaignName}</strong><span>{remittance.status}</span></div>
                    <strong>{formatTzs(remittance.submittedAmountTzs)}</strong>
                    <span>{formatTzs(remittance.targetAmountTzs)}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </>
      ) : null}
    </div>
  );
}
