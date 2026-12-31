import React, { useState } from "react";
import { photoTypes, usePhoto } from "../lib/usePhoto";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCategories } from "../lib/catalog";
import { units } from "../lib/market";

export default function ListingForm({ offer, city, fmt, save }) {
  const categories = useCategories();
  const { t } = useTranslation("marketplace");
  const [total, setTotal] = useState(offer?.total ?? "");
  const { photos, photo, reading, invalid, choosePhoto, removePhoto, clearError, photoLimitMB } =
    usePhoto(offer?.photos ?? offer?.photoUrl);
  const used = offer
    ? Math.round((offer.total - offer.remaining) * 100) / 100
    : 0;
  function submit(event) {
    event.preventDefault();
    if (reading || invalid) return;
    const data = new FormData(event.currentTarget);
    save({
      title: data.get("title").trim(),
      description: data.get("description").trim(),
      category: data.get("category"),
      total: Number(total),
      remaining: Math.round((Number(total) - used) * 100) / 100,
      min: Number(data.get("min")),
      unit: used ? offer.unit : data.get("unit"),
      price: Number(data.get("price")),
      photoUrl: photo,
      photos,
    });
  }
  return (
    <section className="offer-editor">
      <h1>{t(offer ? "editListing" : "create")}</h1>
      <p className="info">
        {t("factoryCity")} · <bdi>{city}</bdi>
      </p>
      <form className="listing-form" onSubmit={submit}>
        <fieldset>
          <legend>{t("materialInfo")}</legend>
          <label>
            {t("category")}
            <select
              required
              name="category"
              defaultValue={offer?.categoryKey || ""}
            >
              <option value="" disabled>
                {t("choose")}
              </option>
              {categories.map((k) => (
                <option key={k} value={"marketplace:" + k}>
                  {t(k)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("title")}
            <input
              name="title"
              dir="auto"
              required
              pattern={".*\\S.*"}
              maxLength={120}
              defaultValue={offer?.title}
            />
          </label>
          <label>
            {t("materialDescription")}
            <textarea
              name="description"
              dir="auto"
              maxLength={1500}
              rows={3}
              defaultValue={offer?.description}
            />
          </label>
        </fieldset>
        <fieldset>
          <legend>{t("stockPrice")}</legend>
          <div className="filters">
            <label>
              {t("unit")}
              <select
                name="unit"
                disabled={used > 0}
                defaultValue={offer?.unit || "Kg"}
              >
                {units.map((u) => (
                  <option key={u} value={u}>
                    {t(u)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("total")}
              <input
                type="number"
                required
                step=".01"
                min={(Math.round(used * 100) + 1) / 100}
                value={total}
                onChange={(e) => setTotal(e.target.value)}
              />
            </label>
            <label>
              {t("minimum")}
              <input
                type="number"
                required
                name="min"
                aria-describedby="minimum-hint"
                min="0"
                max={total}
                step=".01"
                defaultValue={offer?.min ?? 0}
              />
            </label>
            <label>
              {t("deals:unitPriceInEgp")}
              <input
                type="number"
                required
                name="price"
                min="0"
                step=".01"
                defaultValue={offer?.price}
              />
            </label>
          </div>
          {used > 0 && (
            <p>
              {t("allocated")} · <bdi>{fmt(used)}</bdi> {t(offer.unit)}
            </p>
          )}
          <small id="minimum-hint">{t("minimumHint")}</small>
        </fieldset>
        <fieldset>
          <legend>{t("photos")}</legend>
          <label>
            {t("photo", { limit: fmt(photoLimitMB) })}
            <input
              type="file"
              multiple
              accept={photoTypes.join(",")}
              disabled={reading}
              onChange={choosePhoto}
            />
          </label>
          {reading && <p role="status">{t("common:loading")}</p>}
          {invalid && <p role="alert">{t("photoError", { limit: fmt(photoLimitMB) })}</p>}
          <div className="photo-previews">
            {photos.map((src, index) => (
              <div key={index}>
                <img src={src} alt={t("preview")} />
                <button type="button" className="outline-action" disabled={reading}
                  onClick={() => removePhoto(index)}>
                  {t("removePhoto")}
                </button>
              </div>
            ))}
          </div>
          {invalid && (
            <button type="button" className="outline-action" onClick={clearError}>
              {t("dismissError")}
            </button>
          )}
        </fieldset>
        <div className="buttons">
          <button disabled={reading || invalid}>
            {t(offer ? "edit" : "publish")}
          </button>
          <Link to="/app/listings">{t("auth:cancel")}</Link>
        </div>
      </form>
    </section>
  );
}
