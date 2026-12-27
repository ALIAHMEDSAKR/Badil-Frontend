import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { categories, units } from "../lib/market";

export default function ListingForm({ offer, city, save }) {
  const { t } = useTranslation("marketplace");
  const [total, setTotal] = useState(offer?.total ?? "");
  const [photo, setPhoto] = useState(offer?.photoUrl ?? null);
  const [reading, setReading] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const used = offer
    ? Math.round((offer.total - offer.remaining) * 100) / 100
    : 0;
  function choosePhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setInvalid(false);
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setInvalid(true);
      return;
    }
    setReading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        if (reader.error) throw reader.error;
        const image = new Image();
        image.src = reader.result;
        await image.decode();
        setPhoto(reader.result);
      } catch {
        setInvalid(true);
      } finally {
        setReading(false);
      }
    };
    reader.readAsDataURL(file);
  }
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
    });
  }
  return (
    <>
      <h1>{t(offer ? "editListing" : "create")}</h1>
      <p>
        {t("factoryCity")} · <bdi>{city}</bdi>
      </p>
      <form className="listing-form" onSubmit={submit}>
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
        <div className="filters">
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
        </div>
        <div className="filters">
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
            {t("allocated")} · {used} {t(offer.unit)}
          </p>
        )}
        <label>
          {t("photo")}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={reading}
            onChange={choosePhoto}
          />
        </label>
        {reading && <p role="status">{t("common:loading")}</p>}
        {invalid && <p role="alert">{t("photoError")}</p>}
        {photo && <img src={photo} alt={t("preview")} />}
        {(photo || invalid) && (
          <button
            type="button"
            className="outline-action"
            disabled={reading}
            onClick={() => {
              setPhoto(null);
              setInvalid(false);
            }}
          >
            {t("removePhoto")}
          </button>
        )}
        <div className="buttons">
          <button disabled={reading || invalid}>
            {t(offer ? "edit" : "publish")}
          </button>
          <Link to="/app/listings">{t("auth:cancel")}</Link>
        </div>
      </form>
    </>
  );
}
