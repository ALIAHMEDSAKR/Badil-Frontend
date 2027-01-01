import { usePlatform } from "../lib/settings";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { notify, pickFile } from "../lib/platform";
import { photoTypes, usePhoto } from "../lib/usePhoto";

const statusKeys = {
  new: "notSubmitted",
  pending: "pendingReview",
  approved: "approved",
  rejected: "rejected",
};

export function VerificationStatus({ workspace }) {
  const { t } = useTranslation("factory");
  const { verification, rejection, profile } = workspace;
  return (
    <div className={"verification-status " + verification} role="status">
      <strong>{t("auth:" + statusKeys[verification])}</strong>
      <p>{t(!profile && verification === "new" ? "start" : verification)}</p>
      {verification === "rejected" && <p><bdi>{rejection}</bdi></p>}
    </div>
  );
}

export function Verification({ workspace, update, addNotice, standalone = false }) {
  const { t } = useTranslation("factory");
  const { profile, verification, submission } = workspace;
  const [documentFile, setDocumentFile] = useState(null);
  const { documentLimitMB } = usePlatform();
  const documentName = documentFile?.name;
  const [invalid, setInvalid] = useState(false);
  const editable = verification === "new" || verification === "rejected";
  const Heading = standalone ? "h1" : "h2";

  async function chooseDocument() {
    const file = await pickFile({ accept: "application/pdf,image/*" });
    if (!file) return;
    const valid = (file.type === "application/pdf" || file.type.startsWith("image/")) &&
      (documentLimitMB == null || file.size <= documentLimitMB * 1024 * 1024);
    setInvalid(!valid);
    setDocumentFile(valid ? file : null);
  }

  function submit(event) {
    event.preventDefault();
    if (!profile || !editable || !documentName) return;
    const fields = new FormData(event.currentTarget);
    update({
      verification: "pending",
      rejection: "",
      submission: {
        register: fields.get("register").trim(),
        tax: fields.get("tax").trim(),
        documentName,
        documentFile,
      },
    });
    setDocumentFile(null);
    addNotice("auth:verificationSubmitted");
  }

  return (
    <section className="factory-page verification">
      <Heading>{t("auth:verification")}</Heading>
      <VerificationStatus workspace={workspace} />
      {standalone && (
        <Link className="factory-link" to="/app/profile">
          {t(profile ? "auth:factoryProfile" : "complete")}
        </Link>
      )}
      {profile && editable && (
        <form onSubmit={submit}>
          <p>{t("private")}</p>
          {["register", "tax"].map((name) => (
            <label key={name}>
              {t(name === "register" ? "auth:commercialRegister" : "auth:taxId")}
              <input required name={name} dir="auto" pattern={".*\\S.*"}
                defaultValue={submission?.[name]} />
            </label>
          ))}
          <button type="button" className="outline-action" onClick={chooseDocument}>
            {t(documentName ? "replace" : "auth:chooseDocument")}
          </button>
          {documentName && <p role="status"><bdi>{documentName}</bdi></p>}
          {documentLimitMB != null && <small>{t("admin:documentLimitMB")} · {documentLimitMB}</small>}
          {invalid && <p role="alert">{t("invalidFile")}</p>}
          <button disabled={!documentName}>{t("auth:submitForReview")}</button>
        </form>
      )}
      {submission && !editable && (
        <article>
          <dl className="submission-summary">
            <dt>{t("auth:commercialRegister")}</dt><dd><bdi>{submission.register}</bdi></dd>
            <dt>{t("auth:taxId")}</dt><dd><bdi>{submission.tax}</bdi></dd>
            <dt>{t("auth:document")}</dt><dd><bdi>{submission.documentName}</bdi></dd>
          </dl>
        </article>
      )}
    </section>
  );
}

function Coordinates({ profile }) {
  const { t } = useTranslation("factory");
  const [state, setState] = useState("");
  const [coords, setCoords] = useState({
    latitude: profile?.latitude ?? "",
    longitude: profile?.longitude ?? "",
  });
  const request = useRef(0);
  function locate() {
    const current = ++request.current;
    if (!navigator.geolocation) {
      setState("manual");
      return;
    }
    setState("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        if (current !== request.current) return;
        setCoords({ latitude, longitude });
        setState("located");
      },
      () => {
        if (current === request.current) setState("manual");
      },
      { timeout: 10000 },
    );
  }
  return (
    <fieldset>
      <legend>{t("location")}</legend>
      <p id="coordinate-help">{t("coordinates")}</p>
      <button className="outline-action" type="button" disabled={state === "locating"} onClick={locate}>
        {t("locate")}
      </button>
      {state && <p role="status">{t(state)}</p>}
      <div className="filters">
        {["latitude", "longitude"].map((name) => {
          const limit = name === "latitude" ? 90 : 180;
          return (
            <label key={name}>
              {t("auth:" + name)}
              <input name={name} required type="number" dir="ltr" step="any"
                min={-limit} max={limit} aria-describedby="coordinate-help"
                value={coords[name]} onChange={(event) => {
                  request.current++;
                  setState("");
                  setCoords({ ...coords, [name]: event.target.value });
                }} />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function Profile(props) {
  const { workspace, update } = props;
  const { t } = useTranslation("factory");
  const { profile, account } = workspace;
  const { photo, reading, invalid, choosePhoto, removePhoto, photoLimitMB } = usePhoto(profile?.logo);

  function save(event) {
    event.preventDefault();
    if (reading || invalid) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    update({ profile: { ...fields, logo: photo } });
    notify("auth:profileSavedLocally");
  }

  return (
    <section className="factory-page">
      <div className="listing-meta">
        <h1>{t("auth:factoryProfile")}</h1>
        <Link className="factory-link" to="/app">{t("dashboard")}</Link>
      </div>
      {account && <p><bdi>{account.username}</bdi> · <bdi>{account.email}</bdi></p>}
      {!profile && workspace.verification === "new" && <p className="info">{t("start")}</p>}
      <div className="factory-columns">
        <form onSubmit={save}>
          <h2>{t("details")}</h2>
          <p>{t("required")}</p>
          <div className="filters">
            {["name", "sector", "address", "city"].map((name) => (
              <label key={name}>
                {t(name === "name" ? "auth:factoryName" : "auth:" + name)}
                <input required name={name} dir="auto" pattern={".*\\S.*"} defaultValue={profile?.[name]} />
              </label>
            ))}
          </div>
          <Coordinates profile={profile} />
          <label>
            {t("logo")}
            <input type="file" accept={photoTypes.join(",")} disabled={reading} onChange={choosePhoto} />
          </label>
          {reading && <p role="status">{t("common:loading")}</p>}
          {invalid && <p role="alert">{t("marketplace:photoError", { limit: photoLimitMB })}</p>}
          {photo && <img className="factory-logo" src={photo} alt={t("logoPreview")} />}
          {(photo || invalid) && (
            <button type="button" className="outline-action" disabled={reading} onClick={() => removePhoto(0)}>
              {t("removeLogo")}
            </button>
          )}
          <button disabled={reading || invalid}>{t("auth:saveProfile")}</button>
        </form>
        {profile && <Verification {...props} />}
      </div>
    </section>
  );
}
