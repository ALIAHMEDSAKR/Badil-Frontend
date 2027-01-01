import { usePlatform } from "./settings";
import { useState } from "react";

export const photoTypes = ["image/png", "image/jpeg", "image/webp"];

async function readPhoto(file) {
  const src = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = src;
  await image.decode();
  return src;
}

export function usePhoto(initial) {
  const { photoLimitMB } = usePlatform();
  const [photos, setPhotos] = useState(() =>
    Array.isArray(initial) ? initial : initial ? [initial] : [],
  );
  const [reading, setReading] = useState(false);
  const [invalid, setInvalid] = useState(false);

  async function choosePhoto(event) {
    const files = Array.from(event.target.files);
    if (!files.length || reading) return;
    event.target.value = "";
    if (files.some((file) => !photoTypes.includes(file.type) || file.size > photoLimitMB * 1024 * 1024)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setReading(true);
    try {
      const next = [];
      for (const file of files) next.push(await readPhoto(file));
      setPhotos(next);
    } catch {
      setInvalid(true);
    } finally {
      setReading(false);
    }
  }

  function removePhoto(index) {
    setPhotos((previous) => previous.filter((_, i) => i !== index));
    setInvalid(false);
  }

  return {
    photos, photo: photos[0] ?? null, reading, invalid, choosePhoto, removePhoto, photoLimitMB,
    clearError: () => setInvalid(false),
  };
}
