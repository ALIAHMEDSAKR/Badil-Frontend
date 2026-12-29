import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { categories } from "../lib/market";

function FactoryArt() {
  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="287"
        cy="120"
        r="94"
        fill="var(--secondary-container)"
        stroke="none"
      />
      <path d="M14 256H406M34 266H182M238 266H378M112 276H300M52 255V138a25 25 0 0 1 50 0v117m-50-115h50m-50 13h50M76 113V90h86v118M88 113v-12h62v106" />
      <path
        fill="var(--surface)"
        d="M190 216l7-165h24l7 165m20 0 6-129h22l6 129"
      />
      <path d="M197 65h24m-25 12h26m32 22h22m-23 12h24M210 39q0-19 23-19h32m-29 11h56" />
      <path
        fill="var(--surface-container-high)"
        d="M87 256v-72l84-46v46l84-46v46l84-46v118Z"
      />
      <path d="M87 195h252M105 211h58v45h-58zm0 11h58m-58 11h58m-58 11h58" />
      {[180, 217, 254, 291].map((x) => (
        <rect
          key={x}
          x={x}
          y="211"
          width="25"
          height="22"
          fill="var(--primary)"
        />
      ))}
      <path d="M361 254v-87m0 65c-37-10-14-104 0-104s37 94 0 104Zm0-28 10-14m-10-9-8-12" />
    </svg>
  );
}

export default function Landing({
  offers,
  guest,
  fmt,
  factories,
  completed,
  resetFilters,
}) {
  const { t } = useTranslation("landing");
  const stats = { active: offers.length, factories, completed };
  return (
    <div className="landing">
      <section className="showcase">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
          <p>{t("intro")}</p>
          <div className="buttons">
            <Link className="cta" to="/offers" onClick={resetFilters}>
              {guest ? t("browse") : t("common:marketplace")}
            </Link>
            {guest && (
              <>
                <Link className="cta outline-action" to="/login">
                  {t("login")}
                </Link>
                <Link className="cta outline-action" to="/register">
                  {t("register")}
                </Link>
              </>
            )}
          </div>
          {guest && (
            <Link className="google" to="/login?google">
              {t("auth:google")}
            </Link>
          )}
        </div>
        <FactoryArt />
      </section>
      <section className="stats">
        <h2>{t("stats")}</h2>
        <dl>
          {Object.entries(stats).map(([key, value]) => (
            <div key={key}>
              <dt>{t(key)}</dt>
              <dd>{fmt(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2 id="how" tabIndex="-1">{t("how")}</h2>
        <ol className="steps">
          {["publish", "match", "trade"].map((step, index) => (
            <li key={step}>
              <span aria-hidden="true">{fmt(index + 1)}</span>
              <h3>{t(step)}</h3>
              <p>{t(step + "Body")}</p>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <h2>{t("categories")}</h2>
        <div className="buttons">
          {categories.map((key) => (
            <Link
              className="outline-action"
              key={key}
              to={"/offers?category=" + key}
              onClick={resetFilters}
            >
              {t("marketplace:" + key)}
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2>{t("latest")}</h2>
        {offers.length ? (
          <div className="samples">
            {offers.slice(0, 3).map((offer) => (
              <article key={offer.id}>
                {offer.photoUrl && <img src={offer.photoUrl} alt="" />}
                <span className="chip">{offer.category}</span>
                <h3>
                  <bdi>{offer.title}</bdi>
                </h3>
                <p>
                  <bdi>{offer.city}</bdi> ·{" "}
                  <bdi className="numeric">
                    {fmt(offer.remaining)} {t("marketplace:" + offer.unit)}
                  </bdi>
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p>{t("marketplace:noAvailableOffers")}</p>
        )}
      </section>
      <section>
        <h2>{t("faq")}</h2>
        {["visibility", "approval", "payment"].map((key) => (
          <details key={key}>
            <summary>{t(key)}</summary>
            <p>{t(key + "Body")}</p>
          </details>
        ))}
      </section>
      <footer>
        {["terms", "privacy", "contact"].map((key) => (
          <details key={key}>
            <summary>{t(key)}</summary>
            <p>{t(key === "terms" ? "paymentBody" : key + "Body")}</p>
          </details>
        ))}
      </footer>
    </div>
  );
}
