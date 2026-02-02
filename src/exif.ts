import exifr from "exifr";

export type ExifResult = {
  datetimeOriginal: string;
  gpsLat: string;
  gpsLon: string;
};

const formatDate = (value: unknown): string => {
  if (!value) return "";
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return "";
};

export const readExif = async (filePath: string): Promise<ExifResult> => {
  try {
    const data = await exifr.parse(filePath, {
      pick: ["DateTimeOriginal", "CreateDate", "latitude", "longitude"],
      translateValues: false
    });

    const datetimeOriginal = formatDate(
      data?.DateTimeOriginal ?? data?.CreateDate
    );

    const gpsLat =
      typeof data?.latitude === "number" && Number.isFinite(data.latitude)
        ? String(data.latitude)
        : "";
    const gpsLon =
      typeof data?.longitude === "number" && Number.isFinite(data.longitude)
        ? String(data.longitude)
        : "";

    return { datetimeOriginal, gpsLat, gpsLon };
  } catch {
    return { datetimeOriginal: "", gpsLat: "", gpsLon: "" };
  }
};
