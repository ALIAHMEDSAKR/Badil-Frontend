import React from "react";
import { useTranslation } from "react-i18next";
import { notify } from "../lib/platform";
import { pickFile } from "../lib/platform";
export default function Profile({
  profile,
  setProfile,
  verification,
  setVerification,
  addNotice,
  rejection,
  setRejection,
  documentName,
  setDocumentName,
  info,
}) {
  const { t } = useTranslation();
  return (
    <>
      <h1>{t("auth:factoryProfile")}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setProfile(Object.fromEntries(new FormData(e.currentTarget)));
          notify("auth:profileSavedLocally");
        }}
      >
        {Object.entries({
          name: t("auth:factoryName"),
          sector: t("auth:sector"),
          address: t("auth:address"),
          city: t("auth:city"),
          latitude: t("auth:latitude"),
          longitude: t("auth:longitude"),
        }).map(([k, v]) => {
          const coord = ["latitude", "longitude"].includes(k),
            limit = k === "latitude" ? 90 : 180;
          return (
            <label key={k}>
              {v}
              <input
                required
                name={k}
                defaultValue={profile?.[k]}
                type={coord ? "number" : "text"}
                step={coord ? "any" : undefined}
                min={coord ? -limit : undefined}
                max={coord ? limit : undefined}
              />
            </label>
          );
        })}
        <button>{t("auth:saveProfile")}</button>
      </form>
      {profile && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setVerification("pending");
            setRejection("");
            addNotice("auth:verificationSubmitted", "/admin/moderation");
          }}
        >
          <h2>{t("auth:verification")}</h2>
          {rejection && info(rejection)}
          {verification === "approved" ? (
            info(t("auth:approved"))
          ) : verification === "pending" ? (
            info(t("auth:pendingReview"))
          ) : (
            <>
              <label>
                {t("auth:commercialRegister")}
                <input required />
              </label>
              <label>
                {t("auth:taxId")}
                <input required />
              </label>
              <button
                type="button"
                onClick={async () => {
                  const f = await pickFile({
                    accept: "application/pdf,image/*",
                  });
                  if (f) setDocumentName(f.name);
                }}
              >
                {documentName || t("auth:chooseDocument")}
              </button>
              <button disabled={!documentName}>
                {t("auth:submitForReview")}
              </button>
            </>
          )}
        </form>
      )}
    </>
  );
}
