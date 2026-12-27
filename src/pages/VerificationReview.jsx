import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export default function VerificationReview({ workspace, decide }) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const { profile, submission } = workspace;
  return (
    <article>
      <h2>
        {t("auth:verification")} · <bdi>{profile.name}</bdi>
      </h2>
      <p>
        <bdi>{profile.sector}</bdi> · <bdi>{profile.address}</bdi> ·{" "}
        <bdi>{profile.city}</bdi>
      </p>
      <p>
        {t("auth:commercialRegister")} · <bdi>{submission.register}</bdi>
      </p>
      <p>
        {t("auth:taxId")} · <bdi>{submission.tax}</bdi>
      </p>
      <p>
        {t("auth:document")} · <bdi>{submission.documentName}</bdi>
      </p>
      <label>
        {t("admin:rejection")}
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </label>
      <div className="buttons">
        <button
          onClick={() => decide({ verification: "approved", rejection: "" })}
        >
          {t("admin:approve")}
        </button>
        <button
          disabled={!reason.trim()}
          onClick={() =>
            decide({ verification: "rejected", rejection: reason.trim() })
          }
        >
          {t("admin:reject")}
        </button>
      </div>
    </article>
  );
}
