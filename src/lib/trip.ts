export type TripDraft = {
  title: string
  destination: string
  /** Datum im Format JJJJ-MM-TT */
  startDate: string
  endDate: string
  description: string
}

export type Trip = TripDraft & { id: string }

export type DraftErrors = Partial<Record<keyof TripDraft, string>>

const MAX_NAME = 120
const MAX_DESCRIPTION = 5000
const DAY = /^\d{4}-\d{2}-\d{2}$/

export function cleanDraft(draft: TripDraft): TripDraft {
  return {
    ...draft,
    title: draft.title.trim(),
    destination: draft.destination.trim(),
    description: draft.description.trim(),
  }
}

/** Prüft dieselben Grenzen wie die Datenbank, aber mit verständlichen Meldungen. */
export function validateDraft(draft: TripDraft): DraftErrors {
  const errors: DraftErrors = {}
  if (!draft.title) errors.title = 'Bitte gib der Reise einen Titel.'
  else if (draft.title.length > MAX_NAME) errors.title = `Der Titel darf höchstens ${MAX_NAME} Zeichen lang sein.`

  if (!draft.destination) errors.destination = 'Bitte gib ein Ziel an.'
  else if (draft.destination.length > MAX_NAME)
    errors.destination = `Das Ziel darf höchstens ${MAX_NAME} Zeichen lang sein.`

  if (!DAY.test(draft.startDate)) errors.startDate = 'Bitte wähle das Datum der Anreise.'
  if (!DAY.test(draft.endDate)) errors.endDate = 'Bitte wähle das Datum der Abreise.'
  else if (!errors.startDate && draft.endDate < draft.startDate)
    errors.endDate = 'Die Abreise darf nicht vor der Anreise liegen.'

  if (draft.description.length > MAX_DESCRIPTION)
    errors.description = `Die Beschreibung darf höchstens ${MAX_DESCRIPTION} Zeichen lang sein.`
  return errors
}
