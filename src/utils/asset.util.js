export function resolvePublicImage(fileName) {
  return `${import.meta.env.BASE_URL}images/${fileName}`
}
