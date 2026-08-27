import { z } from 'zod';

// Helper to preprocess numeric string inputs safely
const coerceNumber = () => z.preprocess((val) => {
  if (val === '' || val === undefined || val === null) return undefined;
  const num = Number(val);
  return isNaN(num) ? val : num;
}, z.number());

export const CreateFieldSchema = z.object({
  name: z.string().min(2, "Field name must be at least 2 characters"),
  size_acres: z.preprocess((val) => {
    if (val === '' || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? val : num;
  }, z.number().positive("Field size must be greater than 0")),
  soil_type: z.enum(["Clay", "Sandy", "Loam", "Silt", "Peat", "Chalky"], {
    error_map: () => ({ message: "Please select a valid soil type" })
  }),
  ph_level: z.preprocess((val) => {
    if (val === '' || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? val : num;
  }, z.number().min(3.0, "pH must be at least 3.0").max(10.0, "pH must be at most 10.0").optional()),
  nitrogen_ppm: z.preprocess((val) => {
    if (val === '' || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? val : num;
  }, z.number().nonnegative("Nitrogen must be non-negative").optional()),
  phosphorus_ppm: z.preprocess((val) => {
    if (val === '' || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? val : num;
  }, z.number().nonnegative("Phosphorus must be non-negative").optional()),
  potassium_ppm: z.preprocess((val) => {
    if (val === '' || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? val : num;
  }, z.number().nonnegative("Potassium must be non-negative").optional()),
  irrigation_type: z.enum(["Rainfed", "Canal Drip", "Borewell", "Sprinkler", "Flood"], {
    error_map: () => ({ message: "Please select a valid irrigation type" })
  }),
  latitude: z.preprocess((val) => {
    if (val === '' || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? val : num;
  }, z.number().min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90").optional()),
  longitude: z.preprocess((val) => {
    if (val === '' || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? val : num;
  }, z.number().min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180").optional())
});

export const GenerateAdvisorySchema = z.object({
  field_id: z.string().uuid("Invalid Field ID"),
  crop_name: z.string().min(2, "Crop name is required"),
  growth_stage: z.enum(["Pre-Planting", "Vegetative", "Flowering", "Fruiting", "Post-Harvest"], {
    error_map: () => ({ message: "Please select a valid growth stage" })
  }),
  user_notes: z.string().max(1000, "Notes cannot exceed 1000 characters").optional()
});
