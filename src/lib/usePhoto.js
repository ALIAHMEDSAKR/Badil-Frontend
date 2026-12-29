import { useState } from "react";

export const photoTypes = ["image/png", "image/jpeg", "image/webp"];

export function usePhoto(initial) {
  const [photo, setPhoto] = useState(initial ?? null);
  const [reading, setReading] = useState(false);
  const [invalid, setInvalid] = useState(false);

  function choosePhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setInvalid(false);
    if (
      !photoTypes.includes(file.type) ||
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

  function removePhoto() {
    setPhoto(null);
    setInvalid(false);
  }
  return { photo, reading, invalid, choosePhoto, removePhoto };
}
