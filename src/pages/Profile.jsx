import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { notify } from "../lib/platform";
import { pickFile } from "../lib/platform";
export default function Profile({ workspace, update, addNotice, info }) {
  const { t } = useTranslation();
  const { profile, verification, rejection, account, submission } = workspace;
  const [documentName, setDocumentName] = useState("");
  return (
    <>
      <h1>{t("auth:factoryProfile")}</h1>
      {account && (
        <p>
          <bdi>{account.username}</bdi> · <bdi>{account.email}</bdi>
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({
            profile: Object.fromEntries(new FormData(e.currentTarget)),
          });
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
                pattern={coord ? undefined : ".*\\S.*"}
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
            const fields = new FormData(e.currentTarget);
            update({
              verification: "pending",
              rejection: "",
              submission: {
                register: fields.get("register").trim(),
                tax: fields.get("tax").trim(),
                documentName,
              },
            });
            setDocumentName("");
            addNotice("auth:verificationSubmitted", "/admin/moderation");
          }}
        >
          <h2>{t("auth:verification")}</h2>
          {verification === "new" && info(t("auth:notSubmitted"))}
          {rejection && info(t("auth:rejected") + " · " + rejection)}
          {verification === "approved" ? (
            info(t("auth:approved"))
          ) : verification === "pending" ? (
            info(t("auth:pendingReview"))
          ) : (
            <>
              <label>
                {t("auth:commercialRegister")}
                <input
                  required
                  name="register"
                  pattern={".*\\S.*"}
                  defaultValue={submission?.register}
                />
              </label>
              <label>
                {t("auth:taxId")}
                <input
                  required
                  name="tax"
                  pattern={".*\\S.*"}
                  defaultValue={submission?.tax}
                />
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
