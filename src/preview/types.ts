export type Page = {
  title: string
  url: string
  seo: Record<string, unknown>
  items: Section[]
}

export type Section = {
  title: string
  options: Record<string, unknown>
  items: SectionItem[]
}

export type SectionItem = {
  type: string
  options: Record<string, unknown>
}
