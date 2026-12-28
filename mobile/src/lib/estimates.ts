const DEFAULT_HEIGHT_CM = 170;
const DEFAULT_WEIGHT_KG = 70;

// Rough estimates: stride is about 0.414 of your height,
// and walking burns about 0.57 kcal per kg of body weight per km.
export function estimate(steps: number, heightCm: number | null, weightKg: number | null) {
    const height = heightCm ?? DEFAULT_HEIGHT_CM;
    const weight = weightKg ?? DEFAULT_WEIGHT_KG;
    const km = (steps * height * 0.414) / 100000; // cm to km
    const kcal = 0.57 * weight * km;
    return { km, kcal };
}
