"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginAction, signupAction, type LoginState, type SignupState } from "@/app/actions/auth";
import { CustomLoader } from "@/components/ui/CustomLoader";
import { dictionaries, type SupportedLocale } from "@/i18n/dictionaries";

const initialState: LoginState = { error: null };
const signupInitialState: SignupState = { error: null, success: null };

type HierarchyProps = {
  hierarchy: Array<{
    id: string;
    name: string;
    zones: Array<{ id: string; name: string; jumuiya: Array<{ id: string; name: string }> }>;
  }>;
};

export function LoginForm({ hierarchy }: HierarchyProps) {
  const [locale, setLocale] = useState<SupportedLocale>("sw");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [outstationId, setOutstationId] = useState(hierarchy[0]?.id ?? "");
  const [zoneId, setZoneId] = useState(hierarchy[0]?.zones[0]?.id ?? "");
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [signupState, signupFormAction, signupPending] = useActionState(signupAction, signupInitialState);
  const dictionary = dictionaries[locale];
  const selectedOutstation = hierarchy.find((item) => item.id === outstationId);
  const selectedZone = selectedOutstation?.zones.find((item) => item.id === zoneId);

  return (
    <section className="auth-card" aria-labelledby="login-title">
      <div className="auth-header">
        <div className="church-mark" aria-hidden="true">
          <span />
        </div>
        <div>
          <h1 id="login-title">{dictionary.appName}</h1>
        </div>
      </div>

      <label className="language-field">
        <span className="sr-only">Language</span>
        <select
          value={locale}
          onChange={(event) => setLocale(event.target.value as SupportedLocale)}
          aria-label="Language"
        >
          <option value="sw">Kiswahili</option>
          <option value="en">English</option>
          <option value="fr">Français</option>
          <option value="la">Latina</option>
        </select>
      </label>

      <div className="auth-tabs" role="tablist">
        <button type="button" className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>
          {dictionary.auth.signIn}
        </button>
        <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>
          {locale === "sw" ? "Jisajili" : locale === "fr" ? "S'inscrire" : locale === "la" ? "Adscribe" : "Sign up"}
        </button>
      </div>

      {mode === "signin" ? (
      <form action={formAction} className="auth-form">
        <label>
          <span>{dictionary.auth.phoneOrEmail}</span>
          <input
            name="identifier"
            type="text"
            autoComplete="username"
            required
            minLength={3}
          />
        </label>

        <label>
          <span>{dictionary.auth.password}</span>
          <div className="password-field">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              minLength={4}
              placeholder={dictionary.auth.passwordPlaceholder}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </label>

        {state.error ? (
          <p className="form-error" role="alert">
            {state.error}
          </p>
        ) : null}

        <button className="primary-button" type="submit" disabled={pending}>
          {pending ? (
            <CustomLoader locale={locale} status={dictionary.common.loading} compact />
          ) : (
            dictionary.auth.signIn
          )}
        </button>
      </form>
      ) : (
      <form action={signupFormAction} className="auth-form">
        <label>
          <span>{locale === "sw" ? "Jina kamili" : locale === "fr" ? "Nom complet" : locale === "la" ? "Nomen plenum" : "Full name"}</span>
          <input name="fullName" type="text" autoComplete="name" required minLength={3} />
        </label>
        <label>
          <span>{dictionary.auth.phoneOrEmail}</span>
          <input name="phone" type="tel" autoComplete="tel" required minLength={9} />
        </label>
        <label>
          <span>{dictionary.auth.password}</span>
          <input name="password" type="password" autoComplete="new-password" required minLength={6} />
        </label>
        <label>
          <span>{locale === "sw" ? "Kigango" : locale === "fr" ? "Station" : locale === "la" ? "Statio" : "Outstation"}</span>
          <select value={outstationId} onChange={(event) => {
            const nextId = event.target.value;
            setOutstationId(nextId);
            setZoneId(hierarchy.find((item) => item.id === nextId)?.zones[0]?.id ?? "");
          }}>
            {hierarchy.map((outstation) => <option value={outstation.id} key={outstation.id}>{outstation.name}</option>)}
          </select>
        </label>
        <label>
          <span>{locale === "sw" ? "Kanda" : locale === "fr" ? "Zone" : locale === "la" ? "Regio" : "Zone"}</span>
          <select value={zoneId} onChange={(event) => setZoneId(event.target.value)}>
            {selectedOutstation?.zones.map((zone) => <option value={zone.id} key={zone.id}>{zone.name}</option>)}
          </select>
        </label>
        <label>
          <span>{locale === "sw" ? "Jumuiya" : locale === "fr" ? "Communauté" : locale === "la" ? "Communitas" : "Community"}</span>
          <select name="jumuiyaId" required>
            {selectedZone?.jumuiya.map((jumuiya) => <option value={jumuiya.id} key={jumuiya.id}>{jumuiya.name}</option>)}
          </select>
        </label>
        {signupState.error ? <p className="form-error" role="alert">{signupState.error}</p> : null}
        {signupState.success ? <p className="form-success" role="status">{signupState.success}</p> : null}
        <button className="primary-button" type="submit" disabled={signupPending}>
          {signupPending
            ? <CustomLoader locale={locale} status={dictionary.common.loading} compact />
            : locale === "sw" ? "Tuma usajili" : locale === "fr" ? "Envoyer l'inscription" : locale === "la" ? "Inscriptionem mitte" : "Submit registration"}
        </button>
      </form>
      )}
    </section>
  );
}
